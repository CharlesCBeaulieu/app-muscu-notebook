import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { getSetting, setSetting } from "@/db/repository";
import { Language, TranslationKey, translations } from "@/i18n";
import { AppColors, palettes, ThemeMode, ThemePreference } from "@/theme";

type PreferencesContextValue = {
  colors: AppColors;
  language: Language;
  resolvedTheme: ThemeMode;
  themeMode: ThemePreference;
  setLanguage: (language: Language) => Promise<void>;
  setThemeMode: (theme: ThemePreference) => Promise<void>;
  resetPreferences: () => void;
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: PropsWithChildren) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemePreference>("system");
  const [language, setLanguageState] = useState<Language>("fr");
  const resolvedTheme: ThemeMode =
    themeMode === "system" ? (systemColorScheme === "dark" ? "dark" : "light") : themeMode;

  useEffect(() => {
    void Promise.all([getSetting("theme"), getSetting("language")]).then(([savedTheme, savedLanguage]) => {
      setThemeModeState(savedTheme === "dark" || savedTheme === "light" ? savedTheme : "system");
      setLanguageState(savedLanguage === "en" ? "en" : "fr");
    });
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      colors: palettes[resolvedTheme],
      language,
      resolvedTheme,
      themeMode,
      async setLanguage(nextLanguage) {
        setLanguageState(nextLanguage);
        await setSetting("language", nextLanguage);
      },
      async setThemeMode(nextTheme) {
        setThemeModeState(nextTheme);
        await setSetting("theme", nextTheme);
      },
      resetPreferences() {
        setThemeModeState("system");
        setLanguageState("fr");
      },
      t(key, values) {
        let result: string = translations[language][key];
        for (const [name, replacement] of Object.entries(values ?? {})) {
          result = result.replace(`{${name}}`, String(replacement));
        }
        return result;
      },
    }),
    [language, resolvedTheme, themeMode],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return context;
}
