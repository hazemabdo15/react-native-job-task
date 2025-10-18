export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse extends AuthUser {
  token: string;
  refreshToken?: string;
}
