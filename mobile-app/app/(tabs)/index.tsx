import React, { useState, useEffect, useCallback, useRef } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Animated,
  Dimensions,
  FlatList,
  TextInput,
  Keyboard,
  Alert,
  LogBox,
} from "react-native";
import { Image as ExpoImage } from "expo-image";
import { AppText as Text } from "../../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Carousel } from "react-native-reanimated-carousel";
import { postService } from "../../src/services/postService";
import { userService } from "../../src/services/userService";
import { timeAgo } from "../../src/utils/time";
import { PostThumbnail } from "../../src/components/post-thumbnail";
import { useTheme } from "../../src/context/ThemeContext";
import { useAuth } from "../../src/context/AuthContext";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

LogBox.ignoreLogs([
  "Notifications",
  "expo-notifications",
  "Constants.manifest",
  "Call to function 'ExpoNotifications.scheduleNotificationAsync'",
]);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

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
  } catch (error) {}
  return "Unknown Author";
}

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  const { token, logout } = useAuth();
  const isGuest = token === "GUEST";
  const [activeCategory, setActiveCategory] = useState("All");
  const [posts, setPosts] = useState<any[]>([]);
  const [userName, setUserName] = useState(isGuest ? "Guest" : "");

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  const isSearchActive = isSearchFocused || searchQuery.length > 0;

  useEffect(() => {
    const sendTestNotification = async () => {
      // try {
      //   const lastNotifiedToken =
      //     await AsyncStorage.getItem("lastNotifiedToken");
      //   if (lastNotifiedToken !== token) {
      //     const { status } = await Notifications.requestPermissionsAsync();
      //     if (status === "granted") {
      //       await Notifications.scheduleNotificationAsync({
      //         content: {
      //           title: "BlogHub! 👋",
      //           body: "New post here!",
      //           sound: true,
      //         },
      //         trigger: null,
      //       });
      //       await AsyncStorage.setItem("lastNotifiedToken", token || "GUEST");
      //     }
      //   }
      // } catch (error) {}
    };

    if (token) {
      //  sendTestNotification();
    }
  }, [token]);

  const filteredPosts = posts.filter((post) => {
    if (!searchQuery) return true;
    const titleMatch = post.title
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    const authorMatch = post.author_name
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    return titleMatch || authorMatch;
  });

  const handleProtectedAction = (action: () => void) => {
    if (isGuest) {
      Alert.alert(
        "Login Required",
        "Please log in to interact with posts and view details.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Log In",
            style: "default",
            onPress: async () => {
              if (logout) await logout();
              router.replace("/auth/login");
            },
          },
        ],
      );
    } else {
      action();
    }
  };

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

  const navigateTo = (path: any, isProtected: boolean = true) => {
    closeMenu();

    if (isProtected) {
      handleProtectedAction(() => {
        router.push(path);
      });
    } else {
      router.push(path);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!isGuest) fetchUserData();
      setHasMore(true);
      fetchPosts(activeCategory === "All" ? undefined : activeCategory, 1);
    }, [activeCategory, isGuest]),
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
    } catch (error) {}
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
      setPosts((currentPosts) =>
        currentPosts.map((p) =>
          p.id === postId ? { ...p, is_saved: !p.is_saved } : p,
        ),
      );
    }
  };

  const handleToggleLikeFromHome = async (postId: number) => {
    const postToUpdate = posts.find((p) => p.id === postId);
    if (!postToUpdate) return;

    const previousIsVoted = postToUpdate.is_voted;
    const previousVotesCount = postToUpdate.votes_count || 0;

    // Optimistic Update
    setPosts((currentPosts) =>
      currentPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              is_voted: !previousIsVoted,
              votes_count: previousIsVoted
                ? Math.max(0, previousVotesCount - 1)
                : previousVotesCount + 1,
            }
          : p,
      ),
    );

    try {
      await postService.toggleVote(postId);
    } catch (error) {
      // Rollback
      setPosts((currentPosts) =>
        currentPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                is_voted: previousIsVoted,
                votes_count: previousVotesCount,
              }
            : p,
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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <Modal
        visible={isMenuOpen}
        transparent
        animationType="none"
        onRequestClose={closeMenu}
        statusBarTranslucent={true}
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
            <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
              <View
                style={[
                  styles.drawerHeader,
                  { borderBottomColor: theme.borderColor },
                ]}
              >
                <View
                  style={[
                    styles.drawerLogoMark,
                    { backgroundColor: theme.accentBackground },
                  ]}
                >
                  <Ionicons name="leaf" size={18} color={theme.accent} />
                </View>
                <Text
                  style={[styles.drawerAppName, { color: theme.textPrimary }]}
                >
                  BlogHub
                </Text>
              </View>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigateTo("/(tabs)/profile", true)}
              >
                <Feather
                  name="user"
                  size={19}
                  color={theme.textPrimary}
                  style={styles.menuIcon}
                />
                <Text style={[styles.menuText, { color: theme.textPrimary }]}>
                  Profile
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigateTo("/dashboard", true)}
              >
                <Feather
                  name="pie-chart"
                  size={19}
                  color={theme.textPrimary}
                  style={styles.menuIcon}
                />
                <Text style={[styles.menuText, { color: theme.textPrimary }]}>
                  Dashboard
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigateTo("/(tabs)/settings", false)}
              >
                <Feather
                  name="settings"
                  size={19}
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
            size={20}
            color={theme.accent}
            style={{ marginRight: 5 }}
          />
          <Text style={[styles.logoText, { color: theme.textPrimary }]}>
            BlogHub
          </Text>
        </View>

        <TouchableOpacity
          onPress={() =>
            handleProtectedAction(() => router.push("/notifications" as any))
          }
        >
          <Feather name="bell" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ flex: 1 }}
        data={!isLoading ? (searchQuery ? filteredPosts : posts.slice(5)) : []}
        keyExtractor={(item, index) =>
          item.id ? item.id.toString() : index.toString()
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            {!isSearchActive && (
              <>
                <View style={styles.greetingContainer}>
                  <Text
                    style={[
                      styles.greetingKicker,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {getGreeting().toUpperCase()}
                  </Text>
                  <Text
                    style={[styles.greetingTitle, { color: theme.textPrimary }]}
                  >
                    {userName || "there"}
                  </Text>
                </View>

                {!isLoading && posts.length > 0 && (
                  <View style={{ marginVertical: 6 }}>
                    <TypedCarousel
                      loop
                      width={WINDOW_WIDTH}
                      height={236}
                      style={{ width: WINDOW_WIDTH, height: 236 }}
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
                          <ExpoImage
                            source={{
                              uri: item.featured_image_url || DEFAULT_IMAGE_URL,
                            }}
                            style={[
                              StyleSheet.absoluteFillObject,
                              styles.featuredImageInner,
                            ]}
                            cachePolicy="memory-disk"
                            contentFit="cover"
                            transition={150}
                          />
                          <View style={styles.featuredImage}>
                            <View style={styles.overlay} />
                            <View style={styles.featuredBadge}>
                              <Text style={styles.badgeText}>Featured</Text>
                            </View>
                            <View style={styles.featuredTextContainer}>
                              <Text
                                style={styles.featuredTitle}
                                numberOfLines={2}
                              >
                                {item.title}
                              </Text>
                              <Text
                                style={styles.featuredSubtitle}
                                numberOfLines={1}
                              >
                                {item.body}
                              </Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      )}
                    />
                  </View>
                )}
              </>
            )}

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                {isSearchActive ? "Search" : "Explore"}
              </Text>

              <View
                style={[
                  styles.compactSearchContainer,
                  {
                    borderBottomColor: isSearchFocused
                      ? theme.accent
                      : theme.borderColor,
                    backgroundColor: theme.cardBackground,
                  },
                ]}
              >
                <Feather
                  name="search"
                  size={15}
                  color={isSearchFocused ? theme.accent : theme.textSecondary}
                  style={styles.searchIcon}
                />
                <TextInput
                  style={[
                    styles.compactSearchInput,
                    { color: theme.textPrimary },
                  ]}
                  placeholder="Search..."
                  placeholderTextColor={theme.placeholder}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      setSearchQuery("");
                      Keyboard.dismiss();
                    }}
                    style={styles.clearIcon}
                  >
                    <Feather name="x" size={14} color={theme.textSecondary} />
                  </TouchableOpacity>
                )}
              </View>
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
                      style={styles.categoryTab}
                      onPress={() => setActiveCategory(category)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          {
                            color: isActive
                              ? theme.accent
                              : theme.textSecondary,
                          },
                        ]}
                      >
                        {category}
                      </Text>
                      <View
                        style={[
                          styles.categoryUnderline,
                          {
                            backgroundColor: isActive
                              ? theme.accent
                              : "transparent",
                          },
                        ]}
                      />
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
                  marginBottom: 14,
                  fontSize: 16,
                },
              ]}
            >
              {searchQuery ? "Search Results" : "Recent posts"}
            </Text>

            {isLoading && (
              <ActivityIndicator
                size="large"
                color={theme.accent}
                style={{ marginTop: 20 }}
              />
            )}
          </View>
        }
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
                <View style={{ marginTop: "auto", alignItems: "flex-start" }}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() =>
                      handleProtectedAction(() =>
                        router.push(`/user/${item.user_id}` as any),
                      )
                    }
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text
                      style={[
                        styles.postAuthor,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {item.author_name || "Unknown Author"}
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.postMeta, { color: theme.placeholder }]}>
                    {timeAgo(item.created_at)}
                  </Text>
                </View>
              </View>

              <View style={styles.postActions}>
                <TouchableOpacity
                  style={[
                    styles.iconButton,
                    { marginBottom: 14, alignItems: "center" },
                  ]}
                  onPress={() =>
                    handleProtectedAction(() =>
                      handleToggleLikeFromHome(item.id),
                    )
                  }
                >
                  <Ionicons
                    name={item.is_voted ? "heart" : "heart-outline"}
                    size={21}
                    color={item.is_voted ? "#C1502E" : theme.iconColor}
                  />

                  <Text
                    style={{
                      fontSize: 11,
                      color: theme.textSecondary,
                      marginTop: 3,
                      fontWeight: "600",
                    }}
                  >
                    {item.votes_count || 0}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() =>
                    handleProtectedAction(() =>
                      handleToggleSaveFromHome(item.id),
                    )
                  }
                >
                  <Feather
                    name="bookmark"
                    size={19}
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
  container: { flex: 1 },
  scrollContent: { paddingBottom: 60 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 18,
  },
  logoContainer: { flexDirection: "row", alignItems: "center" },
  logoText: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  menuButton: {
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -4,
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(20,18,15,0.4)",
  },
  drawerPanel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    shadowColor: "#000",
    shadowOffset: { width: 1, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 10,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
    marginBottom: 6,
  },
  drawerLogoMark: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  drawerAppName: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 22,
  },
  menuIcon: { marginRight: 14 },
  menuText: { fontSize: 15, fontWeight: "500" },

  greetingContainer: { paddingHorizontal: 24, marginBottom: 18 },
  greetingKicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  featuredContainer: {
    marginHorizontal: 16,
    height: 216,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  featuredImage: { flex: 1, padding: 18, justifyContent: "space-between" },
  featuredImageInner: {
    borderRadius: 20,
    borderTopLeftRadius: 4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(20,15,10,0.32)",
    borderRadius: 20,
    borderTopLeftRadius: 4,
  },
  featuredBadge: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#C1502E",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopLeftRadius: 4,
    borderBottomRightRadius: 12,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  featuredTextContainer: { marginTop: "auto" },
  featuredTitle: {
    color: "#fff",
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginBottom: 6,
    lineHeight: 26,
  },
  featuredSubtitle: { color: "rgba(255,255,255,0.82)", fontSize: 13 },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 16,
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.4,
    flex: 1,
  },

  compactSearchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.5,
    paddingHorizontal: 4,
    flex: 1.5,
    marginLeft: 12,
    height: 36,
  },
  searchIcon: {
    marginRight: 6,
  },
  compactSearchInput: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 14,
  },
  clearIcon: {
    padding: 4,
  },

  categoriesList: {
    paddingLeft: 24,
    marginBottom: 22,
  },
  categoryTab: {
    marginRight: 22,
    alignItems: "flex-start",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "700",
    paddingBottom: 8,
  },
  categoryUnderline: {
    height: 2,
    width: "100%",
    borderRadius: 1,
  },
  postsContainer: { paddingHorizontal: 24 },
  postCard: { flexDirection: "row", marginBottom: 22, height: 100 },
  postImage: {
    width: 100,
    height: 100,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    marginRight: 16,
  },
  postContent: { flex: 1, justifyContent: "flex-start" },
  postTitle: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
    marginBottom: 6,
  },
  postAuthor: { fontSize: 13, fontWeight: "600" },
  postMeta: { fontSize: 12, marginTop: 2 },
  postActions: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 4,
    width: 30,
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
