export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: 'Admin' | 'User';
  spoilerSafeMode: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}
