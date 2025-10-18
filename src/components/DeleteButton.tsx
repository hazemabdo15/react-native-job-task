import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { colors } from "./theme";

interface Props {
  onPress: () => void;
  loading?: boolean;
}

const DeleteButton = ({ onPress, loading = false }: Props) => (
  <TouchableOpacity
    style={[styles.button, loading && styles.disabled]}
    onPress={onPress}
    disabled={loading}
  >
    {loading ? (
      <ActivityIndicator color={colors.onPrimary} size="small" />
    ) : (
      <Text style={styles.text}>Delete</Text>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.error,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    color: colors.onPrimary,
    fontWeight: "600",
  },
});

export default DeleteButton;
