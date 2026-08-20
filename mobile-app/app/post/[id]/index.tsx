import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { postService } from "../../../src/services/postService";
import { userService } from "../../../src/services/userService";
import { PostThumbnail } from "../../../src/components/post-thumbnail";
import { useTheme } from "../../../src/context/ThemeContext";

const DEFAULT_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSx6oWIdqnHwTJaNc2mIiCW22zM9vZJYAA4JVPddObBwQ&s=10";

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();

  const [post, setPost] = useState<any>(null);
  const [author, setAuthor] = useState<{ name: string; image?: string }>({
    name: "Unknown Author",
  });
  const [commentsCount, setCommentsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleToggleLike = async () => {
    const previousIsLiked = isLiked;
    const previousLikesCount = likesCount;

    setIsLiked(!previousIsLiked);
    setLikesCount(
      previousIsLiked
        ? Math.max(0, previousLikesCount - 1)
        : previousLikesCount + 1,
    );

    try {
      const response = await postService.toggleVote(Number(id));
      const responseData = response?.data || response;

      if (responseData) {
        setIsLiked(responseData.is_voted);
        setLikesCount(responseData.votes_count);
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      setIsLiked(previousIsLiked);
      setLikesCount(previousLikesCount);
    }
  };

  const handleToggleSave = async () => {
    const previousIsBookmarked = isBookmarked;
    setIsBookmarked(!previousIsBookmarked);

    try {
      const response = await postService.toggleSave(Number(id));
      const responseData = response?.data || response;
      if (responseData) {
        setIsBookmarked(responseData.is_saved);
      }
    } catch (error) {
      console.error("Error toggling save:", error);
      setIsBookmarked(previousIsBookmarked);
    }
  };

  const loadPost = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const response = await postService.getPostById(Number(id));
      const postData = response?.data || response;
      setPost(postData);

      if (postData?.is_saved !== undefined) {
        setIsBookmarked(postData.is_saved);
      }

      if (postData?.user_id) {
        try {
          const userRes = await userService.getUserById(
            Number(postData.user_id),
          );
          const userData = userRes?.data || userRes;
          setAuthor({
            name: userData?.display_name || "Unknown Author",
            image: userData?.profile_image_url,
          });
        } catch (error) {
          console.error("Error fetching post author:", error);
        }
      }

      try {
        const commentsRes = await postService.getComments(Number(id));
        const commentsList = commentsRes?.data || commentsRes || [];
        setCommentsCount(commentsList.length || 0);
      } catch (error) {
        console.error("Error fetching comments count:", error);
      }

      try {
        const votesRes = await postService.getVotes(Number(id));
        const votesData = votesRes?.data || votesRes;
        if (votesData) {
          setIsLiked(votesData.is_voted);
          setLikesCount(votesData.votes_count);
        }
      } catch (error) {
        console.error("Error fetching votes:", error);
      }
    } catch (error) {
      console.error("Error fetching post:", error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const onShare = async () => {
    if (!post) return;
    try {
      await Share.share({
        title: post.title,
        message: post.title,
      });
    } catch (error) {
      console.error("Error sharing post:", error);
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

  if (!post) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.textSecondary }]}>
            Post not found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top", "left", "right"]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <PostThumbnail
          uri={post.featured_image_url || DEFAULT_IMAGE_URL}
          style={styles.heroImage}
        />

        <View style={styles.body}>
          {!!post.category && (
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: theme.accent },
                ]}
              >
                <Text style={styles.categoryBadgeText}>{post.category}</Text>
              </View>
            </View>
          )}

          <Text style={[styles.title, { color: theme.textPrimary }]}>
            {post.title}
          </Text>

          <View style={styles.authorRow}>
            <Image
              source={{
                uri:
                  author.image ||
                  "https://ui-avatars.com/api/?name=" +
                    encodeURIComponent(author.name),
              }}
              style={[
                styles.authorAvatar,
                { backgroundColor: theme.cardBackground },
              ]}
            />
            <View>
              <Text style={[styles.authorName, { color: theme.textPrimary }]}>
                {author.name}
              </Text>
              <Text style={[styles.postMeta, { color: theme.textSecondary }]}>
                {post.created_at
                  ? new Date(post.created_at).toLocaleDateString()
                  : ""}
              </Text>
            </View>
          </View>

          <Text style={[styles.postBody, { color: theme.textSecondary }]}>
            {post.body}
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.actionBar,
          {
            backgroundColor: theme.background,
            borderTopColor: theme.borderColor,
          },
        ]}
      >
        <TouchableOpacity style={styles.actionItem} onPress={handleToggleLike}>
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={23}
            color={isLiked ? "#E74C3C" : theme.iconColor}
          />
          <Text style={[styles.actionText, { color: theme.textSecondary }]}>
            {likesCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => router.push(`/post/${id}/comments` as any)}
        >
          <Feather name="message-circle" size={22} color={theme.iconColor} />
          <Text style={[styles.actionText, { color: theme.textSecondary }]}>
            {commentsCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={handleToggleSave}>
          <Feather
            name="bookmark"
            size={22}
            color={isBookmarked ? theme.accent : theme.iconColor}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={onShare}>
          <Feather name="share" size={22} color={theme.iconColor} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { fontSize: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  scrollContent: { paddingBottom: 40 },
  heroImage: { width: "100%", height: 260 },
  body: { paddingHorizontal: 24, paddingTop: 20 },
  metaRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  categoryBadgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    lineHeight: 32,
    marginBottom: 18,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  authorName: { fontSize: 14, fontWeight: "bold" },
  postMeta: { fontSize: 12, marginTop: 2 },
  postBody: { fontSize: 15, lineHeight: 24 },
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  actionItem: { flexDirection: "row", alignItems: "center" },
  actionText: { marginLeft: 6, fontSize: 14 },
});
