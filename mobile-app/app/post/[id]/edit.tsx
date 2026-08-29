import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { AppText as Text } from "../../../src/components/AppText";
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
        Alert.alert("Notice", "Failed to load post details.");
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
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { borderBottomColor: theme.borderColor }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Edit Post
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              POST TITLE
            </Text>
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.textPrimary }]}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter post title"
                placeholderTextColor={theme.placeholder}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              CONTENT
            </Text>
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  { color: theme.textPrimary },
                ]}
                value={body}
                onChangeText={setBody}
                placeholder="Write your post content here..."
                placeholderTextColor={theme.placeholder}
                multiline
                textAlignVertical="top"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              STATUS
            </Text>
            <View style={styles.statusContainer}>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  {
                    backgroundColor: theme.inputBackground,
                    borderColor: theme.borderColor,
                  },
                  status === "published" && {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                  },
                ]}
                onPress={() => setStatus("published")}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: theme.textSecondary },
                    status === "published" && styles.statusTextActive,
                  ]}
                >
                  Published
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  {
                    backgroundColor: theme.inputBackground,
                    borderColor: theme.borderColor,
                  },
                  status === "draft" && {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                  },
                ]}
                onPress={() => setStatus("draft")}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: theme.textSecondary },
                    status === "draft" && styles.statusTextActive,
                  ]}
                >
                  Draft
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: theme.accent, shadowColor: theme.accent },
              isUpdating && { opacity: 0.7 },
            ]}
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
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  content: { padding: 24, paddingBottom: 60 },
  inputGroup: { marginBottom: 26 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  inputWrapper: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  input: {
    paddingHorizontal: 16,
    fontSize: 15,
    minHeight: 52,
  },
  textArea: { height: 160, paddingTop: 16 },
  statusContainer: { flexDirection: "row", gap: 12 },
  statusButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  statusText: { fontSize: 14, fontWeight: "700" },
  statusTextActive: { color: "#FFF" },
  saveButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: { color: "#FFF", fontSize: 16, fontWeight: "800" },
});
