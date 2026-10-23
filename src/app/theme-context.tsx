import { createContext, useContext, useLayoutEffect, useState, type PropsWithChildren } from "react";

export type Theme = "dark" | "light" | "mono" | "ocean";

const STORAGE_KEY = "opspilot-theme";
const themes: Theme[] = ["dark", "light", "mono", "ocean"];
const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void; toggleTheme: () => void } | null>(null);

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return themes.find((theme) => theme === saved) ?? "dark";
  } catch {
    return "dark";
  }
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useLayoutEffect(() => {
    const dark = theme !== "light";
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    const browserColor = { dark: "#102026", light: "#f3f6f6", mono: "#0d0d0d", ocean: "#0d1b36" }[theme];
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", browserColor);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // The theme still works when storage is unavailable.
    }
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme: () => setTheme((current) => current === "light" ? "dark" : "light") }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
