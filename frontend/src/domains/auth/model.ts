export type LoginRequest = {
  login: string;
  password: string;
};

export type LoginResponse = {
  must_change_password: boolean;
};

export type MeResponse = {
  id: string;
  staff_id: string;
  username: string;
  role: string;
  permissions: string[];
};

export type RegisterRequest = {
  name: string;
  phone: string;
  username: string;
  role_id: string;
};

export type RegisterResponse = {
  staff_id: string;
  username: string;
  generated_password: string;
};

export type ChangePasswordRequest = {
  old_password: string;
  new_password: string;
};

export type RequestPasswordResetRequest = {
  phone: string;
};

export type VerifyResetCodeRequest = {
  phone: string;
  code: string;
};

export type ConfirmPasswordResetRequest = {
  phone: string;
  new_password: string;
};

export type UsernamesResponse = {
  usernames: string[];
};
