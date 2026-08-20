import React, { createContext, useContext, useState } from "react";

// 1. Define your design palette tokens
export const themes = {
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
    background: "#09090B", // خلفية عميقة جداً (تقريباً أسود) لراحة العين
    cardBackground: "#18181B", // أفتح بدرجة بسيطة عشان الـ Cards تبرز (Elevation)
    inputBackground: "#27272A", // أفتح كمان درجة عشان حقول الإدخال تكون واضحة
    borderColor: "#3F3F46", // حدود (Borders) ناعمة بس واضحة
    accent: "#B7ABFF", // لون البنفسجي صار أفتح وأنعم عشان يبرز على الغامق بوضوح
    accentBackground: "#2B2250", // خلفية الأزرار المحددة (باك جراوند خفيف للون البنفسجي)
    textPrimary: "#FAFAFA", // أبيض مطفي (Off-white) مريح للقراءة أحسن من الأبيض الصارخ
    textSecondary: "#D4D4D8", // نص فرعي أوضح على الخلفية الداكنة
    placeholder: "#A1A1AA", // لون الـ Placeholder
    iconColor: "#A1A1AA", // لون الأيقونات متناسق مع النص الفرعي
    tabActive: "#B7ABFF", // لون التاب النشط
    tabInactive: "#A1A1AA", // لون التاب غير النشط
    pickerText: "#FAFAFA", // نص الـ Picker
    chevronColor: "#52525B", // أسهم الـ Dropdowns
  },
};

type ThemeMode = "light" | "dark";

interface ThemeContextType {
  mode: ThemeMode;
  theme: typeof themes.light;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [mode, setMode] = useState<ThemeMode>("light");
  const theme = themes[mode];

  return (
    <ThemeContext.Provider value={{ mode, theme, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
