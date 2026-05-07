import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { Table } from '@mantine/core';
import { useManifestItemContext } from '@/domains/manifest_item/context.tsx';
import { LoadingContainer } from '@/components/LoadingContainer.tsx';
import { useManifestContext } from '@/domains/manifest/context.tsx';

type Props = {
	goodsDescription: GoodsDescription;
}

export function ROTable({ goodsDescription }:Props) {
	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: manifestItems, loading: manifestItemsLoading} = useManifestItemContext();

	if (manifestsLoading || manifestItemsLoading) {
		return <LoadingContainer />;
	}

	return (
		<Table
			variant={"vertical"}
			withTableBorder
			withColumnBorders
		>
			<Table.Tbody>
				<Table.Tr>
					<Table.Th w={"20%"} style={{ whiteSpace: "nowrap" }}>Manifest Item</Table.Th>
					<Table.Td>{manifestItems[goodsDescription.manifest_item_id].hbl} ({manifests[manifestItems[goodsDescription.manifest_item_id].manifest_id].name})</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Name</Table.Th>
					<Table.Td>{goodsDescription.name}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Quantity</Table.Th>
					<Table.Td>{goodsDescription.quantity}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Unit of Measure</Table.Th>
					<Table.Td>{goodsDescription.unit_of_measure_code}</Table.Td>
				</Table.Tr>
				<Table.Tr>
					<Table.Th>Delivered Quantity</Table.Th>
					<Table.Td>{goodsDescription.delivered_quantity}</Table.Td>
				</Table.Tr>
			</Table.Tbody>
		</Table>
	)
}
