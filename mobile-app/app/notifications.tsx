import React from "react";
import { View, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { AppText as Text } from "../src/components/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../src/context/ThemeContext";

const dummyNotifications = [
  {
    id: "1",
    title: "✨ Welcome Back!",
    body: "There are new posts waiting for you. Check them out! 🔥",
    time: "Just now",
    isRead: false,
    icon: "bell",
  },
  {
    id: "2",
    title: "New Like ❤️",
    body: "Someone liked your recent post.",
    time: "2 hours ago",
    isRead: true,
    icon: "heart",
  },
  {
    id: "3",
    title: "System Update",
    body: "BlogHub has been updated to version 2.0 with new features.",
    time: "Yesterday",
    isRead: true,
    icon: "info",
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  const renderNotification = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.notificationCard,
        {
          backgroundColor: item.isRead
            ? theme.background
            : theme.cardBackground,
          borderBottomColor: theme.borderColor,
        },
        !item.isRead && { borderLeftWidth: 4, borderLeftColor: theme.accent },
      ]}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: theme.inputBackground },
        ]}
      >
        <Feather
          name={item.icon}
          size={20}
          color={item.isRead ? theme.textSecondary : theme.accent}
        />
      </View>
      <View style={styles.contentContainer}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {item.title}
        </Text>
        <Text
          style={[styles.body, { color: theme.textSecondary }]}
          numberOfLines={2}
        >
          {item.body}
        </Text>
        <Text style={[styles.time, { color: theme.placeholder }]}>
          {item.time}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <View style={[styles.header, { borderBottomColor: theme.borderColor }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={10}
        >
          <Feather name="arrow-left" size={22} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          Notifications
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={dummyNotifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="bell-off" size={48} color={theme.placeholder} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No notifications yet
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
    marginLeft: -4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  listContent: {
    paddingVertical: 12,
  },
  notificationCard: {
    flexDirection: "row",
    padding: 16,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 4,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  time: {
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
  },
});
