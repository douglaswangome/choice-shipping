import type { DestPort } from '@/domains/dest_port/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Text } from '@mantine/core';
import type { ColumnParams } from '@/shared/lib/columnParams.ts';
import { RowActions } from '@/components/CustomTable/RowActions.tsx';

type Props = ColumnParams<DestPort>;

export function getColumns({ onView, menuActions }:Props): ColumnDef<DestPort>[] {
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
		{
			id: "actions",
			enableHiding: false,
			enableColumnFilter: false,
			enableSorting: false,
			size: 36,
			cell: ({row}) => <RowActions item={row.original} name={"Destination Port"} columnParams={{onView, menuActions}}/>
		}
	]
}

