import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button, Card, Field, Label, Muted, Subtitle, Title } from "@/components/UI";
import { Divider, Screen } from "@/components/Screen";
import { addExercise, createSession, deleteExercise, getDay, updateExercise } from "@/db/repository";
import { WorkoutDay } from "@/domain/types";
import { exerciseInputSchema } from "@/domain/validation";
import { LoadingScreen } from "@/components/LoadingScreen";
import { usePreferences } from "@/preferences";

export default function DayScreen() {
  const router = useRouter();
  const { t } = usePreferences();
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const dayId = Number(id);
  const canEdit = mode !== "workout";
  const [day, setDay] = useState<WorkoutDay | null>(null);
  const [name, setName] = useState("");
  const [sets, setSets] = useState("3");
  const [targetReps, setTargetReps] = useState("10");
  const [editingExerciseId, setEditingExerciseId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!Number.isFinite(dayId)) {
      return;
    }
    setDay(await getDay(dayId));
    setLoading(false);
  }, [dayId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function saveExercise(exerciseId?: number) {
    const parsed = exerciseInputSchema.safeParse({ name, sets, targetReps });
    if (!parsed.success) {
      Alert.alert(t("invalidExerciseTitle"), t("invalidExerciseMessage"));
      return;
    }

    if (exerciseId) {
      await updateExercise(exerciseId, parsed.data);
    } else {
      await addExercise(dayId, parsed.data);
    }
    setName("");
    setSets("3");
    setTargetReps("10");
    setEditingExerciseId(null);
    await load();
  }

  async function startSession() {
    if (!day || day.exercises.length === 0) {
      Alert.alert(t("noExerciseTitle"), t("noExerciseMessage"));
      return;
    }
    const sessionId = await createSession(day.id);
    router.push({
      pathname: "/session/[id]",
      params: { id: String(sessionId), mode: canEdit ? "edit" : "workout" },
    });
  }

  if (loading) {
    return <LoadingScreen label={t("preparingDay")} />;
  }

  if (!day) {
    return (
      <Screen>
        <Title>{t("dayNotFound")}</Title>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{day.name}</Title>
      <View style={styles.startAction}>
        <Button disabled={day.exercises.length === 0} onPress={startSession}>
          {t("startSession")}
        </Button>
        {day.exercises.length === 0 ? <Muted>{t("addExerciseFirst")}</Muted> : null}
      </View>
      {day.exercises.map((exercise) => (
        <Card key={exercise.id}>
          <View style={styles.exerciseHeader}>
            <View style={styles.exerciseCopy}>
              <Subtitle>{exercise.name}</Subtitle>
              <Muted>
                {exercise.sets} × {exercise.targetReps}
              </Muted>
              <Muted>
                {t("lastTime", {
                  value: exercise.lastPerformance === "Aucune donnée" ? t("noData") : (exercise.lastPerformance ?? "—"),
                })}
              </Muted>
            </View>
            <Button
              onPress={() => router.push(`/exercise/${exercise.id}/history`)}
              style={styles.historyAction}
              variant="ghost"
            >
              {t("history")}
            </Button>
          </View>
          {canEdit ? (
            <>
              <Divider />
              <View style={styles.actions}>
                <Button
                  onPress={() => {
                    setName(exercise.name);
                    setSets(String(exercise.sets));
                    setTargetReps(String(exercise.targetReps));
                    setEditingExerciseId(exercise.id);
                  }}
                  style={styles.exerciseAction}
                  variant="ghost"
                >
                  {t("edit")}
                </Button>
                <Button
                  onPress={() =>
                    Alert.alert(t("delete"), t("removeExerciseMessage", { name: exercise.name }), [
                      { text: t("cancel"), style: "cancel" },
                      {
                        text: t("delete"),
                        style: "destructive",
                        onPress: () => void deleteExercise(exercise.id).then(load),
                      },
                    ])
                  }
                  style={styles.exerciseAction}
                  variant="danger"
                >
                  {t("delete")}
                </Button>
                {editingExerciseId === exercise.id ? (
                  <Button onPress={() => saveExercise(exercise.id)} style={styles.saveExercise}>
                    {t("saveShort")}
                  </Button>
                ) : null}
              </View>
            </>
          ) : null}
        </Card>
      ))}

      {canEdit ? (
        <Card>
          <Subtitle>{t("addExercise")}</Subtitle>
          <Field onChangeText={setName} placeholder="Bench press" value={name} />
          <View style={styles.inputs}>
            <View style={styles.inputGroup}>
              <Label>{t("sets")}</Label>
              <Field keyboardType="number-pad" onChangeText={setSets} placeholder="3" value={sets} />
            </View>
            <View style={styles.inputGroup}>
              <Label>{t("targetReps")}</Label>
              <Field keyboardType="number-pad" onChangeText={setTargetReps} placeholder="10" value={targetReps} />
            </View>
          </View>
          <Button onPress={() => saveExercise()} disabled={editingExerciseId !== null}>
            {t("add")}
          </Button>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  exerciseHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  exerciseCopy: {
    flex: 1,
    flexShrink: 1,
    gap: 4,
  },
  historyAction: {
    flexShrink: 0,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  exerciseAction: {
    flex: 1,
    minWidth: 120,
  },
  saveExercise: {
    width: "100%",
  },
  inputs: {
    flexDirection: "row",
    gap: 10,
  },
  inputGroup: {
    flex: 1,
    gap: 6,
  },
  startAction: {
    alignSelf: "center",
    gap: 6,
    minWidth: 240,
  },
});
