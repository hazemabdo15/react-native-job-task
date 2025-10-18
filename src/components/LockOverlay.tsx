import { useAuth } from "@/src/hooks/useAuth";
import { useBiometrics } from "@/src/hooks/useBiometrics";
import { unlockApp } from "@/src/store/slices/lockSlice";
import { useAppDispatch, useAppSelector } from "@/src/store/storeHooks";
import type { AxiosError } from "axios";
import { useEffect, useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "./theme";

const LockOverlay = () => {
  const dispatch = useAppDispatch();
  const { isLocked } = useAppSelector((state) => state.lock);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { isAvailable, prompt } = useBiometrics();
  const { login, isLoggingIn, loginError, logout } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLocked || !isAvailable || !isAuthenticated) {
      return;
    }

    let mounted = true;

    const attemptUnlock = async () => {
      const success = await prompt("Unlock the store app");

      if (success && mounted) {
        dispatch(unlockApp());
      }
    };

    attemptUnlock();

    return () => {
      mounted = false;
    };
  }, [dispatch, isAvailable, isLocked, isAuthenticated, prompt]);

  const handleFallbackUnlock = async () => {
    if (!password.trim()) {
      setError("Enter your password to continue");
      return;
    }

    if (!user?.username) {
      setError("No stored user. Please sign in again.");
      return;
    }

    try {
      await login({ username: user.username, password });
      dispatch(unlockApp());
      setPassword("");
      setError(null);
    } catch (err) {
      let message = "Password validation failed";

      if (err && typeof err === "object") {
        if ((err as AxiosError)?.isAxiosError) {
          const axiosError = err as AxiosError<{ message?: string }>;
          const apiMessage = axiosError.response?.data?.message;

          if (apiMessage) {
            message = apiMessage;
          } else if (axiosError.response?.status === 400) {
            message = "Incorrect password. Try again or sign out.";
          } else if (axiosError.message) {
            message = axiosError.message;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }
      } else if (loginError instanceof Error) {
        message = loginError.message;
      }

      setError(message);
    }
  };

  if (!isLocked || !isAuthenticated) {
    return null;
  }

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isLocked}
      onRequestClose={logout}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>App Locked</Text>
          <Text style={styles.subtitle}>
            Authenticate with biometrics or re-enter your password.
          </Text>

          <TextInput
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setError(null);
            }}
            secureTextEntry
            placeholder="Password"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleFallbackUnlock}
            disabled={isLoggingIn}
          >
            <Text style={styles.buttonText}>
              {isLoggingIn ? "Verifying..." : "Unlock with Password"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={logout}>
            <Text style={styles.secondaryButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: colors.text,
    marginBottom: 12,
  },
  error: {
    color: colors.error,
    marginBottom: 12,
    textAlign: "center",
  },
  button: {
    backgroundColor: colors.primary,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  buttonText: {
    color: colors.onPrimary,
    fontWeight: "600",
    fontSize: 16,
  },
  secondaryButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontWeight: "500",
  },
});

export default LockOverlay;
