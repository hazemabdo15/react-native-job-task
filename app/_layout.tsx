import { persistor, store } from "@/src/store/store";
import {
  bootstrapQueryClientPersistence,
  queryClient,
} from "@/src/utils/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

export default function RootLayout() {
  useEffect(() => {
    bootstrapQueryClientPersistence();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <Slot />
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  );
}
