/**
 * Erscheinungsbild.
 *
 * `ThemePreference` ist, was die Nutzerin waehlt — `Theme` ist, was daraus
 * tatsaechlich angezeigt wird. Bei "system" folgt die App der Geraeteeinstellung
 * und reagiert auf Wechsel, ohne dass die App neu geladen werden muss.
 */
export type Theme = "dark" | "light";
export type ThemePreference = Theme | "system";

const STORAGE_KEY = "rhythmus-theme";

function systemTheme(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Die gespeicherte Wahl. Alte Installationen kennen nur "dark"/"light". */
export function getStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const v = window.localStorage.getItem(STORAGE_KEY);
  return v === "dark" || v === "light" || v === "system" ? v : "system";
}

/** Das Theme, das sich aus der Wahl ergibt. */
export function resolveTheme(pref: ThemePreference): Theme {
  return pref === "system" ? systemTheme() : pref;
}

function paint(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#faf3ec" : "#17121d");
}

/** Wahl speichern und anwenden. */
export function applyPreference(pref: ThemePreference) {
  window.localStorage.setItem(STORAGE_KEY, pref);
  paint(resolveTheme(pref));
}

/**
 * Auf Aenderungen der Geraeteeinstellung hoeren, solange "system" gewaehlt ist.
 * Gibt eine Abmeldefunktion zurueck.
 */
export function watchSystemTheme(): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-color-scheme: dark)");

  const sync = () => {
    if (getStoredPreference() === "system") paint(systemTheme());
  };

  // Zwei Ausloeser, weil einer allein nicht reicht:
  // - `change` greift, solange die Seite sichtbar ist (Desktop, Browser).
  // - Auf dem Handy verlaesst man die App, um das Systemthema umzustellen; manche
  //   WebViews stellen das `change`-Ereignis in dieser Zeit nicht zu. Deshalb beim
  //   Zurueckkommen zusaetzlich nachziehen.
  mq.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("focus", sync);

  return () => {
    mq.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("focus", sync);
  };
}

/** @deprecated Nur noch fuer Altcode — nutze `getStoredPreference` + `resolveTheme`. */
export function getStoredTheme(): Theme {
  return resolveTheme(getStoredPreference());
}
