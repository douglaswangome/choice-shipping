import type { DestPort } from '@/domains/dest_port/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Text } from '@mantine/core';

export function getColumns(): ColumnDef<DestPort>[] {
	return [
		{
			accessorKey: "id",
			header: "ID",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({row}) => <Text>{row.original.id}</Text>,
		},
		{
			accessorKey: "city",
			header: "City",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.city}</Text>,
		},
		{
			accessorKey: "country",
			header: "Country",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.country}</Text>,
		},
	]
}

