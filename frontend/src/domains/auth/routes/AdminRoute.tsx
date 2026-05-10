import { createRoute, redirect, Outlet } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { OPERATIONS } from '@/domains/auth/operations.ts';

export const adminRoute = createRoute({
	getParentRoute: () => protectedRoute,  // child of protected, not root
	id: 'admin',
	beforeLoad: async ({ location }) => {
		try {
			const me = await OPERATIONS.me();
			if (!me.permissions.includes('staff:create')) {
				throw redirect({ to: '/' });
			}
		} catch (e) {
			if ((e as any)?.isRedirect) throw e;
			throw redirect({
				to: '/auth/login',
				search: { redirect: location.href },
			});
		}
	},
	validateSearch: (search: Record<string, unknown>) => ({
		phone:
			typeof search.phone === 'string'
				? search.phone
				: undefined,

		redirect:
			typeof search.redirect === 'string'
				? search.redirect
				: undefined,
	}),
	component: () => <Outlet />,
});