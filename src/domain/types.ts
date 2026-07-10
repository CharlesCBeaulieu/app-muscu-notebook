export type WeightUnit = "lb" | "kg";

export type Exercise = {
  id: number;
  dayId: number;
  name: string;
  sets: number;
  targetReps: number;
  position: number;
  lastPerformance?: string;
};

export type WorkoutDay = {
  id: number;
  planId: number;
  name: string;
  position: number;
  exercises: Exercise[];
};

export type TrainingPlan = {
  id: number;
  name: string;
  active: boolean;
  days: WorkoutDay[];
};

export type SessionSet = {
  id: number;
  sessionId: number;
  exerciseId: number | null;
  exerciseName: string;
  setIndex: number;
  weight: string;
  reps: string;
  unit: WeightUnit;
  completed: boolean;
};

export type ActiveSession = {
  id: number;
  dayId: number;
  dayName: string;
  startedAt: string;
  endedAt: string | null;
  sets: SessionSet[];
};

export type ExerciseHistoryEntry = {
  sessionId: number;
  date: string;
  sets: {
    weight: number;
    reps: number;
    unit: WeightUnit;
  }[];
  volumeByUnit: Record<WeightUnit, number>;
};
