import { normalizeNumberInput } from "@/domain/format";
import { SessionSet, WeightUnit } from "@/domain/types";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { usePreferences } from "@/preferences";

type Props = {
  item: SessionSet;
  unit: WeightUnit;
  onChange: (next: SessionSet) => void;
};

export function SetRow({ item, unit, onChange }: Props) {
  const { colors, t } = usePreferences();
  const [weight, setWeight] = useState(item.weight);
  const [reps, setReps] = useState(item.reps);

  function commit(completed = item.completed) {
    onChange({ ...item, weight, reps, completed, unit });
  }

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.text }]}>S{item.setIndex}</Text>
      <TextInput
        accessibilityLabel={t("weightSet", { index: item.setIndex })}
        keyboardType="decimal-pad"
        onBlur={() => commit()}
        onChangeText={(value) => setWeight(normalizeNumberInput(value))}
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        selectTextOnFocus
        selectionColor={colors.accent}
        showSoftInputOnFocus
        style={[styles.weightInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
        value={weight}
      />
      <Text style={[styles.unit, { color: colors.textMuted }]}>{unit}</Text>
      <TextInput
        accessibilityLabel={t("repsSet", { index: item.setIndex })}
        keyboardType="number-pad"
        onBlur={() => commit()}
        onChangeText={(value) => setReps(value.replace(/[^0-9]/g, ""))}
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        selectTextOnFocus
        selectionColor={colors.accent}
        showSoftInputOnFocus
        style={[styles.repsInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
        value={reps}
      />
      <Text style={[styles.unit, { color: colors.textMuted }]}>{t("reps")}</Text>
      <Pressable
        accessibilityLabel={t("completeSet", { index: item.setIndex })}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.completed }}
        onPress={() => commit(!item.completed)}
        style={[
          styles.checkbox,
          { borderColor: colors.borderStrong },
          item.completed && { backgroundColor: colors.accent, borderColor: colors.accent },
        ]}
      >
        <Text style={[styles.checkText, { color: colors.accentText }]}>{item.completed ? "✓" : ""}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: "800",
    width: 28,
  },
  weightInput: {
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 10,
    width: 80,
  },
  repsInput: {
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 10,
    width: 58,
  },
  unit: {
    fontSize: 14,
  },
  checkbox: {
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    height: 48,
    justifyContent: "center",
    marginLeft: "auto",
    width: 48,
  },
  checkText: {
    fontSize: 18,
    fontWeight: "800",
  },
});
