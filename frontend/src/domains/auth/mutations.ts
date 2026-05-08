import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { toast } from 'sonner';
import type { RegisterRequest } from '@/domains/auth/model.ts';
import { OPERATIONS } from '@/domains/auth/operations.ts';

export function useLogin() {
	const router = useRouter();

	return useMutation({
		mutationKey: ['login'],
		mutationFn: OPERATIONS.login,
		onSuccess: (data) => {
			if (data.must_change_password) {
				router.navigate({ to: '/auth/change-password' });
			} else {
				router.navigate({ to: '/' });
			}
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

export function useRequestPasswordReset() {
	return useMutation({
		mutationKey: ['request-password-reset'],
		mutationFn: OPERATIONS.requestPasswordReset,
		onSuccess: () => toast.success('Reset code sent to your phone'),
		onError: () => toast.error('Failed to send reset code'),
	});
}

export function useVerifyResetCode() {
	const router = useRouter();

	return useMutation({
		mutationKey: ['verify-reset-code'],
		mutationFn: OPERATIONS.verifyResetCode,
		onSuccess: () => {
			toast.success('Password reset — please log in');
			router.navigate({ to: '/auth/login' });
		},
		onError: () => toast.error('Invalid or expired code'),
	});
}

export function useChangePassword() {
	const router = useRouter();
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ['change-password'],
		mutationFn: OPERATIONS.changePassword,
		onSuccess: () => {
			toast.success('Password changed — please log in again');
			queryClient.clear();
			router.navigate({ to: '/auth/login' });
		},
		onError: () => toast.error('Failed to change password'),
	});
}