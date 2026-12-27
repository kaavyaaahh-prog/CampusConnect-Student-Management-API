import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  DEFAULT_THEME_ID,
  THEMES,
  applyThemeToDocument,
  getThemeById,
  type ThemeDefinition,
} from '../styles/themes';

const STORAGE_KEY = 'campusconnect_theme';

interface ThemeContextValue {
  theme: ThemeDefinition;
  themeId: string;
  themes: ThemeDefinition[];
  setThemeById: (id: string) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && THEMES.some((t) => t.id === saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_THEME_ID;
  });

  const theme = getThemeById(themeId);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme.id);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setThemeById = (id: string) => {
    const next = getThemeById(id);
    setThemeId(next.id);
  };

  const resetTheme = () => setThemeId(DEFAULT_THEME_ID);

  return (
    <ThemeContext.Provider value={{ theme, themeId: theme.id, themes: THEMES, setThemeById, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
