import { DestPortProvider } from '@/domains/dest_port/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { Home } from '@/domains/dest_port/routes/home.tsx';
import { viewRoute } from '@/domains/dest_port/routes/view.tsx';

function DestPortLayout() {
	const filters = routes.useSearch();

	return (
		<DestPortProvider filters={filters}>
			<Outlet />
		</DestPortProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => rootRoute,
	path: "/dest_ports",
	component: DestPortLayout,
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

