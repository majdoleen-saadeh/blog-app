import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { api } from "../../src/services/api";
import { useTheme } from "../../src/context/ThemeContext";

const CATEGORIES = [
  "Technology",
  "Design",
  "Lifestyle",
  "Business",
  "Health",
  "Other",
];

export default function CreatePostScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wordCount = content
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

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
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 2],
      quality: 0.5,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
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
    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 2],
      quality: 0.5,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async (status: "published" | "draft") => {
    if (!title || !content) {
      Alert.alert("Error", "Please provide a title and content.");
      return;
    }

    const finalCategory = category;

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("title", title);
      formData.append("body", content);
      formData.append("status", status);
      if (finalCategory) {
        formData.append("category", finalCategory);
      }

      if (imageUri) {
        const filename = imageUri.split("/").pop() || "image.jpg";
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("featured_image", {
          uri: imageUri,
          name: filename,
          type,
        } as any);
      }
      const response = await api.post("/posts", formData, {
        headers: {
          Accept: "application/json",
        },
      });
      if (response.data) {
        Alert.alert(
          "Success",
          `Post ${status === "published" ? "published" : "saved"} successfully!`,
        );
        setTitle("");
        setContent("");
        setCategory(null);
        setImageUri(null);

        router.replace("/(tabs)");
      }
    } catch (error: any) {
      console.error(
        "Create post error response:",
        JSON.stringify(error.response?.data, null, 2),
      );
      const validationErrors = error.response?.data?.errors;
      const errorDetails = validationErrors
        ? Object.values(validationErrors).flat().join("\n")
        : error.response?.data?.message || "Failed to create post";
      Alert.alert("Error", errorDetails);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.borderColor }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={[styles.cancelText, { color: theme.textSecondary }]}>
            Cancel
          </Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Create Post
        </Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Title
          </Text>
          <View
            style={[
              styles.titleInputContainer,
              { borderBottomColor: theme.borderColor },
            ]}
          >
            <TextInput
              style={[styles.titleInput, { color: theme.textPrimary }]}
              placeholder="Enter post title"
              placeholderTextColor={theme.placeholder}
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />
          </View>
          <Text style={[styles.counterText, { color: theme.textSecondary }]}>
            {title.length}/100
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Content
          </Text>
          <View
            style={[
              styles.contentContainer,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.borderColor,
              },
            ]}
          >
            <TextInput
              style={[styles.contentInput, { color: theme.textPrimary }]}
              placeholder="Write your post content here..."
              placeholderTextColor={theme.placeholder}
              multiline
              textAlignVertical="top"
              value={content}
              onChangeText={setContent}
            />
            <Text style={[styles.wordCount, { color: theme.textSecondary }]}>
              {wordCount} words
            </Text>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Category
          </Text>
          <View style={styles.categoryPickerRow}>
            {CATEGORIES.map((cat) => {
              const isActive = cat === category;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: theme.cardBackground,
                      borderColor: theme.borderColor,
                    },
                    isActive && {
                      backgroundColor: theme.accentBackground,
                      borderColor: theme.accent,
                    },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: theme.textSecondary },
                      isActive && { color: theme.accent, fontWeight: "bold" },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.textPrimary }]}>
            Featured Image (Optional)
          </Text>
          <View
            style={[
              styles.imageUploadBox,
              {
                backgroundColor: theme.inputBackground,
                borderColor: theme.borderColor,
              },
            ]}
          >
            {imageUri ? (
              <View
                style={{ width: "100%", height: "100%", position: "relative" }}
              >
                <Image
                  source={{ uri: imageUri }}
                  style={styles.uploadedImage}
                />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setImageUri(null)}
                  activeOpacity={0.8}
                >
                  <Feather name="x" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.uploadOptionsContainer}>
                <TouchableOpacity
                  onPress={openGallery}
                  style={styles.uploadOptionButton}
                  activeOpacity={0.7}
                >
                  <Feather
                    name="image"
                    size={32}
                    color={theme.accent}
                    style={{ marginBottom: 8 }}
                  />
                  <Text
                    style={[styles.uploadTitle, { color: theme.textPrimary }]}
                  >
                    Gallery
                  </Text>
                  <Text
                    style={[
                      styles.uploadSubtitle,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Upload photo
                  </Text>
                </TouchableOpacity>

                <View
                  style={[
                    styles.verticalDivider,
                    { backgroundColor: theme.borderColor },
                  ]}
                />

                <TouchableOpacity
                  onPress={openCamera}
                  style={styles.uploadOptionButton}
                  activeOpacity={0.7}
                >
                  <Feather
                    name="camera"
                    size={32}
                    color={theme.accent}
                    style={{ marginBottom: 8 }}
                  />
                  <Text
                    style={[styles.uploadTitle, { color: theme.textPrimary }]}
                  >
                    Camera
                  </Text>
                  <Text
                    style={[
                      styles.uploadSubtitle,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Take photo
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {isSubmitting ? (
          <ActivityIndicator
            size="large"
            color={theme.accent}
            style={{ marginTop: 20 }}
          />
        ) : (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.publishButton, { backgroundColor: theme.accent }]}
              onPress={() => handleSave("published")}
            >
              <Text style={styles.publishButtonText}>Publish</Text>
              <Feather
                name="send"
                size={18}
                color="#FFF"
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.draftButton,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.accent,
                },
              ]}
              onPress={() => handleSave("draft")}
            >
              <Text style={[styles.draftButtonText, { color: theme.accent }]}>
                Save Draft
              </Text>
              <Feather
                name="save"
                size={18}
                color={theme.accent}
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  cancelText: { fontSize: 16 },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  scrollContent: { padding: 24, paddingBottom: 100 },
  inputGroup: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  titleInputContainer: { borderBottomWidth: 1, paddingBottom: 8 },
  titleInput: { fontSize: 16, padding: 0 },
  counterText: { fontSize: 12, textAlign: "right", marginTop: 8 },
  contentContainer: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  contentInput: { height: 180, padding: 16, fontSize: 15 },
  wordCount: { fontSize: 12, textAlign: "right", padding: 12 },
  imageUploadBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 16,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  uploadOptionsContainer: {
    flexDirection: "row",
    width: "100%",
    height: "100%",
  },
  uploadOptionButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  verticalDivider: {
    width: 1,
    height: "60%",
    alignSelf: "center",
  },

  removeImageButton: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  categoryPickerRow: { flexDirection: "row", flexWrap: "wrap" },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 10,
  },
  categoryChipText: { fontSize: 14, fontWeight: "500" },
  uploadedImage: { width: "100%", height: "100%", resizeMode: "cover" },
  uploadTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  uploadSubtitle: { fontSize: 12, marginTop: 2 },
  actionsContainer: { marginTop: 10 },
  publishButton: {
    flexDirection: "row",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    elevation: 4,
  },
  publishButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  draftButton: {
    flexDirection: "row",
    borderWidth: 1,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  draftButtonText: { fontSize: 16, fontWeight: "bold" },
});
