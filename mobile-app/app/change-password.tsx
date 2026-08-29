import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { AppText as Text } from "../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { api } from "../src/services/api";
import { useTheme } from "../src/context/ThemeContext";

export default function ChangePasswordScreen() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const { theme } = useTheme();

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      await api.post("/me/password", {
        current_password: currentPassword,
        new_password: newPassword,
        password_confirmation: confirmPassword,
      });

      Alert.alert("Success", "Your password has been changed successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message ||
          "Failed to change password. Please try again.",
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
          Change Password
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Update your password to keep your account secure.
        </Text>
      </View>

      <View style={styles.formContainer}>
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
            name="unlock"
            size={20}
            color={theme.iconColor}
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Current Password"
            placeholderTextColor={theme.placeholder}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry={!showCurrentPassword}
            style={[styles.input, { color: theme.textPrimary }]}
          />
          <TouchableOpacity
            onPress={() => setShowCurrentPassword(!showCurrentPassword)}
          >
            <Feather
              name={showCurrentPassword ? "eye" : "eye-off"}
              size={20}
              color={theme.iconColor}
            />
          </TouchableOpacity>
        </View>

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
            name="lock"
            size={20}
            color={theme.iconColor}
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="New Password"
            placeholderTextColor={theme.placeholder}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!showNewPassword}
            style={[styles.input, { color: theme.textPrimary }]}
          />
          <TouchableOpacity
            onPress={() => setShowNewPassword(!showNewPassword)}
          >
            <Feather
              name={showNewPassword ? "eye" : "eye-off"}
              size={20}
              color={theme.iconColor}
            />
          </TouchableOpacity>
        </View>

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
            name="check-circle"
            size={20}
            color={theme.iconColor}
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Confirm New Password"
            placeholderTextColor={theme.placeholder}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            style={[styles.input, { color: theme.textPrimary }]}
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Feather
              name={showConfirmPassword ? "eye" : "eye-off"}
              size={20}
              color={theme.iconColor}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            { backgroundColor: theme.accent, shadowColor: theme.accent },
            isLoading && { opacity: 0.7 },
          ]}
          onPress={handleChangePassword}
          disabled={isLoading}
        >
          <Text style={styles.primaryButtonText}>
            {isLoading ? "Updating..." : "Update Password"}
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
    zIndex: 10,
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
    marginBottom: 20,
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
    marginTop: 10,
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
