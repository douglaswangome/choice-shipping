import { GoodsDescriptionProvider } from '@/domains/goods_description/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from '@/domains/goods_description/routes/home.tsx';
import { viewRoute } from '@/domains/goods_description/routes/view.tsx';
import { ManifestItemProvider } from '@/domains/manifest_item/context.tsx';
import { ManifestProvider } from '@/domains/manifest/context.tsx';

function GoodsDescriptionLayout() {
	const filters = routes.useSearch();

	return (
		<GoodsDescriptionProvider filters={filters}>
			<ManifestItemProvider filters={{}}>
				<ManifestProvider filters={{}}>
					<Outlet />
				</ManifestProvider>
			</ManifestItemProvider>
		</GoodsDescriptionProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => protectedRoute,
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


