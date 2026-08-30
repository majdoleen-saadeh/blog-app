import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { Image as ExpoImage } from "expo-image";
import { AppText as Text } from "../../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import { userService } from "../../src/services/userService";
import { postService } from "../../src/services/postService";
import { PostThumbnail } from "../../src/components/post-thumbnail";
import { timeAgo } from "../../src/utils/time";
import { useTheme } from "../../src/context/ThemeContext";

const DEFAULT_IMAGE_URL =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSx6oWIdqnHwTJaNc2mIiCW22zM9vZJYAA4JVPddObBwQ&s=10";

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();

  const [userProfile, setUserProfile] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);

  const loadUserData = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoadingProfile(true);
      const res = await userService.getUserById(Number(id));
      setUserProfile(res?.data || res);
    } catch (error) {
    } finally {
      setIsLoadingProfile(false);
    }
  }, [id]);

  const loadUserPosts = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoadingPosts(true);
      const res = await userService.getUserPosts(Number(id));

      const userSpecificPosts = res?.data?.data || res?.data || res || [];

      const sortedPosts = userSpecificPosts.sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

      setUserPosts(sortedPosts);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingPosts(false);
    }
  }, [id]);

  useEffect(() => {
    loadUserData();
    loadUserPosts();
  }, [loadUserData, loadUserPosts]);

  if (isLoadingProfile) {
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

  if (!userProfile) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Feather name="arrow-left" size={22} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.center}>
          <Text style={{ color: theme.textSecondary, fontSize: 16 }}>
            User not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const avatarUrl =
    userProfile.profile_image_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      userProfile.display_name || userProfile.name || "User",
    )}&background=F3EEE3&color=C1502E`;

  const renderHeader = () => (
    <View style={styles.profileHeader}>
      <ExpoImage
        source={{ uri: avatarUrl }}
        style={[
          styles.avatar,
          {
            borderColor: theme.borderColor,
            backgroundColor: theme.cardBackground,
          },
        ]}
        cachePolicy="memory-disk"
        contentFit="cover"
      />
      <Text style={[styles.name, { color: theme.textPrimary }]}>
        {userProfile.display_name || userProfile.name || "Unknown User"}
      </Text>

      <Text style={[styles.bio, { color: theme.textSecondary }]}>
        {userProfile.bio || "No bio available yet. 🌿"}
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
            {userPosts.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
            Posts
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.borderColor }]} />

      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
        Published Posts
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { borderBottomColor: theme.background }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Profile
        </Text>
        <View style={{ width: 22 }} />
      </View>

      {isLoadingPosts ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : (
        <FlatList
          data={userPosts}
          keyExtractor={(item, index) =>
            item.id ? item.id.toString() : index.toString()
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              This user hasn't published any posts yet.
            </Text>
          }
          renderItem={({ item }) => (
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
                  <Text style={[styles.postMeta, { color: theme.placeholder }]}>
                    {timeAgo(item.created_at)}
                  </Text>
                </View>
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
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  listContent: { paddingBottom: 40 },
  profileHeader: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginBottom: 8,
    textAlign: "center",
  },
  bio: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    marginBottom: 20,
  },
  statItem: { alignItems: "center", paddingHorizontal: 20 },
  statNumber: { fontSize: 19, fontWeight: "800", marginBottom: 4 },
  statLabel: { fontSize: 13, fontWeight: "500" },
  divider: { width: "100%", height: 1, marginVertical: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  emptyText: { textAlign: "center", marginTop: 40, fontSize: 15 },
  postCard: {
    flexDirection: "row",
    marginBottom: 22,
    paddingHorizontal: 24,
    height: 100,
  },
  postImage: {
    width: 100,
    height: 100,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    marginRight: 16,
  },
  postContent: { flex: 1, justifyContent: "flex-start", paddingVertical: 4 },
  postTitle: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
    marginBottom: 6,
  },
  postMeta: { fontSize: 12, marginTop: 2, fontWeight: "500" },
});
