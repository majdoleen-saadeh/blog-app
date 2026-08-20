import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { postService } from "../src/services/postService";
import { timeAgo } from "../src/utils/time";
import { PostThumbnail } from "../src/components/post-thumbnail";
import { useTheme } from "../src/context/ThemeContext";

const DEFAULT_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSx6oWIdqnHwTJaNc2mIiCW22zM9vZJYAA4JVPddObBwQ&s=10";

export default function SavedPostsScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchSavedPosts();
    }, []),
  );

  const fetchSavedPosts = async () => {
    try {
      setIsLoading(true);
      const response = await postService.getSavedPosts();

      const resData = response?.data || response;
      const postsArray = resData?.data || resData || [];
      const formattedPosts = postsArray.map((item: any) =>
        item.post ? item.post : item,
      );

      setSavedPosts(formattedPosts);
    } catch (error) {
      //console.error("Error fetching saved posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostPress = (item: any) => {
    if (!item || !item.id || !item.title || item.deleted_at) {
      Alert.alert(
        "Post Unavailable",
        "This post has been deleted by the author.",
        [{ text: "OK", style: "cancel" }],
      );
      return;
    }

    if (item.status && item.status.toLowerCase() !== "published") {
      Alert.alert(
        "Post Unavailable",
        "This post has been archived or hidden by the author.",
        [{ text: "OK", style: "cancel" }],
      );
      return;
    }
    router.push(`/post/${item.id}`);
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Feather name="bookmark" size={32} color={theme.accent} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
        No saved posts yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Posts you save will appear here so you can read them later.
      </Text>
      <TouchableOpacity
        style={styles.exploreButton}
        onPress={() => router.push("/")}
      >
        <Text style={styles.exploreButtonText}>Explore Posts</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Saved Posts
        </Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : (
        <FlatList
          data={savedPosts}
          keyExtractor={(item, index) =>
            item.id ? item.id.toString() : index.toString()
          }
          contentContainerStyle={
            savedPosts.length === 0
              ? styles.emptyListContent
              : styles.listContent
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyComponent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.postCard,
                { backgroundColor: theme.cardBackground },
              ]}
              activeOpacity={0.7}
              onPress={() => handlePostPress(item)}
            >
              <PostThumbnail
                uri={item.featured_image_url || DEFAULT_IMAGE_URL}
                style={styles.postImage}
              />
              <View style={styles.postContent}>
                <Text
                  style={[styles.postTitle, { color: theme.textPrimary }]}
                  numberOfLines={2}
                >
                  {item.title || "Unknown Title"}
                </Text>
                <View style={{ marginTop: "auto" }}>
                  <Text
                    style={[styles.postAuthor, { color: theme.textSecondary }]}
                  >
                    {item.author_name ||
                      item.display_name ||
                      item.user?.display_name ||
                      "Unknown Author"}
                  </Text>
                  <Text style={styles.postMeta}>
                    {item.created_at ? timeAgo(item.created_at) : ""}
                  </Text>
                </View>
              </View>
              <View style={styles.postActions}>
                <Feather name="bookmark" size={20} color={theme.accent} />
              </View>
            </TouchableOpacity>
          )}
        />
      )}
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  listContent: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 40,
  },
  emptyListContent: { flexGrow: 1, justifyContent: "center" },

  postCard: {
    flexDirection: "row",
    marginBottom: 20,
    height: 100,
    padding: 10,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  postImage: { width: 80, height: 80, borderRadius: 12, marginRight: 14 },
  postContent: { flex: 1, justifyContent: "flex-start", paddingVertical: 2 },
  postTitle: {
    fontSize: 15,
    fontWeight: "bold",
    lineHeight: 20,
    marginBottom: 6,
  },
  postAuthor: { fontSize: 13, fontWeight: "500" },
  postMeta: { fontSize: 12, color: "#A0A0AB", marginTop: 2 },
  postActions: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingHorizontal: 4,
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F3F0FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 30,
  },
  exploreButton: {
    backgroundColor: "#6C5CE7",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  exploreButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
