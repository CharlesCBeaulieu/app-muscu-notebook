import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button, Card, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { getPlans, setActivePlan } from "@/db/repository";
import { TrainingPlan } from "@/domain/types";
import { usePreferences } from "@/preferences";

export default function WorkoutLibraryScreen() {
  const router = useRouter();
  const { colors, t } = usePreferences();
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setPlans(await getPlans());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function openPlan(planId: number) {
    await setActivePlan(planId);
    router.push(`/workout/${planId}`);
  }

  if (loading) {
    return <LoadingScreen label={t("openingPlan")} />;
  }

  return (
    <Screen>
      <Title>{t("workoutLibrary")}</Title>
      <Muted>{t("workoutLibraryHelp")}</Muted>

      {plans.length === 0 ? (
        <Card>
          <Subtitle>{t("noPlans")}</Subtitle>
          <Muted>{t("noPlansFollowHelp")}</Muted>
          <Button onPress={() => router.replace("/plans")}>{t("designWorkout")}</Button>
        </Card>
      ) : null}

      {plans.map((plan) => {
        const exerciseCount = plan.days.reduce((total, day) => total + day.exercises.length, 0);
        return (
          <Pressable
            accessibilityRole="button"
            key={plan.id}
            onPress={() => void openPlan(plan.id)}
            style={({ pressed }) => [
              styles.planCard,
              {
                backgroundColor: colors.surface,
                borderColor: plan.active ? colors.accent : colors.border,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={styles.planCopy}>
              <Subtitle>{plan.name}</Subtitle>
              <Muted>{t("planReady", { days: plan.days.length, exercises: exerciseCount })}</Muted>
            </View>
            <Ionicons color={colors.textMuted} name="chevron-forward" size={24} />
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  planCard: {
    alignItems: "center",
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: "row",
    gap: 16,
    minHeight: 112,
    padding: 22,
  },
  planCopy: {
    flex: 1,
    gap: 5,
  },
});
