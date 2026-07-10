export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";

export type AppColors = {
  background: string;
  backgroundRaised: string;
  surface: string;
  surfaceSoft: string;
  surfaceTint: string;
  notice: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  accent: string;
  accentPressed: string;
  accentText: string;
  danger: string;
  dangerSurface: string;
  input: string;
  shadow: string;
};

export const palettes: Record<ThemeMode, AppColors> = {
  light: {
    background: "#FFF9FB",
    backgroundRaised: "#FFF9FB",
    surface: "#FBEFF7",
    surfaceSoft: "#F5E8E8",
    surfaceTint: "#FAEEF7",
    notice: "#F5DDD4",
    border: "#EADDE2",
    borderStrong: "#D9C7CD",
    text: "#251A1C",
    textMuted: "#76686A",
    accent: "#8B5E5C",
    accentPressed: "#744B4A",
    accentText: "#FFFFFF",
    danger: "#A94F4F",
    dangerSurface: "#F8EAEA",
    input: "#F2F0EC",
    shadow: "#18181A",
  },
  dark: {
    background: "#171214",
    backgroundRaised: "#1D1719",
    surface: "#2A2026",
    surfaceSoft: "#332629",
    surfaceTint: "#30232C",
    notice: "#3D2925",
    border: "#43343A",
    borderStrong: "#5B464E",
    text: "#FFF6F8",
    textMuted: "#C5B3B8",
    accent: "#D1A0A1",
    accentPressed: "#E0B1B2",
    accentText: "#171216",
    danger: "#E28989",
    dangerSurface: "#3A2427",
    input: "#17191C",
    shadow: "#000000",
  },
};
