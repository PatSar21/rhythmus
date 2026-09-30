// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { NEUIGKEITEN, NEU_AB, neuWeg, neuZeigen } from "./neuigkeiten";
import { rueckmeldungLink } from "./rueckmeldung";

describe("Neu in Rhythmus", () => {
  beforeEach(() => localStorage.clear());

  it("zeigt die Karte bis zum Wegtippen, aber nicht für neue Nutzerinnen", () => {
    expect(neuZeigen("2026-03-01T09:00:00.000Z")).toBe(true);
    expect(neuZeigen(`${NEU_AB}T08:00:00.000Z`)).toBe(false);
    neuWeg();
    expect(neuZeigen("2026-03-01T09:00:00.000Z")).toBe(false);
  });

  it("hat Texte in allen Sprachen", () => {
    for (const n of NEUIGKEITEN) for (const l of ["de", "en", "es"] as const) expect(n.text[l][0].length, n.id).toBeGreaterThan(3);
  });
});

describe("Rückmeldung", () => {
  it("baut einen Mail-Entwurf an contact@rhythmus.app ohne App-Daten", () => {
    const link = rueckmeldungLink("de", "1.8.0", "ios");
    expect(link.startsWith("mailto:contact@rhythmus.app?subject=")).toBe(true);
    const body = decodeURIComponent(link.split("body=")[1]);
    expect(body).toContain("Rhythmus 1.8.0 · ios");
    expect(body).not.toMatch(/rhythmus:|periodLogs|checkIns/);
  });
});
