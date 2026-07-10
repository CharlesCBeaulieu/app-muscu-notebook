import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, DisplayTitle, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { hasCompletedOnboarding, setPrimaryUnit } from "@/db/repository";
import { WeightUnit } from "@/domain/types";
import { usePreferences } from "@/preferences";

let hasShownStartup = false;

export default function HomeScreen() {
  const router = useRouter();
  const { colors, t } = usePreferences();
  const [loading, setLoading] = useState(true);
  const [showStartup] = useState(() => !hasShownStartup);
  const [onboarded, setOnboarded] = useState(false);
  const [unit, setUnit] = useState<WeightUnit>("lb");

  const load = useCallback(async () => {
    if (!hasShownStartup) {
      setLoading(true);
    }
    const [completed] = await Promise.all([
      hasCompletedOnboarding(),
      hasShownStartup ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, 1100)),
    ]);
    setOnboarded(completed);
    hasShownStartup = true;
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function completeOnboarding() {
    await setPrimaryUnit(unit);
    setOnboarded(true);
  }

  if (loading) {
    return <LoadingScreen branded={showStartup} label={t("loading")} />;
  }

  if (!onboarded) {
    return (
      <Screen topInset>
        <Title>{t("appName")}</Title>
        <Muted>{t("localNotebook")}</Muted>
        <Card>
          <Subtitle>{t("primaryUnit")}</Subtitle>
          <View style={[styles.segment, { backgroundColor: colors.surfaceSoft }]}>
            {(["lb", "kg"] as const).map((candidate) => (
              <Pressable
                accessibilityRole="button"
                key={candidate}
                onPress={() => setUnit(candidate)}
                style={[styles.segmentItem, unit === candidate && { backgroundColor: colors.surface }]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: unit === candidate ? colors.text : colors.textMuted },
                  ]}
                >
                  {candidate}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>
        <Button onPress={completeOnboarding}>{t("start")}</Button>
      </Screen>
    );
  }

  return (
    <Screen topInset>
      <View style={styles.headerRow}>
        <DisplayTitle>{t("hello")}</DisplayTitle>
        <Pressable
          accessibilityLabel={t("settings")}
          onPress={() => router.push("/settings")}
          style={[styles.settingsButton, { backgroundColor: colors.surfaceSoft }]}
        >
          <Ionicons color={colors.text} name="person" size={22} />
        </Pressable>
      </View>

      <View style={[styles.notice, { backgroundColor: colors.notice }]}>
        <Ionicons color={colors.textMuted} name="sparkles-outline" size={22} />
        <Text style={[styles.noticeText, { color: colors.text }]}>{t("localNotebook")}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/library")}
        style={({ pressed }) => [
          styles.heroCard,
          { backgroundColor: colors.surfaceTint, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <View style={styles.heroCopy}>
          <Subtitle>{t("followWorkout")}</Subtitle>
          <Muted>{t("followWorkoutHelp")}</Muted>
        </View>
        <Image
          resizeMode="contain"
          source={require("../assets/images/protein-shaker-card.png")}
          style={styles.shaker}
        />
        <View style={[styles.arrowButton, { backgroundColor: colors.accent }]}>
          <Ionicons color={colors.accentText} name="arrow-forward" size={22} />
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/plans")}
        style={({ pressed }) => [
          styles.designCard,
          { backgroundColor: colors.surfaceSoft, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <View style={styles.designIcon}>
          <Ionicons color={colors.accent} name="create-outline" size={26} />
        </View>
        <View style={styles.designCopy}>
          <Subtitle>{t("designWorkout")}</Subtitle>
          <Muted>{t("designWorkoutHelp")}</Muted>
        </View>
        <Ionicons color={colors.textMuted} name="chevron-forward" size={22} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  settingsButton: {
    alignItems: "center",
    borderRadius: 28,
    height: 54,
    justifyContent: "center",
    width: 54,
  },
  notice: {
    alignItems: "center",
    borderRadius: 28,
    flexDirection: "row",
    gap: 16,
    minHeight: 88,
    paddingHorizontal: 22,
    paddingVertical: 16,
  },
  noticeText: {
    flex: 1,
    fontFamily: "serif",
    fontSize: 16,
    lineHeight: 22,
  },
  heroCard: {
    borderRadius: 34,
    minHeight: 310,
    overflow: "hidden",
    padding: 26,
  },
  heroCopy: {
    gap: 8,
    maxWidth: "64%",
    zIndex: 2,
  },
  shaker: {
    bottom: -22,
    height: 240,
    position: "absolute",
    right: -6,
    width: 190,
  },
  arrowButton: {
    alignItems: "center",
    borderRadius: 24,
    bottom: 24,
    height: 48,
    justifyContent: "center",
    left: 26,
    position: "absolute",
    width: 48,
  },
  designCard: {
    alignItems: "center",
    borderRadius: 30,
    flexDirection: "row",
    gap: 16,
    minHeight: 120,
    padding: 22,
  },
  designIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 38,
  },
  designCopy: {
    flex: 1,
    gap: 4,
  },
  segment: {
    borderRadius: 16,
    flexDirection: "row",
    padding: 4,
  },
  segmentItem: {
    alignItems: "center",
    borderRadius: 13,
    flex: 1,
    justifyContent: "center",
    minHeight: 48,
  },
  segmentText: {
    fontSize: 16,
    fontWeight: "800",
  },
});
