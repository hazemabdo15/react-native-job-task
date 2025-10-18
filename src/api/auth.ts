import type { AuthUser, LoginPayload, LoginResponse } from "@/src/types/auth";
import apiClient from "./client";

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", payload);
  return data;
};

export const getMe = async (): Promise<AuthUser> => {
  const { data } = await apiClient.get<AuthUser>("/auth/me");
  return data;
};
