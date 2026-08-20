import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api } from "../../../src/services/api";
import { useTheme } from "../../../src/context/ThemeContext";
export default function EditPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("draft");

  useEffect(() => {
    const fetchPostData = async () => {
      try {
        const response = await api.get(`/posts/${id}`);
        const postData = response.data?.data || response.data;

        setTitle(postData.title || "");
        setBody(postData.body || "");
        setStatus(postData.status || "draft");
      } catch (error) {
        Alert.alert("Error", "Failed to load post details.");
        router.back();
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchPostData();
  }, [id]);

  const handleUpdatePost = async () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert("Validation Error", "Title and content cannot be empty.");
      return;
    }

    try {
      setIsUpdating(true);

      const formData = new FormData();
      formData.append("title", title);
      formData.append("body", body);
      formData.append("status", status);

      await api.post(`/posts/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      Alert.alert("Success", "Post updated successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: any) {
      // console.error("Update error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update the post.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C5CE7" />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={24} color="#1E1E2D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Post</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Post Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter post title"
              placeholderTextColor="#A0A0AB"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Content</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={body}
              onChangeText={setBody}
              placeholder="Write your post content here..."
              placeholderTextColor="#A0A0AB"
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.statusContainer}>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  status === "published" && styles.statusActive,
                ]}
                onPress={() => setStatus("published")}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === "published" && styles.statusTextActive,
                  ]}
                >
                  Published
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  status === "draft" && styles.statusActive,
                ]}
                onPress={() => setStatus("draft")}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === "draft" && styles.statusTextActive,
                  ]}
                >
                  Draft
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.saveButton, isUpdating && { opacity: 0.7 }]}
            onPress={handleUpdatePost}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveButtonText}>Update Post</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E1E2D" },
  content: { padding: 20 },
  inputGroup: { marginBottom: 20 },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#1E1E2D",
    backgroundColor: "#FAFAFC",
    minHeight: 52,
  },
  textArea: { height: 150, paddingTop: 16 },
  statusContainer: { flexDirection: "row", gap: 10 },
  statusButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAFAFC",
  },
  statusActive: { backgroundColor: "#6C5CE7", borderColor: "#6C5CE7" },
  statusText: { fontSize: 15, fontWeight: "600", color: "#7C7C8A" },
  statusTextActive: { color: "#FFF" },
  saveButton: {
    backgroundColor: "#6C5CE7",
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
