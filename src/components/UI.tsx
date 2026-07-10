import { PropsWithChildren } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { usePreferences } from "@/preferences";

type ButtonProps = PropsWithChildren<{
  onPress: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}>;

export function Button({ children, onPress, variant = "primary", disabled, style, testID }: ButtonProps) {
  const { colors } = usePreferences();
  const backgroundColor =
    variant === "primary" ? colors.accent : variant === "danger" ? colors.dangerSurface : colors.surfaceSoft;
  const borderColor = variant === "danger" ? colors.danger : colors.border;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor },
        variant !== "primary" && { borderColor, borderWidth: 1 },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
      testID={testID}
    >
      <Text
        style={[
          styles.buttonText,
          { color: variant === "primary" ? colors.accentText : variant === "danger" ? colors.danger : colors.text },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  const { colors } = usePreferences();
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.accent}
      showSoftInputOnFocus
      style={[styles.field, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
      {...props}
    />
  );
}

export function Card({ children }: PropsWithChildren) {
  const { colors, resolvedTheme } = usePreferences();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadow,
          shadowOpacity: resolvedTheme === "light" ? 0.06 : 0,
        },
      ]}
    >
      {children}
    </View>
  );
}

export function Title({ children }: PropsWithChildren) {
  const { colors } = usePreferences();
  return <Text style={[styles.title, { color: colors.text }]}>{children}</Text>;
}

export function DisplayTitle({ children }: PropsWithChildren) {
  const { colors } = usePreferences();
  return <Text style={[styles.displayTitle, { color: colors.text }]}>{children}</Text>;
}

export function Subtitle({ children }: PropsWithChildren) {
  const { colors } = usePreferences();
  return <Text style={[styles.subtitle, { color: colors.text }]}>{children}</Text>;
}

export function Body({ children }: PropsWithChildren) {
  const { colors } = usePreferences();
  return <Text style={[styles.body, { color: colors.text }]}>{children}</Text>;
}

export function Muted({ children }: PropsWithChildren) {
  const { colors } = usePreferences();
  return <Text style={[styles.muted, { color: colors.textMuted }]}>{children}</Text>;
}

export function Label({ children }: PropsWithChildren) {
  const { colors } = usePreferences();
  return <Text style={[styles.label, { color: colors.text }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 22,
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.86,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "800",
  },
  field: {
    borderRadius: 18,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 54,
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 30,
    borderWidth: 1,
    elevation: 1,
    gap: 14,
    padding: 22,
    shadowOffset: { height: 4, width: 0 },
    shadowRadius: 14,
  },
  title: {
    fontFamily: "serif",
    fontSize: 36,
    fontWeight: "400",
    letterSpacing: -0.4,
  },
  displayTitle: {
    fontFamily: "serif",
    fontSize: 58,
    fontWeight: "400",
    letterSpacing: -1.5,
    lineHeight: 66,
  },
  subtitle: {
    fontFamily: "serif",
    fontSize: 22,
    fontWeight: "700",
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
  },
  muted: {
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
});
