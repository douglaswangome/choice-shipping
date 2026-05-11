import { useState } from 'react';
import {
	Accordion,
	Alert,
	Badge,
	Button,
	Card,
	Divider,
	Group,
	NumberFormatter,
	ScrollArea, SimpleGrid,
	Stack,
	Table,
	Text,
	ThemeIcon,
} from '@mantine/core';
import {
	ArrowCounterClockwiseIcon,
	CheckCircleIcon, FilesIcon,
	PackageIcon,
	WarningCircleIcon,
} from '@phosphor-icons/react';
import type {
	ExtractedManifestItem, ManifestHeader,
	ManifestPageData,
	SSEDoneEvent,
} from '@/domains/manifest/model.ts';
import { useCreateManifest } from '@/domains/manifest/mutations.ts';
import { queryClient } from '@/shared/lib/queryClient.ts';
import { useNavigate } from '@tanstack/react-router';

type ManifestReviewProps = {
	pages: ManifestPageData[];
	doneEvent: SSEDoneEvent;
	onReset: () => void;
}

export function ManifestReview({ pages, doneEvent, onReset }: ManifestReviewProps) {
	const navigate = useNavigate();
	const createManifest = useCreateManifest();
	const [submitting, setSubmitting] = useState(false);
	const [submitted, setSubmitted] = useState(false);

	const header = pages.find((p) => p.header !== null)?.header ?? {} as ManifestHeader;

	const allItems: ExtractedManifestItem[] = pages.flatMap((p) => p.items);

	async function handleSubmit() {
		setSubmitting(true);

		createManifest.mutate(
			{ header , items: allItems },
			{
				onSuccess: () => {
					setSubmitted(true)
					queryClient.invalidateQueries()
				},
				onSettled: () => setSubmitting(false) }
		)
	}

	if (submitted) {
		return (
			<Stack align="center" py="xl">
				<ThemeIcon size={64} radius="xl" color="teal" variant="light">
					<CheckCircleIcon size={40} />
				</ThemeIcon>
				<Stack gap={4} align="center">
					<Text size="xl" fw={600}>Manifest Submitted</Text>
					<Text size="md" c="dimmed">
						{allItems.length} item{allItems.length !== 1 ? 's' : ''} have been saved to the database.
					</Text>
				</Stack>
				<SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
					<Button
						variant="light"
						leftSection={<ArrowCounterClockwiseIcon size={16} />}
						onClick={onReset}
					>
						Upload another manifest
					</Button>
					<Button
						variant={"default"}
						leftSection={<FilesIcon size={16} />}
						onClick={() => navigate({ to: "/manifests" }) }
					>
						Back to Manifests
					</Button>
				</SimpleGrid>
			</Stack>
		);
	}

	return (
		<Stack>
			<Group justify="space-between" align="flex-start">
				<Stack gap={0}>
					<Text size="xl" fw={600}>Review Extracted Data</Text>
					<Text size="md" c="dimmed">
						Verify the extracted information before submitting.
					</Text>
				</Stack>
				<Button
					variant="subtle"
					color="gray"
					size="xs"
					leftSection={<ArrowCounterClockwiseIcon size={14} />}
					onClick={onReset}
				>
					Start over
				</Button>
			</Group>

			{doneEvent.skipped_pages > 0 && (
				<Alert
					color="yellow"
					icon={<WarningCircleIcon size={20} />}
					title="Some pages were skipped"
				>
					{doneEvent.skipped_pages} of {doneEvent.total_pages} pages could not be
					processed. The data below reflects only the pages that were successfully
					extracted. Review carefully before submitting.
				</Alert>
			)}

			{header && (
				<Card withBorder radius="md" padding="md">
					<Stack gap="xs">
						<Text size="sm" fw={500} c="dimmed" tt="uppercase">Manifest Details</Text>
						<Divider />
						<Group gap="xl">
							<Stack gap={2}>
								<Text size="xs" c="dimmed">Name</Text>
								<Text size="sm" fw={600}>{header.name}</Text>
							</Stack>
							<Stack gap={2}>
								<Text size="xs" c="dimmed">Date</Text>
								<Text size="sm" fw={600}>{header.date}</Text>
							</Stack>
							<Stack gap={2}>
								<Text size="xs" c="dimmed">Type</Text>
								<Badge color={header.groupage ? 'blue' : 'gray'} variant="light">
									{header.groupage ? 'Groupage' : 'Standard'}
								</Badge>
							</Stack>
							<Stack gap={2}>
								<Text size="xs" c="dimmed">CBM</Text>
								<Text size="sm" fw={600}>{header.cbm}</Text>
							</Stack>
							<Stack gap={2}>
								<Text size="xs" c="dimmed">Weight</Text>
								<Text size="sm" fw={600}>
									<NumberFormatter
										value={header.weight}
										thousandSeparator={","}
										decimalScale={2}
									/>
								</Text>
							</Stack>
							<Stack gap={2}>
								<Text size="xs" c="dimmed">Amount</Text>
								<Text size="sm" fw={600}>
									<NumberFormatter
										value={header.amount}
										thousandSeparator={","}
										decimalScale={2}
									/>
								</Text>
							</Stack>
							{header.remarks && (
								<Stack gap={2}>
									<Text size="xs" c="dimmed">Remarks</Text>
									<Text size="sm">{header.remarks}</Text>
								</Stack>
							)}
						</Group>
					</Stack>
				</Card>
			)}

			{/* ── Items summary bar ───────────────────────────────────────────── */}
			<Group>
				<ThemeIcon variant="light" color="blue">
					<PackageIcon size={16} />
				</ThemeIcon>
				<Text size="sm" fw={500}>
					{allItems.length} item{allItems.length !== 1 ? 's' : ''} extracted
					across {doneEvent.processed_pages} page{doneEvent.processed_pages !== 1 ? 's' : ''}
				</Text>
			</Group>

			<Accordion variant="separated" radius="md">
				{allItems.map((item, index) => (
					<Accordion.Item key={`${item.hbl}-${index}`} value={`item-${index}`}>
						<Accordion.Control>
							<Group gap="md">
								<Badge variant="light" color="blue" size="sm">
									HBL: {item.hbl || '—'}
								</Badge>
								<Text size="sm" fw={500}>{item.marks || '—'}</Text>
								<Badge variant="light" color="gray" size="xs">
									{item.goods.length} good{item.goods.length !== 1 ? 's' : ''}
								</Badge>
							</Group>
						</Accordion.Control>
						<Accordion.Panel>
							<Stack gap="md">

								<Group grow align="flex-start">
									<Card withBorder radius="sm" padding="sm">
										<Stack gap={4}>
											<Text size="xs" c="dimmed" tt="uppercase" fw={500}>Shipper</Text>
											<Text size="sm" fw={600}>{item.shipper.name || '—'}</Text>
											{item.shipper.contact && (
												<Text size="xs" c="dimmed">{item.shipper.contact}</Text>
											)}
										</Stack>
									</Card>
									<Card withBorder radius="sm" padding="sm">
										<Stack gap={4}>
											<Text size="xs" c="dimmed" tt="uppercase" fw={500}>Consignee</Text>
											<Text size="sm" fw={600}>{item.consignee.name || '—'}</Text>
											{item.consignee.contact && (
												<Text size="xs" c="dimmed">{item.consignee.contact}</Text>
											)}
										</Stack>
									</Card>
								</Group>

								<Group grow align="flex-start">
									<Card withBorder radius="sm" padding="sm">
										<Stack gap={4}>
											<Text size="xs" c="dimmed" tt="uppercase" fw={500}>Destination</Text>
											<Text size="sm" fw={600}>
												{[item.destination_port.city, item.destination_port.country]
												.filter(Boolean)
												.join(', ') || '—'}
											</Text>
										</Stack>
									</Card>
									<Card withBorder radius="sm" padding="sm">
										<Stack gap={4}>
											<Text size="xs" c="dimmed" tt="uppercase" fw={500}>Shipping Orders</Text>
											{item.shipping_orders.length > 0 ? (
												<Group gap="xs">
													{item.shipping_orders.map((so, i) => (
														<Badge key={i} size="xs" variant="outline">{so}</Badge>
													))}
												</Group>
											) : (
												<Text size="sm" c="dimmed">None</Text>
											)}
										</Stack>
									</Card>
								</Group>

								{/* ── Quantities / Weight / CBM / Amounts ─────────────── */}
								<Card withBorder radius="sm" padding="sm">
									<Group grow>
										{[
											{ label: 'Packages', value: item.quantity },
											{ label: 'CBM', value: item.cbm },
											{ label: 'Weight (KGS)', value: item.weight },
											{ label: 'Amount (KSH)', value: item.amount.toLocaleString() },
											{ label: 'Deposit (KSH)', value: item.deposit.toLocaleString() },
										].map(({ label, value }) => (
											<Stack key={label} gap={2} align="center">
												<Text size="xs" c="dimmed">{label}</Text>
												<Text size="sm" fw={600}>{value}</Text>
											</Stack>
										))}
										<Stack gap={2} align="center">
											<Text size="xs" c="dimmed">Delivery</Text>
											<Badge
												size="sm"
												color={item.need_delivery ? 'orange' : 'gray'}
												variant="light"
											>
												{item.need_delivery ? 'Required' : 'Not required'}
											</Badge>
										</Stack>
									</Group>
								</Card>

								<Stack gap="xs">
									<Text size="xs" c="dimmed" tt="uppercase" fw={500}>Goods Description</Text>
									<ScrollArea>
										<Table striped highlightOnHover withTableBorder withColumnBorders>
											<Table.Thead>
												<Table.Tr>
													<Table.Th>Description</Table.Th>
													<Table.Th>Quantity</Table.Th>
													<Table.Th>Unit</Table.Th>
												</Table.Tr>
											</Table.Thead>
											<Table.Tbody>
												{item.goods.length > 0 ? (
													item.goods.map((good, gi) => (
														<Table.Tr key={gi}>
															<Table.Td>{good.name}</Table.Td>
															<Table.Td>{good.quantity}</Table.Td>
															<Table.Td>
																<Badge size="xs" variant="outline">{good.unit_of_measure}</Badge>
															</Table.Td>
														</Table.Tr>
													))
												) : (
													<Table.Tr>
														<Table.Td colSpan={3}>
															<Text size="sm" c="dimmed" ta="center">No goods listed</Text>
														</Table.Td>
													</Table.Tr>
												)}
											</Table.Tbody>
										</Table>
									</ScrollArea>
								</Stack>

								{item.remarks && (
									<Alert color="gray" variant="light" icon={<WarningCircleIcon size={16} />}>
										<Text size="sm">{item.remarks}</Text>
									</Alert>
								)}
							</Stack>
						</Accordion.Panel>
					</Accordion.Item>
				))}
			</Accordion>

			<Divider />
			<Group justify="flex-end">
				<Button
					variant="subtle"
					color="gray"
					onClick={onReset}
					disabled={submitting}
				>
					Cancel
				</Button>
				<Button
					color="blue"
					loading={submitting}
					onClick={handleSubmit}
					// onClick={() => console.log({ header, allItems})}
					leftSection={<CheckCircleIcon size={16} />}
					disabled={allItems.length === 0}
				>
					Submit {allItems.length} item{allItems.length !== 1 ? 's' : ''}
				</Button>
			</Group>
		</Stack>
	);
}