import { describe, expect, it } from "vitest";
import { ARTIKEL, QUELLEN, THEMEN_REIHENFOLGE, ansicht, appZiel, artikel, quelleLokal } from "./wissen";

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
    expect(appZiel("/wissen/mythen-check/")).toBe("/themen/mythen");
    expect(appZiel("/wissen/aenderungen/")).toBe("/themen/aenderungen");
    expect(artikel("endometriose-symptome-diagnose")?.thema).toBe("koerper");
  });

  it("jeder deutsche Artikel hat ein „Kurz gesagt“ mit 40 bis 70 Wörtern, ohne Markup", () => {
    // Antwortmaschinen zitieren diesen Kasten oft allein; zu lang wird er
    // abgeschnitten, zu kurz beantwortet er die Frage nicht (seo/kurz-gesagt-entwuerfe.md).
    for (const a of ARTIKEL) {
      expect(a.kurz, a.slug).toBeDefined();
      const woerter = a.kurz!.trim().split(/\s+/).length;
      expect(woerter, a.slug).toBeGreaterThanOrEqual(40);
      expect(woerter, a.slug).toBeLessThanOrEqual(70);
      expect(a.kurz, a.slug).not.toMatch(/[<&]/);
    }
  });

  it("jede Übersetzung hat ein eigenes „Kurz gesagt“ mit 40 bis 70 Wörtern, ohne Markup", () => {
    for (const a of ARTIKEL) {
      for (const [lang, f] of Object.entries(a.i18n ?? {})) {
        expect(f!.kurz, `${a.slug}/${lang}`).toBeDefined();
        expect(f!.kurz, `${a.slug}/${lang}`).not.toBe(a.kurz);
        const woerter = f!.kurz!.trim().split(/\s+/).length;
        expect(woerter, `${a.slug}/${lang}`).toBeGreaterThanOrEqual(40);
        expect(woerter, `${a.slug}/${lang}`).toBeLessThanOrEqual(70);
        expect(f!.kurz, `${a.slug}/${lang}`).not.toMatch(/[<&]/);
      }
    }
  });

  it("die App zeigt „Kurz gesagt“ in der Sprache der Fassung", () => {
    const luteal = artikel("lutealphase-was-passiert")!;
    expect(ansicht(luteal, "en").kurz).toMatch(/^The luteal phase is the second half/);
    const pmds = artikel("pmds-mehr-als-pms")!;
    expect(ansicht(pmds, "en").kurz).toMatch(/^PMDD is a severe form/);
    expect(ansicht(pmds, "es").kurz).toMatch(/^El TDPM/);
    expect(ansicht(pmds, "de").kurz).toBe(pmds.kurz);
  });

  it("der PMDS-Artikel nennt die Krisennummern gleich am Anfang", () => {
    const pmds = artikel("pmds-mehr-als-pms")!;
    expect(pmds.body[0][0]).toBe("warn");
    expect(pmds.body[0][1]).toContain("0800 111 0 111");
  });

  it("Übersetzungen haben so viele Absätze wie das Original und dieselben Links", () => {
    for (const a of ARTIKEL) {
      for (const [lang, f] of Object.entries(a.i18n ?? {})) {
        expect(f!.body.length, `${a.slug}/${lang}`).toBe(a.body.length);
        const links = (b: unknown) => [...JSON.stringify(b).matchAll(/href=\\"(\/wissen\/[^"\\]+)\\"/g)].map((m) => m[1]).sort();
        expect(links(f!.body), `${a.slug}/${lang}`).toEqual(links(a.body));
      }
    }
  });

  it("zeigt die Fassung in der Sprache der Oberfläche", () => {
    const pmds = artikel("pmds-mehr-als-pms")!;
    expect(ansicht(pmds, "en").title).toBe("PMDD: when it's more than PMS");
    expect(ansicht(pmds, "es").uebersetzt).toBe(true);
    expect(ansicht(artikel("lutealphase-was-passiert")!, "en").title).toBe("The luteal phase: the two weeks before your period");
  });

  it("jeder Artikel hat eine englische und eine spanische Fassung", () => {
    for (const a of ARTIKEL) {
      expect(a.i18n?.en, a.slug).toBeDefined();
      expect(a.i18n?.es, a.slug).toBeDefined();
    }
    const slugs = ARTIKEL.flatMap((a) => [a.slug, a.i18n!.en!.slug, a.i18n!.es!.slug]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("Quellenangaben tragen auf Englisch und Spanisch keine deutschen Zusätze", () => {
    expect(quelleLokal("NHS, 19. September 2024", "en")).toBe("NHS, 19 September 2024");
    expect(quelleLokal("NHS (überarbeitet 2026)", "es")).toBe("NHS (revisado en 2026)");
    expect(quelleLokal("Deutsche Gesellschaft für Ernährung (Ableitung 2023)", "en")).toBe(
      "German Nutrition Society (DGE) (reference values, 2023)",
    );
    const deutsch = /überarbeitet|Ableitung|korrigiert|\b(Januar|Februar|März|Mai|Juni|Juli|Oktober|Dezember)\b|gültig|Serie |Gesellschaft für/;
    for (const [id, q] of Object.entries(QUELLEN)) {
      for (const lang of ["en", "es"] as const) {
        expect(quelleLokal(q[0], lang), `${id}/${lang}`).not.toMatch(deutsch);
        expect(quelleLokal(q[2], lang), `${id}/${lang}`).not.toMatch(deutsch);
      }
    }
  });
});
