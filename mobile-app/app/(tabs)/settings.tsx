import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import { AppText as Text } from "../../src/components/AppText";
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
        size={18}
        color={theme.iconColor}
        style={styles.rowIcon}
      />
      <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
        {title}
      </Text>
    </View>
    {rightElement ? (
      rightElement
    ) : (
      <Feather name="chevron-right" size={18} color={theme.chevronColor} />
    )}
  </TouchableOpacity>
);

const BottomSheet = ({ visible, onClose, title, children, theme }: any) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent={true}
    onRequestClose={onClose}
    statusBarTranslucent={true}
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
              <Feather name="x" size={22} color={theme.textPrimary} />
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
  const { token, logout } = useAuth();
  const isGuest = token === "GUEST";

  const { mode, colorScheme, theme, setMode, setColorScheme } = useTheme();

  const [isHelpVisible, setIsHelpVisible] = useState(false);
  const [isPrivacyVisible, setIsPrivacyVisible] = useState(false);

  const handleLogout = () => {
    if (isGuest) {
      logout();
      router.replace("/auth/login");
      return;
    }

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
      <View
        style={[
          styles.header,
          { backgroundColor: theme.background, justifyContent: "center" },
        ]}
      >
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Settings
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {!isGuest && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              ACCOUNT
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

            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              CONTENT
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
          </>
        )}

        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          GENERAL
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
                    label="Light"
                    value="light"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                  <Picker.Item
                    label="Dark"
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
            icon="aperture"
            title="Theme Color"
            isLast
            theme={theme}
            rightElement={
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={colorScheme}
                  style={[styles.picker, { color: theme.pickerText }]}
                  dropdownIconColor={theme.pickerText}
                  onValueChange={(itemValue) => setColorScheme(itemValue)}
                  mode="dropdown"
                >
                  <Picker.Item
                    label="Lavender"
                    value="lavender"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                  <Picker.Item
                    label="Terracotta"
                    value="terracotta"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                  <Picker.Item
                    label="Emerald"
                    value="emerald"
                    style={{
                      backgroundColor: theme.cardBackground,
                      color: theme.textPrimary,
                    }}
                  />
                  <Picker.Item
                    label="Ocean Blue"
                    value="ocean"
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

        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          SUPPORT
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

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Feather
            name={isGuest ? "log-in" : "log-out"}
            size={18}
            color="#B54834"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.logoutText}>
            {isGuest ? "Log In" : "Log out"}
          </Text>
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
            majdoleensaadeh555@gmail.com.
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
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 26,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionContainer: {
    borderRadius: 14,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  rowLeft: { flexDirection: "row", alignItems: "center" },
  rowIcon: { marginRight: 12 },
  rowTitle: { fontSize: 15, fontWeight: "500" },
  pickerContainer: { width: 140, height: 40, justifyContent: "center" },
  picker: { width: "100%" },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginTop: 32,
    marginBottom: 10,
  },
  logoutText: { fontSize: 15, fontWeight: "700", color: "#B54834" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(20,18,15,0.42)",
    justifyContent: "flex-end",
  },
  modalDismissArea: {
    flex: 1,
  },
  bottomSheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 6,
    minHeight: "50%",
    maxHeight: "85%",
    paddingBottom: 20,
  },
  sheetHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  sheetHandle: {
    width: 36,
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
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.3,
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
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 10,
  },
  sheetText: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 8,
  },
});
