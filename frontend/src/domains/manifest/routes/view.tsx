import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/manifest/routes/index.tsx';
import { useGetManifestByID } from '@/domains/manifest/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROTable } from '@/domains/manifest/components/ROTable.tsx';
import { OPERATIONS } from '@/domains/manifest/operations.ts';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: "view/$id",
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getManifestByID = useGetManifestByID(id);

	return (
		<DomainView
			item={getManifestByID.data}
			name={"Manifest"}
			isLoading={getManifestByID.isLoading}
			isError={getManifestByID.isError}
			renderTable={(manifest) => <ROTable manifest={manifest} />}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
		/>
	)
}

