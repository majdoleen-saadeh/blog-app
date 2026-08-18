import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import { postService } from "../../../src/services/postService";
import { userService } from "../../../src/services/userService";
import { timeAgo } from "../../../src/utils/time";
import { PostThumbnail } from "../../../src/components/post-thumbnail";

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [post, setPost] = useState<any>(null);
  const [authorName, setAuthorName] = useState("Unknown Author");
  const [comments, setComments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOldestFirst, setSortOldestFirst] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const [commentText, setCommentText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);

      const [postRes, commentsRes, myRes] = await Promise.all([
        postService.getPostById(Number(id)),
        postService.getComments(Number(id)),
        userService.getMe().catch(() => null),
      ]);

      const postData = postRes?.data || postRes;
      setPost(postData);

      console.log("[debug] raw /me response:", JSON.stringify(myRes));

      if (myRes) {
        const me = myRes?.data || myRes;
        const resolvedId = me?.id ?? me?.user_id ?? me?.user?.id;
        console.log("[debug] resolved currentUserId:", resolvedId);
        setCurrentUserId(resolvedId ?? null);
      } else {
        console.log("[debug] /me request failed or returned nothing");
      }

      if (postData?.user_id) {
        try {
          const userRes = await userService.getUserById(
            Number(postData.user_id),
          );
          const userData = userRes?.data || userRes;
          setAuthorName(userData?.display_name || "Unknown Author");
        } catch (error) {
          console.error("Error fetching post author:", error);
        }
      }

      const commentsList = commentsRes?.data || commentsRes || [];
      console.log("[debug] raw comments list:", JSON.stringify(commentsList));
      setComments(commentsList);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const sortedComments = [...comments].sort((a, b) => {
    const diff =
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return sortOldestFirst ? diff : -diff;
  });

  const handleSend = async () => {
    const body = commentText.trim();
    if (!body || !id) return;

    try {
      setIsSending(true);
      await postService.addComment(Number(id), body);
      setCommentText("");
      await loadData();
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to add comment.";
      Alert.alert("Error", message);
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteComment = (commentId: number) => {
    Alert.alert(
      "Delete Comment",
      "Are you sure you want to delete this comment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await postService.deleteComment(commentId);
              setComments((prev) => prev.filter((c) => c.id !== commentId));
            } catch (error: any) {
              console.error(
                "Error deleting comment:",
                error?.response?.status,
                error?.response?.data,
                error?.message,
              );
              const status = error?.response?.status;
              const serverMessage =
                error?.response?.data?.message || error?.response?.data?.error;
              const detail = serverMessage
                ? serverMessage
                : status
                  ? `Server responded with status ${status}.`
                  : "Network error - check your connection or API URL.";
              Alert.alert("Error", `Failed to delete comment.\n${detail}`);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={22} color="#1E1E2D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Comments</Text>
        <TouchableOpacity
          hitSlop={10}
          onPress={() => setSortOldestFirst((prev) => !prev)}
        >
          <Feather name="sliders" size={20} color="#1E1E2D" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6C5CE7" />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={90}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.sectionLabel}>Post</Text>

            {!!post && (
              <TouchableOpacity
                style={styles.postPreview}
                activeOpacity={0.8}
                onPress={() => router.push(`/post/${id}` as any)}
              >
                <PostThumbnail
                  uri={post.featured_image_url}
                  style={styles.postPreviewImage}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.postPreviewTitle} numberOfLines={2}>
                    {post.title}
                  </Text>
                  <Text style={styles.postPreviewAuthor}>by {authorName}</Text>
                </View>
              </TouchableOpacity>
            )}

            <View style={styles.commentsHeaderRow}>
              <Text style={styles.commentsCountText}>
                {comments.length} Comments
              </Text>
              <TouchableOpacity
                style={styles.sortButton}
                onPress={() => setSortOldestFirst((prev) => !prev)}
              >
                <Text style={styles.sortButtonText}>
                  {sortOldestFirst ? "Oldest" : "Newest"}
                </Text>
                <Feather name="chevron-down" size={16} color="#7C7C8A" />
              </TouchableOpacity>
            </View>

            {sortedComments.length === 0 ? (
              <Text style={styles.emptyText}>
                No comments yet. Be the first to comment!
              </Text>
            ) : (
              sortedComments.map((comment) => {
                const commentUserId = comment.user_id;
                //?? comment.author_id ?? comment.user?.id;
                const isMyComment =
                  currentUserId !== null &&
                  commentUserId !== undefined &&
                  Number(commentUserId) === Number(currentUserId);

                return (
                  <View key={comment.id} style={styles.commentWrapper}>
                    <View style={styles.commentItem}>
                      <Image
                        source={{
                          uri:
                            comment.profile_image_url ||
                            "https://ui-avatars.com/api/?name=" +
                              encodeURIComponent(
                                comment.display_name || "User",
                              ),
                        }}
                        style={styles.commentAvatar}
                      />
                      <View style={{ flex: 1 }}>
                        <View style={styles.commentTopRow}>
                          <Text style={styles.commentAuthor}>
                            {comment.display_name || "Unknown User"}
                          </Text>
                          <View style={styles.commentTopRowRight}>
                            <Text style={styles.commentTime}>
                              {timeAgo(comment.created_at)}
                            </Text>
                            {isMyComment && (
                              <TouchableOpacity
                                hitSlop={10}
                                style={styles.deleteCommentButton}
                                onPress={() => handleDeleteComment(comment.id)}
                              >
                                <Feather name="x" size={18} color="#A0A0AB" />
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                        <Text style={styles.commentBody}>{comment.body}</Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.composer}>
            <Image
              source={{ uri: "https://ui-avatars.com/api/?name=Me" }}
              style={styles.composerAvatar}
            />
            <TextInput
              style={styles.composerInput}
              placeholder="Write a comment..."
              placeholderTextColor="#A0A0AB"
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!commentText.trim() || isSending) && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={!commentText.trim() || isSending}
            >
              {isSending ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.sendButtonText}>Send</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerTitle: { fontSize: 17, fontWeight: "bold", color: "#1E1E2D" },
  scrollContent: { padding: 20, paddingBottom: 24 },
  sectionLabel: {
    fontSize: 13,
    color: "#A0A0AB",
    fontWeight: "600",
    marginBottom: 10,
  },
  postPreview: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFC",
    borderRadius: 14,
    padding: 12,
    marginBottom: 20,
  },
  postPreviewImage: {
    width: 48,
    height: 48,
    borderRadius: 10,
    marginRight: 12,
  },
  postPreviewTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  postPreviewAuthor: { fontSize: 12, color: "#7C7C8A" },
  commentsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  commentsCountText: { fontSize: 15, fontWeight: "bold", color: "#1E1E2D" },
  sortButton: { flexDirection: "row", alignItems: "center" },
  sortButtonText: { fontSize: 13, color: "#7C7C8A", marginRight: 2 },
  emptyText: {
    fontSize: 14,
    color: "#A0A0AB",
    textAlign: "center",
    marginTop: 30,
  },
  commentWrapper: {
    marginBottom: 22,
  },
  commentItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 4,
  },
  commentAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 12,
    backgroundColor: "#F3F0FF",
  },
  commentTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  commentTopRowRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  commentAuthor: { fontSize: 14, fontWeight: "bold", color: "#1E1E2D" },
  commentTime: { fontSize: 12, color: "#A0A0AB" },
  commentBody: { fontSize: 14, color: "#4A4A5A", lineHeight: 20 },
  deleteCommentButton: {
    marginLeft: 10,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
  composerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
    backgroundColor: "#F3F0FF",
  },
  composerInput: {
    flex: 1,
    backgroundColor: "#FAFAFC",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1E1E2D",
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: "#6C5CE7",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: { opacity: 0.5 },
  sendButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
