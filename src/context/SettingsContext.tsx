import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { DateFormatOption } from '../utils/format';

export type TableDensity = 'comfortable' | 'compact';

export interface UserPreferences {
  sidebarCollapsed: boolean;
  tableDensity: TableDensity;
  dateFormat: DateFormatOption;
  notificationsEnabled: boolean;
  showActivityOnOverview: boolean;
  defaultStudentsView: 'table' | 'cards';
  studentsPageSize: number;
}

const STORAGE_KEY = 'campusconnect_preferences';

const DEFAULT_PREFERENCES: UserPreferences = {
  sidebarCollapsed: false,
  tableDensity: 'comfortable',
  dateFormat: 'MMM D, YYYY',
  notificationsEnabled: true,
  showActivityOnOverview: true,
  defaultStudentsView: 'table',
  studentsPageSize: 10,
};

interface SettingsContextValue {
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserPreferences>;
        return { ...DEFAULT_PREFERENCES, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PREFERENCES;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // ignore storage errors
    }
  }, [preferences]);

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  };

  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
  };

  return (
    <SettingsContext.Provider value={{ preferences, updatePreferences, resetPreferences }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
