export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "theme";
export const THEME_CHANGE_EVENT = "theme-change";

/**
 * Inline `<head>` script executed before first paint to prevent theme FOUC.
 * Defaults to Spider-Verse Noir (`dark`) unless `"light"` is stored or storage
 * is inaccessible.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var s=window.localStorage.getItem(k);var t=s==="light"?"light":"dark";var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t;}catch(_e){var r=document.documentElement;r.classList.add("dark");r.style.colorScheme="dark";}})();`;

/**
 * Reads the persisted theme mode, falling back safely to `"dark"` when running
 * on the server, when storage is restricted, or when the stored value is invalid.
 */
export function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "dark";
  }

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

/**
 * Applies the selected theme to `<html>`, persists it when storage permits, and
 * emits a `"theme-change"` custom event for WebGL/UI listeners.
 */
export function applyTheme(theme: ThemeMode): void {
  const resolved: ThemeMode = theme === "light" ? "light" : "dark";

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      // Ignore SecurityError / QuotaExceededError in restricted browser contexts.
    }

    if (typeof window.dispatchEvent === "function") {
      window.dispatchEvent(
        new CustomEvent<{ theme: ThemeMode }>(THEME_CHANGE_EVENT, {
          detail: { theme: resolved },
        }),
      );
    }
  }
}
