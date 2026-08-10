export interface AuthUserResponse {
  id: string;
  email: string;
  name: string;
  authProvider: 'local' | 'linkedin';
}

export interface AuthTokenResponse {
  user: AuthUserResponse;
  token: string;
}
