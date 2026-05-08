import { PartyProvider } from '@/domains/party/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { Home } from '@/domains/party/routes/home.tsx';
import { viewRoute } from '@/domains/party/routes/view.tsx';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';

function PartyLayout() {
	const filters = routes.useSearch();

	return (
		<PartyProvider filters={filters}>
			<Outlet />
		</PartyProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => protectedRoute,
	path: "/parties",
	component: PartyLayout,
})

const indexRoute = createRoute({
	getParentRoute: () => routes,
	path: "/",
	component: Home,
})

export const routeTree = routes.addChildren([
	indexRoute,
	viewRoute,
])