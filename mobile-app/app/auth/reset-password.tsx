import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { api } from "../../src/services/api";
import { useTheme } from "../../src/context/ThemeContext";

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const { theme } = useTheme();

  const [token, setToken] = useState("5555");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!token || !password || !passwordConfirmation) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== passwordConfirmation) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      setIsLoading(true);

      await api.post("/auth/reset-password", {
        email: email,
        token: token,
        password: password,
        password_confirmation: passwordConfirmation,
      });

      Alert.alert("Success", "Your password has been reset successfully.", [
        { text: "Login", onPress: () => router.replace("/auth/login") },
      ]);
    } catch (error: any) {
      //console.error("Reset password error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message ||
          "Failed to reset password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
      </TouchableOpacity>

      <View style={styles.headerContainer}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Create New Password
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Enter the verification code and your new secure password.
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* Verification Code Input */}
        <View style={styles.inputWrapper}>
          <Feather
            name="hash"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Verification Code"
            placeholderTextColor="#A0A0AB"
            value={token}
            onChangeText={setToken}
            style={styles.input}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Feather
            name="lock"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="New Password"
            placeholderTextColor="#A0A0AB"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Feather
            name="check-circle"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Confirm New Password"
            placeholderTextColor="#A0A0AB"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            secureTextEntry
            style={styles.input}
          />
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, isLoading && { opacity: 0.7 }]}
          onPress={handleResetPassword}
          disabled={isLoading}
        >
          <Text style={styles.primaryButtonText}>
            {isLoading ? "Resetting..." : "Reset Password"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 24,
    padding: 8,
  },
  headerContainer: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: "#7C7C8A",
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  formContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 20,
    backgroundColor: "#FAFAFC",
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#1E1E2D",
  },
  primaryButton: {
    backgroundColor: "#6C5CE7",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#6C5CE7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
