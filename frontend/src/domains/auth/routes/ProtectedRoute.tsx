import { createRoute, redirect } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { OPERATIONS } from '@/domains/auth/operations.ts';
import { Layout } from '@/shared/Layout.tsx';

export const protectedRoute = createRoute({
	getParentRoute: () => rootRoute,
	id: 'protected',
	beforeLoad: async ({ context, location }) => {
		try {
			await context.queryClient.fetchQuery({
				queryKey: ['me'],
				queryFn: OPERATIONS.me,
				staleTime: 1000 * 60 * 5, // Cache for 5 minutes
			});
		} catch {
			throw redirect({
				to: '/auth/login',
				search: { redirect: location.href },
			});
		}
	},
	component: Layout,
});