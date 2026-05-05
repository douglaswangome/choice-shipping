import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/party/routes/index.tsx';
import { useGetPartyByID } from '@/domains/party/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROTable } from '@/domains/party/components/ROTable.tsx';
import { OPERATIONS } from '@/domains/party/operations.ts';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: "view/$id",
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getPartyByID = useGetPartyByID(id);

	return (
		<DomainView
			item={getPartyByID.data}
			name={"Party"}
			isLoading={getPartyByID.isLoading}
			isError={getPartyByID.isError}
			renderTable={(party) => <ROTable party={party}/>}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
		/>
	)
}