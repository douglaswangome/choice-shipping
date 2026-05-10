import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearch } from '@tanstack/react-router';
import { toast } from 'sonner';
import type { ConfirmPasswordResetRequest, RegisterRequest, VerifyResetCodeRequest } from '@/domains/auth/model.ts';
import { OPERATIONS } from '@/domains/auth/operations.ts';

export function useLogin() {
	const router = useRouter();

	// read query params from current route
	const search = useSearch({ strict: false });

	return useMutation({
		mutationKey: ['login'],
		mutationFn: OPERATIONS.login,

		onSuccess: (data) => {
			if (data.must_change_password) {
				router.navigate({ to: '/auth/change-password' });
				return;
			}

			// use redirect param if present
			const redirect =
				typeof search.redirect === 'string'
					? decodeURIComponent(search.redirect)
					: '/';

			router.navigate({ to: redirect });
		},

		onError: () => toast.error('Invalid credentials'),
	});
}

export function useLogout() {
	const router = useRouter();
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ['logout'],
		mutationFn: OPERATIONS.logout,
		onSettled: () => {
			queryClient.clear();
			router.navigate({ to: '/auth/login' });
		},
	});
}

export function useRegister() {
	return useMutation({
		mutationKey: ['register'],
		mutationFn: (payload: RegisterRequest) => OPERATIONS.register(payload),
		onError: () => toast.error('Failed to register staff'),
	});
}

export function useChangePassword() {
	const router = useRouter();
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ['change-password'],
		mutationFn: OPERATIONS.changePassword,
		onSuccess: async () => {
			toast.success('Password changed — please log in again');
			await router.navigate({ to: '/auth/login' });
			queryClient.clear();
		},
		onError: () => toast.error('Failed to change password'),
	});
}

export function useRequestPasswordReset() {
	const router = useRouter();

	return useMutation({
		mutationKey: ['request-password-reset'],
		mutationFn: OPERATIONS.requestPasswordReset,
		onSuccess: (_, variables) => {
			toast.success('Reset code sent to your phone');
			router.navigate({
				to: '/auth/verify-reset-code',
				search: { phone: variables.phone },
			});
		},
		onError: () => toast.error('Failed to send reset code'),
	});
}

export function useVerifyResetCode() {
	const router = useRouter();

	return useMutation({
		mutationKey: ['verify-reset-code'],
		mutationFn: (payload: VerifyResetCodeRequest) => OPERATIONS.verifyResetCode(payload),
		onSuccess: (_, variables) => {
			toast.success('Code verified — set your new password');
			router.navigate({
				to: '/auth/reset-password',
				search: { phone: variables.phone },
			});
		},
		onError: () => toast.error('Invalid or expired code'),
	});
}

export function useResetPassword() {
	const router = useRouter();

	return useMutation({
		mutationKey: ['reset-password'],
		mutationFn: (payload: ConfirmPasswordResetRequest) => OPERATIONS.resetPassword(payload),
		onSuccess: () => {
			toast.success('Password reset — please log in');
			router.navigate({ to: '/auth/login' });
		},
		onError: () => toast.error('Failed to reset password'),
	});
}