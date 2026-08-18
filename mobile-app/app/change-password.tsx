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
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { api } from "../src/services/api";

export default function ChangePasswordScreen() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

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
      //console.error("Change password error:", error);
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
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#1E1E2D" />
      </TouchableOpacity>

      <View style={styles.headerContainer}>
        <Text style={styles.title}>Change Password</Text>
        <Text style={styles.subtitle}>
          Update your password to keep your account secure.
        </Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.inputWrapper}>
          <Feather
            name="unlock"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Current Password"
            placeholderTextColor="#A0A0AB"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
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
            value={newPassword}
            onChangeText={setNewPassword}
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
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.input}
          />
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, isLoading && { opacity: 0.7 }]}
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
    backgroundColor: "#fff",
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
