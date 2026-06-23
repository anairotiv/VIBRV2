import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';

const STORAGE_KEY = 'vibr-theme';

type ThemeValues = {
  isDark: boolean;
  toggle: () => void;
  bgPage: string;
  glass: React.CSSProperties;
  glassBorderColor: string;
  text: string;
  textSub: string;
  textMuted: string;
  accentLabel: string; // small uppercase label color
};

const ThemeContext = createContext<ThemeValues | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === 'dark'; } catch { return false; }
  });

  const toggle = () => setIsDark(d => {
    const next = !d;
    try { localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light'); } catch {}
    return next;
  });

  const value = useMemo<ThemeValues>(() => {
    const border = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(68,50,120,0.20)';
    return {
      isDark,
      toggle,
      bgPage: isDark ? '#0A0815' : '#F6F2FF',
      glassBorderColor: border,
      glass: {
        background: isDark ? 'rgba(18,16,38,0.72)' : 'rgba(255,255,255,0.74)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        border: `1.5px solid ${border}`,
        borderRadius: 16,
        boxShadow: isDark
          ? '0 14px 42px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.10)'
          : '0 14px 42px rgba(70,50,120,0.14), inset 0 1px 0 rgba(255,255,255,0.88)',
      },
      text:       isDark ? '#F7F4FF'               : '#17122F',
      textSub:    isDark ? 'rgba(247,244,255,0.72)' : 'rgba(23,18,47,0.68)',
      textMuted:  isDark ? 'rgba(247,244,255,0.48)' : 'rgba(23,18,47,0.52)',
      accentLabel:isDark ? 'rgba(247,244,255,0.58)' : 'rgba(23,18,47,0.56)',
    };
  }, [isDark]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeValues => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
