import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const THEME_CHANGE_EVENT = "rankkings-theme-change";

function readTheme(): Theme {
  return localStorage.getItem("theme") === "dark" ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, [theme]);

  useEffect(() => {
    function syncTheme() {
      setTheme(readTheme());
    }

    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return { theme, toggleTheme };
}