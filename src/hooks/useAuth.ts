import { getMe, login } from "@/src/api/auth";
import { clearCredentials, setCredentials } from "@/src/store/slices/authSlice";
import { unlockApp } from "@/src/store/slices/lockSlice";
import { useAppDispatch, useAppSelector } from "@/src/store/storeHooks";
import type { LoginPayload, LoginResponse } from "@/src/types/auth";
import { queryClient } from "@/src/utils/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

const authKeys = {
  root: ["auth"] as const,
  me: () => [...authKeys.root, "me"] as const,
};

const extractAuthPayload = (response: LoginResponse) => {
  const { token, refreshToken, ...user } = response;

  return {
    token,
    refreshToken,
    user,
  };
};

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.auth);

  const mutation = useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: async (data: any) => {
      const payload = extractAuthPayload(data);
      dispatch(setCredentials(payload));
      dispatch(unlockApp());
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });

  const logout = useCallback(async () => {
    dispatch(clearCredentials());
    dispatch(unlockApp());
    await queryClient.clear();
  }, [dispatch]);

  return {
    ...authState,
    login: mutation.mutateAsync,
    isLoggingIn: mutation.isPending,
    loginError: mutation.error,
    logout,
  };
};

export const useAuthenticatedUser = () =>
  useAppSelector((state) => state.auth.user);

export const useSessionValidation = () => {
  const token = useAppSelector((state) => state.auth.token);

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: getMe,
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnReconnect: true,
  });
};
