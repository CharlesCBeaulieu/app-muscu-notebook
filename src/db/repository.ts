import { calculateVolumeByUnit, formatLastPerformance } from "@/domain/format";
import {
  ActiveSession,
  Exercise,
  ExerciseHistoryEntry,
  SessionSet,
  TrainingPlan,
  WeightUnit,
  WorkoutDay,
} from "@/domain/types";
import { PortablePlan } from "@/domain/planTransfer";
import { getDatabase } from "./database";

type PlanRow = { id: number; name: string; active: number };
type DayRow = { id: number; plan_id: number; name: string; position: number };
type ExerciseRow = {
  id: number;
  day_id: number;
  name: string;
  sets: number;
  target_reps: number;
  position: number;
};
type SessionRow = {
  id: number;
  day_id: number;
  day_name: string;
  started_at: string;
  ended_at: string | null;
};
type SetRow = {
  id: number;
  session_id: number;
  exercise_id: number | null;
  exercise_name: string;
  set_index: number;
  weight: number | null;
  reps: number | null;
  unit: WeightUnit;
  completed: number;
};

export async function hasCompletedOnboarding(): Promise<boolean> {
  const unit = await getSetting("unit");
  return unit === "lb" || unit === "kg";
}

export async function getPrimaryUnit(): Promise<WeightUnit> {
  const unit = await getSetting("unit");
  return unit === "kg" ? "kg" : "lb";
}

export async function setPrimaryUnit(unit: WeightUnit): Promise<void> {
  await setSetting("unit", unit);
}

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = ?", [key]);
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [key, value],
  );
}

export async function getActivePlan(): Promise<TrainingPlan | null> {
  const db = await getDatabase();
  const plan = await db.getFirstAsync<PlanRow>(
    "SELECT id, name, active FROM plans WHERE active = 1 ORDER BY id DESC LIMIT 1",
  );
  if (!plan) {
    return null;
  }

  return hydratePlan(plan);
}

export async function getPlans(): Promise<TrainingPlan[]> {
  const db = await getDatabase();
  const plans = await db.getAllAsync<PlanRow>(
    "SELECT id, name, active FROM plans ORDER BY active DESC, updated_at DESC, id DESC",
  );
  return Promise.all(plans.map(hydratePlan));
}

export async function getPlan(planId: number): Promise<TrainingPlan | null> {
  const db = await getDatabase();
  const plan = await db.getFirstAsync<PlanRow>("SELECT id, name, active FROM plans WHERE id = ?", [planId]);
  return plan ? hydratePlan(plan) : null;
}

export async function setActivePlan(planId: number): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE plans SET active = 0");
    await db.runAsync("UPDATE plans SET active = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [planId]);
  });
}

async function hydratePlan(plan: PlanRow): Promise<TrainingPlan> {
  const db = await getDatabase();
  const days = await db.getAllAsync<DayRow>(
    "SELECT id, plan_id, name, position FROM workout_days WHERE plan_id = ? ORDER BY position ASC, id ASC",
    [plan.id],
  );

  const hydratedDays = await Promise.all(days.map(hydrateDay));
  return { id: plan.id, name: plan.name, active: plan.active === 1, days: hydratedDays };
}

export async function createPlan(name: string, dayNames: string[]): Promise<number> {
  const db = await getDatabase();
  let planId = 0;

  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE plans SET active = 0");
    const result = await db.runAsync("INSERT INTO plans (name, active) VALUES (?, 1)", [name]);
    planId = result.lastInsertRowId;

    for (const [index, dayName] of dayNames.entries()) {
      await db.runAsync("INSERT INTO workout_days (plan_id, name, position) VALUES (?, ?, ?)", [
        planId,
        dayName,
        index,
      ]);
    }
  });

  return planId;
}

export async function importPlan(plan: PortablePlan): Promise<number> {
  const db = await getDatabase();
  let planId = 0;

  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE plans SET active = 0");
    const result = await db.runAsync("INSERT INTO plans (name, active) VALUES (?, 1)", [plan.name]);
    planId = result.lastInsertRowId;

    for (const [dayIndex, day] of plan.days.entries()) {
      const dayResult = await db.runAsync("INSERT INTO workout_days (plan_id, name, position) VALUES (?, ?, ?)", [
        planId,
        day.name,
        dayIndex,
      ]);
      const dayId = dayResult.lastInsertRowId;

      for (const [exerciseIndex, exercise] of day.exercises.entries()) {
        await db.runAsync(
          "INSERT INTO exercises (day_id, name, sets, target_reps, position) VALUES (?, ?, ?, ?, ?)",
          [dayId, exercise.name, exercise.sets, exercise.targetReps, exerciseIndex],
        );
      }
    }
  });

  return planId;
}

export async function updatePlanName(planId: number, name: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("UPDATE plans SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [name, planId]);
}

export async function addDay(planId: number, name: string): Promise<void> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ next_position: number }>(
    "SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM workout_days WHERE plan_id = ?",
    [planId],
  );
  await db.runAsync("INSERT INTO workout_days (plan_id, name, position) VALUES (?, ?, ?)", [
    planId,
    name,
    row?.next_position ?? 0,
  ]);
}

export async function renameDay(dayId: number, name: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("UPDATE workout_days SET name = ? WHERE id = ?", [name, dayId]);
}

export async function deleteDay(dayId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM workout_days WHERE id = ?", [dayId]);
}

export async function getDay(dayId: number): Promise<WorkoutDay | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<DayRow>(
    "SELECT id, plan_id, name, position FROM workout_days WHERE id = ?",
    [dayId],
  );
  return row ? hydrateDay(row) : null;
}

export async function addExercise(dayId: number, exercise: { name: string; sets: number; targetReps: number }): Promise<void> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ next_position: number }>(
    "SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM exercises WHERE day_id = ?",
    [dayId],
  );
  await db.runAsync(
    "INSERT INTO exercises (day_id, name, sets, target_reps, position) VALUES (?, ?, ?, ?, ?)",
    [dayId, exercise.name, exercise.sets, exercise.targetReps, row?.next_position ?? 0],
  );
}

export async function updateExercise(
  exerciseId: number,
  exercise: { name: string; sets: number; targetReps: number },
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("UPDATE exercises SET name = ?, sets = ?, target_reps = ? WHERE id = ?", [
    exercise.name,
    exercise.sets,
    exercise.targetReps,
    exerciseId,
  ]);
}

export async function deleteExercise(exerciseId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM exercises WHERE id = ?", [exerciseId]);
}

export async function createSession(dayId: number): Promise<number> {
  const day = await getDay(dayId);
  if (!day) {
    throw new Error("Journee introuvable");
  }

  const db = await getDatabase();
  const unit = await getPrimaryUnit();
  let sessionId = 0;

  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      "INSERT INTO workout_sessions (day_id, day_name, started_at) VALUES (?, ?, ?)",
      [day.id, day.name, new Date().toISOString()],
    );
    sessionId = result.lastInsertRowId;

    for (const exercise of day.exercises) {
      for (let index = 1; index <= exercise.sets; index += 1) {
        await db.runAsync(
          `INSERT INTO workout_sets
            (session_id, exercise_id, exercise_name, set_index, unit)
            VALUES (?, ?, ?, ?, ?)`,
          [sessionId, exercise.id, exercise.name, index, unit],
        );
      }
    }
  });

  return sessionId;
}

export async function getSession(sessionId: number): Promise<ActiveSession | null> {
  const db = await getDatabase();
  const session = await db.getFirstAsync<SessionRow>("SELECT * FROM workout_sessions WHERE id = ?", [sessionId]);
  if (!session) {
    return null;
  }

  const rows = await db.getAllAsync<SetRow>(
    "SELECT * FROM workout_sets WHERE session_id = ? ORDER BY id ASC",
    [sessionId],
  );

  return {
    id: session.id,
    dayId: session.day_id,
    dayName: session.day_name,
    startedAt: session.started_at,
    endedAt: session.ended_at,
    sets: rows.map(mapSet),
  };
}

export async function updateSetPerformance(
  setId: number,
  values: { weight: string; reps: string; completed: boolean; unit: WeightUnit },
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("UPDATE workout_sets SET weight = ?, reps = ?, completed = ?, unit = ? WHERE id = ?", [
    values.weight === "" ? null : Number(values.weight),
    values.reps === "" ? null : Number(values.reps),
    values.completed ? 1 : 0,
    values.unit,
    setId,
  ]);
}

export async function finishSession(sessionId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("UPDATE workout_sessions SET ended_at = ? WHERE id = ?", [new Date().toISOString(), sessionId]);
}

export async function getExerciseHistory(exerciseId: number): Promise<ExerciseHistoryEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SetRow & { started_at: string }>(
    `SELECT workout_sets.*, workout_sessions.started_at
     FROM workout_sets
     INNER JOIN workout_sessions ON workout_sessions.id = workout_sets.session_id
     WHERE workout_sets.exercise_id = ?
       AND workout_sets.completed = 1
       AND workout_sets.weight IS NOT NULL
       AND workout_sets.reps IS NOT NULL
     ORDER BY workout_sessions.started_at DESC, workout_sets.set_index ASC`,
    [exerciseId],
  );

  const bySession = new Map<number, ExerciseHistoryEntry>();

  for (const row of rows) {
    const entry =
      bySession.get(row.session_id) ??
      ({
        sessionId: row.session_id,
        date: row.started_at.slice(0, 10),
        sets: [],
        volumeByUnit: { lb: 0, kg: 0 },
      } satisfies ExerciseHistoryEntry);

    entry.sets.push({ weight: Number(row.weight), reps: Number(row.reps), unit: row.unit });
    entry.volumeByUnit = calculateVolumeByUnit(entry.sets);
    bySession.set(row.session_id, entry);
  }

  return Array.from(bySession.values());
}

export async function getExerciseName(exerciseId: number): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ name: string }>("SELECT name FROM exercises WHERE id = ?", [exerciseId]);
  return row?.name ?? null;
}

export async function resetAllData(): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM workout_sets");
    await db.runAsync("DELETE FROM workout_sessions");
    await db.runAsync("DELETE FROM exercises");
    await db.runAsync("DELETE FROM workout_days");
    await db.runAsync("DELETE FROM plans");
    await db.runAsync("DELETE FROM settings");
  });
}

async function hydrateDay(day: DayRow): Promise<WorkoutDay> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ExerciseRow>(
    "SELECT id, day_id, name, sets, target_reps, position FROM exercises WHERE day_id = ? ORDER BY position ASC, id ASC",
    [day.id],
  );
  const exercises = await Promise.all(rows.map(mapExerciseWithHistory));

  return {
    id: day.id,
    planId: day.plan_id,
    name: day.name,
    position: day.position,
    exercises,
  };
}

async function mapExerciseWithHistory(row: ExerciseRow): Promise<Exercise> {
  const db = await getDatabase();
  const lastSet = await db.getFirstAsync<SetRow>(
    `SELECT workout_sets.*
     FROM workout_sets
     INNER JOIN workout_sessions ON workout_sessions.id = workout_sets.session_id
     WHERE workout_sets.exercise_id = ?
       AND workout_sets.completed = 1
       AND workout_sets.weight IS NOT NULL
       AND workout_sets.reps IS NOT NULL
     ORDER BY workout_sessions.started_at DESC, workout_sets.set_index ASC
     LIMIT 1`,
    [row.id],
  );

  return {
    id: row.id,
    dayId: row.day_id,
    name: row.name,
    sets: row.sets,
    targetReps: row.target_reps,
    position: row.position,
    lastPerformance: formatLastPerformance(lastSet ? mapSet(lastSet) : undefined),
  };
}

function mapSet(row: SetRow): SessionSet {
  return {
    id: row.id,
    sessionId: row.session_id,
    exerciseId: row.exercise_id,
    exerciseName: row.exercise_name,
    setIndex: row.set_index,
    weight: row.weight === null ? "" : String(row.weight),
    reps: row.reps === null ? "" : String(row.reps),
    unit: row.unit,
    completed: row.completed === 1,
  };
}
