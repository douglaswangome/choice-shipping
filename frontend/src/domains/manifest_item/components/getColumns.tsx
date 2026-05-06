import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge, Checkbox, Text } from '@mantine/core';
import { DELIVERY_STATUSES, MESSAGING_STATUSES } from '../constants.ts';
import type { ColumnParams } from '@/shared/lib/columnParams.ts';
import { RowActions } from '@/components/CustomTable/RowActions.tsx';

type Props = {
	manifests: Record<string, any>;
	parties: Record<string, any>;
} &  ColumnParams<ManifestItem>;

export function getColumns({ manifests, parties, onView, menuActions }:Props): ColumnDef<ManifestItem>[] {
	return [
		{
			accessorKey: "id",
			header: "ID",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({ row }) => <Text>{row.original.id}</Text>,
		},
		{
			accessorKey: "manifestID",
			header: "Manifest",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({ row }) => <Text>{manifests[row.original.manifest_id].name}</Text>,
		},
		{
			accessorKey: "hbl",
			header: "HBL",
			enableSorting: true,
			cell: ({ row }) => <Text>{row.original.hbl}</Text>,
		},
		{
			header: "Shipper",
			enableSorting: false,
			cell: ({ row }) => <Text>{parties[row.original.shipper_id].name}</Text>,
		},
		{
			header: "Consignee",
			enableSorting: false,
			cell: ({ row }) => <Text>{parties[row.original.consignee_id].name}</Text>,
		},
		{
			header: "Delivery Status",
			enableSorting: false,
			cell: ({ row }) => {
				const status = row.original.delivery_status;
				const statusObj = DELIVERY_STATUSES.find(s => s.value === status);
				return <Badge color={statusObj?.color || "gray"}>{status}</Badge>;
			}
		},
		{
			header: "Message Status",
			enableSorting: false,
			cell: ({ row }) => {
				const status = row.original.message_status;
				const statusObj = MESSAGING_STATUSES.find(s => s.value === status);
				return <Badge color={statusObj?.color || "gray"}>{status}</Badge>;
			},
		},
		{
			header: "Need Delivery",
			enableSorting: false,
			cell: ({ row }) => <Checkbox checked={row.original.need_delivery} />,
		},
		{
			id: "actions",
			enableHiding: false,
			enableColumnFilter: false,
			enableSorting: false,
			size: 36,
			cell: ({row}) => <RowActions item={row.original} name={"Manifest Item"} columnParams={{onView, menuActions}}/>
		}
	]
}

