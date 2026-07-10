import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Muted, Subtitle, Title } from "@/components/UI";
import { Screen } from "@/components/Screen";
import { getPrimaryUnit, resetAllData, setPrimaryUnit } from "@/db/repository";
import { WeightUnit } from "@/domain/types";
import { usePreferences } from "@/preferences";

export default function SettingsScreen() {
  const router = useRouter();
  const {
    colors,
    language,
    resetPreferences,
    setLanguage,
    setThemeMode,
    t,
    themeMode,
  } = usePreferences();
  const [unit, setUnit] = useState<WeightUnit>("lb");

  useFocusEffect(
    useCallback(() => {
      void getPrimaryUnit().then(setUnit);
    }, []),
  );

  async function saveUnit(nextUnit: WeightUnit) {
    setUnit(nextUnit);
    await setPrimaryUnit(nextUnit);
  }

  function confirmReset() {
    Alert.alert(t("resetTitle"), t("resetMessage"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("reset"),
        style: "destructive",
        onPress: () =>
          void resetAllData().then(() => {
            resetPreferences();
            router.replace("/");
          }),
      },
    ]);
  }

  return (
    <Screen>
      <Title>{t("settings")}</Title>
      <Card>
        <Subtitle>{t("appearance")}</Subtitle>
        <SegmentedChoices
          colors={colors}
          onChange={(value) => void setThemeMode(value)}
          options={[
            { label: t("system"), value: "system" },
            { label: t("light"), value: "light" },
            { label: t("dark"), value: "dark" },
          ]}
          value={themeMode}
        />
      </Card>

      <Card>
        <Subtitle>{t("language")}</Subtitle>
        <SegmentedChoices
          colors={colors}
          onChange={(value) => void setLanguage(value)}
          options={[
            { label: t("french"), value: "fr" },
            { label: t("english"), value: "en" },
          ]}
          value={language}
        />
      </Card>

      <Card>
        <Subtitle>{t("primaryUnit")}</Subtitle>
        <Muted>{t("unitHelp")}</Muted>
        <SegmentedChoices
          colors={colors}
          onChange={(value) => void saveUnit(value)}
          options={[
            { label: "lb", value: "lb" },
            { label: "kg", value: "kg" },
          ]}
          value={unit}
        />
      </Card>

      <Card>
        <Subtitle>{t("data")}</Subtitle>
        <Muted>{t("dataHelp")}</Muted>
      </Card>

      <Button onPress={confirmReset} variant="danger">
        {t("resetData")}
      </Button>
    </Screen>
  );
}

type ChoiceColors = ReturnType<typeof usePreferences>["colors"];

type SegmentedChoicesProps<T extends string> = {
  colors: ChoiceColors;
  onChange: (value: T) => void;
  options: { label: string; value: T }[];
  value: T;
};

function SegmentedChoices<T extends string>({ colors, onChange, options, value }: SegmentedChoicesProps<T>) {
  return (
    <View style={[styles.segment, { backgroundColor: colors.surfaceSoft }]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            accessibilityRole="button"
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.segmentItem,
              active && { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
            ]}
          >
            <Text style={[styles.segmentText, { color: active ? colors.text : colors.textMuted }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    borderRadius: 18,
    flexDirection: "row",
    padding: 4,
  },
  segmentItem: {
    alignItems: "center",
    borderRadius: 15,
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
  },
  segmentText: {
    fontSize: 16,
    fontWeight: "800",
  },
});
