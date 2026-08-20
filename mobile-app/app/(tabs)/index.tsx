import React, { useState, useCallback, useRef } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  Modal,
  Animated,
  Dimensions,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Carousel } from "react-native-reanimated-carousel";
import { postService } from "../../src/services/postService";
import { userService } from "../../src/services/userService";
import { timeAgo } from "../../src/utils/time";
import { PostThumbnail } from "../../src/components/post-thumbnail";
import { useTheme } from "../../src/context/ThemeContext";

const categories = [
  "All",
  "Technology",
  "Design",
  "Lifestyle",
  "Business",
  "Health",
];
const userNameCache: Record<string, string> = {};
const DRAWER_WIDTH = Math.min(300, Dimensions.get("window").width * 0.78);
const WINDOW_WIDTH = Dimensions.get("window").width;
const TypedCarousel = Carousel as React.ComponentType<any>;

const DEFAULT_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSx6oWIdqnHwTJaNc2mIiCW22zM9vZJYAA4JVPddObBwQ&s=10";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 12 && hour < 24) {
    return "Good evening";
  }
  return "Good morning";
};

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
  const { theme } = useTheme();
  const [activeCategory, setActiveCategory] = useState("All");
  const [posts, setPosts] = useState<any[]>([]);
  const [userName, setUserName] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  const openMenu = () => {
    setIsMenuOpen(true);
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(overlayAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeMenu = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(overlayAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => setIsMenuOpen(false));
  };

  const navigateTo = (path: any) => {
    closeMenu();
    router.push(path);
  };

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
      setHasMore(true);
      fetchPosts(activeCategory === "All" ? undefined : activeCategory, 1);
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
      // console.error("Error fetching user data:", error);
    }
  };

  const handleToggleSaveFromHome = async (postId: number) => {
    setPosts((currentPosts) =>
      currentPosts.map((p) =>
        p.id === postId ? { ...p, is_saved: !p.is_saved } : p,
      ),
    );

    try {
      await postService.toggleSave(postId);
    } catch (error) {
      console.error("Error toggling save from home:", error);
      setPosts((currentPosts) =>
        currentPosts.map((p) =>
          p.id === postId ? { ...p, is_saved: !p.is_saved } : p,
        ),
      );
    }
  };

  const fetchPosts = async (category?: string, page: number = 1) => {
    try {
      if (page === 1) {
        setIsLoading(true);
        setHasMore(true);
      } else {
        setIsLoadingMore(true);
      }

      const response = await postService.getAllPosts({
        ...(category && { category }),
        page,
      });

      const payload = response.data || response;
      let rawPosts: any[] = [];
      let meta: any = {};

      if (payload.data && Array.isArray(payload.data.data)) {
        rawPosts = payload.data.data;
        meta = payload.data.meta || payload.data.pager || {};
      } else if (payload.data && Array.isArray(payload.data)) {
        rawPosts = payload.data;
        meta = payload.meta || payload.pager || {};
      } else if (Array.isArray(payload)) {
        rawPosts = payload;
      }

      const fetchedCurrentPage =
        meta.current_page ||
        meta.currentPage ||
        payload.current_page ||
        payload.currentPage ||
        page;
      const fetchedLastPage =
        meta.last_page ||
        meta.lastPage ||
        meta.total_pages ||
        meta.pageCount ||
        payload.last_page ||
        payload.lastPage ||
        payload.total_pages ||
        payload.pageCount;

      setCurrentPage(fetchedCurrentPage);
      if (fetchedLastPage) {
        setLastPage(fetchedLastPage);
      }

      const isLastPageReached = fetchedLastPage
        ? fetchedCurrentPage >= fetchedLastPage
        : rawPosts.length === 0;

      const uniqueUserIds = [
        ...new Set(
          rawPosts.filter((p) => !p.author_name).map((p) => p.user_id),
        ),
      ];
      const namesEntries = await Promise.all(
        uniqueUserIds.map(async (id) => [id, await resolveAuthorName(id)]),
      );
      const namesById = Object.fromEntries(namesEntries);

      const postsWithAuthors = rawPosts.map((post) => ({
        ...post,
        author_name:
          post.author_name || namesById[post.user_id] || "Unknown Author",
      }));

      const sortedPosts = [...postsWithAuthors].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

      if (page === 1) {
        setPosts(sortedPosts);
        if (isLastPageReached || sortedPosts.length === 0) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      } else {
        setPosts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const newPosts = sortedPosts.filter((p) => !existingIds.has(p.id));
          if (newPosts.length === 0 || isLastPageReached) {
            setHasMore(false);
          }

          return [...prev, ...newPosts];
        });
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      setHasMore(false);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const loadMorePosts = () => {
    if (hasMore && !isLoadingMore && !isLoading) {
      fetchPosts(
        activeCategory === "All" ? undefined : activeCategory,
        currentPage + 1,
      );
    }
  };

  const renderHeader = () => (
    <View>
      <View style={styles.greetingContainer}>
        <Text style={[styles.greetingTitle, { color: theme.textPrimary }]}>
          {getGreeting()}, {userName}!{" "}
        </Text>
        <Text style={[styles.greetingSubtitle, { color: theme.textSecondary }]}>
          Here's what's happening today.
        </Text>
      </View>

      {!isLoading && posts.length > 0 && (
        <View style={{ marginVertical: 10 }}>
          <TypedCarousel
            loop
            width={WINDOW_WIDTH}
            height={240}
            style={{ width: WINDOW_WIDTH, height: 240 }}
            autoPlay={true}
            autoPlayInterval={3500}
            data={posts.slice(0, 5)}
            scrollAnimationDuration={1000}
            mode="parallax"
            modeConfig={{
              parallaxScrollingScale: 0.9,
              parallaxScrollingOffset: 50,
            }}
            renderItem={({ item }: { item: any }) => (
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.featuredContainer}
                onPress={() => router.push(`/post/${item.id}` as any)}
              >
                <ImageBackground
                  source={{ uri: item.featured_image_url || DEFAULT_IMAGE_URL }}
                  style={styles.featuredImage}
                  imageStyle={{ borderRadius: 16 }}
                >
                  <View style={styles.overlay} />
                  <View style={styles.featuredBadge}>
                    <Text style={styles.badgeText}>Featured</Text>
                  </View>
                  <View style={styles.featuredTextContainer}>
                    <Text style={styles.featuredTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.featuredSubtitle} numberOfLines={1}>
                      {item.body}
                    </Text>
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Explore by category
        </Text>
      </View>

      <View style={styles.categoriesList}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          renderItem={({ item: category }) => {
            const isActive = category === activeCategory;
            return (
              <TouchableOpacity
                style={[
                  styles.categoryChip,
                  {
                    borderColor: theme.borderColor,
                    backgroundColor: theme.cardBackground,
                  },
                  isActive && {
                    borderColor: theme.accent,
                    backgroundColor: theme.accentBackground,
                  },
                ]}
                onPress={() => setActiveCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    { color: isActive ? theme.accent : theme.textSecondary },
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <Text
        style={[
          styles.sectionTitle,
          {
            color: theme.textPrimary,
            marginHorizontal: 24,
            marginBottom: 16,
          },
        ]}
      >
        Recent posts
      </Text>

      {isLoading && (
        <ActivityIndicator
          size="large"
          color={theme.accent}
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <Modal
        visible={isMenuOpen}
        transparent
        animationType="none"
        onRequestClose={closeMenu}
      >
        <View style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[styles.drawerOverlay, { opacity: overlayAnim }]}
          >
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={closeMenu}
            />
          </Animated.View>
          <Animated.View
            style={[
              styles.drawerPanel,
              { backgroundColor: theme.cardBackground },
              { width: DRAWER_WIDTH, transform: [{ translateX: slideAnim }] },
            ]}
          >
            <SafeAreaView style={{ flex: 1 }}>
              <View style={styles.drawerHeader}>
                <View style={styles.drawerLogoCircle}>
                  <Ionicons name="leaf" size={20} color={theme.accent} />
                </View>
                <Text
                  style={[styles.drawerAppName, { color: theme.textPrimary }]}
                >
                  BlogHub
                </Text>
              </View>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigateTo("/(tabs)/profile")}
              >
                <Feather
                  name="user"
                  size={20}
                  color={theme.textPrimary}
                  style={styles.menuIcon}
                />
                <Text style={[styles.menuText, { color: theme.textPrimary }]}>
                  Profile
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigateTo("/dashboard")}
              >
                <Feather
                  name="pie-chart"
                  size={20}
                  color={theme.textPrimary}
                  style={styles.menuIcon}
                />
                <Text style={[styles.menuText, { color: theme.textPrimary }]}>
                  Dashboard
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigateTo("/(tabs)/settings")}
              >
                <Feather
                  name="settings"
                  size={20}
                  color={theme.textPrimary}
                  style={styles.menuIcon}
                />
                <Text style={[styles.menuText, { color: theme.textPrimary }]}>
                  Settings
                </Text>
              </TouchableOpacity>
            </SafeAreaView>
          </Animated.View>
        </View>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={openMenu} style={styles.menuButton}>
          <Feather name="menu" size={22} color={theme.textPrimary} />
        </TouchableOpacity>

        <View style={styles.logoContainer}>
          <Ionicons
            name="leaf"
            size={24}
            color={theme.accent}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.logoText, { color: theme.textPrimary }]}>
            BlogHub
          </Text>
        </View>

        <TouchableOpacity>
          <Feather name="bell" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ flex: 1 }}
        data={!isLoading ? posts.slice(5) : []}
        keyExtractor={(item, index) =>
          item.id ? item.id.toString() : index.toString()
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={renderHeader}
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
        renderItem={({ item }) => (
          <View style={styles.postsContainer}>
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
                <View style={{ marginTop: "auto" }}>
                  <Text
                    style={[styles.postAuthor, { color: theme.textSecondary }]}
                  >
                    {item.author_name || "Unknown Author"}
                  </Text>
                  <Text style={[styles.postMeta, { color: theme.placeholder }]}>
                    {timeAgo(item.created_at)}
                  </Text>
                </View>
              </View>
              <View style={styles.postActions}>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => handleToggleSaveFromHome(item.id)}
                >
                  <Feather
                    name="bookmark"
                    size={20}
                    color={item.is_saved ? theme.accent : theme.iconColor}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={
          isLoadingMore ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator size="large" color={theme.accent} />
              <Text
                style={[styles.loadingText, { color: theme.textSecondary }]}
              >
                Loading more posts...
              </Text>
            </View>
          ) : (
            <View style={{ height: 40 }} />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { paddingBottom: 60 },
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
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  drawerPanel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 16,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    marginBottom: 8,
  },
  drawerLogoCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  drawerAppName: { fontSize: 18, fontWeight: "bold", color: "#1E1E2D" },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  menuIcon: { marginRight: 14 },
  menuText: { fontSize: 15, fontWeight: "500", color: "#1E1E2D" },

  greetingContainer: { paddingHorizontal: 24, marginBottom: 20 },
  greetingTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 4,
  },
  greetingSubtitle: { fontSize: 14, color: "#7C7C8A" },
  featuredContainer: {
    marginHorizontal: 16,
    height: 220,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  featuredImage: { flex: 1, padding: 20, justifyContent: "space-between" },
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
  sectionTitle: { fontSize: 18, fontWeight: "bold" },
  categoriesList: {
    paddingLeft: 24,
    marginBottom: 24,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  categoryText: { fontSize: 14, fontWeight: "600" },
  postsContainer: { paddingHorizontal: 24 },
  postCard: { flexDirection: "row", marginBottom: 20, height: 100 },
  postImage: { width: 100, height: 100, borderRadius: 16, marginRight: 16 },
  postContent: { flex: 1, justifyContent: "flex-start" },
  postTitle: {
    fontSize: 15,
    fontWeight: "bold",
    lineHeight: 20,
    marginBottom: 6,
  },
  postAuthor: { fontSize: 13, fontWeight: "500" },
  postMeta: { fontSize: 12, marginTop: 2 },
  postActions: {
    justifyContent: "center",
    alignItems: "flex-end",
    paddingVertical: 4,
  },
  iconButton: { padding: 4 },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
  },
});
