import { useNetInfo } from "@react-native-community/netinfo";
import { useMemo } from "react";

export const useNetworkStatus = () => {
  const netInfo = useNetInfo();

  return useMemo(
    () => ({
      isConnected: netInfo.isConnected ?? true,
      isInternetReachable: netInfo.isInternetReachable ?? true,
      type: netInfo.type,
      details: netInfo.details,
    }),
    [
      netInfo.details,
      netInfo.isConnected,
      netInfo.isInternetReachable,
      netInfo.type,
    ]
  );
};
