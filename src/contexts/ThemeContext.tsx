"use client";

/**
 * Thin adapter over next-themes so the rest of the app can import a single
 * `useTheme` hook without coupling to next-themes directly.
 *
 * The actual `ThemeProvider` lives in `src/app/layout.tsx` (next-themes).
 */
import { useTheme as useNextTheme } from "next-themes";

export type Theme = "light" | "dark";

export type ThemeContextValue = {
  /** Current theme, or undefined on the first server render. */
  theme: Theme | undefined;
  /** Toggle between light and dark. */
  toggleTheme: () => void;
  /** Always true — theme switching is always enabled. */
  switchable: true;
};

export function useTheme(): ThemeContextValue {
  const { theme, setTheme } = useNextTheme();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return {
    theme: theme as Theme | undefined,
    toggleTheme,
    switchable: true,
  };
}
