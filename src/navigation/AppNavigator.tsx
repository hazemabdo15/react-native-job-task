import LockOverlay from "@/src/components/LockOverlay";
import { useSessionValidation } from "@/src/hooks/useAuth";
import { useAutoLock } from "@/src/hooks/useAutoLock";
import { useAppSelector } from "@/src/store/storeHooks";
import {
  NavigationContainer,
  NavigationIndependentTree,
} from "@react-navigation/native";
import { ReactNode } from "react";
import { View } from "react-native";
import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";

const AutoLockBoundary = ({ children }: { children: ReactNode }) => {
  const { recordActivity } = useAutoLock();

  return (
    <View style={{ flex: 1 }} onTouchStart={recordActivity}>
      {children}
    </View>
  );
};

const AppNavigator = () => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  useSessionValidation();

  return (
    <NavigationIndependentTree>
      <AutoLockBoundary>
        <NavigationContainer>
          {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
        </NavigationContainer>
        <LockOverlay />
      </AutoLockBoundary>
    </NavigationIndependentTree>
  );
};

export default AppNavigator;
