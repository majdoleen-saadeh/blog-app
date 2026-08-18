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

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [post, setPost] = useState<any>(null);
  const [author, setAuthor] = useState<{ name: string; image?: string }>({
    name: "Unknown Author",
  });
  const [commentsCount, setCommentsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // اللايك محلي بس (الباك إند لهسا ما فيه نظام لايكات)
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const toggleLike = () => {
    setIsLiked((prev) => {
      const next = !prev;
      setLikesCount((count) => (next ? count + 1 : Math.max(0, count - 1)));
      return next;
    });
  };

  const loadPost = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const response = await postService.getPostById(Number(id));
      const postData = response?.data || response;
      setPost(postData);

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
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6C5CE7" />
        </View>
      </SafeAreaView>
    );
  }

  if (!post) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.errorText}>Post not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={22} color="#1E1E2D" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <PostThumbnail uri={post.featured_image_url} style={styles.heroImage} />

        <View style={styles.body}>
          {!!post.category && (
            <View style={styles.metaRow}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{post.category}</Text>
              </View>
            </View>
          )}

          <Text style={styles.title}>{post.title}</Text>

          <View style={styles.authorRow}>
            <Image
              source={{
                uri:
                  author.image ||
                  "https://ui-avatars.com/api/?name=" +
                    encodeURIComponent(author.name),
              }}
              style={styles.authorAvatar}
            />
            <View>
              <Text style={styles.authorName}>{author.name}</Text>
              <Text style={styles.postMeta}>
                {post.created_at
                  ? new Date(post.created_at).toLocaleDateString()
                  : ""}
              </Text>
            </View>
          </View>

          <Text style={styles.postBody}>{post.body}</Text>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionItem} onPress={toggleLike}>
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={23}
            color={isLiked ? "#E74C3C" : "#7C7C8A"}
          />
          <Text style={styles.actionText}>{likesCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => router.push(`/post/${id}/comments` as any)}
        >
          <Feather name="message-circle" size={22} color="#7C7C8A" />
          <Text style={styles.actionText}>{commentsCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => setIsBookmarked((prev) => !prev)}
        >
          <Feather
            name="bookmark"
            size={22}
            color={isBookmarked ? "#6C5CE7" : "#7C7C8A"}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={onShare}>
          <Feather name="share" size={22} color="#7C7C8A" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { fontSize: 16, color: "#7C7C8A" },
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
    backgroundColor: "#6C5CE7",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  categoryBadgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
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
    backgroundColor: "#F3F0FF",
  },
  authorName: { fontSize: 14, fontWeight: "bold", color: "#1E1E2D" },
  postMeta: { fontSize: 12, color: "#A0A0AB", marginTop: 2 },
  postBody: { fontSize: 15, lineHeight: 24, color: "#4A4A5A" },
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  actionItem: { flexDirection: "row", alignItems: "center" },
  actionText: { marginLeft: 6, fontSize: 14, color: "#7C7C8A" },
});
