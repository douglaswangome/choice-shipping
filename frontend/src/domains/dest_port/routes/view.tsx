import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/dest_port/routes/index.tsx';
import { useGetDestPortByID } from '@/domains/dest_port/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROTable } from '@/domains/dest_port/components/ROTable.tsx';
import { OPERATIONS } from '@/domains/dest_port/operations.ts';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: "view/$id",
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getDestPortByID = useGetDestPortByID(id);

	return (
		<DomainView
			item={getDestPortByID.data}
			name={"Destination Port"}
			isLoading={getDestPortByID.isLoading}
			isError={getDestPortByID.isError}
			renderTable={(destPort) => <ROTable destPort={destPort}/>}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, "")}
		/>
	)
}

