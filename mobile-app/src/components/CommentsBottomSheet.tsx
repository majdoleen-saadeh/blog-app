import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Keyboard,
  Modal,
  Animated,
  PanResponder,
  Dimensions,
} from "react-native";
import { Image as ExpoImage } from "expo-image";
import { AppText as Text } from "../components/AppText";
import { Feather } from "@expo/vector-icons";
import {
  Swipeable,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { useRouter } from "expo-router";
import { postService } from "../services/postService";
import { userService } from "../services/userService";
import { timeAgo } from "../utils/time";
import { useTheme } from "../context/ThemeContext";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface CommentsBottomSheetProps {
  postId: number;
  isVisible: boolean;
  onClose: () => void;
  onCommentAddedOrDeleted: () => void;
}

export function CommentsBottomSheet({
  postId,
  isVisible,
  onClose,
  onCommentAddedOrDeleted,
}: CommentsBottomSheetProps) {
  const { theme } = useTheme();
  const router = useRouter();

  const [comments, setComments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOldestFirst, setSortOldestFirst] = useState(false);

  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserAvatar, setCurrentUserAvatar] = useState<string | null>(
    null,
  );

  const [commentText, setCommentText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const resetPositionAnim = Animated.timing(panY, {
    toValue: 0,
    duration: 300,
    useNativeDriver: false,
  });

  const closeAnim = Animated.timing(panY, {
    toValue: SCREEN_HEIGHT,
    duration: 300,
    useNativeDriver: false,
  });

  useEffect(() => {
    if (isVisible) {
      loadData();
      resetPositionAnim.start();
    } else {
      closeAnim.start();
    }
  }, [isVisible]);

  const handleClose = () => {
    Keyboard.dismiss();
    closeAnim.start(() => onClose());
  };

  const handleUserPress = (userId: string | number) => {
    handleClose();
    setTimeout(() => {
      router.push(`/user/${userId}` as any);
    }, 300);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 10,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 120 || gestureState.vy > 1.2) {
          handleClose();
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: false,
            bounciness: 0,
          }).start();
        }
      },
    }),
  ).current;

  const loadData = useCallback(async () => {
    if (!postId) return;
    try {
      setIsLoading(true);

      const [commentsRes, myRes] = await Promise.all([
        postService.getComments(postId),
        userService.getMe().catch(() => null),
      ]);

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
            `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=F3EEE3&color=C1502E`,
          );
        }
      }

      const commentsList = commentsRes?.data || commentsRes || [];
      setComments(commentsList);
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  const sortedComments = [...comments].sort((a, b) => {
    const diff =
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return sortOldestFirst ? diff : -diff;
  });

  const handleSend = async () => {
    const body = commentText.trim();
    if (!body || !postId) return;

    try {
      setIsSending(true);
      await postService.addComment(postId, body);
      setCommentText("");
      Keyboard.dismiss();
      await loadData();
      onCommentAddedOrDeleted();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to add comment.",
      );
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
              onCommentAddedOrDeleted();
            } catch (error) {
              Alert.alert("Error", "Failed to delete comment.");
            }
          },
        },
      ],
    );
  };

  const renderRightActions = (commentId: number) => (
    <TouchableOpacity
      style={styles.deleteSwipeAction}
      onPress={() => handleDeleteComment(commentId)}
    >
      <Feather name="trash-2" size={20} color="#C1502E" />
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableOpacity
          style={styles.dismissArea}
          activeOpacity={1}
          onPress={handleClose}
        />

        <Animated.View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: theme.background,
              transform: [{ translateY: panY }],
            },
          ]}
        >
          <View
            {...panResponder.panHandlers}
            style={[
              styles.dragHeader,
              { borderBottomColor: theme.borderColor },
            ]}
          >
            <View
              style={[
                styles.dragHandle,
                { backgroundColor: theme.borderColor },
              ]}
            />
            <View style={styles.headerRow}>
              <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
                {comments.length} Comments
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity
                  onPress={() => setSortOldestFirst(!sortOldestFirst)}
                  style={{ marginRight: 16 }}
                >
                  <Feather name="sliders" size={20} color={theme.textPrimary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleClose} hitSlop={10}>
                  <Feather name="x" size={22} color={theme.textPrimary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <GestureHandlerRootView style={{ flex: 1 }}>
            {isLoading ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color={theme.accent} />
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
              >
                {sortedComments.length === 0 ? (
                  <Text
                    style={[styles.emptyText, { color: theme.textSecondary }]}
                  >
                    No comments yet. Be the first to comment!
                  </Text>
                ) : (
                  sortedComments.map((comment) => {
                    const isMyComment =
                      Number(comment.user_id) === Number(currentUserId);

                    const CommentContent = (
                      <View
                        style={[
                          styles.commentItem,
                          { backgroundColor: theme.background },
                        ]}
                      >
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleUserPress(comment.user_id)}
                        >
                          <ExpoImage
                            source={{
                              uri:
                                comment.profile_image_url ||
                                "https://ui-avatars.com/api/?name=" +
                                  encodeURIComponent(
                                    comment.display_name || "User",
                                  ) +
                                  "&background=F3EEE3&color=C1502E",
                            }}
                            style={[
                              styles.commentAvatar,
                              { backgroundColor: theme.cardBackground },
                            ]}
                            cachePolicy="memory-disk"
                            contentFit="cover"
                          />
                        </TouchableOpacity>

                        <View style={{ flex: 1 }}>
                          <View style={styles.commentTopRow}>
                            <TouchableOpacity
                              activeOpacity={0.7}
                              onPress={() => handleUserPress(comment.user_id)}
                            >
                              <Text
                                style={[
                                  styles.commentAuthor,
                                  { color: theme.textPrimary },
                                ]}
                              >
                                {comment.display_name || "Unknown User"}
                              </Text>
                            </TouchableOpacity>

                            <View style={styles.commentTopRowRight}>
                              <Text
                                style={[
                                  styles.commentTime,
                                  { color: theme.textSecondary },
                                ]}
                              >
                                {timeAgo(comment.created_at)}
                              </Text>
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
                    );

                    return (
                      <View key={comment.id} style={styles.commentWrapper}>
                        {isMyComment ? (
                          <Swipeable
                            renderRightActions={() =>
                              renderRightActions(comment.id)
                            }
                            overshootRight={false}
                          >
                            {CommentContent}
                          </Swipeable>
                        ) : (
                          CommentContent
                        )}
                      </View>
                    );
                  })
                )}
              </ScrollView>
            )}
          </GestureHandlerRootView>

          <View
            style={[
              styles.composer,
              {
                backgroundColor: theme.background,
                borderTopColor: theme.borderColor,
              },
            ]}
          >
            <ExpoImage
              source={{
                uri: currentUserAvatar || "https://ui-avatars.com/api/?name=Me",
              }}
              style={[
                styles.composerAvatar,
                { backgroundColor: theme.cardBackground },
              ]}
              cachePolicy="memory-disk"
              contentFit="cover"
            />
            <TextInput
              style={[
                styles.composerInput,
                {
                  backgroundColor: theme.inputBackground,
                  color: theme.textPrimary,
                },
              ]}
              placeholder="Add a comment..."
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
                <Text style={styles.sendButtonText}>Post</Text>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(20,18,15,0.42)",
    justifyContent: "flex-end",
  },
  dismissArea: { flex: 1 },
  sheetContainer: {
    height: "90%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  dragHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    backgroundColor: "transparent",
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "bold" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  emptyText: { fontSize: 14, textAlign: "center", marginTop: 30 },
  commentWrapper: { marginBottom: 20 },
  commentItem: { flexDirection: "row", paddingVertical: 4 },
  commentAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 12 },
  commentTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  commentTopRowRight: { flexDirection: "row", alignItems: "center" },
  commentAuthor: { fontSize: 14, fontWeight: "bold" },
  commentTime: { fontSize: 12 },
  commentBody: { fontSize: 14, lineHeight: 20 },
  deleteSwipeAction: {
    justifyContent: "center",
    alignItems: "center",
    width: 50,
    height: "100%",
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 30 : 12,
  },
  composerAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 12 },
  composerInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  sendButtonDisabled: { opacity: 0.5 },
  sendButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
