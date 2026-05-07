import {
	Box,
	Button,
	Checkbox,
	Group, Indicator,
	Input,
	Menu,
	NumberInput,
	Pagination,
	Popover,
	ScrollArea,
	Skeleton,
	Stack,
	Table,
} from "@mantine/core";
import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
import {
	CaretUpDownIcon,
	CaretUpIcon,
	ColumnsIcon,
	FileArrowDownIcon,
	FunnelIcon,
	FunnelXIcon,
	MagnifyingGlassIcon,
} from '@phosphor-icons/react';
import { useDebouncedValue } from "@mantine/hooks";
import { type ReactNode, useEffect, useState } from "react";
import type { TableBottom } from "@/shared/lib/tableBottom.ts";
import { toast } from "sonner";
import { type TableFilterRecord, useFilters } from "@/hooks/use-filters.ts";
import type { AnyRoute } from "@tanstack/react-router";
import { DEFAULT_PAGE, DEFAULT_SIZE } from '@/hooks/use-table-state.ts';

type Props<T, U extends AnyRoute> = {
	subtitle: string;
	table: TanStackTable<T>;
	bottom: TableBottom;
	isLoading?: boolean;
	search: {
		q: string;
		handleSearch: (q: string) => void;
	};
	filters: {
		value: TableFilterRecord,
		children: ReactNode
	};
	onExport: (ids: string[], filters: TableFilterRecord, subtitle: string) => void;
	routes: U;
}

export function DataTable<T, U extends AnyRoute>({
	subtitle,
	table,
	bottom,
	isLoading = false,
	search: s,
	filters: f,
	onExport,
	routes
}: Props<T, U>) {
	const [search, setSearch] = useState(s.q);
	const [localSize, setLocalSize] = useState(bottom.state.size);
	const { setFilters } = useFilters(routes)

	useEffect(() => {
		setSearch(s.q);
	}, [s.q]);
	const [debouncedSearch] = useDebouncedValue(search, 400)
	useEffect(() => {
		if (debouncedSearch !== s.q) {
			s.handleSearch(debouncedSearch);
		}
	}, [debouncedSearch])

	useEffect(() => {
		setLocalSize(bottom.state.size);
	}, [bottom.state.size]);
	const [debouncedSize] = useDebouncedValue(localSize, 400)
	useEffect(() => {
		if (debouncedSize !== bottom.state.size) {
			bottom.setSize(debouncedSize);
		}
	}, [debouncedSize])

	function hasFilters() {
		const hasCustomFilters = Object.entries(f.value || {}).some(
			([key, value]) =>
				key !== "size" &&
				key !== "page" &&
				key !== "query" &&
				key !== "sort" &&
				value !== undefined &&
				value !== null &&
				value !== ""
		);
		const hasSearch = Boolean(s.q);
		const hasSorting = table.getState().sorting.length > 0;
		const hasNonDefaultSize = bottom.state.size !== DEFAULT_SIZE;
		const hasNonDefaultPage = bottom.state.page !== DEFAULT_PAGE;

		return hasCustomFilters || hasSearch || hasSorting || hasNonDefaultSize || hasNonDefaultPage;
	}

	async function handleResetAll() {
		await setFilters({
			size: DEFAULT_SIZE,
			page: DEFAULT_PAGE,
			q:    undefined,
			sort: undefined,
			// Also clear every custom filter key currently in f.value
			...Object.fromEntries(
				Object.keys(f.value || {}).map(key => [key, undefined])
			),
		} as any);
		setSearch("");
		s.handleSearch("");
		table.resetSorting();

		setLocalSize(DEFAULT_SIZE)
	}

	const filtersActive = hasFilters();

	if (isLoading) {
		return (
			<Stack>
				<Group justify={"space-between"} gap={"sm"}>
					<Skeleton h={36} w={280} radius={"sm"}/>
					<Skeleton h={36} w={110} radius={"sm"}/>
				</Group>
				<Table verticalSpacing={"sm"} horizontalSpacing={"md"}>
					<Table.Thead>
						<Table.Tr>
							<Table.Th style={{width: 40}}><Skeleton h={18} w={18} radius={"sm"}/></Table.Th>
							{Array.from({length: 4}).map((_, index) => (
								<Table.Th key={index}><Skeleton h={16} w={120} radius={"sm"}/></Table.Th>
							))}
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{Array.from({length: 10}).map((_, rowIndex) => (
							<Table.Tr key={rowIndex}>
								<Table.Td><Skeleton h={18} w={18} radius={"sm"}/></Table.Td>
								{Array.from({length: 6}).map((_, colIndex) => (
									<Table.Td key={colIndex}><Skeleton h={16} radius={"sm"}/></Table.Td>
								))}
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
				<Group justify={"space-between"} gap={"sm"}>
					<Skeleton h={24} w={190} radius={"sm"}/>
					<Skeleton h={24} w={180} radius={"sm"}/>
					<Skeleton h={24} w={250} radius={"sm"}/>
				</Group>
			</Stack>
		)
	}

	return (
		<Stack>
			<Group justify={"space-between"} gap={"sm"}>
				<Group gap={"sm"}>
					<Input
						placeholder={"Search..."}
						value={search}
						onChange={(event) => setSearch(event.currentTarget.value)}
						rightSectionPointerEvents={"all"}
						rightSection={
							search ? (
								<Input.ClearButton
									aria-label={"Clear search"}
									onClick={() => {
										setSearch("")
										s.handleSearch("")
									}}
								/>
							) : null
						}
						leftSection={<MagnifyingGlassIcon size={16}/>}
					/>
					<Popover
						withArrow
						withinPortal
						keepMounted
					>
						<Popover.Target>
							<Button
								variant={filtersActive ? "light": "default"}
								leftSection={<FunnelIcon size={16}/>}
								rightSection={filtersActive && <Indicator size={6}/>}
							>
								Filters
							</Button>
						</Popover.Target>
						<Popover.Dropdown w={300}>
							{f.children ? (
								<Stack mb={"sm"}>
									{f.children}
								</Stack>
							) : null}
							<Button
								color={"red"}
								leftSection={<FunnelXIcon size={16}/>}
								disabled={!hasFilters()}
								onClick={handleResetAll}
								fullWidth
							>
								Reset Filters
							</Button>
						</Popover.Dropdown>
					</Popover>
				</Group>
				<Group gap={"sm"}>
					<Menu withArrow>
						<Menu.Target>
							<Button variant={"default"} leftSection={<ColumnsIcon size={16}/>}>
								Columns
							</Button>
						</Menu.Target>
						<Menu.Dropdown>
							{table.getAllColumns().filter((column) => {
								if (column.id !== "id" && column.id !== "actions") {
									return column
								}
							}).map((column) => (
								<Menu.Item
									key={column.id}
									onClick={() => column.toggleVisibility()}
									defaultChecked
									tt={"capitalize"}
								>
									<Group gap={8}>
										<Checkbox
											value={column.id}
											checked={column.getIsVisible()}
											onChange={() => column.toggleVisibility()}
										/>
										{column.id.split("_").join(" ")}
									</Group>
								</Menu.Item>
							))}
						</Menu.Dropdown>
					</Menu>
					<Button
						leftSection={<FileArrowDownIcon size={16}/>}
						onClick={() => {
							const selectedIDs = table.getSelectedRowModel().rows.map(row => String(row.id));
							if (table.getRowCount() === 0) {
								toast.error("Cannot export a table with no data!");
								return;
							}
							onExport(selectedIDs, f.value ?? {}, subtitle)
						}}
					>
						Export
					</Button>
				</Group>
			</Group>
			<ScrollArea
				type={"auto"}
				offsetScrollbars
				styles={{
					viewport: {paddingBottom: 20, paddingRight: 0}
				}}
			>
				<Table
					style={{minWidth: table.getTotalSize()}}
					highlightOnHover
					highlightOnHoverColor={"light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-6))"}
					verticalSpacing={"sm"}
					horizontalSpacing={"md"}
					withTableBorder
				>
					<Table.Thead>
						{table.getHeaderGroups().map((headerGroup) => (
							<Table.Tr key={headerGroup.id}>
								<Table.Th style={{width: 36}}>
									<Checkbox
										checked={table.getIsAllRowsSelected()}
										indeterminate={table.getIsSomeRowsSelected()}
										onChange={table.getToggleAllRowsSelectedHandler()}
									/>
								</Table.Th>
								{headerGroup.headers.map((header) => {
									const canSort = header.column.getCanSort();
									const sorted = header.column.getIsSorted();
									const isDesc = sorted === "desc";

									return (
										<Table.Th
											key={header.id}
											onClick={
												canSort
													? header.column.getToggleSortingHandler()
													: undefined
											}
											style={{
												cursor:     canSort ? 'pointer' : 'default',
												userSelect: 'none',
												width:      `${header.getSize()}px`,
												maxWidth:   `${header.getSize()}px`,
												overflow:   "hidden"
											}}
										>
											<Group align={"center"} justify={"space-between"}>
												{flexRender(header.column.columnDef.header, header.getContext())}
												{canSort &&
													(
														<Group gap={4}>
															{
																!sorted ? (
																	<CaretUpDownIcon size={16} style={{opacity: 0.5}}/>
																) : (
																	<CaretUpIcon
																		size={16}
																		style={{
																			opacity:    0.8,
																			transform:  isDesc ? "rotate(180deg)" : "rotate(0deg)",
																			transition: "transform 0.2s ease",
																		}}
																	/>
																)
															}
														</Group>
													)}
											</Group>
										</Table.Th>
									)
								})}
							</Table.Tr>
						))}
					</Table.Thead>
					<Table.Tbody>
						{table.getRowModel().rows.map((row) => (
							<Table.Tr
								key={row.id}
								bg={
									row.getIsSelected() ? "light-dark(var(--mantine-color-blue-1), var(--mantine-color-blue-9))" : undefined
								}
							>
								<Table.Td>
									<Checkbox
										checked={row.getIsSelected()}
										disabled={!row.getCanSelect()}
										onChange={row.getToggleSelectedHandler()}
									/>
								</Table.Td>
								{row.getVisibleCells().map((cell) => {
									const isActions = cell.column.id === "actions";
									const colSize = cell.column.getSize();

									return (
										<Table.Td
											key={cell.id}
											style={{
												width:    colSize ? `${colSize}px` : undefined,
												maxWidth: colSize ? `${colSize}px` : undefined
											}}
										>
											{isActions ? (
												<Box
													style={{width: 36}}
												>
													{flexRender(cell.column.columnDef.cell, cell.getContext())}
												</Box>
											) : (
												<Box
													style={{
														whiteSpace:   "nowrap",
														overflow:     "hidden",
														textOverflow: "ellipsis",
														width:        "100%",
														maxWidth:     colSize ? `${colSize}px` : "200px",
													}}
												>
													{flexRender(cell.column.columnDef.cell, cell.getContext())}
												</Box>
											)}
										</Table.Td>
									);
								})}
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
			</ScrollArea>
			<Group justify={"space-between"} gap={"sm"}>
				<Group>
					Rows per page:
					<NumberInput
						value={localSize}
						onChange={value => {
							if (value) {
								setLocalSize(Number(value));
							}
						}}
						min={10}
						max={100}
						style={{width: 100}}
					/>
				</Group>
				<Pagination
					value={bottom.state.page}
					onChange={value => {
						if (value) {
							bottom.setPage(Number(value));
						}
					}}
					total={bottom.pages ?? 1}
				/>
				<Group>
					Showing {((bottom.state.page - 1) * bottom.state.size) + 1}
					{" - "}
					{Math.min(bottom.state.page * bottom.state.size, bottom.items)}
					{" of "}
					{bottom.items} entries
				</Group>
			</Group>
		</Stack>
	)
}