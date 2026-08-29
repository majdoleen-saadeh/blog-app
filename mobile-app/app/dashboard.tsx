import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { AppText as Text } from "../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { userService } from "../src/services/userService";
import { useTheme } from "../src/context/ThemeContext";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 12 && hour < 24) {
    return "Good evening";
  }
  return "Good morning";
};

export default function DashboardScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("User");
  const [stats, setStats] = useState({
    total_posts: 0,
    published_posts: 0,
    draft_posts: 0,
    total_comments: 0,
  });

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, []),
  );

  const fetchDashboardData = async () => {
    try {
      const userRes = await userService.getMe();

      const actualUser = userRes?.data?.data || userRes?.data || userRes;
      if (actualUser && (actualUser.name || actualUser.display_name)) {
        setUserName((actualUser.name || actualUser.display_name).split(" ")[0]);
      }

      const dashRes = await userService.getDashboard();
      const responseBody = dashRes?.data || dashRes;
      const statsData = responseBody?.data || responseBody;

      if (statsData) {
        setStats({
          total_posts: statsData.total_posts || 0,
          published_posts: statsData.published_posts || 0,
          draft_posts: statsData.draft_posts || 0,
          total_comments: statsData.comments_made || 0,
        });
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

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
          Dashboard
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.greetingContainer}>
          <Text style={[styles.greetingTitle, { color: theme.textPrimary }]}>
            {getGreeting()}, {userName} 👋
          </Text>
          <Text
            style={[styles.greetingSubtitle, { color: theme.textSecondary }]}
          >
            Here's what's happening with your blog.
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={theme.accent} />
          </View>
        ) : (
          <View style={styles.gridContainer}>
            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: theme.accentBackground },
                ]}
              >
                <Feather name="file-text" size={24} color={theme.accent} />
              </View>
              <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                {stats.total_posts}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Total Posts
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(39, 174, 96, 0.15)" },
                ]}
              >
                <Feather name="check-circle" size={24} color="#27AE60" />
              </View>
              <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                {stats.published_posts}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Published
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(243, 156, 18, 0.15)" },
                ]}
              >
                <Feather name="file" size={24} color="#F39C12" />
              </View>
              <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                {stats.draft_posts}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Drafts
              </Text>
            </View>
            <View
              style={[
                styles.statCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: "rgba(52, 152, 219, 0.15)" },
                ]}
              >
                <Feather name="message-circle" size={24} color="#3498DB" />
              </View>
              <Text style={[styles.statNumber, { color: theme.textPrimary }]}>
                {stats.total_comments}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Comments
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { marginTop: 40, alignItems: "center" },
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
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },

  greetingContainer: { marginBottom: 30, marginTop: 20 },
  greetingTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 6,
  },
  greetingSubtitle: { fontSize: 14 },

  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  statCard: {
    width: "48%",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statLabel: { fontSize: 13, fontWeight: "500" },
});
