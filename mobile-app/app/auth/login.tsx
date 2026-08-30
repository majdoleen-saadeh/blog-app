import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { AppText as Text } from "../../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useTheme } from "../../src/context/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login, loginAsGuest } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();

  useEffect(() => {
    const loadRememberedCredentials = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem("rememberedEmail");
        const savedPassword = await AsyncStorage.getItem("rememberedPassword");

        if (savedEmail && savedPassword) {
          setEmail(savedEmail);
          setPassword(savedPassword);
          setRememberMe(true);
        }
      } catch (error) {
        console.error("Failed to load credentials", error);
      }
    };

    loadRememberedCredentials();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    const success = await login(email.trim(), password.trim());
    if (success) {
      try {
        if (rememberMe) {
          await AsyncStorage.setItem("rememberedEmail", email.trim());
          await AsyncStorage.setItem("rememberedPassword", password.trim());
        } else {
          await AsyncStorage.removeItem("rememberedEmail");
          await AsyncStorage.removeItem("rememberedPassword");
        }
      } catch (error) {
        console.error("Failed to save credentials", error);
      }

      router.replace("/(tabs)");
    } else {
      Alert.alert("Login Failed", "Invalid credentials or server error");
    }
  };
  const handleGuestLogin = async () => {
    try {
      await loginAsGuest();
    } catch (error) {
      console.error(error);
    } finally {
      router.replace("/(tabs)");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.headerContainer}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Welcome back!
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Login to continue reading and publishing.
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
            name="user"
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
            style={[styles.input, { color: theme.textPrimary }]}
          />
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
            placeholder="Enter your password"
            placeholderTextColor={theme.placeholder}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={[styles.input, { color: theme.textPrimary }]}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Feather
              name={showPassword ? "eye" : "eye-off"}
              size={20}
              color={theme.iconColor}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.rowBetween}>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setRememberMe(!rememberMe)}
          >
            <View
              style={[
                styles.checkbox,
                { borderColor: theme.iconColor },
                rememberMe && {
                  backgroundColor: theme.accent,
                  borderColor: theme.accent,
                },
              ]}
            >
              {rememberMe && <Feather name="check" size={12} color="#fff" />}
            </View>
            <Text
              style={[styles.checkboxLabel, { color: theme.textSecondary }]}
            >
              Remember me
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/auth/forgot-password" as any)}
          >
            <Text style={[styles.forgotText, { color: theme.accent }]}>
              Forgot password?
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            { backgroundColor: theme.accent, shadowColor: theme.accent },
          ]}
          onPress={handleLogin}
        >
          <Text style={styles.primaryButtonText}>Login</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dividerContainer}>
        <View style={[styles.line, { backgroundColor: theme.borderColor }]} />
        <Text style={[styles.dividerText, { color: theme.textSecondary }]}>
          or continue with
        </Text>
        <View style={[styles.line, { backgroundColor: theme.borderColor }]} />
      </View>

      <View style={styles.socialContainer}>
        <TouchableOpacity
          style={[
            styles.socialButton,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <Ionicons name="logo-google" size={22} color="#EA4335" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.socialButton,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <Ionicons name="logo-apple" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.socialButton,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <Ionicons name="logo-facebook" size={22} color="#1877F2" />
        </TouchableOpacity>
      </View>

      <View style={styles.footerContainer}>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Don't have an account?{" "}
        </Text>
        <TouchableOpacity onPress={() => router.push("/auth/register" as any)}>
          <Text style={[styles.linkText, { color: theme.accent }]}>
            Sign up
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.guestButton} onPress={handleGuestLogin}>
        <Text style={[styles.guestButtonText, { color: theme.textSecondary }]}>
          Continue as Guest
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  headerContainer: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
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
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderRadius: 4,
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxLabel: {
    fontSize: 14,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: "500",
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
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 13,
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
  },
  linkText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  guestButton: {
    marginTop: 24,
    alignItems: "center",
    paddingVertical: 10,
  },
  guestButtonText: {
    fontSize: 15,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
});
