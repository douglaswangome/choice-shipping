import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/manifest_item/routes/index.tsx';
import { useGetManifestItemByID } from '@/domains/manifest_item/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROTable } from '@/domains/manifest_item/components/ROTable.tsx';
import { OPERATIONS } from '@/domains/manifest_item/operations.ts';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: "view/$id",
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getManifestItemByID = useGetManifestItemByID(id);

	return (
		<DomainView
			item={getManifestItemByID.data}
			name={"Manifest Item"}
			isLoading={getManifestItemByID.isLoading}
			isError={getManifestItemByID.isError}
			renderTable={(manifestItem) => <ROTable manifestItem={manifestItem} />}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
		/>
	)
}


