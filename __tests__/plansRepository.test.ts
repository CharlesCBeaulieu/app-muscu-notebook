import { getPlans, importPlan, setActivePlan } from "@/db/repository";
import { getDatabase } from "@/db/database";

jest.mock("@/db/database", () => ({
  getDatabase: jest.fn(),
}));

describe("plans repository", () => {
  const runAsync = jest.fn();
  const getAllAsync = jest.fn(async (query: string, params?: unknown[]) => {
    if (query.includes("FROM plans")) {
      return [
        { id: 2, name: "Force", active: 1 },
        { id: 1, name: "Hypertrophie", active: 0 },
      ];
    }
    if (query.includes("FROM workout_days")) {
      return params?.[0] === 2
        ? [{ id: 20, plan_id: 2, name: "Full body", position: 0 }]
        : [{ id: 10, plan_id: 1, name: "Push", position: 0 }];
    }
    if (query.includes("FROM exercises")) {
      return [];
    }
    return [];
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (getDatabase as jest.Mock).mockResolvedValue({
      getAllAsync,
      runAsync,
      withTransactionAsync: async (callback: () => Promise<void>) => callback(),
    });
  });

  it("lists every plan and preserves the active selection", async () => {
    const plans = await getPlans();

    expect(plans).toHaveLength(2);
    expect(plans[0]).toMatchObject({ id: 2, name: "Force", active: true });
    expect(plans[1]).toMatchObject({ id: 1, name: "Hypertrophie", active: false });
    expect(plans[0].days[0].name).toBe("Full body");
  });

  it("switches the active plan transactionally", async () => {
    await setActivePlan(1);

    expect(runAsync).toHaveBeenNthCalledWith(1, "UPDATE plans SET active = 0");
    expect(runAsync).toHaveBeenNthCalledWith(
      2,
      "UPDATE plans SET active = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [1],
    );
  });

  it("imports a complete plan transactionally", async () => {
    runAsync
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ lastInsertRowId: 50 })
      .mockResolvedValueOnce({ lastInsertRowId: 500 })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ lastInsertRowId: 501 })
      .mockResolvedValue({});

    const planId = await importPlan({
      name: "Force",
      days: [
        {
          name: "Push",
          exercises: [
            { name: "Bench press", sets: 4, targetReps: 6 },
            { name: "Overhead press", sets: 3, targetReps: 8 },
          ],
        },
        {
          name: "Pull",
          exercises: [{ name: "Row", sets: 4, targetReps: 10 }],
        },
      ],
    });

    expect(planId).toBe(50);
    expect(runAsync).toHaveBeenNthCalledWith(1, "UPDATE plans SET active = 0");
    expect(runAsync).toHaveBeenNthCalledWith(2, "INSERT INTO plans (name, active) VALUES (?, 1)", ["Force"]);
    expect(runAsync).toHaveBeenNthCalledWith(
      3,
      "INSERT INTO workout_days (plan_id, name, position) VALUES (?, ?, ?)",
      [50, "Push", 0],
    );
    expect(runAsync).toHaveBeenNthCalledWith(
      4,
      "INSERT INTO exercises (day_id, name, sets, target_reps, position) VALUES (?, ?, ?, ?, ?)",
      [500, "Bench press", 4, 6, 0],
    );
    expect(runAsync).toHaveBeenNthCalledWith(
      7,
      "INSERT INTO exercises (day_id, name, sets, target_reps, position) VALUES (?, ?, ?, ?, ?)",
      [501, "Row", 4, 10, 0],
    );
  });
});
