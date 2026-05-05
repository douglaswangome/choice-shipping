import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge, Checkbox, Text } from '@mantine/core';
import { DELIVERY_STATUSES, MESSAGING_STATUSES } from '@/domains/manifest_item/components/constants.ts';

type Props = {
	manifests: Record<string, any>;
	parties: Record<string, any>;
}

export function getColumns({ manifests, parties }:Props): ColumnDef<ManifestItem>[] {
	return [
		{
			accessorKey: "id",
			header: "ID",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({ row }) => <Text>{row.original.id}</Text>,
		},
		{
			accessorKey: "manifestId",
			header: "Manifest",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({ row }) => <Text>{manifests[row.original.manifestId].name}</Text>,
		},
		{
			accessorKey: "hbl",
			header: "HBL",
			enableSorting: true,
			cell: ({ row }) => <Text>{row.original.hbl}</Text>,
		},
		{
			accessorKey: "shipperId",
			header: "Shipper",
			enableSorting: false,
			cell: ({ row }) => <Text>{parties[row.original.shipperId].name}</Text>,
		},
		{
			accessorKey: "consigneeId",
			header: "Consignee",
			enableSorting: false,
			cell: ({ row }) => <Text>{parties[row.original.consigneeId].name}</Text>,
		},
		{
			accessorKey: "deliveryStatus",
			header: "Delivery Status",
			enableSorting: false,
			cell: ({ row }) => {
				const status = row.original.deliveryStatus
				return <Badge color={DELIVERY_STATUSES[status] || "gray"}>{status}</Badge>;
			}
		},
		{
			accessorKey: "messageStatus",
			header: "Message Status",
			enableSorting: false,
			cell: ({ row }) => {
				const status = row.original.messageStatus
				return <Badge color={MESSAGING_STATUSES[status] || "gray"}>{status}</Badge>;
			},
		},
		{
			accessorKey: "needDelivery",
			header: "Need Delivery",
			enableSorting: false,
			cell: ({ row }) => <Checkbox checked={row.original.needDelivery} />,
		},
	]
}

