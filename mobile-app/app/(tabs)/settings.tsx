import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../../src/context/AuthContext";
import { useTheme } from "../../src/context/ThemeContext";

const SettingRow = ({
  icon,
  title,
  rightElement,
  isLast = false,
  onPress,
  theme,
}: any) => (
  <TouchableOpacity
    style={[
      styles.row,
      !isLast && { borderBottomWidth: 1, borderBottomColor: theme.borderColor },
    ]}
    onPress={onPress}
    activeOpacity={0.7}
    disabled={!onPress && !rightElement}
  >
    <View style={styles.rowLeft}>
      <Feather
        name={icon}
        size={20}
        color={theme.iconColor}
        style={styles.rowIcon}
      />
      <Text style={[styles.rowTitle, { color: theme.textSecondary }]}>
        {title}
      </Text>
    </View>
    {rightElement ? (
      rightElement
    ) : (
      <Feather name="chevron-right" size={20} color={theme.chevronColor} />
    )}
  </TouchableOpacity>
);

const BottomSheet = ({ visible, onClose, title, children, theme }: any) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent={true}
    onRequestClose={onClose}
  >
    <View style={styles.modalOverlay}>
      <TouchableOpacity
        style={styles.modalDismissArea}
        activeOpacity={1}
        onPress={onClose}
      />
      <View style={[styles.bottomSheet, { backgroundColor: theme.background }]}>
        <View style={styles.sheetHeader}>
          <View
            style={[styles.sheetHandle, { backgroundColor: theme.borderColor }]}
          />
          <View style={styles.sheetHeaderTop}>
            <Text style={[styles.sheetTitle, { color: theme.textPrimary }]}>
              {title}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Feather name="x" size={24} color={theme.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetContent}
        >
          {children}
        </ScrollView>
      </View>
    </View>
  </Modal>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const { mode, theme, setMode } = useTheme();
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const [isHelpVisible, setIsHelpVisible] = useState(false);
  const [isPrivacyVisible, setIsPrivacyVisible] = useState(false);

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
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Settings
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Account
        </Text>
        <View
          style={[
            styles.sectionContainer,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <SettingRow
            icon="lock"
            title="Change Password"
            isLast
            theme={theme}
            onPress={() => router.push("/change-password" as any)}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Content
        </Text>
        <View
          style={[
            styles.sectionContainer,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <SettingRow
            icon="bookmark"
            title="Saved Posts"
            isLast
            theme={theme}
            onPress={() => router.push("/saved-posts" as any)}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          General
        </Text>
        <View
          style={[
            styles.sectionContainer,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <SettingRow
            icon="moon"
            title="Appearance"
            theme={theme}
            rightElement={
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={mode}
                  style={[styles.picker, { color: theme.pickerText }]}
                  dropdownIconColor={theme.pickerText}
                  onValueChange={(itemValue) => setMode(itemValue)}
                  mode="dropdown"
                >
                  <Picker.Item
                    label="light"
                    value="light"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                  <Picker.Item
                    label="dark"
                    value="dark"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                </Picker>
              </View>
            }
          />
          <SettingRow
            icon="globe"
            title="Language"
            isLast
            theme={theme}
            rightElement={
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={selectedLanguage}
                  style={[styles.picker, { color: theme.pickerText }]}
                  dropdownIconColor={theme.pickerText}
                  onValueChange={(itemValue) => setSelectedLanguage(itemValue)}
                  mode="dropdown"
                >
                  <Picker.Item
                    label="English"
                    value="en"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                  <Picker.Item
                    label="العربية"
                    value="ar"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                </Picker>
              </View>
            }
          />
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Support
        </Text>
        <View
          style={[
            styles.sectionContainer,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.borderColor,
            },
          ]}
        >
          <SettingRow
            icon="help-circle"
            title="Help Center"
            theme={theme}
            onPress={() => setIsHelpVisible(true)}
          />
          <SettingRow
            icon="shield"
            title="Privacy Policy"
            isLast
            theme={theme}
            onPress={() => setIsPrivacyVisible(true)}
          />
        </View>

        <View
          style={[styles.divider, { backgroundColor: theme.borderColor }]}
        />

        <TouchableOpacity
          style={[
            styles.logoutButton,
            { backgroundColor: theme.cardBackground },
          ]}
          onPress={handleLogout}
        >
          <Feather
            name="log-out"
            size={20}
            color="#FF4757"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomSheet
        visible={isHelpVisible}
        onClose={() => setIsHelpVisible(false)}
        title="Help Center"
        theme={theme}
      >
        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            Getting Started with BlogHub
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            Welcome to BlogHub! To get the most out of our community, make sure
            your profile is fully set up. You can explore posts from other
            writers on the Home screen, and save your favorite articles to read
            later by tapping the bookmark icon.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            Writing and Publishing
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            Ready to share your thoughts? Tap the Create Post button to open our
            editor. You can write your content, upload a featured image, and
            select a relevant category.
            {"\n\n"}
            Not ready to publish yet? No problem. You can always save your work
            as a draft and finish it later. Manage all your published and
            drafted posts directly from your Dashboard.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            Account & Preferences
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            You have full control over your experience. From the Settings menu,
            you can switch between Light and Dark modes to reduce eye strain,
            update your language preferences, and change your password securely.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            Need More Help?
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            If you are experiencing bugs, images not loading, or login issues,
            please try restarting the app or checking your internet connection.
            {"\n\n"}
            Still stuck? Our support team is here to help. Reach out to us at:
            {"\n"}
            majdoleensaadeh555@gmail.com.
          </Text>
        </View>
      </BottomSheet>

      <BottomSheet
        visible={isPrivacyVisible}
        onClose={() => setIsPrivacyVisible(false)}
        title="Privacy Policy"
        theme={theme}
      >
        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            1. Information We Collect
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            When you use BlogHub, we collect the personal information you
            provide to us, such as your name, email address, profile picture,
            and the content you publish. We may also collect standard app usage
            data to help us improve performance.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            2. How We Use Your Data
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            We use your data to maintain your account, display your blog posts
            and comments to the community, provide customer support, and keep
            our platform secure.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            3. Data Security & Third Parties
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            Your privacy is our priority. We use secure servers and encryption
            to protect your data. We do not sell your personal information. We
            may use trusted third-party services (like analytics tools) that are
            bound by strict privacy agreements.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            4. Your Rights
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            You own your content. You can view, edit, or delete your posts and
            profile data at any time from your account settings. If you wish to
            permanently delete your account and all associated data, please
            contact our support team.
          </Text>
        </View>

        <View style={styles.sheetSection}>
          <Text
            style={[styles.sheetSectionTitle, { color: theme.textPrimary }]}
          >
            5. Contact Us
          </Text>
          <Text style={[styles.sheetText, { color: theme.textSecondary }]}>
            If you have any questions or concerns about this Privacy Policy or
            how your data is handled, please contact our privacy team at:
            privacy@bloghub.com.
          </Text>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  rowLeft: { flexDirection: "row", alignItems: "center" },
  rowIcon: { marginRight: 12 },
  rowTitle: { fontSize: 15, fontWeight: "500" },
  pickerContainer: { width: 140, height: 40, justifyContent: "center" },
  picker: { width: "100%" },
  divider: { height: 1, marginVertical: 30 },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FF4757",
    borderRadius: 12,
    paddingVertical: 14,
  },
  logoutText: { fontSize: 16, fontWeight: "bold", color: "#FF4757" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  modalDismissArea: {
    flex: 1,
  },
  bottomSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    minHeight: "50%",
    maxHeight: "85%",
    paddingBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  sheetHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeaderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  closeButton: {
    padding: 4,
  },
  sheetContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  sheetSection: {
    marginBottom: 24,
  },
  sheetSectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },
  sheetText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
  },
});
