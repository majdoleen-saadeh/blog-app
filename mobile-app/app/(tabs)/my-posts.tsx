import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { AppText as Text } from "../../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { userService } from "../../src/services/userService";
import { postService } from "../../src/services/postService";
import { PostThumbnail } from "../../src/components/post-thumbnail";
import { useTheme } from "../../src/context/ThemeContext";
import { useAuth } from "../../src/context/AuthContext";

const FILTERS = ["All", "Published", "Draft"];

const DEFAULT_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSx6oWIdqnHwTJaNc2mIiCW22zM9vZJYAA4JVPddObBwQ&s=10";

export default function MyPostsScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { token } = useAuth();
  const isGuest = token === "GUEST";

  const [activeFilter, setActiveFilter] = useState("All");
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!isGuest) {
        fetchMyPosts();
      } else {
        setIsLoading(false);
      }
    }, [isGuest]),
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
        <PostThumbnail
          uri={item.featured_image_url || DEFAULT_IMAGE_URL}
          style={styles.postImage}
        />

        <View style={styles.postContent}>
          <Text
            style={[styles.postTitle, { color: theme.textPrimary }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isPublished ? "#4C7A54" : "#B5822A",
                },
              ]}
            />
            <Text
              style={[
                styles.badgeText,
                { color: isPublished ? "#4C7A54" : "#B5822A" },
              ]}
            >
              {isPublished ? "Published" : "Draft"}
            </Text>
          </View>

          <Text style={[styles.postDate, { color: theme.textSecondary }]}>
            {formatDate(item.created_at)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.moreButton}
          hitSlop={15}
          onPress={() => handlePostOptions(item)}
        >
          <Feather name="more-horizontal" size={20} color={theme.iconColor} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (isGuest) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
        edges={["top"]}
      >
        <View style={[styles.header, { justifyContent: "center" }]}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            My Posts
          </Text>
        </View>
        <View style={styles.center}>
          <Feather
            name="lock"
            size={40}
            color={theme.textSecondary}
            style={{ marginBottom: 16 }}
          />
          <Text style={{ color: theme.textSecondary, fontSize: 16 }}>
            Please log in to see your posts.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { justifyContent: "center" }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          My Posts
        </Text>
      </View>

      <View
        style={[
          styles.filtersContainer,
          { borderBottomColor: theme.borderColor },
        ]}
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              style={styles.filterTab}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: isActive ? theme.accent : theme.textSecondary },
                ]}
              >
                {filter}
              </Text>
              <View
                style={[
                  styles.filterUnderline,
                  { backgroundColor: isActive ? theme.accent : "transparent" },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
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
          ItemSeparatorComponent={() => (
            <View
              style={[styles.separator, { backgroundColor: theme.borderColor }]}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather
                name="edit-3"
                size={26}
                color={theme.textSecondary}
                style={{ marginBottom: 10 }}
              />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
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
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  filtersContainer: {
    flexDirection: "row",
    paddingHorizontal: 22,
    marginBottom: 18,
    borderBottomWidth: 1,
  },
  filterTab: {
    marginRight: 24,
    alignItems: "flex-start",
  },
  filterText: { fontSize: 14, fontWeight: "700", paddingBottom: 10 },
  filterUnderline: { height: 2, width: "100%", borderRadius: 1 },
  listContent: { paddingHorizontal: 22, paddingBottom: 40 },
  postCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 16,
  },
  separator: { height: 1, marginLeft: 96 },
  postImage: {
    width: 76,
    height: 76,
    borderRadius: 16,
    borderTopLeftRadius: 4,
  },
  postContent: { flex: 1, marginLeft: 16, justifyContent: "flex-start" },
  postTitle: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },
  postDate: { fontSize: 12, marginTop: 5 },
  moreButton: { paddingLeft: 10, paddingTop: 4 },
  emptyContainer: { padding: 50, alignItems: "center" },
  emptyText: { fontSize: 15, textAlign: "center" },
});
