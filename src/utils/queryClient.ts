import NetInfo from "@react-native-community/netinfo";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import {
  QueryClient,
  focusManager,
  onlineManager,
} from "@tanstack/react-query";
import { persistQueryClient } from "@tanstack/react-query-persist-client";
import { AppState } from "react-native";

import { QUERY_CACHE_BUSTER } from "./constants";
import { syncStorage } from "./mmkv";

focusManager.setEventListener((handleFocus) => {
  const subscription = AppState.addEventListener("change", (status) => {
    if (status === "active") {
      handleFocus();
    }
  });

  return () => subscription.remove();
});

onlineManager.setEventListener((setOnline) => {
  const unsubscribe = NetInfo.addEventListener((state) => {
    setOnline(Boolean(state.isConnected));
  });

  return () => unsubscribe();
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 60 * 60 * 1000,
      retry: 2,
      refetchOnReconnect: true,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    },
  },
});

const persister = createSyncStoragePersister({
  storage: syncStorage,
  key: QUERY_CACHE_BUSTER,
});

export const bootstrapQueryClientPersistence = () =>
  persistQueryClient({
    queryClient,
    persister,
    buster: QUERY_CACHE_BUSTER,
  });
