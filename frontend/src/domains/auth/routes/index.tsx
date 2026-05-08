import { createRoute, redirect } from '@tanstack/react-router';
import { rootRoute } from '@/router.tsx';
import { protectedRoute } from '@/domains/auth/routes/ProtectedRoute.tsx';
import { adminRoute } from '@/domains/auth/routes/AdminRoute.tsx';
// import { LoginPage } from '@/domains/auth/pages/LoginPage.tsx';
// import { ResetPasswordPage } from '@/domains/auth/pages/ResetPasswordPage.tsx';
import { RegisterPage } from '@/domains/auth/pages/RegisterPage.tsx';
// import { ChangePasswordPage } from '@/domains/auth/pages/ChangePasswordPage.tsx';
import { OPERATIONS } from '@/domains/auth/operations.ts';
import { LoginPage } from '@/domains/auth/pages/Login.tsx';

const authRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/auth',
});

export const loginRoute = createRoute({
	getParentRoute: () => authRoute,
	path: '/login',
	beforeLoad: async () => {
		try {
			await OPERATIONS.me();
			throw redirect({ to: '/' });
		} catch (e) {
			if ((e as any)?.isRedirect) throw e;
		}
	},
	// component: LoginPage,
	component: () => <LoginPage/>,
});

export const resetPasswordRoute = createRoute({
	getParentRoute: () => authRoute,
	path: '/reset-password',
	// component: ResetPasswordPage,
	component: () => "Reset Password",
});

export const changePasswordRoute = createRoute({
	getParentRoute: () => protectedRoute,
	path: '/auth/change-password',
	// component: ChangePasswordPage,
	component: () => "Change Password",
});

export const registerRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: '/auth/register',
	component: RegisterPage,
});

// Only export the public tree — it has its own clean parent (rootRoute → authRoute)
export const publicAuthRouteTree = authRoute.addChildren([
	loginRoute,
	resetPasswordRoute,
]);