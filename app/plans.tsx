import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { getPlans, importPlan } from "@/db/repository";
import { TrainingPlan } from "@/domain/types";
import { pickPlanFile, sharePlanFile } from "@/files/planFiles";
import { usePreferences } from "@/preferences";

export default function PlansScreen() {
  const router = useRouter();
  const { colors, t } = usePreferences();
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setPlans(await getPlans());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function importPlanFromFile() {
    try {
      setBusy(true);
      const plan = await pickPlanFile();
      if (!plan) {
        return;
      }
      const planId = await importPlan(plan);
      await load();
      Alert.alert(t("importPlanDoneTitle"), t("importPlanDoneMessage", { name: plan.name }), [
        { text: t("open"), onPress: () => router.push({ pathname: "/plan", params: { id: String(planId) } }) },
        { text: t("ok"), style: "cancel" },
      ]);
    } catch {
      Alert.alert(t("importPlanErrorTitle"), t("importPlanErrorMessage"));
    } finally {
      setBusy(false);
    }
  }

  async function exportActivePlan() {
    const activePlan = plans.find((plan) => plan.active) ?? plans[0];
    if (!activePlan) {
      return;
    }

    try {
      setBusy(true);
      await sharePlanFile(activePlan);
    } catch {
      Alert.alert(t("exportPlanErrorTitle"), t("exportPlanErrorMessage"));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <LoadingScreen label={t("openingPlan")} />;
  }

  return (
    <Screen>
      <Title>{t("designLibrary")}</Title>
      <Muted>{t("designLibraryHelp")}</Muted>

      <View style={styles.topActions}>
        <Pressable
          accessibilityLabel={t("newWorkout")}
          accessibilityRole="button"
          disabled={busy}
          onPress={() => router.push({ pathname: "/plan", params: { new: "1" } })}
          style={({ pressed }) => [
            styles.topAction,
            { backgroundColor: colors.surfaceSoft, borderColor: colors.border },
            pressed && styles.pressed,
            busy && styles.disabled,
          ]}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.accent }]}>
            <Ionicons color={colors.accentText} name="add-circle-outline" size={22} />
          </View>
          <Text style={[styles.topActionText, { color: colors.text }]}>{t("createWorkoutShort")}</Text>
        </Pressable>

        <Pressable
          accessibilityLabel={t("importPlanFromFile")}
          accessibilityRole="button"
          disabled={busy}
          onPress={importPlanFromFile}
          style={({ pressed }) => [
            styles.topAction,
            { backgroundColor: colors.surfaceSoft, borderColor: colors.border },
            pressed && styles.pressed,
            busy && styles.disabled,
          ]}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.notice }]}>
            <Ionicons color={colors.text} name="download-outline" size={22} />
          </View>
          <Text style={[styles.topActionText, { color: colors.text }]}>{t("importPlanShort")}</Text>
        </Pressable>

        <Pressable
          accessibilityLabel={t("exportPlan")}
          accessibilityRole="button"
          disabled={busy || plans.length === 0}
          onPress={exportActivePlan}
          style={({ pressed }) => [
            styles.topAction,
            { backgroundColor: colors.surfaceSoft, borderColor: colors.border },
            pressed && styles.pressed,
            (busy || plans.length === 0) && styles.disabled,
          ]}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.notice }]}>
            <Ionicons color={colors.text} name="share-outline" size={22} />
          </View>
          <Text style={[styles.topActionText, { color: colors.text }]}>{t("exportPlanShort")}</Text>
        </Pressable>
      </View>

      {plans.length === 0 ? (
        <Card>
          <Subtitle>{t("noPlans")}</Subtitle>
          <Muted>{t("createPlanHelp")}</Muted>
        </Card>
      ) : null}

      {plans.map((plan) => {
        const exerciseCount = plan.days.reduce((total, day) => total + day.exercises.length, 0);
        return (
          <Card key={plan.id}>
            <View style={styles.planHeader}>
              <View style={styles.planCopy}>
                <Subtitle>{plan.name}</Subtitle>
                <Muted>{t("planReady", { days: plan.days.length, exercises: exerciseCount })}</Muted>
              </View>
              {plan.active ? (
                <View style={[styles.activeBadge, { backgroundColor: colors.notice }]}>
                  <Text style={[styles.activeText, { color: colors.text }]}>{t("selectedPlan")}</Text>
                </View>
              ) : null}
            </View>
            <Button
              onPress={() => router.push({ pathname: "/plan", params: { id: String(plan.id) } })}
              variant="ghost"
            >
              {t("modify")}
            </Button>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topActions: {
    flexDirection: "row",
    gap: 10,
  },
  topAction: {
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    flex: 1,
    gap: 8,
    justifyContent: "center",
    minHeight: 98,
    padding: 12,
  },
  actionIcon: {
    alignItems: "center",
    borderRadius: 18,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  topActionText: {
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.45,
  },
  planHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  planCopy: {
    flex: 1,
    gap: 4,
  },
  activeBadge: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  activeText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
