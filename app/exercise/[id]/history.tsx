import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Card, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { getExerciseHistory, getExerciseName } from "@/db/repository";
import { formatHistorySets } from "@/domain/format";
import { ExerciseHistoryEntry } from "@/domain/types";
import { LoadingScreen } from "@/components/LoadingScreen";
import { usePreferences } from "@/preferences";

export default function ExerciseHistoryScreen() {
  const { t } = usePreferences();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);
  const [name, setName] = useState("Exercice");
  const [history, setHistory] = useState<ExerciseHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        const [exerciseName, entries] = await Promise.all([getExerciseName(exerciseId), getExerciseHistory(exerciseId)]);
        setName(exerciseName ?? t("deletedExercise"));
        setHistory(entries);
        setLoading(false);
      }
      void load();
    }, [exerciseId, t]),
  );

  if (loading) {
    return <LoadingScreen label={t("loadingHistory")} />;
  }

  return (
    <Screen>
      <Title>{t("history")}</Title>
      <Subtitle>{name}</Subtitle>
      {history.length === 0 ? <Muted>{t("noCompletedSession")}</Muted> : null}
      {history.map((entry) => (
        <Card key={entry.sessionId}>
          <Subtitle>{entry.date}</Subtitle>
          <Muted>{formatHistorySets(entry)}</Muted>
          {entry.volumeByUnit.lb > 0 ? (
            <Muted>{t("volume", { value: entry.volumeByUnit.lb, unit: "lb" })}</Muted>
          ) : null}
          {entry.volumeByUnit.kg > 0 ? (
            <Muted>{t("volume", { value: entry.volumeByUnit.kg, unit: "kg" })}</Muted>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
