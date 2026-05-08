import { createRoute } from '@tanstack/react-router';
import { routes } from '@/domains/role/routes/index.tsx';
import { useGetRoleByID } from '@/domains/role/mutations.ts';
import { DomainView } from '@/components/DomainView.tsx';
import { ROCard } from '../components/ROCard.tsx';
import { OPERATIONS } from '@/domains/role/operations.ts';

export const viewRoute = createRoute({
	getParentRoute: () => routes,
	path: 'view/$id',
	component: View,
});

export function View() {
	const { id } = viewRoute.useParams();
	const getRoleByID = useGetRoleByID(id);

	return (
		<DomainView
			item={getRoleByID.data}
			name="Role"
			isLoading={getRoleByID.isLoading}
			isError={getRoleByID.isError}
			renderTable={(role) => <ROCard role={role} />}
			onExport={(ids, filters) => OPERATIONS.download(ids, filters, '')}
		/>
	);
}