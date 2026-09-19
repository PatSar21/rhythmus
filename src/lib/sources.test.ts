import { describe, expect, it } from "vitest";
import { ALL_SOURCE_IDS, SOURCES, SOURCES_BY_TOPIC } from "./sources";

/**
 * Apples Richtlinie 1.4.1 verlangt, dass Belege fuer gesundheitsbezogene Angaben leicht
 * auffindbar sind. Die Hilfe-Seite zeigt dafuer `ALL_SOURCE_IDS`. Eine neue Quelle, die
 * nur in `SOURCES` steht, waere dort unsichtbar — und genau das faellt beim Ergaenzen
 * niemandem auf, weil die App trotzdem laeuft.
 */
describe("Quellenverzeichnis", () => {
  it("zeigt auf der Hilfe-Seite jede Quelle genau einmal", () => {
    expect([...ALL_SOURCE_IDS].sort()).toEqual(Object.keys(SOURCES).sort());
  });

  it("verweist unter jedem Thema nur auf bekannte Quellen", () => {
    for (const [topic, ids] of Object.entries(SOURCES_BY_TOPIC)) {
      for (const id of ids) {
        expect(SOURCES[id], `${topic} kennt ${id} nicht`).toBeDefined();
      }
    }
  });

  it("gibt zu jeder Quelle eine vollstaendige Angabe", () => {
    for (const [id, quelle] of Object.entries(SOURCES)) {
      expect(quelle.authors, id).not.toBe("");
      expect(quelle.title, id).not.toBe("");
      expect(quelle.publisher, id).not.toBe("");
      expect(quelle.url, id).toMatch(/^https:\/\//);
    }
  });
});
