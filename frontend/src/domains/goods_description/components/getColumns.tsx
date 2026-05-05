import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge, Text } from '@mantine/core';

export function getColumns(): ColumnDef<GoodsDescription>[] {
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
			accessorKey: "quantity",
			header: "Quantity",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.quantity}</Text>,
		},
		{
			accessorKey: "unitOfMeasureCode",
			header: "Unit of Measure",
			enableSorting: true,
			cell: ({row}) => <Badge variant={"outline"}>{row.original.unitOfMeasureCode}</Badge>,
		},
		{
			accessorKey: "deliveredQuantity",
			header: "Delivered",
			enableSorting: true,
			cell: ({row}) => <Text>{row.original.deliveredQuantity}</Text>,
		},
	]
}

