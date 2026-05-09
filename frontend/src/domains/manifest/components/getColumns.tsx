import type { Manifest } from '@/domains/manifest/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox, NumberFormatter, Text } from '@mantine/core';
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
			accessorKey: "cbm",
			header: "CBM",
			enableSorting: false,
			cell: ({ row }) => (
				<NumberFormatter
					value={row.original.cbm}
					thousandSeparator={","}
					decimalScale={2}
				/>
			),
		},
		{
			accessorKey: "weight",
			header: "Weight (Kgs)",
			enableSorting: false,
			cell: ({ row }) => (
				<NumberFormatter
					value={row.original.weight}
					thousandSeparator={","}
					decimalScale={2}
				/>
			),
		},
		{
			accessorKey: "amount",
			header: "Amount (Ksh.)",
			enableSorting: false,
			cell: ({ row }) => (
				<NumberFormatter
					value={row.original.amount}
					thousandSeparator={","}
					decimalScale={2}
				/>
			),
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