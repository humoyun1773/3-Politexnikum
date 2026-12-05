export type { LoginInput, LoginResponse, TokenObtainPair, TokenRefresh, UserInfo } from './openapi.types';

export interface LoginRequest {
  login: string;
  password: string;
}

export interface TokenRefreshRequest {
  refresh: string;
}

export interface TokenRefreshResponse {
  access: string;
}
