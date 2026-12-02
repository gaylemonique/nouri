// Plain values for the root layout (a server component), so no React here.
// The hook that changes the theme is in use-theme.ts.

export type ThemeChoice = "light" | "dark" | "system";

export const THEME_OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match phone" },
];

export const THEME_KEY = "nouri-theme";
export const THEME_PAPER = { light: "#fafaf7", dark: "#161716" } as const;

// Runs in <head> before the first paint so a dark choice never flashes white.
// It also stays subscribed to the device setting for the whole session, so
// "Match phone" follows a light/dark switch on any screen, not only Profile.
// Kept as a string because it must not wait for the JS bundle.
// ponytail: stored in localStorage, which iOS can clear under storage
// pressure; the app then falls back to light. Move it to device-store if a
// lost setting ever matters.
export const themeBootScript = `(function(){try{var q=matchMedia("(prefers-color-scheme: dark)");var a=function(){var c=localStorage.getItem("${THEME_KEY}")||"light";var d=c==="dark"||(c==="system"&&q.matches);document.documentElement.dataset.theme=d?"dark":"light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=d?"${THEME_PAPER.dark}":"${THEME_PAPER.light}"};a();q.addEventListener("change",function(){try{if(localStorage.getItem("${THEME_KEY}")==="system")a()}catch(e){}})}catch(e){}})()`;
