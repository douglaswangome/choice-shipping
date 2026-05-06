import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge, Text } from '@mantine/core';
import type { ColumnParams } from '@/shared/lib/columnParams.ts';
import { RowActions } from '@/components/CustomTable/RowActions.tsx';

type Props = {
	manifests: Record<string, any>,
	manifestItems: Record<string, any>;
} & ColumnParams<GoodsDescription>

export function getColumns({ manifests, manifestItems, onView, menuActions }: Props): ColumnDef<GoodsDescription>[] {
	return [
		{
			accessorKey: "id",
			header: "ID",
			enableHiding: true,
			enableColumnFilter: true,
			cell: ({row}) => <Text>{row.original.id}</Text>,
		},
		{
			header: "Manifest Item",
			enableHiding: true,
			enableColumnFilter: true,
			size: 200,
			cell: ({row}) => {
				const goodsDescription = row.original;

				return (
					<Text>
						{manifestItems[goodsDescription.manifest_item_id].hbl} ({manifests[manifestItems[goodsDescription.manifest_item_id].manifest_id].name})
					</Text>
				)
			},
		},
		{
			accessorKey: "name",
			header: "Name",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.name}</Text>,
		},
		{
			accessorKey: "quantity",
			header: "Quantity",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.quantity}</Text>,
		},
		{
			accessorKey: "unit_of_measure_code",
			header: "Unit of Measure",
			enableSorting: true,
			cell: ({row}) => <Badge variant={"outline"}>{row.original.unit_of_measure_code}</Badge>,
		},
		{
			accessorKey: "delivered_quantity",
			header: "Delivered",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.delivered_quantity}</Text>,
		},
		{
			id: "actions",
			enableHiding: false,
			enableColumnFilter: false,
			enableSorting: false,
			size: 36,
			cell: ({row}) => <RowActions item={row.original} name={"Goods Description"} columnParams={{onView, menuActions}}/>
		}
	]
}
