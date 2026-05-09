import { createRoute } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { DashboardPage } from '@/domains/dashboard/page/Dashboard.tsx';

export const route = createRoute({
	getParentRoute: () => protectedRoute,
	path: "/",
	component: DashboardPage,
});