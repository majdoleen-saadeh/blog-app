import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { userService } from "../../src/services/userService";
import { useTheme } from "../../src/context/ThemeContext";

export default function ProfileScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [newAvatarSelected, setNewAvatarSelected] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchProfileData();
    }, []),
  );

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      const response = await userService.getMe();
      const userData = response?.data || response;

      setName(userData?.display_name || userData?.name || "");
      setEmail(userData?.email || "");
      setBio(userData?.bio || "");
      setAvatarUri(userData?.profile_image_url || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const openGallery = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert(
        "Permission Required",
        "You need to allow access to your photos.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
      setNewAvatarSelected(true);
    }
  };

  // 🌟 دالة فتح الكاميرا
  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert(
        "Permission Required",
        "You need to allow access to your camera.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
      setNewAvatarSelected(true);
    }
  };

  const handleSaveChanges = async () => {
    if (!name.trim()) {
      Alert.alert("Validation Error", "Full Name is required.");
      return;
    }

    try {
      setIsSaving(true);

      await userService.updateMe({
        display_name: name,
        bio: bio,
      });

      if (newAvatarSelected && avatarUri) {
        await userService.uploadAvatar(avatarUri);
        setNewAvatarSelected(false);
      }

      Alert.alert("Success", "Your profile has been updated successfully!");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message ||
          "Failed to update profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: theme.background }]}
      >
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  const displayAvatar = avatarUri
    ? { uri: avatarUri }
    : {
        uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=F3F0FF&color=6C5CE7&size=200`,
      };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)")}
          hitSlop={10}
        >
          <Feather name="arrow-left" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Edit Profile
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={openGallery} activeOpacity={0.8}>
              <Image
                source={displayAvatar}
                style={[
                  styles.avatarImage,
                  { backgroundColor: theme.accentBackground },
                ]}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.cameraBadge,
                {
                  backgroundColor: theme.accent,
                  borderColor: theme.background,
                },
              ]}
              onPress={openCamera}
              activeOpacity={0.8}
            >
              <Feather name="camera" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={openGallery}>
            <Text style={[styles.changePhotoText, { color: theme.accent }]}>
              Change Photo
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Full Name
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.textPrimary,
                backgroundColor: theme.inputBackground,
                borderColor: theme.borderColor,
              },
            ]}
            value={name}
            onChangeText={setName}
            placeholder="your name"
            placeholderTextColor={theme.placeholder}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Email
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.textSecondary,
                backgroundColor: theme.background,
                borderColor: theme.borderColor,
                opacity: 0.7,
              },
            ]}
            value={email}
            editable={false}
            placeholder="your email"
            placeholderTextColor={theme.placeholder}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>Bio</Text>
          <View
            style={[
              styles.textAreaContainer,
              {
                backgroundColor: theme.inputBackground,
                borderColor: theme.borderColor,
              },
            ]}
          >
            <TextInput
              style={[styles.textArea, { color: theme.textPrimary }]}
              value={bio}
              onChangeText={setBio}
              placeholder="Write a short bio about yourself..."
              placeholderTextColor={theme.placeholder}
              multiline
              maxLength={160}
              textAlignVertical="top"
            />
            <Text style={[styles.charCount, { color: theme.textSecondary }]}>
              {bio.length}/160
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: theme.accent },
            isSaving && { opacity: 0.7 },
          ]}
          onPress={handleSaveChanges}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  avatarSection: { alignItems: "center", marginVertical: 24 },
  avatarContainer: { position: "relative", marginBottom: 12 },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  changePhotoText: { fontSize: 14, fontWeight: "600" },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "bold", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    fontSize: 15,
  },
  textAreaContainer: { borderWidth: 1, borderRadius: 12, padding: 12 },
  textArea: { height: 80, fontSize: 15 },
  charCount: { fontSize: 12, textAlign: "right", marginTop: 4 },
  saveButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    elevation: 4,
  },
  saveButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
