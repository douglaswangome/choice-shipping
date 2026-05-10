import { createRoute, redirect, Outlet } from '@tanstack/react-router';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { OPERATIONS } from '@/domains/auth/operations.ts';
import { RoleProvider } from '@/domains/role/context.tsx';

export const adminRoute = createRoute({
	getParentRoute: () => protectedRoute,  // child of protected, not root
	id: 'admin',
	beforeLoad: async ({ context, location }) => {
		try {
			const me = await context.queryClient.fetchQuery({
				queryKey: ['me'],
				queryFn: OPERATIONS.me,
				staleTime: 1000 * 60 * 5, // Cache for 5 minutes
			});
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
	component: () => (
		<RoleProvider filters={{}}>
			<Outlet />
		</RoleProvider>
	),
});