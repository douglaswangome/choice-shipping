import {
	Badge,
	Box,
	Card,
	Divider,
	Group,
	Paper,
	RingProgress,
	SimpleGrid,
	Skeleton,
	Stack,
	Text,
	ThemeIcon,
	Title,
	useMantineTheme,
} from '@mantine/core';
import { BarChart, DonutChart } from '@mantine/charts';
import {
	ChartBarIcon,
	FileTextIcon,
	PackageIcon,
	TruckIcon,
	UsersIcon,
	ArrowUpRightIcon,
	ArrowDownLeftIcon,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { type ReactNode, useMemo } from 'react';
import { fetchDeliveryNoteStats, fetchManifestStats, fetchPartyStats } from '@/domains/dashboard/operations.ts';
import type { Manifest } from '@/domains/manifest/model.ts';
import type { DeliveryNoteResponse } from '@/domains/delivery_note/model.ts';
import { useTableState } from '@/hooks/use-table-state.ts';
import { route } from '@/domains/dashboard/routes';
import { CreatedAtFilter } from '@/components/CustomFilter/CreatedAt.tsx';

// ─── Build chart data ──────────────────────────────────────────────────────────
function buildBarData(
	manifests: Manifest[],
	deliveryNotes: DeliveryNoteResponse[],
	from: string,
	to: string,
) {
	const diffDays = dayjs(to).diff(dayjs(from), 'day') + 1;
	const fmt = diffDays <= 31 ? 'DD MMM' : 'MMM YYYY';
	const bucket = (date: string) => dayjs(date).format(fmt);

	const map: Record<string, { date: string; Manifests: number; 'Delivery Notes': number }> = {};

	for (const m of manifests) {
		const key = bucket(m.date ?? dayjs().format('YYYY-MM-DD'));
		if (!map[key]) map[key] = { date: key, Manifests: 0, 'Delivery Notes': 0 };
		map[key].Manifests += 1;
	}
	for (const d of deliveryNotes) {
		const key = bucket(d.delivered_at ?? d.created_at);
		if (!map[key]) map[key] = { date: key, Manifests: 0, 'Delivery Notes': 0 };
		map[key]['Delivery Notes'] += 1;
	}

	return Object.values(map).sort((a, b) =>
		dayjs(a.date, fmt).isAfter(dayjs(b.date, fmt)) ? 1 : -1,
	);
}

// ─── Stat card ─────────────────────────────────────────────────────────────────
type StatCardProps = {
	label: string;
	value: number | string;
	icon: ReactNode;
	color: string;
	loading: boolean;
	sub?: string;
};

function StatCard({ label, value, icon, color, loading, sub }: StatCardProps) {
	return (
		<Card withBorder radius="md" p="lg" style={{ position: 'relative', overflow: 'hidden' }}>
			<Group justify="space-between" align="flex-start">
				<Stack gap={4}>
					<Text size="xs" tt="uppercase" fw={700} c="dimmed" style={{ letterSpacing: '0.06em' }}>
						{label}
					</Text>
					{loading ? (
						<Skeleton h={36} w={80} radius="sm" />
					) : (
						<Title order={2} fw={800}>{value}</Title>
					)}
					{sub && !loading && (
						<Text size="xs" c="dimmed">{sub}</Text>
					)}
				</Stack>
				<ThemeIcon size={48} radius="xl" color={color}>
					{icon}
				</ThemeIcon>
			</Group>
		</Card>
	);
}

// ─── Main Dashboard ─────────────────────────────────────────────────────────────
export function DashboardPage() {
	const theme = useMantineTheme();
	const { state, setCreatedAt } = useTableState(route);

	const [from, to] = useMemo<[string, string]>(() => {
		if (typeof state.created_at === 'string' && state.created_at.includes(',')) {
			const [f, t] = state.created_at.split(',');
			if (f && t) return [f, t];
		}
		return [
			dayjs().startOf('month').format('YYYY-MM-DD'),
			dayjs().endOf('month').format('YYYY-MM-DD'),
		];
	}, [state.created_at]);

	const rangeLabel = `${dayjs(from).format('DD MMM YYYY')} → ${dayjs(to).format('DD MMM YYYY')}`;

	// ── Queries ───────────────────────────────────────────────────────────────
	const manifestQuery = useQuery({
		queryKey: ['dashboard-manifests', { from, to }],
		queryFn: () => fetchManifestStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const deliveryQuery = useQuery({
		queryKey: ['dashboard-delivery-notes', { from, to }],
		queryFn: () => fetchDeliveryNoteStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const partyQuery = useQuery({
		queryKey: ['dashboard-parties', { from, to }],
		queryFn: () => fetchPartyStats({ from, to }),
		staleTime: 1000 * 60 * 2,
	});

	const isLoading = manifestQuery.isLoading || deliveryQuery.isLoading || partyQuery.isLoading;

	// ── Derived stats ─────────────────────────────────────────────────────────
	const manifests     = manifestQuery.data?.content ?? [];
	const deliveryNotes = deliveryQuery.data?.content ?? [];
	const parties       = partyQuery.data?.content    ?? [];

	const totalManifests     = manifestQuery.data?.total.items ?? 0;
	const totalDeliveryNotes = deliveryQuery.data?.total.items ?? 0;
	const totalParties       = partyQuery.data?.total.items    ?? 0;

	const delivered   = totalDeliveryNotes;
	const remaining   = Math.max(0, totalManifests - delivered);
	const deliveryPct = totalManifests > 0 ? Math.round((delivered / totalManifests) * 100) : 0;

	const newShippers   = parties.filter((p) => p.is_shipper).length;
	const newConsignees = parties.filter((p) => p.is_consignee).length;

	// ── Chart data ────────────────────────────────────────────────────────────
	const barData = useMemo(
		() => buildBarData(manifests, deliveryNotes, from, to),
		[manifests, deliveryNotes, from, to],
	);

	const donutData = [
		{ name: 'Delivered', value: delivered, color: theme.colors.pink[6] },
		{ name: 'Remaining', value: remaining, color: theme.colors.gray[5] },
	];

	return (
		<Stack p="lg" gap="xl">
			{/* ── Header ──────────────────────────────────────────────────────────── */}
			<Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
				<Stack gap={2}>
					<Title order={2} fw={700}>Dashboard</Title>
					<Text c="dimmed" size="sm">
						Shipping overview · <Text span fw={600} c="pink">{rangeLabel}</Text>
					</Text>
				</Stack>

				<CreatedAtFilter
					label="Filter by date range"
					from={from}
					to={to}
					setCreatedAt={setCreatedAt}
				/>
			</Group>

			<Divider />

			{/* ── KPI cards ───────────────────────────────────────────────────────── */}
			<SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing="md">
				<StatCard
					label="Manifests"
					value={totalManifests}
					icon={<FileTextIcon size={24} />}
					color="pink"
					loading={isLoading}
					sub="in selected period"
				/>
				<StatCard
					label="Delivery Notes"
					value={totalDeliveryNotes}
					icon={<PackageIcon size={24} />}
					color="violet"
					loading={isLoading}
					sub="deliveries recorded"
				/>
				<StatCard
					label="Delivered"
					value={delivered}
					icon={<TruckIcon size={24} />}
					color="teal"
					loading={isLoading}
					sub={`${deliveryPct}% completion rate`}
				/>
				<StatCard
					label="Remaining"
					value={remaining}
					icon={<ChartBarIcon size={24} />}
					color="orange"
					loading={isLoading}
					sub={remaining === 0 ? 'All delivered 🎉' : 'awaiting delivery'}
				/>
			</SimpleGrid>

			{/* ── Parties Summary ──────────────────────────────────────────────────── */}
			<SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
				<StatCard
					label="New Parties"
					value={totalParties}
					icon={<UsersIcon size={24} />}
					color="indigo"
					loading={isLoading}
					sub="added in period"
				/>
				<StatCard
					label="New Shippers"
					value={newShippers}
					icon={<ArrowUpRightIcon size={24} />}
					color="cyan"
					loading={isLoading}
					sub="added in period"
				/>
				<StatCard
					label="New Consignees"
					value={newConsignees}
					icon={<ArrowDownLeftIcon size={24} />}
					color="grape"
					loading={isLoading}
					sub="added in period"
				/>
			</SimpleGrid>

			{/* ── Charts row ───────────────────────────────────────────────────────── */}
			<SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" style={{ alignItems: 'stretch' }}>
				{/* Bar chart */}
				<Paper withBorder radius="md" p="lg" style={{ gridColumn: 'span 2' }}>
					<Group justify="space-between" mb="md">
						<Stack gap={2}>
							<Text fw={700} size="sm">Activity Over Period</Text>
							<Text size="xs" c="dimmed">Manifests and delivery notes per date bucket</Text>
						</Stack>
						<Group gap={8}>
							<Badge color="pink"   size="sm">Manifests</Badge>
							<Badge color="violet" size="sm">Delivery Notes</Badge>
						</Group>
					</Group>
					{isLoading ? (
						<Skeleton h={260} radius="md" />
					) : barData.length === 0 ? (
						<Stack align="center" justify="center" h={260} gap="xs">
							<ThemeIcon size={56} radius="xl" color="gray" variant="light">
								<ChartBarIcon size={28} />
							</ThemeIcon>
							<Text c="dimmed" size="sm">No data for the selected period</Text>
						</Stack>
					) : (
						<BarChart
							h={260}
							data={barData}
							dataKey="date"
							series={[
								{ name: 'Manifests',      color: 'pink.6'   },
								{ name: 'Delivery Notes', color: 'violet.6' },
							]}
							tickLine="y"
							gridAxis="y"
							withLegend={false}
							withTooltip
							barProps={{ radius: [4, 4, 0, 0] }}
						/>
					)}
				</Paper>

				{/* Donut chart */}
				<Paper withBorder radius="md" p="lg">
					<Stack gap={2} mb="md">
						<Text fw={700} size="sm">Delivery Completion</Text>
						<Text size="xs" c="dimmed">What's been delivered vs remaining</Text>
					</Stack>
					{isLoading ? (
						<Skeleton h={260} radius="md" />
					) : totalManifests === 0 ? (
						<Stack align="center" justify="center" h={260} gap="xs">
							<ThemeIcon size={56} radius="xl" color="gray" variant="light">
								<TruckIcon size={28} />
							</ThemeIcon>
							<Text c="dimmed" size="sm">No manifests in this period</Text>
						</Stack>
					) : (
						<Stack align="center" gap="md">
							<Box pos="relative">
								<DonutChart
									data={donutData}
									size={190}
									thickness={28}
									withTooltip
									tooltipDataSource="segment"
								/>
								<Stack
									pos="absolute"
									top="50%"
									left="50%"
									style={{ transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}
									gap={0}
								>
									<Text fw={800} size="xl" lh={1}>{deliveryPct}%</Text>
									<Text size="xs" c="dimmed">done</Text>
								</Stack>
							</Box>
							<SimpleGrid cols={2} spacing="xs" w="100%">
								{donutData.map((d) => (
									<Paper key={d.name} withBorder radius="sm" p="xs">
										<Group gap={6} wrap="nowrap">
											<Box w={10} h={10} style={{ borderRadius: '50%', background: d.color, flexShrink: 0 }} />
											<Stack gap={0}>
												<Text size="xs" c="dimmed">{d.name}</Text>
												<Text fw={700} size="sm">{d.value}</Text>
											</Stack>
										</Group>
									</Paper>
								))}
							</SimpleGrid>
						</Stack>
					)}
				</Paper>
			</SimpleGrid>

			{/* ── Summary strip ───────────────────────────────────────────────────── */}
			{!isLoading && totalManifests > 0 && (
				<Paper withBorder radius="md" p="md">
					<Group justify="space-between" wrap="wrap" gap="sm">
						<Text size="sm" c="dimmed">
							Period: <Text span fw={600} c="var(--mantine-color-text)">{rangeLabel}</Text>
						</Text>
						<Group gap="xs">
							<RingProgress
								size={32}
								thickness={4}
								sections={[{ value: deliveryPct, color: 'pink' }]}
							/>
							<Text size="sm">
								<Text span fw={700}>{deliveryPct}%</Text> of manifests have a delivery note
							</Text>
						</Group>
					</Group>
				</Paper>
			)}
		</Stack>
	);
}