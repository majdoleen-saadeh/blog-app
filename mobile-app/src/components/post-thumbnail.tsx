import React from "react";
import { Image, View, StyleSheet } from "react-native";
import type { ImageStyle, StyleProp, ViewStyle } from "react-native";
import { Colors } from "../constants/theme";

interface PostThumbnailProps {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
}

export function PostThumbnail({ uri, style }: PostThumbnailProps) {
  if (uri) {
    return <Image source={{ uri }} style={style} />;
  }

  return <View style={[style as StyleProp<ViewStyle>, styles.placeholder]} />;
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: Colors.primary,
  },
});
