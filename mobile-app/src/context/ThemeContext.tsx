import React, { createContext, useContext, useState } from "react";

export const themes = {
  lavender: {
    light: {
      background: "#FAFAFC",
      cardBackground: "#FFFFFF",
      inputBackground: "#FFFFFF",
      borderColor: "#F3F4F6",
      accent: "#6C5CE7",
      accentBackground: "#F3F0FF",
      textPrimary: "#1E1E2D",
      textSecondary: "#4A4A5A",
      placeholder: "#9A9AA6",
      iconColor: "#7C7C8A",
      tabActive: "#6C5CE7",
      tabInactive: "#9A9AA6",
      pickerText: "#7C7C8A",
      chevronColor: "#C4C4CC",
    },
    dark: {
      background: "#09090B",
      cardBackground: "#18181B",
      inputBackground: "#27272A",
      borderColor: "#3F3F46",
      accent: "#B7ABFF",
      accentBackground: "#2B2250",
      textPrimary: "#FAFAFA",
      textSecondary: "#D4D4D8",
      placeholder: "#A1A1AA",
      iconColor: "#A1A1AA",
      tabActive: "#B7ABFF",
      tabInactive: "#A1A1AA",
      pickerText: "#FAFAFA",
      chevronColor: "#52525B",
    },
  },
  terracotta: {
    light: {
      background: "#FCFBF8",
      cardBackground: "#FFFFFF",
      inputBackground: "#FFFFFF",
      borderColor: "#F0EBE1",
      accent: "#E07A5F",
      accentBackground: "#FDF3F0",
      textPrimary: "#2D2422",
      textSecondary: "#6E6460",
      placeholder: "#B0A9A6",
      iconColor: "#8F8581",
      tabActive: "#E07A5F",
      tabInactive: "#B0A9A6",
      pickerText: "#6E6460",
      chevronColor: "#D6CFCB",
    },
    dark: {
      background: "#1C1917",
      cardBackground: "#292524",
      inputBackground: "#44403C",
      borderColor: "#44403C",
      accent: "#F4A261",
      accentBackground: "#432818",
      textPrimary: "#FAF8F5",
      textSecondary: "#D6D3D1",
      placeholder: "#A8A29E",
      iconColor: "#A8A29E",
      tabActive: "#F4A261",
      tabInactive: "#78716C",
      pickerText: "#FAF8F5",
      chevronColor: "#78716C",
    },
  },
  emerald: {
    light: {
      background: "#F9FAFB",
      cardBackground: "#FFFFFF",
      inputBackground: "#FFFFFF",
      borderColor: "#E5E7EB",
      accent: "#10B981",
      accentBackground: "#ECFDF5",
      textPrimary: "#111827",
      textSecondary: "#4B5563",
      placeholder: "#9CA3AF",
      iconColor: "#6B7280",
      tabActive: "#10B981",
      tabInactive: "#9CA3AF",
      pickerText: "#4B5563",
      chevronColor: "#D1D5DB",
    },
    dark: {
      background: "#111827",
      cardBackground: "#1F2937",
      inputBackground: "#374151",
      borderColor: "#374151",
      accent: "#34D399",
      accentBackground: "#064E3B",
      textPrimary: "#F9FAFB",
      textSecondary: "#D1D5DB",
      placeholder: "#9CA3AF",
      iconColor: "#9CA3AF",
      tabActive: "#34D399",
      tabInactive: "#6B7280",
      pickerText: "#F9FAFB",
      chevronColor: "#6B7280",
    },
  },
  ocean: {
    light: {
      background: "#F0F4F8",
      cardBackground: "#FFFFFF",
      inputBackground: "#FFFFFF",
      borderColor: "#E2E8F0",
      accent: "#3B82F6",
      accentBackground: "#EFF6FF",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      placeholder: "#94A3B8",
      iconColor: "#64748B",
      tabActive: "#3B82F6",
      tabInactive: "#94A3B8",
      pickerText: "#475569",
      chevronColor: "#CBD5E1",
    },
    dark: {
      background: "#0F172A",
      cardBackground: "#1E293B",
      inputBackground: "#334155",
      borderColor: "#334155",
      accent: "#60A5FA",
      accentBackground: "#1E3A8A",
      textPrimary: "#F8FAFC",
      textSecondary: "#CBD5E1",
      placeholder: "#94A3B8",
      iconColor: "#94A3B8",
      tabActive: "#60A5FA",
      tabInactive: "#64748B",
      pickerText: "#F8FAFC",
      chevronColor: "#64748B",
    },
  },
};

type ThemeMode = "light" | "dark";
type ColorScheme = "lavender" | "terracotta" | "emerald" | "ocean";

interface ThemeContextType {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  theme: typeof themes.lavender.light; // All themes share the same structure
  setMode: (mode: ThemeMode) => void;
  setColorScheme: (scheme: ColorScheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [mode, setMode] = useState<ThemeMode>("light");
  const [colorScheme, setColorScheme] = useState<ColorScheme>("lavender");

  const theme = themes[colorScheme][mode];

  return (
    <ThemeContext.Provider
      value={{ mode, colorScheme, theme, setMode, setColorScheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
