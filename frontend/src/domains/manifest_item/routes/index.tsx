import { ManifestItemProvider } from '@/domains/manifest_item/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from '@/domains/manifest_item/routes/home.tsx';
import { viewRoute } from '@/domains/manifest_item/routes/view.tsx';
import { ManifestProvider } from '@/domains/manifest/context.tsx';
import { PartyProvider } from '@/domains/party/context.tsx';
import { DestPortProvider } from '@/domains/dest_port/context.tsx';

function ManifestItemLayout() {
	const filters = routes.useSearch();

	return (
		<ManifestItemProvider filters={filters}>
			<ManifestProvider filters={{}}>
				<PartyProvider filters={{}}>
					<DestPortProvider filters={{}}>
						<Outlet />
					</DestPortProvider>
				</PartyProvider>
			</ManifestProvider>
		</ManifestItemProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => protectedRoute,
	path: "/manifest_items",
	component: ManifestItemLayout,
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

