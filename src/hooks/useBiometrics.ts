import { useCallback, useEffect, useMemo, useState } from "react";
import ReactNativeBiometrics, {BiometryTypes} from "react-native-biometrics";

type BiometryType = typeof BiometryTypes[keyof typeof BiometryTypes];

interface BiometricsState {
  isAvailable: boolean;
  biometryType: BiometryType | null;
}

const defaultState: BiometricsState = {
  isAvailable: false,
  biometryType: null,
};

export const useBiometrics = () => {
  const rnBiometrics = useMemo(() => new ReactNativeBiometrics(), []);
  const [state, setState] = useState<BiometricsState>(defaultState);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    rnBiometrics
      .isSensorAvailable()
      .then((resultObject) => {
        if (!mounted) {
          return;
        }

        const { available, biometryType } = resultObject;

        setState({
          isAvailable: available,
          biometryType: available ? biometryType ?? null : null,
        });
      })
      .catch((err) => {
        if (!mounted) {
          return;
        }

        setError(err?.message ?? "Biometrics is unavailable");
        setState(defaultState);
      });

    return () => {
      mounted = false;
    };
  }, [rnBiometrics]);

  const prompt = useCallback(
    async (promptMessage = "Unlock with biometrics") => {
      if (!state.isAvailable) {
        return false;
      }

      try {
        const { success } = await rnBiometrics.simplePrompt({ promptMessage });
        return success;
      } catch (err: any) {
        setError(err?.message ?? "Biometric authentication failed");
        return false;
      }
    },
    [rnBiometrics, state.isAvailable]
  );

  return {
    ...state,
    prompt,
    error,
  };
};
