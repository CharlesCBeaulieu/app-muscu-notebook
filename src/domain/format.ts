import { ExerciseHistoryEntry, SessionSet, WeightUnit } from "./types";

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

export function formatLastPerformance(set?: Pick<SessionSet, "weight" | "reps" | "unit">): string {
  if (!set || !set.weight || !set.reps) {
    return "Aucune donnée";
  }

  return `${set.weight} ${set.unit} × ${set.reps}`;
}

export function formatHistorySets(entry: ExerciseHistoryEntry): string {
  return entry.sets.map((set) => `${set.weight}×${set.reps} ${set.unit}`).join(", ");
}

export function calculateVolumeByUnit(
  sets: { weight: number; reps: number; unit: WeightUnit }[],
): Record<WeightUnit, number> {
  return sets.reduce<Record<WeightUnit, number>>(
    (totals, set) => {
      totals[set.unit] += set.weight * set.reps;
      return totals;
    },
    { lb: 0, kg: 0 },
  );
}

export function normalizeNumberInput(value: string): string {
  return value.replace(",", ".").replace(/[^0-9.]/g, "");
}
