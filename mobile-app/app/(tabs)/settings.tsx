import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../../src/context/AuthContext";

const SettingRow = ({
  icon,
  title,
  rightElement,
  isLast = false,
  onPress,
}: any) => (
  <TouchableOpacity
    style={[styles.row, !isLast && styles.rowBorder]}
    onPress={onPress}
    activeOpacity={0.7}
    disabled={!onPress && !rightElement}
  >
    <View style={styles.rowLeft}>
      <Feather name={icon} size={20} color="#7C7C8A" style={styles.rowIcon} />
      <Text style={styles.rowTitle}>{title}</Text>
    </View>
    {rightElement ? (
      rightElement
    ) : (
      <Feather name="chevron-right" size={20} color="#C4C4CC" />
    )}
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => await logout(),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={24} color="#1E1E2D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.sectionContainer}>
          <SettingRow
            icon="lock"
            title="Change Password"
            isLast
            onPress={() => router.push("/change-password" as any)}
          />
        </View>

        <Text style={styles.sectionTitle}>Content</Text>
        <View style={styles.sectionContainer}>
          <SettingRow
            icon="bookmark"
            title="Saved Posts"
            isLast
            onPress={() => router.push("/saved-posts" as any)}
          />
        </View>

        <Text style={styles.sectionTitle}>General</Text>
        <View style={styles.sectionContainer}>
          <SettingRow
            icon="moon"
            title="Appearance"
            rightElement={
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Light</Text>
              </View>
            }
          />
          <SettingRow
            icon="globe"
            title="Language"
            isLast
            rightElement={
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={selectedLanguage}
                  style={styles.picker}
                  onValueChange={(itemValue) => setSelectedLanguage(itemValue)}
                  mode="dropdown"
                >
                  <Picker.Item label="English" value="en" />
                  <Picker.Item label="العربية" value="ar" />
                </Picker>
              </View>
            }
          />
        </View>

        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.sectionContainer}>
          <SettingRow
            icon="help-circle"
            title="Help Center"
            onPress={() => {}}
          />
          <SettingRow
            icon="shield"
            title="Privacy Policy"
            isLast
            onPress={() => {}}
          />
        </View>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Feather
            name="log-out"
            size={20}
            color="#FF4757"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFC" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FAFAFC",
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E1E2D" },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  rowLeft: { flexDirection: "row", alignItems: "center" },
  rowIcon: { marginRight: 12 },
  rowTitle: { fontSize: 15, fontWeight: "500", color: "#4A4A5A" },
  badge: {
    backgroundColor: "#F3F0FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { color: "#6C5CE7", fontSize: 12, fontWeight: "bold" },
  pickerContainer: { width: 140, height: 40, justifyContent: "center" },
  picker: { width: "100%", color: "#7C7C8A" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 30 },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FF4757",
    borderRadius: 12,
    paddingVertical: 14,
    backgroundColor: "#FFF",
  },
  logoutText: { fontSize: 16, fontWeight: "bold", color: "#FF4757" },
});
