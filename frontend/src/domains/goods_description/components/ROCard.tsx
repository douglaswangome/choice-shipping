import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { Card, Stack, Text } from '@mantine/core';
import { useManifestItemContext } from '@/domains/manifest_item/context.tsx';
import { LoadingContainer } from '@/components/LoadingContainer.tsx';
import { useManifestContext } from '@/domains/manifest/context.tsx';
import { Field } from '@/components/CustomTable/ROField.tsx';

type Props = {
	goodsDescription: GoodsDescription;
}

export function ROCard({ goodsDescription }: Props) {
	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: manifestItems, loading: manifestItemsLoading } = useManifestItemContext();

	if (manifestsLoading || manifestItemsLoading) {
		return <LoadingContainer />;
	}

	const item = manifestItems[goodsDescription.manifest_item_id];
	const manifest = manifests[item.manifest_id];

	return (
		<Card withBorder radius="md" p="lg">
			<Stack gap="sm">
				<Text size="sm" fw={600}>Goods Description</Text>
				<Field
					label="Manifest Item"
					value={`${item.hbl} (${manifest.name})`}
				/>
				<Field label="Name" value={goodsDescription.name} />
				<Field label="Quantity" value={goodsDescription.quantity} />
				<Field label="Unit of Measure" value={goodsDescription.unit_of_measure_code} />
				<Field label="Delivered Quantity" value={goodsDescription.delivered_quantity} />
			</Stack>
		</Card>
	);
}
