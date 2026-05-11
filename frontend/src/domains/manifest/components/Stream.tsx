import { useEffect, useRef, useState } from 'react';
import type {
	ManifestPageData,
	SSEDoneEvent,
	SSEErrorEvent,
	SSEEvent,
	SSEPageEvent
} from '@/domains/manifest/model.ts';
import {
	Alert,
	Badge,
	Button,
	Divider,
	Group,
	Loader,
	Progress,
	Stack,
	Text,
	ThemeIcon,
	Timeline
} from '@mantine/core';
import { ArrowCounterClockwiseIcon, CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react';
import { ManifestReview } from '@/domains/manifest/components/Review.tsx';

type Props = {
	file: File;
	onReset: () => void;
}

type PageStatus = {
	pageNumber: number;
	status: 'processing' | 'done' | 'error';
	message?: string;
}

const BACKEND_URL = import.meta.env.VITE_API_BACKEND_URL;

export function ManifestStream({ file, onReset }: Props) {
	const [pages, setPages] = useState<ManifestPageData[]>([]);
	const [pageStatuses, setPageStatuses] = useState<PageStatus[]>([]);
	const [totalPages, setTotalPages] = useState<number | null>(null);
	const [doneEvent, setDoneEvent] = useState<SSEDoneEvent | null>(null);
	const [streamError, setStreamError] = useState<string | null>(null);

	const isDone = doneEvent !== null || streamError !== null;
	const abortRef = useRef<AbortController | null>(null);
	const pageStatusesRef = useRef<PageStatus[]>([]);

	useEffect(() => {
		const controller = new AbortController();
		abortRef.current = controller;

		async function startStream() {
			const formData = new FormData();
			formData.append('file', file);

			let response: Response;
			try {
				response = await fetch(`${BACKEND_URL}/manifests/stream`, {
					method: 'POST',
					body: formData,
					signal: controller.signal,
				});
			} catch (err) {
				if ((err as Error).name === 'AbortError') return;
				setStreamError('Could not connect to the server. Please try again.');
				return;
			}

			if (!response.ok) {
				const text = await response.text();
				setStreamError(`Server error: ${text}`);
				return;
			}

			const reader = response.body?.getReader();
			if (!reader) {
				setStreamError('Browser does not support streaming responses.');
				return;
			}

			const decoder = new TextDecoder();
			let buffer = '';

			try {
				while (true) {
					const { done, value } = await reader.read();
					if (done) break;

					buffer += decoder.decode(value, { stream: true });

					const parts = buffer.split('\n\n');
					buffer = parts.pop() ?? '';

					for (const part of parts) {
						const trimmed = part.trim();
						if (!trimmed) continue;

						if (trimmed.startsWith(':')) {
							// Heartbeat ping — connection is alive but no event yet.
							// Seed page 1 as "processing" so the UI shows activity.
							if ((pageStatusesRef.current ?? []).length === 0) {
								markPageProcessing(1);
							}
							continue;
						}

						handleSSEEvent(trimmed);
					}
				}
			} catch (err) {
				if ((err as Error).name === 'AbortError') return;
				// Connection dropped mid-stream (e.g. Ollama crashed, network blip)
				setStreamError('Connection lost mid-stream. The server may have crashed. Please try again.');
			} finally {
				reader.releaseLock();
			}
		}

		startStream().then();

		return () => {
			controller.abort();
		};
	}, [file]);

	function markPageProcessing(pageNumber: number) {
		setPageStatuses((prev) => {
			if (prev.some((s) => s.pageNumber === pageNumber && s.status !== 'processing')) {
				return prev;
			}
			const next = [
				...prev.filter((s) => s.pageNumber !== pageNumber),
				{ pageNumber, status: 'processing' as const },
			];
			pageStatusesRef.current = next;
			return next;
		});
	}

	function handleSSEEvent(raw: string) {
		const lines = raw.split('\n');
		const eventLine = lines.find((l) => l.startsWith('event:'));
		const dataLine = lines.find((l) => l.startsWith('data:'));

		if (!eventLine || !dataLine) return;

		const eventName = eventLine.replace('event:', '').trim();
		const jsonStr = dataLine.replace('data:', '').trim();

		let event: SSEEvent;
		try {
			event = JSON.parse(jsonStr) as SSEEvent;
		} catch {
			console.error('Failed to parse SSE JSON:', jsonStr);
			return;
		}

		// Grab total_pages from the first event that carries it
		if ('total_pages' in event && event.total_pages) {
			setTotalPages((prev) => prev ?? event.total_pages);
		}

		switch (eventName) {
			case 'page': {
				const pageEvent = event as SSEPageEvent;
				const pageNumber = pageEvent.data.page_number;

				setPages((prev) => [...prev, pageEvent.data]);
				setPageStatuses((prev) => [
					...prev.filter((s) => s.pageNumber !== pageNumber),
					{ pageNumber, status: 'done' },
				]);

				// Mark the next page as processing immediately so the timeline
				// shows activity instead of silence during the next long wait
				if (pageEvent.total_pages && pageNumber < pageEvent.total_pages) {
					markPageProcessing(pageNumber + 1);
				}
				break;
			}

			case 'error': {
				const errorEvent = event as SSEErrorEvent;
				const pageNumber = errorEvent.page_number;

				setPageStatuses((prev) => [
					...prev.filter((s) => s.pageNumber !== pageNumber),
					{ pageNumber, status: 'error', message: errorEvent.message },
				]);

				// Same — mark the next page so the timeline stays alive
				if (errorEvent.total_pages && pageNumber < errorEvent.total_pages) {
					markPageProcessing(pageNumber + 1);
				}
				break;
			}

			case 'done': {
				setDoneEvent(event as SSEDoneEvent);
				break;
			}
		}
	}

	const completedCount = pageStatuses.filter(
		(s) => s.status === 'done' || s.status === 'error'
	).length;

	const progressValue = totalPages
		? Math.round((completedCount / totalPages) * 100)
		: 0;

	// Mark page 1 as processing as soon as we know we're connected
	// (before any SSE event arrives)
	const hasStarted = pageStatuses.length > 0 || totalPages !== null;

	if (doneEvent && pages.length > 0) {
		return <ManifestReview pages={pages} doneEvent={doneEvent} onReset={onReset} />;
	}

	return (
		<Stack>
			<Stack gap={0}>
				<Text size="xl" fw={600}>Processing Manifest</Text>
				<Text size="md" c="dimmed">
					Extracting data from each page. Results will appear as each page is processed.
				</Text>
			</Stack>

			{/* Fatal stream error */}
			{streamError && (
				<Alert color="red" icon={<XCircleIcon size={20} />} title="Connection failed">
					{streamError}
					<Button
						mt="sm"
						size="xs"
						variant="light"
						color="red"
						leftSection={<ArrowCounterClockwiseIcon size={14} />}
						onClick={onReset}
					>
						Try again
					</Button>
				</Alert>
			)}

			{/* Progress bar */}
			{!streamError && (
				<Stack gap="xs">
					<Group justify="space-between">
						<Text size="sm" c="dimmed">
							{totalPages
								? `${completedCount} of ${totalPages} pages processed`
								: pageStatuses.length > 0
									? 'Processing page 1…'
									: 'Connecting…'}
						</Text>
						{!isDone && <Loader size="xs" />}
					</Group>
					<Progress value={progressValue} animated={!isDone} size="sm" />
				</Stack>
			)}

			{/* Timeline — seeded with page 1 as soon as we connect */}
			{(hasStarted || pageStatuses.length > 0) && (
				<Timeline active={completedCount - 1} bulletSize={24} lineWidth={2} c={"green"}>
					{/* Show page 1 as processing before any events arrive */}
					{pageStatuses.length === 0 && !streamError && (
						<Timeline.Item
							bullet={<Loader size={12} />}
							title={
								<Group gap="xs">
									<Text size="sm" fw={500}>Page 1</Text>
									<Badge size="xs" color="gray">processing</Badge>
								</Group>
							}
						/>
					)}

					{[...pageStatuses]
					.sort((a, b) => a.pageNumber - b.pageNumber)
					.map((status) => (
						<Timeline.Item
							key={status.pageNumber}
							bullet={
								status.status === 'done' ? (
									<ThemeIcon size={20} radius="xl" color="teal" variant="filled">
										<CheckCircleIcon size={12} />
									</ThemeIcon>
								) : status.status === 'error' ? (
									<ThemeIcon size={20} radius="xl" color="red" variant="filled">
										<XCircleIcon size={12} />
									</ThemeIcon>
								) : (
									<Loader size={12} />
								)
							}
							title={
								<Group gap="xs">
									<Text size="sm" fw={500}>Page {status.pageNumber}</Text>
									<Badge
										size="xs"
										color={
											status.status === 'done'
												? 'teal'
												: status.status === 'error'
													? 'red'
													: 'gray'
										}
									>
										{status.status}
									</Badge>
								</Group>
							}
						>
							{status.status === 'error' && (
								<Text size="xs" c="red">{status.message}</Text>
							)}
						</Timeline.Item>
					))}
				</Timeline>
			)}

			<Divider />

			<Button
				variant="subtle"
				color="gray"
				size="xs"
				leftSection={<ArrowCounterClockwiseIcon size={14} />}
				onClick={onReset}
				disabled={!isDone}
				style={{ alignSelf: 'flex-start' }}
			>
				Start over
			</Button>
		</Stack>
	);
}