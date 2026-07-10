import { z } from "zod";
import { TrainingPlan } from "./types";
import { dayNameSchema, exerciseInputSchema, planNameSchema } from "./validation";

const exportFormat = "training-notebook-plan";
const exportVersion = 1;

const portableExerciseSchema = exerciseInputSchema;

const portableDaySchema = z.object({
  name: dayNameSchema,
  exercises: z.array(portableExerciseSchema).max(100),
});

export const portablePlanSchema = z.object({
  name: planNameSchema,
  days: z.array(portableDaySchema).min(1).max(31),
});

const exportedPlanFileSchema = z.object({
  format: z.literal(exportFormat),
  version: z.literal(exportVersion),
  exportedAt: z.string(),
  plan: portablePlanSchema,
});

export type PortablePlan = z.infer<typeof portablePlanSchema>;

export function toPortablePlan(plan: TrainingPlan): PortablePlan {
  return {
    name: plan.name,
    days: plan.days.map((day) => ({
      name: day.name,
      exercises: day.exercises.map((exercise) => ({
        name: exercise.name,
        sets: exercise.sets,
        targetReps: exercise.targetReps,
      })),
    })),
  };
}

export function serializePlan(plan: TrainingPlan, exportedAt = new Date().toISOString()): string {
  return `${JSON.stringify(
    {
      format: exportFormat,
      version: exportVersion,
      exportedAt,
      plan: toPortablePlan(plan),
    },
    null,
    2,
  )}\n`;
}

export function parsePlanFile(contents: string): PortablePlan {
  const parsedJson = JSON.parse(contents) as unknown;
  const parsedFile = exportedPlanFileSchema.safeParse(parsedJson);

  if (parsedFile.success) {
    return parsedFile.data.plan;
  }

  return portablePlanSchema.parse(parsedJson);
}

export function makePlanFilename(planName: string): string {
  const slug = planName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);

  return `${slug || "training-plan"}.training-plan.json`;
}
