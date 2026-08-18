import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { userService } from "../src/services/userService";

export default function DashboardScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("User");
  const [stats, setStats] = useState({
    total_posts: 0,
    published_posts: 0,
    draft_posts: 0,
    total_comments: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      const userRes = await userService.getMe();
      const actualUser = userRes?.data || userRes;
      if (actualUser && (actualUser.name || actualUser.display_name)) {
        setUserName((actualUser.name || actualUser.display_name).split(" ")[0]);
      }

      const dashRes = await userService.getDashboard();
      const dashData = dashRes?.data || dashRes;
      if (dashData) {
        setStats({
          total_posts: dashData.total_posts || 0,
          published_posts: dashData.published_posts || 0,
          draft_posts: dashData.draft_posts || 0,
          total_comments: dashData.total_comments || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Feather name="arrow-left" size={24} color="#1E1E2D" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingTitle}>Good morning, {userName} 👋</Text>
          <Text style={styles.greetingSubtitle}>
            Here's what's happening with your blog.
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#6C5CE7" />
          </View>
        ) : (
          <View style={styles.gridContainer}>
            <View style={styles.statCard}>
              <View style={[styles.iconBox, { backgroundColor: "#F3F0FF" }]}>
                <Feather name="file-text" size={24} color="#6C5CE7" />
              </View>
              <Text style={styles.statNumber}>{stats.total_posts}</Text>
              <Text style={styles.statLabel}>Total Posts</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.iconBox, { backgroundColor: "#EAFAF1" }]}>
                <Feather name="check-circle" size={24} color="#27AE60" />
              </View>
              <Text style={styles.statNumber}>{stats.published_posts}</Text>
              <Text style={styles.statLabel}>Published</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.iconBox, { backgroundColor: "#FEF5E7" }]}>
                <Feather name="file" size={24} color="#F39C12" />
              </View>
              <Text style={styles.statNumber}>{stats.draft_posts}</Text>
              <Text style={styles.statLabel}>Drafts</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.iconBox, { backgroundColor: "#EBF5FF" }]}>
                <Feather name="message-circle" size={24} color="#3498DB" />
              </View>
              <Text style={styles.statNumber}>{stats.total_comments}</Text>
              <Text style={styles.statLabel}>Comments</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },
  center: { marginTop: 40, alignItems: "center" },
  header: { paddingHorizontal: 20, paddingVertical: 10 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },

  greetingContainer: { marginBottom: 30, marginTop: 10 },
  greetingTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 6,
  },
  greetingSubtitle: { fontSize: 14, color: "#7C7C8A" },

  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
    color: "#1E1E2D",
    marginBottom: 4,
  },
  statLabel: { fontSize: 13, color: "#7C7C8A", fontWeight: "500" },
});
