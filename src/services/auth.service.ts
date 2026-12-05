import { apiClient } from './api';
import {
  LoginRequest,
  LoginResponse,
  TokenRefreshRequest,
  TokenRefreshResponse,
  UserInfo,
} from '@/types/auth.types';

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      '/api/auth/login/',
      {
        // Swagger uses `username`; the deployed backend has also used `login`.
        // Sending both keeps the client compatible with both serializer versions.
        username: credentials.login,
        login: credentials.login,
        password: credentials.password,
      }
    );
    if (response.data.access) {
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
    }
    return response.data;
  },

  async getMe(): Promise<UserInfo> {
    try {
      const response = await apiClient.get<UserInfo>('/api/auth/me/');
      return response.data;
    } catch (authMeError: any) {
      // Some deployed Swagger versions expose the current user through the
      // profile endpoint instead of /auth/me/.
      if (authMeError?.response?.status === 401) throw authMeError;
      const response = await apiClient.get<any>('/api/profile/');
      const data = response.data?.user || response.data?.profile || response.data;
      const role = data?.role || data?.user_role || data?.roles?.[0] || 'student';
      return {
        id: Number(data?.id ?? 0),
        username: data?.username || data?.login || '',
        role,
        roles: Array.isArray(data?.roles) ? data.roles : [role],
      };
    }
  },

  async refreshToken(payload: TokenRefreshRequest): Promise<TokenRefreshResponse> {
    const response = await apiClient.post<TokenRefreshResponse>(
      '/api/auth/refresh/',
      payload
    );
    if (response.data.access) {
      localStorage.setItem('access_token', response.data.access);
    }
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  },

  getStoredAccessToken(): string | null {
    return localStorage.getItem('access_token');
  },
};
