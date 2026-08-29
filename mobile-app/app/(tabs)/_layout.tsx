import React from "react";
import { Alert } from "react-native";
import { withLayoutContext } from "expo-router";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../../src/context/ThemeContext";
import { useAuth } from "../../src/context/AuthContext";

const Tab = createMaterialTopTabNavigator();
const MaterialTopTabs = withLayoutContext(Tab.Navigator);

export default function TabsLayout() {
  const { theme } = useTheme();
  const { token, logout } = useAuth();
  const router = useRouter();
  const isGuest = token === "GUEST";

  const handleProtectedTab = (e: any) => {
    if (isGuest) {
      e.preventDefault();
      Alert.alert("Login Required", "Please log in to access this page.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log In",
          style: "default",
          onPress: async () => {
            if (logout) await logout();
            router.replace("/auth/login");
          },
        },
      ]);
    }
  };

  return (
    <MaterialTopTabs
      tabBarPosition="bottom"
      screenOptions={{
        lazy: false,
        swipeEnabled: !isGuest,
        tabBarShowIcon: true,
        tabBarActiveTintColor: theme.tabActive,
        tabBarInactiveTintColor: theme.tabInactive,
        tabBarIndicatorStyle: {
          backgroundColor: theme.accent,
          height: 3,
          top: 0,
        },
        tabBarStyle: {
          backgroundColor: theme.cardBackground,
          borderTopWidth: 1,
          borderTopColor: theme.borderColor,
          height: 65,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          textTransform: "none",
          margin: 0,
          marginTop: 2,
        },
      }}
    >
      <MaterialTopTabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }: { color: string }) => (
            <Feather name="home" size={22} color={color} />
          ),
        }}
      />

      <MaterialTopTabs.Screen
        name="my-posts"
        listeners={{ tabPress: handleProtectedTab }}
        options={{
          title: "My Posts",
          tabBarIcon: ({ color }: { color: string }) => (
            <Feather name="file-text" size={22} color={color} />
          ),
        }}
      />

      <MaterialTopTabs.Screen
        name="create"
        listeners={{ tabPress: handleProtectedTab }}
        options={{
          title: "Create",
          tabBarIcon: ({ color }: { color: string }) => (
            <Feather name="plus-square" size={22} color={color} />
          ),
        }}
      />

      <MaterialTopTabs.Screen
        name="profile"
        listeners={{ tabPress: handleProtectedTab }}
        options={{
          title: "Profile",
          tabBarIcon: ({ color }: { color: string }) => (
            <Feather name="user" size={22} color={color} />
          ),
        }}
      />

      <MaterialTopTabs.Screen
        name="settings"
        listeners={{ tabPress: handleProtectedTab }}
        options={{
          title: "Settings",
          tabBarIcon: ({ color }: { color: string }) => (
            <Feather name="settings" size={22} color={color} />
          ),
        }}
      />
    </MaterialTopTabs>
  );
}
