import { useAuth } from "@/src/hooks/useAuth";
import AllProductsScreen from "@/src/screens/AllProductsScreen";
import CategoryScreen from "@/src/screens/CategoryScreen";
import type { MainTabsParamList } from "@/src/types/navigation";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useCallback } from "react";
import { Alert } from "react-native";

const Tab = createBottomTabNavigator<MainTabsParamList>();

const SignOutPlaceholder = () => null;

const MainNavigator = () => {
  const { logout } = useAuth();

  const confirmLogout = useCallback(() => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => logout(),
      },
    ]);
  }, [logout]);

  const tabIcons: Record<
    keyof MainTabsParamList,
    keyof typeof Ionicons.glyphMap
  > = {
    AllProducts: "pricetags",
    Category: "grid",
    SignOut: "log-out",
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={tabIcons[route.name]} color={color} size={size} />
        ),
        tabBarActiveTintColor: "#4F46E5",
        tabBarInactiveTintColor: "#9CA3AF",
      })}
    >
      <Tab.Screen
        name="AllProducts"
        component={AllProductsScreen}
        options={{ title: "All Products" }}
      />
      <Tab.Screen
        name="Category"
        component={CategoryScreen}
        options={{ title: "Category" }}
      />
      <Tab.Screen
        name="SignOut"
        component={SignOutPlaceholder}
        options={{ title: "Sign Out" }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            event.preventDefault();
            confirmLogout();
          },
        })}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;
