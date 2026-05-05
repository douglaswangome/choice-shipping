import type { Manifest } from '@/domains/manifest/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox, Text } from '@mantine/core';
import type { ColumnParams } from '@/shared/lib/columnParams.ts';
import { RowActions } from '@/components/CustomTable/RowActions.tsx';

type ManifestColumnParams = ColumnParams<Manifest>;

export function getColumns({ onView, menuActions }:ManifestColumnParams): ColumnDef<Manifest>[] {
	return [
		{
			accessorKey: "id",
			header: "ID",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({ row }) => <Text>{row.original.id}</Text>,
		},
		{
			accessorKey: "name",
			header: "Name",
			enableSorting: true,
			cell: ({ row }) => <Text>{row.original.name}</Text>,
		},
		{
			accessorKey: "date",
			header: "Date",
			enableSorting: true,
			cell: ({ row }) => <Text>{row.original.date}</Text>,
		},
		{
			accessorKey: "groupage",
			header: "Groupage",
			enableSorting: false,
			cell: ({ row }) => <Checkbox checked={row.original.groupage} />,
		},
		{
			id: "actions",
			enableHiding: false,
			enableColumnFilter: false,
			enableSorting: false,
			size: 36,
			cell: ({row}) => <RowActions item={row.original} name={"Manifest"} columnParams={{onView, menuActions}}/>
		}
	]
}