import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchHealth, fetchNotifications } from '../services/api';
import type { HealthResponse } from '../types';

interface HealthContextValue {
  health: HealthResponse | null;
  checking: boolean;
  unreadNotifications: number;
  refreshHealth: () => Promise<HealthResponse>;
  refreshUnreadCount: () => Promise<void>;
}

const HealthContext = createContext<HealthContextValue | null>(null);

export function HealthProvider({ children }: { children: ReactNode }) {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [checking, setChecking] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshHealth = useCallback(async () => {
    setChecking(true);
    const result = await fetchHealth();
    setHealth(result);
    setChecking(false);
    return result;
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const res = await fetchNotifications(10);
      setUnreadNotifications(res.unreadCount);
    } catch {
      setUnreadNotifications(0);
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    if (health?.database.connected) {
      void refreshUnreadCount();
    } else {
      setUnreadNotifications(0);
    }
  }, [health?.database.connected, refreshUnreadCount]);

  return (
    <HealthContext.Provider
      value={{ health, checking, unreadNotifications, refreshHealth, refreshUnreadCount }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const ctx = useContext(HealthContext);
  if (!ctx) throw new Error('useHealth must be used inside HealthProvider');
  return ctx;
}
