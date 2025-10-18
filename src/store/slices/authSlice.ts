import { AuthUser } from "@/src/types/auth";
import { SUPERADMIN_USERNAME } from "@/src/utils/constants";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isSuperadmin: boolean;
}

const initialState: AuthState = {
  token: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
  isSuperadmin: false,
};

interface CredentialsPayload {
  token: string;
  refreshToken?: string;
  user: AuthUser;
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<CredentialsPayload>) => {
      const { token, refreshToken, user } = action.payload;
      state.token = token;
      state.refreshToken = refreshToken ?? null;
      state.user = user;
      state.isAuthenticated = true;
      state.isSuperadmin = user.username === SUPERADMIN_USERNAME;
    },
    updateUser: (state, action: PayloadAction<AuthUser>) => {
      if (!state.user) {
        return;
      }

      state.user = { ...state.user, ...action.payload };
      state.isSuperadmin = action.payload.username === SUPERADMIN_USERNAME;
    },
    clearCredentials: () => ({ ...initialState }),
  },
});

export const { setCredentials, clearCredentials, updateUser } =
  authSlice.actions;
export default authSlice.reducer;
