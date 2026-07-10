import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { Button, Card, Field, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { addDay, createPlan, deleteDay, getActivePlan, getPlan, renameDay, updatePlanName } from "@/db/repository";
import { dayNameSchema, planNameSchema } from "@/domain/validation";
import { TrainingPlan } from "@/domain/types";
import { LoadingScreen } from "@/components/LoadingScreen";
import { usePreferences } from "@/preferences";

export default function PlanScreen() {
  const router = useRouter();
  const { id, new: createNew } = useLocalSearchParams<{ id?: string; new?: string }>();
  const planId = Number(id);
  const { colors, t } = usePreferences();
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [planName, setPlanName] = useState("Hypertrophie");
  const [newDayName, setNewDayName] = useState("");
  const [initialDays, setInitialDays] = useState(["Push", "Pull", "Legs"]);
  const [dayNames, setDayNames] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const selectedPlan = createNew === "1" ? null : Number.isFinite(planId) ? await getPlan(planId) : await getActivePlan();
    setPlan(selectedPlan);
    if (selectedPlan) {
      setPlanName(selectedPlan.name);
      setDayNames(Object.fromEntries(selectedPlan.days.map((day) => [day.id, day.name])));
    }
    setLoading(false);
  }, [createNew, planId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function saveNewPlan() {
    const parsedName = planNameSchema.safeParse(planName);
    const parsedDays = initialDays.map((day) => dayNameSchema.safeParse(day));

    if (!parsedName.success || initialDays.length === 0 || parsedDays.some((result) => !result.success)) {
      Alert.alert(t("incompletePlanTitle"), t("incompletePlanMessage"));
      return;
    }

    const planId = await createPlan(
      parsedName.data,
      parsedDays.map((result) => (result.success ? result.data : "")),
    );
    router.back();
    setPlan({ id: planId, name: parsedName.data, active: true, days: [] });
  }

  async function savePlanName() {
    if (!plan) {
      return;
    }
    const parsed = planNameSchema.safeParse(planName);
    if (!parsed.success) {
      Alert.alert(t("invalidNameTitle"), t("invalidNameMessage"));
      return;
    }
    await updatePlanName(plan.id, parsed.data);
    await load();
  }

  async function addPlanDay() {
    if (!plan) {
      return;
    }
    const parsed = dayNameSchema.safeParse(newDayName);
    if (!parsed.success) {
      Alert.alert(t("invalidDayTitle"), t("invalidDayMessage"));
      return;
    }
    await addDay(plan.id, parsed.data);
    setNewDayName("");
    await load();
  }

  async function saveDayNames() {
    if (!plan) {
      return;
    }
    const parsedDays = plan.days.map((day) => ({
      day,
      parsed: dayNameSchema.safeParse(dayNames[day.id] ?? day.name),
    }));
    if (parsedDays.some(({ parsed }) => !parsed.success)) {
      Alert.alert(t("invalidDayTitle"), t("emptyDayMessage"));
      return;
    }
    await Promise.all(
      parsedDays.map(({ day, parsed }) => renameDay(day.id, parsed.success ? parsed.data : day.name)),
    );
    await load();
  }

  if (loading) {
    return <LoadingScreen label={t("openingPlan")} />;
  }

  if (!plan) {
    return (
      <Screen>
        <Title>{t("newPlan")}</Title>
        <Field onChangeText={setPlanName} placeholder={t("planName")} value={planName} />
        <Card>
          <Subtitle>{t("days")}</Subtitle>
          {initialDays.map((day, index) => (
            <View key={index} style={styles.newDayRow}>
              <View style={styles.grow}>
                <Field
                  onChangeText={(value) =>
                    setInitialDays((days) =>
                      days.map((current, currentIndex) => (currentIndex === index ? value : current)),
                    )
                  }
                  placeholder="Push"
                  value={day}
                />
              </View>
              <Pressable
                accessibilityLabel={t("removeDay", { name: day || index + 1 })}
                accessibilityRole="button"
                onPress={() => setInitialDays((days) => days.filter((_, currentIndex) => currentIndex !== index))}
                style={({ pressed }) => [
                  styles.removeDay,
                  { backgroundColor: colors.surfaceSoft },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons color={colors.textMuted} name="close" size={22} />
              </Pressable>
            </View>
          ))}
          <View style={styles.actions}>
            <Button onPress={() => setInitialDays((days) => [...days, ""])} variant="ghost">
              {t("addDay")}
            </Button>
          </View>
        </Card>
        <Button onPress={saveNewPlan}>{t("savePlan")}</Button>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t("editPlan")}</Title>
      <Card>
        <Subtitle>{t("name")}</Subtitle>
        <Field onChangeText={setPlanName} placeholder={t("planName")} value={planName} />
        <Button onPress={savePlanName}>{t("save")}</Button>
      </Card>

      <Card>
        <Subtitle>{t("days")}</Subtitle>
        {plan.days.length === 0 ? <Muted>{t("noDays")}</Muted> : null}
        {plan.days.map((day) => (
          <View key={day.id} style={styles.dayEditor}>
            <Field
              onChangeText={(value) => setDayNames((current) => ({ ...current, [day.id]: value }))}
              value={dayNames[day.id] ?? day.name}
            />
            <View style={styles.actions}>
              <Button
                onPress={() => router.push(`/day/${day.id}`)}
                style={styles.actionButton}
                variant="ghost"
              >
                {t("exercises")}
              </Button>
              <Button
                onPress={() =>
                  Alert.alert(t("deleteDayTitle"), t("deleteDayMessage", { name: day.name }), [
                    { text: t("cancel"), style: "cancel" },
                    { text: t("delete"), style: "destructive", onPress: () => void deleteDay(day.id).then(load) },
                  ])
                }
                style={styles.actionButton}
                variant="danger"
              >
                {t("delete")}
              </Button>
            </View>
          </View>
        ))}
        {plan.days.length > 0 ? <Button onPress={saveDayNames}>{t("saveDays")}</Button> : null}
        <Field onChangeText={setNewDayName} placeholder={t("newDay")} value={newDayName} />
        <Button onPress={addPlanDay} variant="ghost">
          {t("add")}
        </Button>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    minWidth: 130,
  },
  dayEditor: {
    gap: 10,
  },
  newDayRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  grow: {
    flex: 1,
  },
  removeDay: {
    alignItems: "center",
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  pressed: {
    opacity: 0.55,
  },
});
