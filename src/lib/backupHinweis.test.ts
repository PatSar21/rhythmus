import { describe, expect, it } from "vitest";
import { HINWEIS_NACH_TAGEN, MINDEST_EINTRAEGE, sicherungsHinweis } from "./backup";

const jetzt = new Date("2026-09-27T12:00:00Z");
const vor = (tage: number) => new Date(jetzt.getTime() - tage * 86_400_000).toISOString();

describe("Erinnerung an die eigene Sicherung", () => {
  it("schweigt, solange kaum etwas eingetragen ist", () => {
    expect(sicherungsHinweis(null, jetzt, MINDEST_EINTRAEGE - 1)).toEqual({ faellig: false });
  });
  it("meldet sich, wenn es noch nie eine Sicherung gab", () => {
    expect(sicherungsHinweis(null, jetzt, MINDEST_EINTRAEGE)).toEqual({ faellig: true, tage: null });
  });
  it("schweigt nach einer frischen Sicherung", () => {
    expect(sicherungsHinweis(vor(HINWEIS_NACH_TAGEN - 1), jetzt, 50)).toEqual({ faellig: false });
  });
  it("meldet sich nach der Frist mit der Zahl der Tage", () => {
    expect(sicherungsHinweis(vor(HINWEIS_NACH_TAGEN + 5), jetzt, 50)).toEqual({ faellig: true, tage: HINWEIS_NACH_TAGEN + 5 });
  });
  it("ein kaputter Merker zaehlt wie keiner", () => {
    expect(sicherungsHinweis("quatsch", jetzt, 50)).toEqual({ faellig: true, tage: null });
  });
});
