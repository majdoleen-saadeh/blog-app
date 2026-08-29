import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { AppText as Text } from "../../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { api } from "../../src/services/api";
import { useTheme } from "../../src/context/ThemeContext";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { theme } = useTheme();

  const handleSendResetLink = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }

    try {
      setIsLoading(true);
      const formData = new FormData();
      formData.append("email", email);

      await api.post("/auth/forgot-password", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      Alert.alert(
        "Code Sent",
        "We have sent a verification code to your email.",
        [
          {
            text: "Enter Code",
            onPress: () =>
              router.push({
                pathname: "/auth/reset-password",
                params: { email },
              }),
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Something went wrong",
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
          Forgot Password?
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          No worries! Enter your email and we'll send you a link to reset your
          password.
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* Email Input */}
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: theme.inputBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <Feather
            name="mail"
            size={20}
            color={theme.iconColor}
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Enter your email"
            placeholderTextColor={theme.placeholder}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[styles.input, { color: theme.textPrimary }]}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            { backgroundColor: theme.accent, shadowColor: theme.accent },
            isLoading && { opacity: 0.7 },
          ]}
          onPress={handleSendResetLink}
          disabled={isLoading}
        >
          <Text style={styles.primaryButtonText}>
            {isLoading ? "Sending..." : "Send Reset Link"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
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
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 24,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  primaryButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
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
