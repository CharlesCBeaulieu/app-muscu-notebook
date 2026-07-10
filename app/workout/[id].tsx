import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Card, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { getPlan, setActivePlan } from "@/db/repository";
import { TrainingPlan } from "@/domain/types";
import { usePreferences } from "@/preferences";

export default function WorkoutPlanScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const planId = Number(id);
  const { t } = usePreferences();
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!Number.isFinite(planId)) {
      setLoading(false);
      return;
    }
    await setActivePlan(planId);
    setPlan(await getPlan(planId));
    setLoading(false);
  }, [planId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (loading) {
    return <LoadingScreen label={t("openingPlan")} />;
  }

  if (!plan) {
    return (
      <Screen>
        <Title>{t("planNotFound")}</Title>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{plan.name}</Title>
      <Muted>{t("chooseDay")}</Muted>

      {plan.days.length === 0 ? (
        <Card>
          <Muted>{t("emptyPlan")}</Muted>
        </Card>
      ) : null}

      {plan.days.map((day) => (
        <Pressable
          key={day.id}
          onPress={() =>
            router.push({
              pathname: "/day/[id]",
              params: { id: String(day.id), mode: "workout" },
            })
          }
        >
          <Card>
            <View style={styles.dayRow}>
              <Subtitle>{day.name}</Subtitle>
              <Muted>{t("exerciseCount", { count: day.exercises.length })}</Muted>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  dayRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
