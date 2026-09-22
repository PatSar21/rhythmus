import { describe, expect, it } from "vitest";
import { leseHerkunft, mitHerkunft } from "./herkunft";

const FALLBACK = { backTo: "/ernaehrung", backLabel: "← Ernährung" };

describe("leseHerkunft", () => {
  it("nimmt eine bekannte Herkunft", () => {
    expect(leseHerkunft("/zyklus", FALLBACK)).toEqual({ backTo: "/zyklus", backLabel: "← Alle Phasen" });
  });

  it("faellt ohne Angabe auf die Vorgabe zurueck", () => {
    expect(leseHerkunft(null, FALLBACK)).toEqual(FALLBACK);
    expect(leseHerkunft("", FALLBACK)).toEqual(FALLBACK);
  });

  it("nimmt keine fremde Adresse an", () => {
    // `von` steht im Adressfeld. Ohne diese Pruefung koennte ein Link die
    // Zurueck-Leiste auf eine beliebige Seite zeigen lassen.
    expect(leseHerkunft("https://example.com", FALLBACK)).toEqual(FALLBACK);
    expect(leseHerkunft("//example.com", FALLBACK)).toEqual(FALLBACK);
    expect(leseHerkunft("/gibtsnicht", FALLBACK)).toEqual(FALLBACK);
  });
});

describe("mitHerkunft", () => {
  it("haengt die Herkunft an", () => {
    expect(mitHerkunft("/rezept/luteal/mittag", "/ernaehrung")).toBe("/rezept/luteal/mittag?von=%2Fernaehrung");
  });

  it("nimmt weitere Angaben mit", () => {
    expect(mitHerkunft("/rezept/luteal/mittag", "/ernaehrung", { date: "2026-09-22" })).toBe(
      "/rezept/luteal/mittag?date=2026-09-22&von=%2Fernaehrung",
    );
  });
});
