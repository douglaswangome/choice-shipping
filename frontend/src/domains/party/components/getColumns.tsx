import type { Party } from '@/domains/party/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Checkbox, Text } from '@mantine/core';
import type { ColumnParams } from '@/shared/lib/columnParams.ts';
import { RowActions } from '@/components/CustomTable/RowActions.tsx';

type Props = ColumnParams<Party>

export function getColumns({ onView, menuActions }:Props): ColumnDef<Party>[] {
	return [
		{
			accessorKey: "id",
			header: "ID",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({row}) => <Text>{row.original.id}</Text>,
		},
		{
			accessorKey: "name",
			header: "Name",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.name}</Text>,
		},
		{
			accessorKey: "phone",
			header: "Phone",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.phone}</Text>,
		},
		{
			accessorKey: "is_shipper",
			header: "Shipper",
			enableSorting: false,
			cell: ({row}) => <Checkbox checked={row.original.is_shipper} />
		},
		{
			accessorKey: "is_consignee",
			header: "Consignee",
			enableSorting: false,
			cell: ({row}) => <Checkbox checked={row.original.is_consignee} />
		},
		{
			id: "actions",
			enableHiding: false,
			enableColumnFilter: false,
			enableSorting: false,
			size: 36,
			cell: ({row}) => <RowActions item={row.original} name={"Party"} columnParams={{onView, menuActions}}/>
		}
	]
}