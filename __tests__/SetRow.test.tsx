import { fireEvent, render } from "@testing-library/react-native";
import { SetRow } from "@/components/SetRow";
import { SessionSet } from "@/domain/types";

jest.mock("@/preferences", () => ({
  usePreferences: () => ({
    colors: {
      accent: "#8E6571",
      accentText: "#FFFFFF",
      border: "#E4E0DA",
      borderStrong: "#D5CFCA",
      input: "#F2F0EC",
      text: "#25262B",
      textMuted: "#77777D",
    },
    t: (key: string, values?: { index?: number }) => {
      const labels: Record<string, string> = {
        completeSet: `Completer serie ${values?.index}`,
        reps: "reps",
        repsSet: `Reps serie ${values?.index}`,
        weightSet: `Charge serie ${values?.index}`,
      };
      return labels[key] ?? key;
    },
  }),
}));

const baseSet: SessionSet = {
  id: 1,
  sessionId: 10,
  exerciseId: 100,
  exerciseName: "Bench press",
  setIndex: 1,
  weight: "",
  reps: "",
  unit: "lb",
  completed: false,
};

describe("SetRow", () => {
  it("normalizes weight input and toggles completion", () => {
    const onChange = jest.fn();
    const screen = render(<SetRow item={baseSet} onChange={onChange} unit="lb" />);

    const weightInput = screen.getByLabelText("Charge serie 1");
    fireEvent.changeText(weightInput, "185,5");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent(weightInput, "blur");
    expect(onChange).toHaveBeenCalledWith({ ...baseSet, weight: "185.5", unit: "lb" });

    fireEvent.press(screen.getByLabelText("Completer serie 1"));
    expect(onChange).toHaveBeenCalledWith({ ...baseSet, weight: "185.5", completed: true, unit: "lb" });
  });
});
