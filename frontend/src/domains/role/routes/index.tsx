import { RoleProvider } from '@/domains/role/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from '@/domains/role/routes/home.tsx';
import { addRoute } from '@/domains/role/routes/add.tsx';
import { updateRoute } from '@/domains/role/routes/update.tsx';
import { viewRoute } from '@/domains/role/routes/view.tsx';

function RoleLayout() {
	const filters = routes.useSearch();

	return (
		<RoleProvider filters={filters}>
			<Outlet />
		</RoleProvider>
	);
}

export const routes = createRoute({
	getParentRoute: () => protectedRoute,
	path: '/roles',
	component: RoleLayout,
});

const indexRoute = createRoute({
	getParentRoute: () => routes,
	path: '/',
	component: Home,
});

export const routeTree = routes.addChildren([
	indexRoute,
	addRoute,
	updateRoute,
	viewRoute,
]);