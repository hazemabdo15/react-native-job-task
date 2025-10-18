import { lockApp, updateActivity } from "@/src/store/slices/lockSlice";
import { useAppDispatch, useAppSelector } from "@/src/store/storeHooks";
import { AUTO_LOCK_TIMEOUT_MS } from "@/src/utils/constants";
import { useCallback, useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";

export const useAutoLock = () => {
  const dispatch = useAppDispatch();
  const { isLocked, lastActivityTime } = useAppSelector((state) => state.lock);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const scheduleLock = useCallback(() => {
    clearTimer();

    if (isLocked) {
      return;
    }

    timeoutRef.current = setTimeout(() => {
      dispatch(lockApp());
    }, AUTO_LOCK_TIMEOUT_MS);
  }, [clearTimer, dispatch, isLocked]);

  const recordActivity = useCallback(() => {
    dispatch(updateActivity(Date.now()));
  }, [dispatch]);

  useEffect(() => {
    if (lastActivityTime === null) {
      dispatch(updateActivity(Date.now()));
      return;
    }

    scheduleLock();
  }, [dispatch, lastActivityTime, scheduleLock]);

  useEffect(() => {
    const handleAppState = (nextAppState: AppStateStatus) => {
      if (nextAppState !== "active") {
        dispatch(lockApp());
      } else {
        recordActivity();
      }
    };

    const subscription = AppState.addEventListener("change", handleAppState);

    return () => {
      subscription.remove();
      clearTimer();
    };
  }, [clearTimer, dispatch, recordActivity]);

  return {
    recordActivity,
  };
};
