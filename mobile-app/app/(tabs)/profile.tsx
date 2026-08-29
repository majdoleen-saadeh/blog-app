import React, { useState, useCallback } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Image as ExpoImage } from "expo-image";
import { AppText as Text } from "../../src/components/AppText";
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
        uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=F3EEE3&color=C1502E&size=200`,
      };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { justifyContent: "center" }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Edit Profile
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={openGallery} activeOpacity={0.8}>
              <ExpoImage
                source={displayAvatar}
                style={[
                  styles.avatarImage,
                  { backgroundColor: theme.accentBackground },
                ]}
                cachePolicy="memory-disk"
                contentFit="cover"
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
              <Feather name="camera" size={15} color="#FFF" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={openGallery}>
            <Text style={[styles.changePhotoText, { color: theme.accent }]}>
              Change photo
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            FULL NAME
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.textPrimary,
                borderBottomColor: theme.borderColor,
              },
            ]}
            value={name}
            onChangeText={setName}
            placeholder="your name"
            placeholderTextColor={theme.placeholder}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            EMAIL
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.textSecondary,
                borderBottomColor: theme.borderColor,
                opacity: 0.65,
              },
            ]}
            value={email}
            editable={false}
            placeholder="your email"
            placeholderTextColor={theme.placeholder}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            BIO
          </Text>
          <View
            style={[
              styles.textAreaContainer,
              { borderBottomColor: theme.borderColor },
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
            <Text style={styles.saveButtonText}>Save changes</Text>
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
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  scrollContent: { paddingHorizontal: 26, paddingBottom: 40 },
  avatarSection: { alignItems: "center", marginTop: 12, marginBottom: 30 },
  avatarContainer: { position: "relative", marginBottom: 12 },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderTopLeftRadius: 14,
  },
  cameraBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  changePhotoText: { fontSize: 13, fontWeight: "700" },
  formGroup: { marginBottom: 24 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  input: {
    borderBottomWidth: 1.5,
    paddingBottom: 10,
    fontSize: 16,
  },
  textAreaContainer: { borderBottomWidth: 1.5, paddingBottom: 8 },
  textArea: { minHeight: 70, fontSize: 15, padding: 0 },
  charCount: { fontSize: 11, textAlign: "right", marginTop: 4 },
  saveButton: {
    height: 54,
    borderRadius: 14,
    borderTopLeftRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  saveButtonText: { color: "#FFF", fontSize: 15, fontWeight: "800" },
});
