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
import { authService } from "../../src/services/authServices";
import { useRouter } from "expo-router";
import { Ionicons, Feather } from "@expo/vector-icons";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password || !passwordConfirmation) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== passwordConfirmation) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      const response = await authService.register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      if (response.success || response.token) {
        Alert.alert("Success", "Account created successfully!");

        router.replace("/(tabs)");
      } else {
        Alert.alert(
          "Registration Failed",
          response.message || "Please check your input",
        );
      }
    } catch (error: any) {
      // console.error("Register error:", error);
      const errorData = error.response?.data;

      if (errorData?.errors) {
        const errorMessages = Object.values(errorData.errors).flat().join("\n");
        Alert.alert("Validation Error", errorMessages);
      } else {
        Alert.alert("Error", errorData?.message || "Server connection error");
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#1E1E2D" />
      </TouchableOpacity>

      <View style={styles.headerContainer}>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>
          Join BlogHub and start your blogging journey.
        </Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.inputWrapper}>
          <Feather
            name="user"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Enter your full name"
            placeholderTextColor="#A0A0AB"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Feather
            name="mail"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Enter your email"
            placeholderTextColor="#A0A0AB"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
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
            placeholder="Create a password"
            placeholderTextColor="#A0A0AB"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={styles.input}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Feather
              name={showPassword ? "eye" : "eye-off"}
              size={20}
              color="#7C7C8A"
            />
          </TouchableOpacity>
        </View>

        {/* Confirm Password Input */}
        <View style={styles.inputWrapper}>
          <Feather
            name="lock"
            size={20}
            color="#7C7C8A"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Confirm your password"
            placeholderTextColor="#A0A0AB"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            secureTextEntry={!showConfirmPassword}
            style={styles.input}
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Feather
              name={showConfirmPassword ? "eye" : "eye-off"}
              size={20}
              color="#7C7C8A"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.termsContainer}>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setAgreeTerms(!agreeTerms)}
          >
            <View
              style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}
            >
              {agreeTerms && <Feather name="check" size={12} color="#fff" />}
            </View>
          </TouchableOpacity>
          <Text style={styles.termsText}>
            I agree to the{" "}
            <Text style={styles.termsLink}>Terms & Conditions</Text> and{" "}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleRegister}>
          <Text style={styles.primaryButtonText}>Create Account</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footerContainer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TouchableOpacity onPress={() => router.push("/auth/login" as any)}>
          <Text style={styles.linkText}>Login</Text>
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
    marginBottom: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#7C7C8A",
    textAlign: "center",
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
    marginBottom: 14,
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
  termsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
    marginTop: 4,
  },
  checkboxContainer: {
    marginTop: 2,
    marginRight: 10,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: "#A0A0AB",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#6C5CE7",
    borderColor: "#6C5CE7",
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: "#7C7C8A",
    lineHeight: 18,
  },
  termsLink: {
    color: "#6C5CE7",
    fontWeight: "500",
  },
  primaryButton: {
    backgroundColor: "#6C5CE7",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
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
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  footerText: {
    color: "#7C7C8A",
    fontSize: 14,
  },
  linkText: {
    color: "#6C5CE7",
    fontSize: 14,
    fontWeight: "bold",
  },
});
