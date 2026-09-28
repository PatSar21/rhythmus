import { describe, expect, it } from "vitest";
import { ARTIKEL, QUELLEN, THEMEN_REIHENFOLGE, appZiel, artikel } from "./wissen";

/**
 * Der Wissensbereich speist Website und App aus einer Datei. Diese Tests
 * fangen ab, was beim Ergänzen eines Artikels am leichtesten durchrutscht.
 */
describe("Wissensbereich", () => {
  it("jede Quelle eines Artikels existiert und hat eine https-Adresse", () => {
    for (const a of ARTIKEL) {
      for (const id of a.sources) {
        expect(QUELLEN[id], `${a.slug}: ${id}`).toBeDefined();
        expect(QUELLEN[id][3], id).toMatch(/^https:\/\//);
      }
    }
  });

  it("jeder Artikel hat ein bekanntes Thema und einen eindeutigen Slug", () => {
    const slugs = ARTIKEL.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const a of ARTIKEL) expect(THEMEN_REIHENFOLGE, a.slug).toContain(a.thema);
  });

  it("Verweise zwischen Artikeln zeigen auf Artikel, die es gibt", () => {
    for (const a of ARTIKEL) {
      const html = JSON.stringify(a.body);
      for (const m of html.matchAll(/href=\\"(\/wissen\/[^"\\]+)\\"/g)) {
        expect(appZiel(m[1]), `${a.slug} → ${m[1]}`).not.toBeNull();
      }
    }
  });

  it("führt Webadressen in die App", () => {
    expect(appZiel("/wissen/pmds-mehr-als-pms/")).toBe("/themen/pmds-mehr-als-pms");
    expect(appZiel("/wissen/gibt-es-nicht/")).toBeNull();
    expect(artikel("endometriose-symptome-diagnose")?.thema).toBe("koerper");
  });

  it("der PMDS-Artikel nennt die Krisennummern gleich am Anfang", () => {
    const pmds = artikel("pmds-mehr-als-pms")!;
    expect(pmds.body[0][0]).toBe("warn");
    expect(pmds.body[0][1]).toContain("0800 111 0 111");
  });
});
