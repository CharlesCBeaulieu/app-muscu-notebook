import { useEffect, useState } from "react";
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from "react-native";
import { usePreferences } from "@/preferences";

type Props = {
  branded?: boolean;
  label?: string;
};

export function LoadingScreen({ branded = false, label = "Chargement..." }: Props) {
  const { colors, t } = usePreferences();
  const [opacity] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { duration: 650, toValue: 1, useNativeDriver: true }),
        Animated.timing(opacity, { duration: 650, toValue: 0.45, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {branded ? (
        <>
          <Animated.View style={{ opacity }}>
            <Image source={require("../../assets/images/protein-shaker-logo.png")} style={styles.logo} />
          </Animated.View>
          <Text style={[styles.title, { color: colors.text }]}>{t("appName")}</Text>
        </>
      ) : null}
      <ActivityIndicator color={colors.accent} size={branded ? "small" : "large"} />
      {!branded ? (
        <Animated.Text style={[styles.label, { color: colors.textMuted, opacity }]}>{label}</Animated.Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    gap: 18,
    justifyContent: "center",
  },
  logo: {
    borderRadius: 32,
    height: 164,
    width: 164,
  },
  title: {
    fontFamily: "serif",
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
});
