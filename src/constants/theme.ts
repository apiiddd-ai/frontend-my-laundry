import { Platform } from "react-native";

export const Colors = {
  surface: "#0b1326",
  surfaceDim: "#0b1326",
  surfaceBright: "#31394d",
  surfaceContainerLowest: "#060e20",
  surfaceContainerLow: "#131b2e",
  surfaceContainer: "#171f33",
  surfaceContainerHigh: "#222a3d",
  surfaceContainerHighest: "#2d3449",
  onSurface: "#dae2fd",
  onSurfaceVariant: "#bdc8d1",
  outline: "#87929a",
  outlineVariant: "#3e484f",
  primary: "#8ed5ff",
  onPrimary: "#00354a",
  primaryContainer: "#38bdf8",
  onPrimaryContainer: "#004965",
  primaryFixed: "#c4e7ff",
  primaryFixedDim: "#7bd0ff",
  secondary: "#bcc7de",
  onSecondary: "#263143",
  secondaryContainer: "#3e495d",
  onSecondaryContainer: "#aeb9d0",
  tertiary: "#56e5a9",
  onTertiary: "#003824",
  tertiaryContainer: "#30c88f",
  onTertiaryContainer: "#004e34",
  error: "#ffb4ab",
  onError: "#690005",
  errorContainer: "#93000a",
  light: {
    text: "#11181C",
    background: "#fff",
    tint: "#0a7ea4",
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: "#0a7ea4",
  },
  dark: {
    text: "#dae2fd",
    background: "#0b1326",
    tint: "#8ed5ff",
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: "#8ed5ff",
  },
};

export const Spacing = {
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
