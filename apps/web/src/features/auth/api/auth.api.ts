import apiClient from '@/shared/api/axios';
import type { AuthResponse, CurrentUser, LoginRequest } from '@/shared/types/auth';

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('auth/login', data);
    return response.data;
  },

  refresh: async (token: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('auth/refresh', { token });
    return response.data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await apiClient.post('auth/logout', { refreshToken });
  },

  getCurrentUser: async (): Promise<CurrentUser> => {
    const response = await apiClient.get<CurrentUser>('me');
    return response.data;
  },
};
