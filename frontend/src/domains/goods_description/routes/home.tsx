import { useGoodsDescriptionContext } from '@/domains/goods_description/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/goods_description/routes/index.tsx';
import type { GoodsDescription } from '@/domains/goods_description/model.ts';
import { getColumns } from '@/domains/goods_description/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/goods_description/operations.ts';
import { useManifestItemContext } from '@/domains/manifest_item/context.tsx';
import { useMemo } from 'react';
import { useManifestContext } from '@/domains/manifest/context.tsx';
import { ManifestItemFilter } from '@/domains/manifest_item/components/Filter.tsx';
import { toOptions } from '@/utils/toOptions.ts';
import { buildSubtitle } from '@/utils/buildSubtitle.ts';

export function Home() {
	const { response, loading } = useGoodsDescriptionContext();
	const navigate = useNavigate();
	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: manifestItems, loading: manifestItemsLoading } = useManifestItemContext();

	const manifestItemOptions = toOptions(
		manifestItems,
		{
			value: "id",
			format: (val) => `${val.hbl} (${manifests[val.manifest_id].name})`
		}
	)

	const { table, state, setPage, setSize, setSearch, setManifestItemID } = useTable<typeof routes, GoodsDescription>({
		route: routes,
		data: response,
		columns: getColumns({
			manifests,
			manifestItems,
			onView: async(g) => await navigate({ to: "/goods_descriptions/view/$id", params: { id: g.id } }),
		})
	});

	const subtitleBase = "List of goods descriptions in the system";
	const subtitle = useMemo(() => {
		const manifestItemMap = Object.fromEntries(
			Object.entries(manifestItems).map(([id, val]) => {
				const manifestName = manifests[val.manifest_id].name;
				return [id, `${val.hbl} (${manifestName})`];
			})
		);
		return buildSubtitle(subtitleBase, [
			{ label: "Manifest Item", ids: state.manifest_item_id || undefined, map: manifestItemMap },
		]);
	}, [manifests, manifestItems, state.manifest_item_id]);

	const selected = useMemo(() => {
		return {
			manifest_item_id: state.manifest_item_id ? state.manifest_item_id.split(",").filter(Boolean) : [],
		}
	}, [state.manifest_item_id]);


	return (
		<HomePage<GoodsDescription, typeof routes>
			info={{
				title: "Goods Descriptions",
				description: subtitle,
			}}
			subtitle={subtitle}
			table={table}
			bottom={{ state, setPage, setSize, pages: response.total.pages, items: response.total.items }}
			loading={loading || manifestsLoading || manifestItemsLoading}
			search={{ q: state.q, handleSearch: setSearch }}
			filters={{
				value: {
					manifest_id: state.manifest_id,
					manifest_item_id: state.manifest_item_id,
				},
				children: (
					<>
						<ManifestItemFilter
							options={manifestItemOptions}
							selected={selected.manifest_item_id}
							loading={manifestItemsLoading}
							setManifestItem={setManifestItemID}
						/>
					</>
				),
			}}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
			routes={routes}
		/>
	)
}
