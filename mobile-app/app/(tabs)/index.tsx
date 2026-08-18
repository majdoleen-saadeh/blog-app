import React, { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { postService } from "../../src/services/postService";
import { userService } from "../../src/services/userService";
import { timeAgo } from "../../src/utils/time";
import { PostThumbnail } from "../../src/components/post-thumbnail";

const categories = [
  "All",
  "Technology",
  "Design",
  "Lifestyle",
  "Business",
  "Health",
];
const userNameCache: Record<string, string> = {};

async function resolveAuthorName(userId: string | number): Promise<string> {
  const key = String(userId);
  if (userNameCache[key]) return userNameCache[key];
  try {
    const res = await userService.getUserById(Number(userId));
    const name =
      res?.data?.display_name ||
      res?.display_name ||
      res?.data?.data?.display_name;
    if (name) {
      userNameCache[key] = name;
      return name;
    }
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
  }
  return "Unknown Author";
}

export default function HomeScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("All");
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [featuredPost, setFeaturedPost] = useState<any>(null);
  const [userName, setUserName] = useState("");

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
      fetchPosts(activeCategory === "All" ? undefined : activeCategory);
    }, [activeCategory]),
  );
  const fetchUserData = async () => {
    try {
      const response = await userService.getMe();
      const actualUser = response?.data || response;

      if (actualUser && (actualUser.name || actualUser.display_name)) {
        const firstName = (actualUser.name || actualUser.display_name).split(
          " ",
        )[0];
        setUserName(firstName);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const fetchPosts = async (category?: string) => {
    try {
      setIsLoading(true);
      const response = await postService.getAllPosts(
        category ? { category } : undefined,
      );
      const rawPosts: any[] = response.data || response || [];

      const uniqueUserIds = [...new Set(rawPosts.map((p) => p.user_id))];
      const namesEntries = await Promise.all(
        uniqueUserIds.map(async (id) => [id, await resolveAuthorName(id)]),
      );
      const namesById = Object.fromEntries(namesEntries);

      const postsWithAuthors = rawPosts.map((post) => ({
        ...post,
        author_name: namesById[post.user_id] || "Unknown Author",
      }));

      setPosts(postsWithAuthors);

      if (postsWithAuthors.length > 0) {
        const sorted = [...postsWithAuthors].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        setFeaturedPost(sorted[0]);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const navigateTo = (path: any) => {
    setIsMenuOpen(false);
    router.push(path);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Modal visible={isMenuOpen} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsMenuOpen(false)}
        >
          <View style={styles.menuDropdown}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigateTo("/(tabs)/profile")}
            >
              <Feather
                name="user"
                size={20}
                color="#1E1E2D"
                style={styles.menuIcon}
              />
              <Text style={styles.menuText}>Profile</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigateTo("/dashboard")}
            >
              <Feather
                name="pie-chart"
                size={20}
                color="#1E1E2D"
                style={styles.menuIcon}
              />
              <Text style={styles.menuText}>Dashboard</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigateTo("/(tabs)/settings")}
            >
              <Feather
                name="settings"
                size={20}
                color="#1E1E2D"
                style={styles.menuIcon}
              />
              <Text style={styles.menuText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => setIsMenuOpen(true)}
          style={styles.menuButton}
        >
          <Feather name="menu" size={22} color="#1E1E2D" />
        </TouchableOpacity>

        <View style={styles.logoContainer}>
          <Ionicons
            name="leaf"
            size={24}
            color="#6C5CE7"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.logoText}>BlogHub</Text>
        </View>

        <TouchableOpacity>
          <Feather name="bell" size={24} color="#1E1E2D" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingTitle}>Good morning, {userName}! </Text>
          <Text style={styles.greetingSubtitle}>
            Here's what's happening today.
          </Text>
        </View>

        {featuredPost && (
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.featuredContainer}
            onPress={() => router.push(`/post/${featuredPost.id}` as any)}
          >
            {featuredPost.featured_image_url ? (
              <ImageBackground
                source={{ uri: featuredPost.featured_image_url }}
                style={styles.featuredImage}
                imageStyle={{ borderRadius: 16 }}
              >
                <View style={styles.overlay} />
                <View style={styles.featuredBadge}>
                  <Text style={styles.badgeText}>Featured</Text>
                </View>
                <View style={styles.featuredTextContainer}>
                  <Text style={styles.featuredTitle} numberOfLines={2}>
                    {featuredPost.title}
                  </Text>
                  <Text style={styles.featuredSubtitle} numberOfLines={1}>
                    {featuredPost.body}
                  </Text>
                </View>
              </ImageBackground>
            ) : (
              <View
                style={[styles.featuredImage, styles.featuredImagePlaceholder]}
              >
                <View style={styles.featuredBadge}>
                  <Text style={styles.badgeText}>Featured</Text>
                </View>
                <View style={styles.featuredTextContainer}>
                  <Text style={styles.featuredTitle} numberOfLines={2}>
                    {featuredPost.title}
                  </Text>
                  <Text style={styles.featuredSubtitle} numberOfLines={1}>
                    {featuredPost.body}
                  </Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore by category</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        >
          {categories.map((category, index) => {
            const isActive = category === activeCategory;
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryChip,
                  isActive && styles.activeCategoryChip,
                ]}
                onPress={() => setActiveCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isActive && styles.activeCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text
          style={[
            styles.sectionTitle,
            { marginHorizontal: 24, marginBottom: 16 },
          ]}
        >
          Recent posts
        </Text>

        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#6C5CE7"
            style={{ marginTop: 20 }}
          />
        ) : (
          <View style={styles.postsContainer}>
            {posts.map((post: any, index: number) => (
              <TouchableOpacity
                key={post.id || index}
                style={styles.postCard}
                activeOpacity={0.7}
                onPress={() => router.push(`/post/${post.id}` as any)}
              >
                <PostThumbnail
                  uri={post.featured_image_url}
                  style={styles.postImage}
                />
                <View style={styles.postContent}>
                  <Text style={styles.postTitle} numberOfLines={2}>
                    {post.title}
                  </Text>
                  <View style={{ marginTop: "auto" }}>
                    <Text style={styles.postAuthor}>
                      {post.author_name || "Unknown Author"}
                    </Text>
                    <Text style={styles.postMeta}>
                      {timeAgo(post.created_at)}
                    </Text>
                  </View>
                </View>
                <View style={styles.postActions}>
                  <TouchableOpacity style={styles.iconButton}>
                    <Feather name="bookmark" size={20} color="#7C7C8A" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { paddingBottom: 100 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  logoContainer: { flexDirection: "row", alignItems: "center" },
  logoText: { fontSize: 20, fontWeight: "bold", color: "#1E1E2D" },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.2)" },
  menuDropdown: {
    position: "absolute",
    top: 70,
    left: 24,
    backgroundColor: "#FFF",
    borderRadius: 12,
    width: 160,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    paddingVertical: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuIcon: { marginRight: 12 },
  menuText: { fontSize: 15, fontWeight: "500", color: "#1E1E2D" },
  menuDivider: { height: 1, backgroundColor: "#F3F4F6", marginHorizontal: 16 },

  greetingContainer: { paddingHorizontal: 24, marginBottom: 20 },
  greetingTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  greetingSubtitle: { fontSize: 14, color: "#7C7C8A" },
  featuredContainer: {
    marginHorizontal: 24,
    height: 220,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  featuredImage: { flex: 1, padding: 20, justifyContent: "space-between" },
  featuredImagePlaceholder: {
    backgroundColor: "#6C5CE7",
    borderRadius: 16,
    overflow: "hidden",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 16,
  },
  featuredBadge: {
    backgroundColor: "rgba(108, 92, 231, 0.9)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  featuredTextContainer: { marginTop: "auto" },
  featuredTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
    lineHeight: 28,
  },
  featuredSubtitle: { color: "rgba(255,255,255,0.8)", fontSize: 14 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 16,
    marginTop: 16,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#1E1E2D" },
  viewAllText: { fontSize: 14, color: "#6C5CE7", fontWeight: "500" },
  categoriesList: {
    paddingHorizontal: 24,
    marginBottom: 24,
    alignItems: "center",
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    marginRight: 10,
    backgroundColor: "#fff",
  },
  activeCategoryChip: { borderColor: "#6C5CE7", backgroundColor: "#F3F0FF" },
  categoryText: { fontSize: 14, color: "#7C7C8A", fontWeight: "500" },
  activeCategoryText: { color: "#6C5CE7", fontWeight: "bold" },
  postsContainer: { paddingHorizontal: 24 },
  postCard: { flexDirection: "row", marginBottom: 20, height: 100 },
  postImage: { width: 100, height: 100, borderRadius: 16, marginRight: 16 },
  postContent: { flex: 1, justifyContent: "flex-start" },
  postTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1E1E2D",
    lineHeight: 20,
    marginBottom: 6,
  },
  postAuthor: { fontSize: 13, color: "#4A4A5A", fontWeight: "500" },
  postMeta: { fontSize: 12, color: "#A0A0AB", marginTop: 2 },
  postActions: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingVertical: 4,
  },
  iconButton: { padding: 4 },
});
