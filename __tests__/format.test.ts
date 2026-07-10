import { calculateVolumeByUnit, formatHistorySets, normalizeNumberInput } from "@/domain/format";

describe("workout formatting", () => {
  it("calculates volume independently for lb and kg entries", () => {
    expect(
      calculateVolumeByUnit([
        { weight: 185, reps: 8, unit: "lb" },
        { weight: 180, reps: 7, unit: "lb" },
        { weight: 80, reps: 10, unit: "kg" },
      ]),
    ).toEqual({ lb: 2740, kg: 800 });
  });

  it("keeps decimal input numeric and dot-normalized", () => {
    expect(normalizeNumberInput("185,5 lb")).toBe("185.5");
  });

  it("formats history sets with their stored units", () => {
    expect(
      formatHistorySets({
        sessionId: 1,
        date: "2026-07-08",
        sets: [
          { weight: 185, reps: 8, unit: "lb" },
          { weight: 180, reps: 7, unit: "lb" },
        ],
        volumeByUnit: { lb: 2740, kg: 0 },
      }),
    ).toBe("185×8 lb, 180×7 lb");
  });
});
