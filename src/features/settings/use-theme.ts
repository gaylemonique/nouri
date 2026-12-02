"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY as KEY, THEME_PAPER as PAPER, type ThemeChoice } from "./theme-boot";

function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "system" ? v : "light";
  } catch {
    return "light";
  }
}

function apply(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", dark ? PAPER.dark : PAPER.light);
}

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

function setTheme(next: ThemeChoice) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Private mode or full storage: the choice still applies for this session.
  }
  apply(next);
  listeners.forEach((fn) => fn());
}

export function useTheme() {
  // Server render (static export) has no storage, so it shows the default.
  const choice = useSyncExternalStore(subscribe, readChoice, () => "light" as ThemeChoice);

  // "Match phone" live-follow is registered once, app-wide, by themeBootScript.
  return { choice, setTheme };
}
