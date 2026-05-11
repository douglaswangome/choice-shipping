import type {
  ChangePasswordRequest,
  ConfirmPasswordResetRequest,
  LoginRequest,
  LoginResponse,
  MeResponse,
  RegisterRequest,
  RegisterResponse,
  RequestPasswordResetRequest,
  UsernamesResponse,
  VerifyResetCodeRequest,
} from "@/domains/auth/model.ts";
import { api } from "@/shared/lib/api.ts";

export const OPERATIONS = {
  me: async (): Promise<MeResponse> => {
    const res = await api.get<{ auth: MeResponse }>("/auth/me");
    return res.data.auth;
  },

  usernames: async (): Promise<string[]> => {
    const res = await api.get<UsernamesResponse>("/auth/usernames");
    return res.data.usernames;
  },

  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>("/auth/login", payload);
    return res.data;
  },

  logout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },

  register: async (payload: RegisterRequest): Promise<RegisterResponse> => {
    const res = await api.post<{ staff: RegisterResponse }>(
      "/auth/register",
      payload,
    );
    return res.data.staff;
  },

  changePassword: async (payload: ChangePasswordRequest): Promise<void> => {
    await api.post("/auth/change-password", payload);
  },

  requestPasswordReset: async (
    payload: RequestPasswordResetRequest,
  ): Promise<void> => {
    await api.post("/auth/reset-password", payload);
  },

  verifyResetCode: async (payload: VerifyResetCodeRequest): Promise<void> => {
    await api.post("/auth/reset-password/verify", payload);
  },

  resetPassword: async (
    payload: ConfirmPasswordResetRequest,
  ): Promise<void> => {
    await api.post("/auth/reset-password/confirm", payload);
  },
};
