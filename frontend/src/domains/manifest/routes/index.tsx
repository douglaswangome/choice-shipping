import { ManifestProvider } from '@/domains/manifest/context.tsx';
import { createRoute, Outlet } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { Home } from '@/domains/manifest/routes/home.tsx';
import { viewRoute } from '@/domains/manifest/routes/view.tsx';
import { ManifestUpload } from '@/domains/manifest/components/Upload.tsx';
import { PartyProvider } from '@/domains/party/context.tsx';
import { StaffProvider } from '@/domains/staff/context.tsx';

function ManifestLayout() {
	const filters = routes.useSearch();

	return (
		<PartyProvider filters={{}}>
			<StaffProvider filters={{}}>
				<ManifestProvider filters={filters}>
					<Outlet />
				</ManifestProvider>
				</StaffProvider>
			</PartyProvider>
	)
}

export const routes = createRoute({
	getParentRoute: () => protectedRoute,
	path: "/manifests",
	component: ManifestLayout,
});

const indexRoute = createRoute({
	getParentRoute: () => routes,
	path: "/",
	component: Home,
});

const uploadRoute = createRoute({
	getParentRoute: () => routes,
	path: "/upload",
	component: ManifestUpload,
});

export const routeTree = routes.addChildren([
	indexRoute,
	viewRoute,
	uploadRoute,
]);


