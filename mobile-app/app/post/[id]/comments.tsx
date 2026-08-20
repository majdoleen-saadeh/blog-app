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
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import { postService } from "../../../src/services/postService";
import { userService } from "../../../src/services/userService";
import { timeAgo } from "../../../src/utils/time";
import { PostThumbnail } from "../../../src/components/post-thumbnail";
import { useTheme } from "../../../src/context/ThemeContext";

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();

  const [post, setPost] = useState<any>(null);
  const [authorName, setAuthorName] = useState("Unknown Author");
  const [comments, setComments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOldestFirst, setSortOldestFirst] = useState(true);

  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserAvatar, setCurrentUserAvatar] = useState<string | null>(
    null,
  );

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

      if (myRes) {
        const me = myRes?.data || myRes;
        const resolvedId = me?.id ?? me?.user_id ?? me?.user?.id;
        setCurrentUserId(resolvedId ?? null);

        const avatarUrl = me?.profile_image_url || me?.user?.profile_image_url;
        if (avatarUrl) {
          setCurrentUserAvatar(avatarUrl);
        } else {
          const name = me?.display_name || me?.user?.display_name || "Me";
          setCurrentUserAvatar(
            `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}`,
          );
        }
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
      Keyboard.dismiss();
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
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top", "left", "right"]}
    >
      <View style={[styles.header, { borderBottomColor: theme.borderColor }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Comments
        </Text>
        <TouchableOpacity
          hitSlop={10}
          onPress={() => setSortOldestFirst((prev) => !prev)}
        >
          <Feather name="sliders" size={20} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={Keyboard.dismiss}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View style={{ flexGrow: 1 }}>
                <Text
                  style={[styles.sectionLabel, { color: theme.textSecondary }]}
                >
                  Post
                </Text>

                {!!post && (
                  <TouchableOpacity
                    style={[
                      styles.postPreview,
                      { backgroundColor: theme.cardBackground },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/post/${id}` as any)}
                  >
                    <PostThumbnail
                      uri={post.featured_image_url}
                      style={styles.postPreviewImage}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.postPreviewTitle,
                          { color: theme.textPrimary },
                        ]}
                        numberOfLines={2}
                      >
                        {post.title}
                      </Text>
                      <Text
                        style={[
                          styles.postPreviewAuthor,
                          { color: theme.textSecondary },
                        ]}
                      >
                        by {authorName}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

                <View style={styles.commentsHeaderRow}>
                  <Text
                    style={[
                      styles.commentsCountText,
                      { color: theme.textPrimary },
                    ]}
                  >
                    {comments.length} Comments
                  </Text>
                  <TouchableOpacity
                    style={styles.sortButton}
                    onPress={() => setSortOldestFirst((prev) => !prev)}
                  >
                    <Text
                      style={[
                        styles.sortButtonText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {sortOldestFirst ? "Oldest" : "Newest"}
                    </Text>
                    <Feather
                      name="chevron-down"
                      size={16}
                      color={theme.iconColor}
                    />
                  </TouchableOpacity>
                </View>

                {sortedComments.length === 0 ? (
                  <Text
                    style={[styles.emptyText, { color: theme.textSecondary }]}
                  >
                    No comments yet. Be the first to comment!
                  </Text>
                ) : (
                  sortedComments.map((comment) => {
                    const commentUserId = comment.user_id;
                    const isMyComment =
                      currentUserId !== null &&
                      commentUserId !== undefined &&
                      Number(commentUserId) === Number(currentUserId);

                    return (
                      <View key={comment.id} style={styles.commentWrapper}>
                        <View
                          style={[
                            styles.commentItem,
                            { backgroundColor: theme.background },
                          ]}
                        >
                          <Image
                            source={{
                              uri:
                                comment.profile_image_url ||
                                "https://ui-avatars.com/api/?name=" +
                                  encodeURIComponent(
                                    comment.display_name || "User",
                                  ),
                            }}
                            style={[
                              styles.commentAvatar,
                              { backgroundColor: theme.cardBackground },
                            ]}
                          />
                          <View style={{ flex: 1 }}>
                            <View style={styles.commentTopRow}>
                              <Text
                                style={[
                                  styles.commentAuthor,
                                  { color: theme.textPrimary },
                                ]}
                              >
                                {comment.display_name || "Unknown User"}
                              </Text>
                              <View style={styles.commentTopRowRight}>
                                <Text
                                  style={[
                                    styles.commentTime,
                                    { color: theme.textSecondary },
                                  ]}
                                >
                                  {timeAgo(comment.created_at)}
                                </Text>
                                {isMyComment && (
                                  <TouchableOpacity
                                    hitSlop={10}
                                    style={styles.deleteCommentButton}
                                    onPress={() =>
                                      handleDeleteComment(comment.id)
                                    }
                                  >
                                    <Feather
                                      name="x"
                                      size={18}
                                      color={theme.iconColor}
                                    />
                                  </TouchableOpacity>
                                )}
                              </View>
                            </View>
                            <Text
                              style={[
                                styles.commentBody,
                                { color: theme.textSecondary },
                              ]}
                            >
                              {comment.body}
                            </Text>
                          </View>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>

          <View
            style={[
              styles.composer,
              {
                backgroundColor: theme.background,
                borderTopColor: theme.borderColor,
              },
            ]}
          >
            <Image
              source={{
                uri: currentUserAvatar || "https://ui-avatars.com/api/?name=Me",
              }}
              style={[
                styles.composerAvatar,
                { backgroundColor: theme.cardBackground },
              ]}
            />
            <TextInput
              style={[
                styles.composerInput,
                {
                  backgroundColor: theme.inputBackground,
                  color: theme.textPrimary,
                },
              ]}
              placeholder="Write a comment..."
              placeholderTextColor={theme.placeholder}
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                { backgroundColor: theme.accent },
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
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "bold" },
  scrollContent: { padding: 20, paddingBottom: 24, flexGrow: 1 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },
  postPreview: {
    flexDirection: "row",
    alignItems: "center",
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
    marginBottom: 4,
  },
  postPreviewAuthor: { fontSize: 12 },
  commentsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  commentsCountText: { fontSize: 15, fontWeight: "bold" },
  sortButton: { flexDirection: "row", alignItems: "center" },
  sortButtonText: { fontSize: 13, marginRight: 2 },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 30,
  },
  commentWrapper: {
    marginBottom: 22,
  },
  commentItem: {
    flexDirection: "row",
    paddingVertical: 4,
  },
  commentAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 12,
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
  commentAuthor: { fontSize: 14, fontWeight: "bold" },
  commentTime: { fontSize: 12 },
  commentBody: { fontSize: 14, lineHeight: 20 },
  deleteCommentButton: {
    marginLeft: 10,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  composerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
  },
  composerInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: { opacity: 0.5 },
  sendButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
