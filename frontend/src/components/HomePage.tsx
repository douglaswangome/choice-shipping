import { Group, Skeleton, Stack, Title, } from "@mantine/core"
import { type AnyRoute } from "@tanstack/react-router"
import { DataTable } from "@/components/CustomTable/DataTable.tsx"
import type { Table as TanStackTable } from "@tanstack/react-table"
import type { TableBottom } from "@/shared/lib/tableBottom.ts"
import type { TableFilterRecord } from "@/hooks/use-filters.ts"
import type { ReactNode } from "react"

type HomePageInfo = {
	title: string;
	description: string;
}

type SearchProps = {
	q: string;
	handleSearch: (q: string) => void;
}

type FilterProps = {
	value: TableFilterRecord;
	children: ReactNode;
}

type Props<T, TRoute extends AnyRoute> = {
	info: HomePageInfo;
	table: TanStackTable<T>;
	bottom: TableBottom;
	loading: boolean;
	search: SearchProps;
	filters: FilterProps;
	onExport: (ids: string[], filters: TableFilterRecord, subtitle: string) => void;
	subtitle: string;
	routes: TRoute;
	addButton?: ReactNode;
}

export function HomePage<T, TRoute extends AnyRoute>({
	info,
	table,
	bottom,
	loading,
	search,
	filters,
	onExport,
	subtitle,
	routes,
	addButton,
}: Props<T, TRoute>) {
	// const selectedRows = table.getSelectedRowModel().rows
	return (
			<Stack p="md">
				<Group justify="space-between" align="flex-start">
					<Stack gap={0}>
						{loading ? (
							<>
								<Skeleton h={36} w={240} radius="sm"/>
								<Skeleton h={20} w={340} radius="sm"/>
							</>
						) : (
							<>
								<Title order={2} fw="normal">{info.title}</Title>
								<Title order={6}>{info.description}</Title>
							</>
						)}
					</Stack>
					<Group>
						{loading ? (
							<Skeleton h={36} w={140} radius="sm" />
						) : addButton ? (
							addButton
						) : null}
					</Group>
				</Group>

				<DataTable<T, TRoute>
					subtitle={subtitle}
					table={table}
					bottom={bottom}
					isLoading={loading}
					search={search}
					onExport={(ids, activeFilters) =>
						onExport(ids, activeFilters, subtitle)
					}
					filters={filters}
					routes={routes}
				/>
			</Stack>
	)
}