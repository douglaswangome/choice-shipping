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
import { type ReactNode, useMemo } from 'react';
import { useTableState } from '@/hooks/use-table-state.ts';
import { route } from '@/domains/dashboard/routes';
import { CreatedAtFilter } from '@/components/CustomFilter/CreatedAt.tsx';
import { useDashboardStats } from '@/domains/dashboard/hooks/use-dashboard-stats.ts';
import dayjs from 'dayjs';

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

	const {
		isLoading,
		totalManifests,
		totalDeliveryNotes,
		totalParties,
		totalGoods,
		delivered,
		totalQuantity,
		remaining,
		deliveryPct,
		newShippers,
		newConsignees,
		barData,
	} = useDashboardStats(from, to);

	const donutData = [
		{ name: 'Delivered', value: delivered, color: theme.colors.pink[6] },
		{ name: 'Remaining', value: remaining, color: theme.colors.gray[5] },
	];

	return (
		<Stack p="lg" gap="xl">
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

			<SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing="md">
				<StatCard label="Manifests"      value={totalManifests}     icon={<FileTextIcon size={24} />} color="pink"   loading={isLoading} sub="in selected period" />
				<StatCard label="Delivery Notes" value={totalDeliveryNotes} icon={<PackageIcon size={24} />}  color="violet" loading={isLoading} sub="deliveries recorded" />
				<StatCard label="Delivered"      value={delivered}          icon={<TruckIcon size={24} />}    color="teal"   loading={isLoading} sub={`${deliveryPct}% of goods delivered`} />
				<StatCard label="Remaining"      value={remaining}          icon={<ChartBarIcon size={24} />} color="orange" loading={isLoading} sub={remaining === 0 ? 'All goods delivered 🎉' : 'goods awaiting delivery'} />
			</SimpleGrid>

			<SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
				<StatCard label="New Parties"    value={totalParties}    icon={<UsersIcon size={24} />}         color="indigo" loading={isLoading} sub="added in period" />
				<StatCard label="New Shippers"   value={newShippers}    icon={<ArrowUpRightIcon size={24} />}  color="cyan"   loading={isLoading} sub="added in period" />
				<StatCard label="New Consignees" value={newConsignees}  icon={<ArrowDownLeftIcon size={24} />} color="grape"  loading={isLoading} sub="added in period" />
			</SimpleGrid>

			<SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" style={{ alignItems: 'stretch' }}>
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
						<Skeleton h={300} radius="md" />
					) : barData.length === 0 ? (
						<Stack align="center" justify="center" h={300} gap="xs">
							<ThemeIcon size={56} radius="xl" color="gray" variant="light">
								<ChartBarIcon size={28} />
							</ThemeIcon>
							<Text c="dimmed" size="sm">No data for the selected period</Text>
						</Stack>
					) : (
						<BarChart
							h={300}
							data={barData}
							dataKey="date"
							type="default"
							series={[
								{ name: 'Manifests',      color: 'pink.5'   },
								{ name: 'Delivery Notes', color: 'violet.5' },
							]}
							tickLine="xy"
							gridAxis="xy"
							withLegend={false}
							withTooltip
							barProps={{ radius: [4, 4, 0, 0], maxBarSize: 40 }}
						/>
					)}
				</Paper>

				<Paper withBorder radius="md" p="lg">
					<Stack gap={2} mb="md">
						<Text fw={700} size="sm">Delivery Completion</Text>
						<Text size="xs" c="dimmed">What's been delivered vs remaining</Text>
					</Stack>
					{isLoading ? (
						<Skeleton h={260} radius="md" />
					) : totalQuantity === 0 ? (
						<Stack align="center" justify="center" h={260} gap="xs">
							<ThemeIcon size={56} radius="xl" color="gray" variant="light">
								<TruckIcon size={28} />
							</ThemeIcon>
							<Text c="dimmed" size="sm">No goods to deliver in this period</Text>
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

			{!isLoading && totalGoods > 0 && (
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
								<Text span fw={700}>{deliveryPct}%</Text> of goods have been delivered
							</Text>
						</Group>
					</Group>
				</Paper>
			)}
		</Stack>
	);
}