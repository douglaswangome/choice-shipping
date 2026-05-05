import { GoodsDescriptionProvider } from '@/domains/goods_description/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { Home } from '@/domains/goods_description/routes/home.tsx';
import { viewRoute } from '@/domains/goods_description/routes/view.tsx';

function GoodsDescriptionLayout() {
	const filters = routes.useSearch();

	return (
		<GoodsDescriptionProvider filters={filters}>
			<Outlet />
		</GoodsDescriptionProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => rootRoute,
	path: "/goods_descriptions",
	component: GoodsDescriptionLayout,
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


