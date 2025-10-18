import type { PersistConfig } from "redux-persist";
import { reduxStorage } from "../utils/mmkv";

// Keep auth and lock slices persisted for session and security state.
export const rootPersistConfig: PersistConfig<unknown> = {
  key: "root",
  storage: reduxStorage,
  whitelist: ["auth", "lock"],
};
