import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { userService } from "../../src/services/userService";
import { postService } from "../../src/services/postService";
import { PostThumbnail } from "../../src/components/post-thumbnail";

const FILTERS = ["All", "Published", "Draft"];

export default function MyPostsScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState("All");
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchMyPosts();
    }, []),
  );

  const fetchMyPosts = async () => {
    try {
      setIsLoading(true);
      const response = await userService.getMyPosts();
      const userPosts = response?.data || response || [];

      const sortedPosts = userPosts.sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

      setPosts(sortedPosts);
    } catch (error) {
      console.error("Error fetching my posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePost = (id: number) => {
    Alert.alert(
      "Delete Post",
      "Are you sure you want to delete this post? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setIsLoading(true);
              await postService.deletePost(id);
              setPosts((prevPosts) =>
                prevPosts.filter((post) => post.id !== id),
              );
            } catch (error) {
              Alert.alert("Error", "Failed to delete post.");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ],
    );
  };

  const handlePostOptions = (post: any) => {
    Alert.alert("Post Options", "What would you like to do?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Edit",
        onPress: () => router.push(`/post/${post.id}/edit` as any),
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => handleDeletePost(post.id),
      },
    ]);
  };

  const filteredPosts = posts.filter((post) => {
    if (activeFilter === "All") return true;
    return post.status?.toLowerCase() === activeFilter.toLowerCase();
  });

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderPostItem = ({ item }: { item: any }) => {
    const isPublished = item.status?.toLowerCase() === "published";

    return (
      <TouchableOpacity
        style={styles.postCard}
        activeOpacity={0.7}
        onPress={() => router.push(`/post/${item.id}` as any)}
      >
        <PostThumbnail uri={item.featured_image_url} style={styles.postImage} />

        <View style={styles.postContent}>
          <Text style={styles.postTitle} numberOfLines={2}>
            {item.title}
          </Text>

          <View style={{ alignItems: "flex-start", marginTop: 4 }}>
            <View
              style={[
                styles.badge,
                isPublished ? styles.badgePublished : styles.badgeDraft,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  isPublished
                    ? styles.badgeTextPublished
                    : styles.badgeTextDraft,
                ]}
              >
                {isPublished ? "Published" : "Draft"}
              </Text>
            </View>
          </View>

          <Text style={styles.postDate}>{formatDate(item.created_at)}</Text>
        </View>

        <TouchableOpacity
          style={styles.moreButton}
          hitSlop={15}
          onPress={() => handlePostOptions(item)}
        >
          <Feather name="more-horizontal" size={20} color="#7C7C8A" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)")}
          hitSlop={10}
        >
          <Feather name="arrow-left" size={24} color="#1E1E2D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Posts</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.filtersContainer}>
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              style={[styles.filterChip, isActive && styles.activeFilterChip]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={[styles.filterText, isActive && styles.activeFilterText]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6C5CE7" />
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) =>
            item.id?.toString() || Math.random().toString()
          }
          renderItem={renderPostItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No {activeFilter !== "All" ? activeFilter.toLowerCase() : ""}{" "}
                posts found.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1E1E2D" },
  headerSpacer: { width: 22 },
  filtersContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    backgroundColor: "#FFF",
    marginRight: 8,
  },
  activeFilterChip: { backgroundColor: "#6C5CE7", borderColor: "#6C5CE7" },
  filterText: { fontSize: 14, fontWeight: "600", color: "#7C7C8A" },
  activeFilterText: { color: "#FFF" },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  postCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  postImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  postContent: { flex: 1, marginLeft: 16, justifyContent: "space-between" },
  postTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1E1E2D",
    lineHeight: 20,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
    marginBottom: 6,
  },
  badgePublished: { backgroundColor: "#EAFAF1" },
  badgeDraft: { backgroundColor: "#FEF5E7" },
  badgeText: { fontSize: 12, fontWeight: "bold" },
  badgeTextPublished: { color: "#27AE60" },
  badgeTextDraft: { color: "#E67E22" },
  postDate: { fontSize: 12, color: "#A0A0AB" },
  moreButton: { paddingLeft: 10, paddingBottom: 10 },
  emptyContainer: { padding: 40, alignItems: "center" },
  emptyText: { fontSize: 15, color: "#A0A0AB", textAlign: "center" },
});
