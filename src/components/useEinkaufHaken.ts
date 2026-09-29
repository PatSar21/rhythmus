import { useState } from "react";
import { toLocalDateKey } from "../lib/cycle";

const KEY = "rhythmus:einkaufHaken";

/**
 * Abgehakte Posten der Einkaufsliste, auf dem Geraet gespeichert (Handoff v4:
 * sollte persistiert werden). Ein Haken gilt eine Woche; danach ist es ein
 * neuer Einkauf.
 */
export function useEinkaufHaken() {
  const [haken, setHaken] = useState<Record<string, string>>(() => {
    try {
      const roh = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, string>;
      const grenze = new Date();
      grenze.setDate(grenze.getDate() - 7);
      const g = toLocalDateKey(grenze);
      return Object.fromEntries(Object.entries(roh).filter(([, d]) => d >= g));
    } catch {
      return {};
    }
  });
  function toggle(key: string) {
    setHaken((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = toLocalDateKey(new Date());
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Speicher voll oder gesperrt – der Haken bleibt fuer diese Sitzung.
      }
      return next;
    });
  }
  return { istAbgehakt: (key: string) => !!haken[key], toggle };
}
