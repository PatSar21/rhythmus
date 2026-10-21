import { describe, expect, it } from "vitest";
import { PARTNER_TEXTE, abgelaufen, leseLink, partnerUrl, zyklusHeute, type PartnerDaten } from "./partnerLink";

const basis: PartnerDaten = {
  v: 1,
  l: "de",
  c: "2026-10-21",
  b: "2026-11-20",
  n: "Lena",
  z: { s: "2026-10-10", zl: 28, ml: 5, k: 27, g: 31 },
  e: { d: "2026-10-21", w: "gut" },
  y: { d: "2026-10-21", s: ["kopfschmerz", "muedigkeit"] },
};
const hashVon = (d: PartnerDaten) => partnerUrl(d).split("#")[1];

describe("Partner-Link", () => {
  it("steckt die Daten hinter das #, nicht in Pfad oder Abfrage", () => {
    const url = partnerUrl(basis);
    expect(url.startsWith("https://rhythmus.app/partner#")).toBe(true);
    expect(url).not.toContain("?");
    expect(url.split("#")[0]).not.toMatch(/Lena|2026/);
  });

  it("liest zurück, was hineingeschrieben wurde, auch mit Umlauten im Namen", () => {
    expect(leseLink(hashVon(basis))).toEqual(basis);
    const mitUmlaut = { ...basis, n: "Jürgen-Zoë" };
    expect(leseLink(hashVon(mitUmlaut))?.n).toBe("Jürgen-Zoë");
  });

  it("enthält nur, was ausgewählt wurde", () => {
    const nurEnergie: PartnerDaten = { v: 1, l: "en", c: "2026-10-21", b: "2026-10-28", e: { d: "2026-10-21", w: "niedrig" } };
    const gelesen = leseLink(hashVon(nurEnergie))!;
    expect(gelesen.z).toBeUndefined();
    expect(gelesen.y).toBeUndefined();
    expect(gelesen.n).toBeUndefined();
  });

  it("verwirft veränderte oder kaputte Links", () => {
    const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, "");
    expect(leseLink("")).toBeNull();
    expect(leseLink("kaputt!!")).toBeNull();
    expect(leseLink(hashVon(basis).slice(0, 20))).toBeNull();
    expect(leseLink(b64({ ...basis, v: 2 }))).toBeNull();
    expect(leseLink(b64({ ...basis, l: "fr" }))).toBeNull();
    expect(leseLink(b64({ ...basis, z: { ...basis.z, zl: 400 } }))).toBeNull();
    expect(leseLink(b64({ ...basis, e: { d: "2026-10-21", w: "<script>" } }))).toBeNull();
    expect(leseLink(b64({ ...basis, y: { d: "2026-10-21", s: ["<b>x</b>"] } }))).toBeNull();
    expect(leseLink(b64({ ...basis, n: "x".repeat(41) }))).toBeNull();
  });

  it("läuft nach dem Gültigkeitstag ab", () => {
    expect(abgelaufen(basis, new Date(2026, 10, 20, 23))).toBe(false);
    expect(abgelaufen(basis, new Date(2026, 10, 21, 0, 1))).toBe(true);
  });

  it("rechnet den Zyklustag weiter, aber nicht über den spätesten erwarteten Beginn hinaus", () => {
    const z = basis.z!;
    const tag12 = zyklusHeute(z, new Date(2026, 9, 21));
    expect(tag12).toMatchObject({ art: "heute", tag: 12 });
    if (tag12.art === "heute") {
      expect(tag12.periode.frueh.getDate()).toBe(6); // 10.10. + 27 Tage
      expect(tag12.periode.spaet.getDate()).toBe(10); // 10.10. + 31 Tage
    }
    expect(zyklusHeute(z, new Date(2026, 10, 9)).art).toBe("heute"); // Tag 31
    expect(zyklusHeute(z, new Date(2026, 10, 10)).art).toBe("veraltet"); // Tag 32: neuer Zyklus wahrscheinlich
    expect(zyklusHeute(z, new Date(2026, 9, 1)).art).toBe("veraltet");
  });

  it("nennt die Grenzen in allen Sprachen und gibt keine Ratschläge zum Umgang", () => {
    const schluessel = Object.keys(PARTNER_TEXTE.de);
    for (const lang of ["en", "es"] as const) {
      expect(Object.keys(PARTNER_TEXTE[lang])).toEqual(schluessel);
      expect(PARTNER_TEXTE[lang].grenzen).toHaveLength(PARTNER_TEXTE.de.grenzen.length);
    }
    const alles = JSON.stringify(PARTNER_TEXTE.de);
    expect(alles).toMatch(/nicht zurückholen/);
    expect(alles).not.toMatch(/sei (besonders )?(nachsichtig|geduldig|rücksichtsvoll)|vermeide|schenk ihr/i);
  });
});
