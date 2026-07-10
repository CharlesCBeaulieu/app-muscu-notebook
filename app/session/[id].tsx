import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button, Card, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { SetRow } from "@/components/SetRow";
import { finishSession, getExerciseHistory, getPrimaryUnit, getSession, updateSetPerformance } from "@/db/repository";
import { formatDate, formatHistorySets } from "@/domain/format";
import { ActiveSession, ExerciseHistoryEntry, SessionSet, WeightUnit } from "@/domain/types";
import { setPerformanceSchema } from "@/domain/validation";
import { LoadingScreen } from "@/components/LoadingScreen";
import { usePreferences } from "@/preferences";

export default function SessionScreen() {
  const router = useRouter();
  const { t } = usePreferences();
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const sessionId = Number(id);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [unit, setUnit] = useState<WeightUnit>("lb");
  const [historyByExercise, setHistoryByExercise] = useState<Record<number, ExerciseHistoryEntry[]>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [nextSession, nextUnit] = await Promise.all([getSession(sessionId), getPrimaryUnit()]);
    setSession(nextSession);
    setUnit(nextUnit);

    const exerciseIds = Array.from(
      new Set((nextSession?.sets ?? []).map((set) => set.exerciseId).filter((value): value is number => value !== null)),
    );
    const entries = await Promise.all(exerciseIds.map(async (exerciseId) => [exerciseId, await getExerciseHistory(exerciseId)] as const));
    setHistoryByExercise(Object.fromEntries(entries));
    setLoading(false);
  }, [sessionId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const grouped = useMemo(() => {
    const groups = new Map<string, SessionSet[]>();
    for (const set of session?.sets ?? []) {
      const key = `${set.exerciseId ?? set.exerciseName}:${set.exerciseName}`;
      groups.set(key, [...(groups.get(key) ?? []), set]);
    }
    return Array.from(groups.entries()).map(([key, sets]) => ({ key, sets, exerciseId: sets[0]?.exerciseId ?? null }));
  }, [session]);

  async function saveSet(next: SessionSet) {
    const parsed = setPerformanceSchema.safeParse({ weight: next.weight, reps: next.reps });
    if (!parsed.success) {
      Alert.alert(t("invalidValueTitle"), t("invalidValueMessage"));
      return;
    }
    setSession((current) =>
      current
        ? {
            ...current,
            sets: current.sets.map((set) => (set.id === next.id ? { ...next, unit } : set)),
          }
        : current,
    );
    await updateSetPerformance(next.id, { weight: next.weight, reps: next.reps, completed: next.completed, unit });
  }

  async function finish() {
    if (!session) {
      return;
    }
    await finishSession(sessionId);
    router.replace({
      pathname: "/day/[id]",
      params: { id: String(session.dayId), mode: mode === "workout" ? "workout" : "edit" },
    });
  }

  if (loading) {
    return <LoadingScreen label={t("preparingSession")} />;
  }

  if (!session) {
    return (
      <Screen>
        <Title>{t("sessionNotFound")}</Title>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t("sessionTitle", { name: session.dayName })}</Title>
      <Muted>{formatDate(session.startedAt)}</Muted>

      {grouped.map((group) => (
        <Card key={group.key}>
          <View style={styles.exerciseTitle}>
            <View style={styles.exerciseName}>
              <Subtitle>{group.sets[0]?.exerciseName}</Subtitle>
            </View>
            {group.exerciseId ? (
              <Button
                onPress={() => router.push(`/exercise/${group.exerciseId}/history`)}
                style={styles.historyButton}
                variant="ghost"
              >
                {t("history")}
              </Button>
            ) : null}
          </View>
          {group.sets.map((set) => (
            <SetRow item={set} key={set.id} onChange={saveSet} unit={unit} />
          ))}
          {group.exerciseId ? (
            <View style={styles.historyPreview}>
              <Muted>{t("recentHistory")}</Muted>
              {(historyByExercise[group.exerciseId] ?? []).slice(0, 2).map((entry) => (
                <Muted key={entry.sessionId}>
                  {entry.date} : {formatHistorySets(entry)}
                </Muted>
              ))}
            </View>
          ) : null}
        </Card>
      ))}

      <Button onPress={finish}>{t("finishSession")}</Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  exerciseTitle: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  exerciseName: {
    flex: 1,
    flexShrink: 1,
  },
  historyButton: {
    flexShrink: 0,
  },
  historyPreview: {
    gap: 2,
    paddingTop: 4,
  },
});
