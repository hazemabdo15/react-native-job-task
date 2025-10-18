import { combineReducers, configureStore } from "@reduxjs/toolkit";
import type { PersistConfig } from "redux-persist";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import { rootPersistConfig } from "./persistConfig";
import authReducer from "./slices/authSlice";
import lockReducer from "./slices/lockSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  lock: lockReducer,
});

const persistedReducer = persistReducer(
  rootPersistConfig as PersistConfig<ReturnType<typeof rootReducer>>,
  rootReducer
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
