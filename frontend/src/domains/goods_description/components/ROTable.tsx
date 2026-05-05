import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { Table } from '@mantine/core';

type Props = {
	goodsDescription: GoodsDescription;
}

export function ROTable({ goodsDescription }:Props) {
	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>Name</Table.Th>
					<Table.Td>{goodsDescription.name}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Quantity</Table.Th>
					<Table.Td>{goodsDescription.quantity}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Unit of Measure</Table.Th>
					<Table.Td>{goodsDescription.unitOfMeasureCode}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Delivered Quantity</Table.Th>
					<Table.Td>{goodsDescription.deliveredQuantity}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Manifest Item ID</Table.Th>
					<Table.Td>{goodsDescription.manifestItemId}</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}

