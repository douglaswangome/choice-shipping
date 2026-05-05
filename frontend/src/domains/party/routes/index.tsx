import { PartyProvider } from '@/domains/party/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { Home } from '@/domains/party/routes/home.tsx';
import { viewRoute } from '@/domains/party/routes/view.tsx';

function PartyLayout() {
	const filters = routes.useSearch();

	return (
		<PartyProvider filters={filters}>
			<Outlet />
		</PartyProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => rootRoute,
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