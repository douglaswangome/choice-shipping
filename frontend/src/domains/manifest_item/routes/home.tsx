import { useManifestItemContext } from '@/domains/manifest_item/context.tsx';
import { useNavigate } from '@tanstack/react-router';
import { useTable } from '@/hooks/use-table.ts';
import { routes } from '@/domains/manifest_item/routes/index.tsx';
import type { ManifestItem } from '@/domains/manifest_item/model.ts';
import { getColumns } from '@/domains/manifest_item/components/getColumns.tsx';
import { HomePage } from '@/components/HomePage.tsx';
import { OPERATIONS } from '@/domains/manifest_item/operations.ts';
import { useManifestContext } from '@/domains/manifest/context.tsx';
import { usePartyContext } from '@/domains/party/context.tsx';

export function Home() {
	const { response, loading } = useManifestItemContext();
	const navigate = useNavigate();

	const { map: manifests, loading: manifestsLoading } = useManifestContext();
	const { map: parties, loading: partiesLoading } = usePartyContext();

	const { table, state, setPage, setSize, setSearch } = useTable<typeof routes, ManifestItem>({
		route: routes,
		data: response,
		columns: getColumns({manifests, parties}),
	});

	const subtitle = "List of manifest items in the system";

	return (
		<HomePage<ManifestItem, typeof routes>
			info={{
				title: "Manifest Items",
				description: "List of manifest items in the system",
			}}
			subtitle={subtitle}
			table={table}
			bottom={{ state, setPage, setSize, pages: response.total.pages, items: response.total.items }}
			loading={loading || manifestsLoading || partiesLoading}
			search={{ q: state.q, handleSearch: setSearch }}
			filters={{
				value: {},
				children: null,
			}}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, subtitle)}
			onView={async(mi) => await navigate({ to: "/manifest_items/view/$id" as any, params: { id: mi.id } as any })}
			routes={routes}
		/>
	)
}


