import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PreferencesProvider, usePreferences } from "@/preferences";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <RootNavigator />
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { colors, resolvedTheme, t } = usePreferences();

  return (
    <>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          animation: "fade_from_bottom",
          animationDuration: 220,
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.backgroundRaised },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "800" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="library" options={{ title: t("workoutLibrary") }} />
        <Stack.Screen name="plans" options={{ title: t("designLibrary") }} />
        <Stack.Screen name="plan" options={{ title: t("plan") }} />
        <Stack.Screen name="workout/[id]" options={{ title: t("plan") }} />
        <Stack.Screen name="day/[id]" options={{ title: t("day") }} />
        <Stack.Screen name="session/[id]" options={{ title: t("activeSession") }} />
        <Stack.Screen name="exercise/[id]/history" options={{ title: t("history") }} />
        <Stack.Screen name="settings" options={{ title: t("settings") }} />
      </Stack>
    </>
  );
}
