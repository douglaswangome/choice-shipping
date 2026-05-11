import { createRoute, redirect } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { adminRoute } from '@/domains/auth/routes/AdminRoute.tsx';
import { OPERATIONS } from '@/domains/auth/operations.ts';
import { LoginPage } from '@/domains/auth/pages/Login.tsx';
import { ChangePasswordPage } from '@/domains/auth/pages/ChangePassword.tsx';
import { RegisterPage } from '@/domains/auth/pages/Register.tsx';
import { ResetPasswordPage } from '@/domains/auth/pages/ResetPassword.tsx';
import { VerifyResetCodePage } from '@/domains/auth/pages/VerifyResetCode.tsx';
import { ForgotPasswordPage } from '@/domains/auth/pages/ForgotPassword.tsx';
import { ProfilePage } from '@/domains/auth/pages/Profile.tsx';

type AuthSearchParams = {
	phone: string;
};

const authRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/auth',
});

export const loginRoute = createRoute({
	getParentRoute: () => authRoute,
	path: '/login',
	beforeLoad: async ({ context }) => {
		try {
			await context.queryClient.fetchQuery({
				queryKey: ['me'],
				queryFn: OPERATIONS.me,
				staleTime: 1000 * 60 * 5, // Cache for 5 minutes
			});
			throw redirect({ to: '/' });
		} catch (e) {
			if ((e as any)?.isRedirect) throw e;
		}
	},
	component: LoginPage,
});

export const forgotPasswordRoute = createRoute({
	getParentRoute: () => authRoute,
	path: '/forgot-password',
	component: ForgotPasswordPage,
});

export const verifyResetCodeRoute = createRoute({
	getParentRoute: () => authRoute,
	path: '/verify-reset-code',
	validateSearch: (search: Record<string, unknown>): AuthSearchParams => ({
		phone: (search.phone as string) || '',
	}),
	component: VerifyResetCodePage,
});

export const resetPasswordRoute = createRoute({
	getParentRoute: () => authRoute,
	path: '/reset-password',
	validateSearch: (search: Record<string, unknown>): AuthSearchParams => ({
		phone: (search.phone as string) || '',
	}),
	component: ResetPasswordPage,
});

export const changePasswordRoute = createRoute({
	getParentRoute: () => protectedRoute,
	path: '/auth/change-password',
	component: ChangePasswordPage,
});

export const profileRoute = createRoute({
	getParentRoute: () => protectedRoute,
	path: '/profile',
	component: ProfilePage,
});

export const registerRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: '/auth/register',
	component: RegisterPage,
});

export const publicAuthRouteTree = authRoute.addChildren([
	loginRoute,
	forgotPasswordRoute,
	verifyResetCodeRoute,
	resetPasswordRoute,
]);

