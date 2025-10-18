import { clearCredentials } from "@/src/store/slices/authSlice";
import { store } from "@/src/store/store";
import { API_BASE_URL, API_TIMEOUT } from "@/src/utils/constants";
import type {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import axios from "axios";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = store.getState().auth.token;

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      store.dispatch(clearCredentials());
    }

    return Promise.reject(error);
  }
);

export default apiClient;
