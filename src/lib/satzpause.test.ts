import { describe, expect, it } from "vitest";
import { SOURCES, SOURCES_BY_TOPIC, ALL_SOURCE_IDS } from "./sources";
import {
  START,
  SATZPAUSE_NOTIFICATION_ID,
  anhalten,
  formatUhr,
  formatVorwahl,
  restMs,
  starten,
  verstellen,
  waehlen,
  zuruecksetzen,
  zustand,
} from "./satzpause";
import { REMINDER_IDS } from "./reminderPlan";

const T = 1_000_000;

describe("Satzpause", () => {
  it("läuft vom Endzeitpunkt aus, auch wenn zwischendurch niemand tickt", () => {
    const z = starten(waehlen(START, 90), T);
    expect(zustand(z, T)).toBe("laeuft");
    expect(restMs(z, T + 30_000)).toBe(60_000);
    expect(zustand(z, T + 90_000)).toBe("fertig");
    expect(restMs(z, T + 200_000)).toBe(0);
  });

  it("hält an und läuft mit der Restzeit weiter", () => {
    const an = anhalten(starten(waehlen(START, 60), T), T + 20_000);
    expect(zustand(an, T + 99_000)).toBe("pause");
    expect(restMs(an, T + 99_000)).toBe(40_000);
    const weiter = starten(an, T + 100_000);
    expect(restMs(weiter, T + 110_000)).toBe(30_000);
  });

  it("verschiebt beim Laufen nur dieses Ende, im Stand die gewählte Dauer", () => {
    const laeuft = starten(waehlen(START, 60), T);
    const mehr = verstellen(laeuft, 15, T);
    expect(restMs(mehr, T)).toBe(75_000);
    expect(mehr.dauer).toBe(60);
    expect(verstellen(waehlen(START, 60), -15, T).dauer).toBe(45);
    expect(verstellen(waehlen(START, 10), -15, T).dauer).toBe(10);
    expect(restMs(verstellen(laeuft, -120, T), T)).toBe(0);
  });

  it("setzt zurück auf die gewählte Dauer", () => {
    const z = zuruecksetzen(starten(waehlen(START, 120), T));
    expect(zustand(z, T)).toBe("bereit");
    expect(restMs(z, T)).toBe(120_000);
  });

  it("schreibt die Zeit wie eine Uhr und rundet auf", () => {
    expect(formatUhr(90_000)).toBe("1:30");
    expect(formatUhr(4_200)).toBe("0:05");
    expect(formatUhr(0)).toBe("0:00");
    expect(formatVorwahl(30, "de")).toBe("30 Sek.");
    expect(formatVorwahl(90, "en")).toBe("1:30 min");
  });

  it("kommt den Erinnerungen nicht in die Quere", () => {
    expect(REMINDER_IDS).not.toContain(SATZPAUSE_NOTIFICATION_ID);
  });

  it("belegt den Hinweis zur Pausendauer", () => {
    expect(SOURCES.singer2024.url).toContain("39205815");
    expect(SOURCES_BY_TOPIC.training).toContain("singer2024");
    expect(ALL_SOURCE_IDS).toContain("singer2024");
  });
});
