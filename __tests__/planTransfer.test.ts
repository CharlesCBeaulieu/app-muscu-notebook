import { makePlanFilename, parsePlanFile, serializePlan, toPortablePlan } from "@/domain/planTransfer";
import { TrainingPlan } from "@/domain/types";

const plan: TrainingPlan = {
  id: 1,
  name: "Force Été",
  active: true,
  days: [
    {
      id: 10,
      planId: 1,
      name: "Push",
      position: 0,
      exercises: [
        {
          id: 100,
          dayId: 10,
          name: "Bench press",
          sets: 4,
          targetReps: 6,
          position: 0,
          lastPerformance: "185×6 lb",
        },
      ],
    },
  ],
};

describe("plan transfer", () => {
  it("exports only reusable plan structure", () => {
    expect(toPortablePlan(plan)).toEqual({
      name: "Force Été",
      days: [
        {
          name: "Push",
          exercises: [{ name: "Bench press", sets: 4, targetReps: 6 }],
        },
      ],
    });
  });

  it("round-trips a versioned plan file", () => {
    const contents = serializePlan(plan, "2026-07-10T12:00:00.000Z");

    expect(parsePlanFile(contents)).toEqual(toPortablePlan(plan));
  });

  it("rejects invalid plan files", () => {
    expect(() => parsePlanFile(JSON.stringify({ name: "", days: [] }))).toThrow();
  });

  it("creates a safe export filename", () => {
    expect(makePlanFilename("Force Été / Bloc #1")).toBe("force-ete-bloc-1.training-plan.json");
  });
});
