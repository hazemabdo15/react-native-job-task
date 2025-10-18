import { MMKV } from "react-native-mmkv";

export const mmkv = new MMKV({ id: "store-app" });

const getItem = (key: string) => {
  try {
    return mmkv.getString(key) ?? null;
  } catch (error) {
    return null;
  }
};

const setItem = (key: string, value: string) => {
  try {
    mmkv.set(key, value);
  } catch (error) {
    throw error;
  }
};

const removeItem = (key: string) => {
  try {
    mmkv.delete(key);
  } catch (error) {
    throw error;
  }
};

export const reduxStorage = {
  getItem: async (key: string) => getItem(key),
  setItem: async (key: string, value: string) => setItem(key, value),
  removeItem: async (key: string) => removeItem(key),
};

export const syncStorage = {
  getItem,
  setItem,
  removeItem,
};
