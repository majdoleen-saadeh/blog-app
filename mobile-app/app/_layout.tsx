import "react-native-gesture-handler";
import React from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { ThemeProvider, useTheme } from "../src/context/ThemeContext";
import { View, ActivityIndicator, StyleSheet } from "react-native";

import { GestureHandlerRootView } from "react-native-gesture-handler";

function RootLayoutNav() {
  const { token, isLoading } = useAuth();
  const { theme } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  React.useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = (segments as string[]).includes("auth");
    if (!token && !inAuthGroup) {
      router.replace("/auth/login" as any);
    } else if (token && inAuthGroup) {
      router.replace("/(tabs)" as any);
    }
  }, [token, segments, isLoading]);

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <ThemeProvider>
          <RootLayoutNav />
        </ThemeProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
