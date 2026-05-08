import type {
	ChangePasswordRequest,
	LoginRequest,
	LoginResponse,
	MeResponse,
	RegisterRequest,
	RegisterResponse,
	ResetPasswordRequest,
	VerifyResetCodeRequest
} from '@/domains/auth/model.ts';
import { api } from '@/shared/lib/api.ts';

export const OPERATIONS = {
	me: async (): Promise<MeResponse> => {
		const res = await api.get<{ auth: MeResponse }>('/auth/me');
		return res.data.auth;
	},

	login: async (payload: LoginRequest): Promise<LoginResponse> => {
		const res = await api.post<LoginResponse>('/auth/login', payload);
		return res.data;
	},

	logout: async (): Promise<void> => {
		await api.post('/auth/logout');
	},

	register: async (payload: RegisterRequest): Promise<RegisterResponse> => {
		const res = await api.post<{ staff: RegisterResponse }>('/auth/register', payload);
		return res.data.staff;
	},

	requestPasswordReset: async (payload: ResetPasswordRequest): Promise<void> => {
		await api.post('/auth/reset-password', payload);
	},

	verifyResetCode: async (payload: VerifyResetCodeRequest): Promise<void> => {
		await api.post('/auth/reset-password/verify', payload);
	},

	changePassword: async (payload: ChangePasswordRequest): Promise<void> => {
		await api.post('/auth/change-password', payload);
	},
};