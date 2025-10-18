import { useNetworkStatus } from "@/src/hooks/useNetworkStatus";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "./theme";

const OfflineBanner = () => {
  const { isConnected, isInternetReachable } = useNetworkStatus();
  const offline = !isConnected || !isInternetReachable;

  if (!offline) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>You are offline. Showing cached content.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.warning,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  text: {
    color: colors.surface,
    fontWeight: "500",
    textAlign: "center",
  },
});

export default OfflineBanner;
