import React from "react";
import { Text, TextProps, StyleSheet } from "react-native";

interface AppTextProps extends TextProps {
  fontWeight?: "regular" | "bold";
}

export function AppText({
  style,
  fontWeight = "regular",
  ...props
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.defaultText,
        fontWeight === "bold" ? styles.boldText : styles.regularText,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  defaultText: {
    color: "#1E1E2D",
  },
  regularText: {
    fontFamily: "Roboto-Regular",
  },
  boldText: {
    fontFamily: "Roboto-Bold",
  },
});
