import React, { useState, useRef } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Keyboard,
} from "react-native";
import { AppText as Text } from "../../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../src/context/ThemeContext";

export default function VerifyOtpScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const { theme } = useTheme();

  const [token, setToken] = useState("");
  const [isOtpFocused, setIsOtpFocused] = useState(false);
  const otpInputRef = useRef<TextInput>(null);

  const handleVerifyCode = () => {
    if (token.length !== 4) {
      Alert.alert("Error", "Please enter the 4-digit verification code.");
      return;
    }

    Keyboard.dismiss();
    router.push({
      pathname: "/auth/reset-password",
      params: { email, token },
    });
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
          Verify OTP
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Enter the 4-digit verification code sent to {email}
        </Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.otpSection}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => otpInputRef.current?.focus()}
            style={styles.otpBoxesContainer}
          >
            {[0, 1, 2, 3].map((index) => {
              const isFilled = token.length > index;
              const isActive = token.length === index && isOtpFocused;

              return (
                <View
                  key={index}
                  style={[
                    styles.otpBox,
                    {
                      backgroundColor: theme.inputBackground,
                      borderColor: isActive ? theme.accent : theme.borderColor,
                    },
                    isActive && styles.otpBoxActive,
                  ]}
                >
                  <Text style={[styles.otpText, { color: theme.textPrimary }]}>
                    {isFilled ? "●" : ""}
                  </Text>
                </View>
              );
            })}
          </TouchableOpacity>

          <TextInput
            ref={otpInputRef}
            value={token}
            onChangeText={(text) =>
              setToken(text.replace(/[^0-9]/g, "").slice(0, 4))
            }
            keyboardType="number-pad"
            maxLength={4}
            style={styles.hiddenOtpInput}
            onFocus={() => setIsOtpFocused(true)}
            onBlur={() => setIsOtpFocused(false)}
            autoFocus
          />
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            { backgroundColor: theme.accent, shadowColor: theme.accent },
          ]}
          onPress={handleVerifyCode}
        >
          <Text style={styles.primaryButtonText}>Verify Code</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, justifyContent: "center" },
  backButton: {
    position: "absolute",
    top: 50,
    left: 24,
    padding: 8,
    zIndex: 10,
  },
  headerContainer: { marginBottom: 30, alignItems: "center" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 12 },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  formContainer: { marginBottom: 16 },
  otpSection: { marginBottom: 26 },
  otpBoxesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  otpBox: {
    width: 60,
    height: 65,
    borderWidth: 1.5,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  otpBoxActive: { borderWidth: 2 },
  otpText: { fontSize: 22 },
  hiddenOtpInput: { position: "absolute", width: 1, height: 1, opacity: 0 },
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
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
