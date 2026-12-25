import { useCallback, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { BusinessSettings, ThemeMode } from '../types/finance';

export const SETTINGS_STORAGE_KEY = 'meu-caixa-settings';
export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: 'Meu Caixa Simples',
  businessType: 'geral',
  monthlyGoal: 5000,
  autoSync: true,
  onboardingDone: false,
};

export function useBusinessSettings() {
  const [settings, setSettings] = useLocalStorage<BusinessSettings>(
    SETTINGS_STORAGE_KEY,
    DEFAULT_BUSINESS_SETTINGS
  );

  const updateSettings = useCallback(
    (patch: Partial<BusinessSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_BUSINESS_SETTINGS);
  }, [setSettings]);

  return { settings, updateSettings, resetSettings };
}

export function useTheme() {
  const [theme, setTheme] = useLocalStorage<ThemeMode>('meu-caixa-theme', 'system');

  useEffect(() => {
    const root = window.document.documentElement;
    const apply = (isDark: boolean) => {
      root.classList.remove('light', 'dark');
      root.classList.add(isDark ? 'dark' : 'light');
    };

    if (theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      apply(media.matches);
      const listener = (event: MediaQueryListEvent) => apply(event.matches);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    }

    apply(theme === 'dark');
    return undefined;
  }, [theme]);

  return { theme, setTheme };
}
