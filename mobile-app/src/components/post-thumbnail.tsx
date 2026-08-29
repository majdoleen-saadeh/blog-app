import React from "react";
import { View, StyleSheet } from "react-native";
import type { ImageStyle, StyleProp, ViewStyle } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { Colors } from "../constants/theme";

interface PostThumbnailProps {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
}

export function PostThumbnail({ uri, style }: PostThumbnailProps) {
  if (uri) {
    return (
      <ExpoImage
        source={{ uri }}
        style={style}
        cachePolicy="memory-disk"
        contentFit="cover"
        transition={150}
        placeholder={{ blurhash: "L5H2EC=PM+yV0g-mq.wG9c010J}I" }}
      />
    );
  }

  return <View style={[style as StyleProp<ViewStyle>, styles.placeholder]} />;
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: Colors.primary,
  },
});
