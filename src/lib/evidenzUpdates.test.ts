// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { GESEHEN_KEY, UPDATES, merkeGesehen, neuesterStand, quelle, startStandSetzen, ungesehen } from "./evidenzUpdates";
import { artikel } from "./wissen";

describe("Evidenz-Updates", () => {
  beforeEach(() => localStorage.clear());

  it("hat eindeutige IDs, gültige Daten und ist neueste zuerst sortiert", () => {
    const ids = UPDATES.map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const u of UPDATES) expect(u.datum, u.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(UPDATES.map((u) => u.datum)).toEqual([...UPDATES.map((u) => u.datum)].sort().reverse());
  });

  it("jede Quelle und jeder Artikel existiert", () => {
    for (const u of UPDATES) {
      for (const q of u.quellen) expect(quelle(q), `${u.id}: ${q}`).not.toBeNull();
      if (u.artikel) expect(artikel(u.artikel), u.id).toBeDefined();
    }
  });

  it("ist in allen drei Sprachen vollständig", () => {
    for (const u of UPDATES)
      for (const lang of ["de", "en", "es"] as const)
        for (const feld of ["titel", "vorher", "jetzt", "warum"] as const) expect(u[lang][feld].length, `${u.id}/${lang}/${feld}`).toBeGreaterThan(10);
  });

  it("meldet nach einer Neuinstallation nichts als neu, danach nur Jüngeres", () => {
    expect(ungesehen(null)).toBe(0);
    startStandSetzen();
    expect(localStorage.getItem(GESEHEN_KEY)).toBe(neuesterStand());
    expect(ungesehen("2026-09-23")).toBe(UPDATES.filter((u) => u.datum > "2026-09-23").length);
    merkeGesehen();
    expect(ungesehen(localStorage.getItem(GESEHEN_KEY))).toBe(0);
  });
});
