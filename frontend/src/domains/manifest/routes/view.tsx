import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/manifest/routes/index.tsx';
import { useGetManifestByID } from '@/domains/manifest/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROCard } from '../components/ROCard.tsx';
import { OPERATIONS } from '@/domains/manifest/operations.ts';
import { ItemsWithGoods } from '@/domains/manifest/components/ItemsWithGoods.tsx';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { OPERATIONS as ManifestItemOperations } from '@/domains/manifest_item/operations.ts';
import { OPERATIONS as GoodsDescriptionOperations } from '@/domains/goods_description/operations.ts';
import { OPERATIONS as PartyOperations } from '@/domains/party/operations.ts';
import { useMemo } from 'react';
import { Stack } from '@mantine/core';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: "view/$id",
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getManifestByID = useGetManifestByID(id);

	const manifestItemsQuery = useQuery({
		queryKey: ["manifest_items", "by_manifest", id],
		queryFn: async () => await ManifestItemOperations.list({ manifest_id: id, page: 1, size: 1000 }),
		enabled: Boolean(id),
		placeholderData: keepPreviousData,
	});

	const manifestItems = manifestItemsQuery.data?.content ?? [];
	const manifestItemIDs = useMemo(
		() => manifestItems.map((item) => item.id).filter(Boolean).join(","),
		[manifestItems],
	);

	const goodsDescriptionsQuery = useQuery({
		queryKey: ["goods_descriptions", "by_manifest_items", manifestItemIDs],
		queryFn: async () => await GoodsDescriptionOperations.list({ manifest_item_id: manifestItemIDs, page: 1, size: 1000 }),
		enabled: manifestItemIDs.length > 0,
		placeholderData: keepPreviousData,
	});

	const partiesQuery = useQuery({
		queryKey: ["parties", "all"],
		queryFn: async () => await PartyOperations.listAll(),
		staleTime: 1000 * 60 * 10,
	});

	const partiesMap = useMemo(() => {
		return (partiesQuery.data ?? []).reduce((acc, curr) => {
			acc[curr.id] = curr;
			return acc;
		}, {} as Record<string, any>);
	}, [partiesQuery.data]);

	return (
		<DomainView
			item={getManifestByID.data}
			name={"Manifest"}
			isLoading={getManifestByID.isLoading}
			isError={getManifestByID.isError}
			renderTable={(manifest) => (
				<Stack>
					<ROCard manifest={manifest} />
					<ItemsWithGoods
						manifest_id={id}
						items={manifestItems}
						goods={goodsDescriptionsQuery.data?.content ?? []}
						parties={partiesMap}
						isLoading={manifestItemsQuery.isLoading || goodsDescriptionsQuery.isLoading || partiesQuery.isLoading}
					/>
				</Stack>
			)}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
		/>
	)
}
