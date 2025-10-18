import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface LockState {
  isLocked: boolean;
  lastActivityTime: number | null;
}

const initialState: LockState = {
  isLocked: false,
  lastActivityTime: null,
};

const lockSlice = createSlice({
  name: "lock",
  initialState,
  reducers: {
    lockApp: (state) => {
      state.isLocked = true;
    },
    unlockApp: (state) => {
      state.isLocked = false;
      state.lastActivityTime = Date.now();
    },
    updateActivity: (
      state,
      action: PayloadAction<number | null | undefined>
    ) => {
      state.lastActivityTime = action.payload ?? Date.now();
    },
  },
});

export const { lockApp, unlockApp, updateActivity } = lockSlice.actions;
export default lockSlice.reducer;
