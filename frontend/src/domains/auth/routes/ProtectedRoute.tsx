import { createRoute, redirect } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { OPERATIONS } from '@/domains/auth/operations.ts';
import { Layout } from '@/shared/Layout.tsx';

export const protectedRoute = createRoute({
	getParentRoute: () => rootRoute,
	id: 'protected',
	beforeLoad: async ({ location }) => {
		try {
			await OPERATIONS.me();
		} catch {
			throw redirect({
				to: '/auth/login',
				search: { redirect: location.href },
			});
		}
	},
	component: Layout,
});