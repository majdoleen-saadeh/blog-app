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
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // لحساب عدد الكلمات
  const wordCount = content
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

  const pickImage = async () => {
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
        router.back();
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Post</Text>
        {/* تم وضع مساحة فارغة هنا للحفاظ على توازن العنوان في المنتصف */}
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title</Text>
          <View style={styles.titleInputContainer}>
            <TextInput
              style={styles.titleInput}
              placeholder="Enter post title"
              placeholderTextColor="#A0A0AB"
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />
          </View>
          <Text style={styles.counterText}>{title.length}/100</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Content</Text>
          <View style={styles.contentContainer}>
            <View style={styles.toolbar}>
              <Feather
                name="bold"
                size={18}
                color="#1E1E2D"
                style={styles.toolIcon}
              />
              <Feather
                name="italic"
                size={18}
                color="#1E1E2D"
                style={styles.toolIcon}
              />
              <Feather
                name="list"
                size={18}
                color="#1E1E2D"
                style={styles.toolIcon}
              />
              <View style={styles.toolDivider} />
              <Feather
                name="align-left"
                size={18}
                color="#1E1E2D"
                style={styles.toolIcon}
              />
              <Feather
                name="link"
                size={18}
                color="#1E1E2D"
                style={styles.toolIcon}
              />
            </View>

            <TextInput
              style={styles.contentInput}
              placeholder="Write your post content here..."
              placeholderTextColor="#A0A0AB"
              multiline
              textAlignVertical="top"
              value={content}
              onChangeText={setContent}
            />
            <Text style={styles.wordCount}>{wordCount} words</Text>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryPickerRow}>
            {CATEGORIES.map((cat) => {
              const isActive = cat === category;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    isActive && styles.activeCategoryChip,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      isActive && styles.activeCategoryChipText,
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
          <Text style={styles.label}>Featured Image (Optional)</Text>
          <TouchableOpacity
            style={styles.imageUploadBox}
            onPress={pickImage}
            activeOpacity={0.7}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.uploadedImage} />
            ) : (
              <>
                <Feather
                  name="upload"
                  size={32}
                  color="#6C5CE7"
                  style={{ marginBottom: 12 }}
                />
                <Text style={styles.uploadTitle}>Upload an image</Text>
                <Text style={styles.uploadSubtitle}>PNG, JPG up to 5MB</Text>
                <Text style={styles.uploadSubtitle}>
                  Recommended: 1200 x 800px
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {isSubmitting ? (
          <ActivityIndicator
            size="large"
            color="#6C5CE7"
            style={{ marginTop: 20 }}
          />
        ) : (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.publishButton}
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
              style={styles.draftButton}
              onPress={() => handleSave("draft")}
            >
              <Text style={styles.draftButtonText}>Save Draft</Text>
              <Feather
                name="save"
                size={18}
                color="#6C5CE7"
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
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  cancelText: {
    fontSize: 16,
    color: "#7C7C8A",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E1E2D",
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 8,
  },
  titleInputContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
    paddingBottom: 8,
  },
  titleInput: {
    fontSize: 16,
    color: "#1E1E2D",
  },
  counterText: {
    fontSize: 12,
    color: "#A0A0AB",
    textAlign: "right",
    marginTop: 8,
  },
  contentContainer: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 12,
    backgroundColor: "#FAFAFC",
    overflow: "hidden",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
    backgroundColor: "#FFF",
  },
  toolIcon: {
    marginRight: 16,
  },
  toolDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#E5E5EA",
    marginRight: 16,
  },
  contentInput: {
    height: 150,
    padding: 16,
    fontSize: 15,
    color: "#1E1E2D",
  },
  wordCount: {
    fontSize: 12,
    color: "#A0A0AB",
    textAlign: "right",
    padding: 12,
  },
  imageUploadBox: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderStyle: "dashed",
    borderRadius: 16,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAFAFC",
    overflow: "hidden",
  },
  categoryPickerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    marginRight: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  activeCategoryChip: { borderColor: "#6C5CE7", backgroundColor: "#F3F0FF" },
  categoryChipText: { fontSize: 14, color: "#7C7C8A", fontWeight: "500" },
  activeCategoryChipText: { color: "#6C5CE7", fontWeight: "bold" },
  uploadedImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: "#7C7C8A",
    marginTop: 2,
  },
  actionsContainer: {
    marginTop: 10,
  },
  publishButton: {
    flexDirection: "row",
    backgroundColor: "#6C5CE7",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#6C5CE7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  publishButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  draftButton: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#6C5CE7",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  draftButtonText: {
    color: "#6C5CE7",
    fontSize: 16,
    fontWeight: "bold",
  },
});
