import { z } from "zod";

export const unitSchema = z.enum(["lb", "kg"]);

export const planNameSchema = z.string().trim().min(1, "Nom requis").max(60);

export const dayNameSchema = z.string().trim().min(1, "Nom requis").max(40);

export const exerciseInputSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(80),
  sets: z.coerce.number().int().min(1).max(12),
  targetReps: z.coerce.number().int().min(1).max(100),
});

export const setPerformanceSchema = z.object({
  weight: z
    .string()
    .trim()
    .refine((value) => value === "" || Number.isFinite(Number(value)), "Charge invalide"),
  reps: z
    .string()
    .trim()
    .refine((value) => value === "" || Number.isInteger(Number(value)), "Reps invalides"),
});
