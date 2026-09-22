import { describe, expect, it } from "vitest";
import { PRUEF_ABSTAND_STUNDEN, sollHinweisZeigen, sollPruefen, vergleicheVersionen } from "./updatePrompt";

const JETZT = new Date(2026, 8, 22, 12, 0);
const vorStunden = (n: number) => new Date(JETZT.getTime() - n * 3_600_000).toISOString();

describe("sollPruefen", () => {
  it("fragt beim ersten Mal", () => {
    expect(sollPruefen(null, JETZT)).toBe(true);
    expect(sollPruefen(undefined, JETZT)).toBe(true);
  });

  it("fragt nicht erneut innerhalb des Abstands", () => {
    expect(sollPruefen(vorStunden(1), JETZT)).toBe(false);
    expect(sollPruefen(vorStunden(PRUEF_ABSTAND_STUNDEN - 1), JETZT)).toBe(false);
  });

  it("fragt wieder, sobald der Abstand erreicht ist", () => {
    expect(sollPruefen(vorStunden(PRUEF_ABSTAND_STUNDEN), JETZT)).toBe(true);
    expect(sollPruefen(vorStunden(72), JETZT)).toBe(true);
  });

  it("fragt bei einer unlesbaren Markierung", () => {
    expect(sollPruefen("gestern", JETZT)).toBe(true);
    expect(sollPruefen("", JETZT)).toBe(true);
  });

  it("fragt, wenn die Markierung in der Zukunft liegt", () => {
    // Uhr zurueckgestellt oder Geraet stand falsch. Ohne diesen Fall bliebe die
    // Pruefung haengen, bis die echte Zeit die falsche Markierung eingeholt hat.
    expect(sollPruefen(new Date(JETZT.getTime() + 86_400_000).toISOString(), JETZT)).toBe(true);
  });
});

describe("vergleicheVersionen", () => {
  it("erkennt die groessere Zahl je Stelle", () => {
    expect(vergleicheVersionen("1.5.2", "1.5.1")).toBe(1);
    expect(vergleicheVersionen("1.5.1", "1.5.2")).toBe(-1);
    expect(vergleicheVersionen("1.5.2", "1.5.2")).toBe(0);
  });

  it("vergleicht Stellen als Zahlen, nicht als Text", () => {
    // Der Klassiker: als Zeichenkette waere "1.10.0" kleiner als "1.9.0".
    expect(vergleicheVersionen("1.10.0", "1.9.0")).toBe(1);
    expect(vergleicheVersionen("2.0.0", "1.99.99")).toBe(1);
  });

  it("behandelt fehlende Stellen als null", () => {
    expect(vergleicheVersionen("1.6", "1.5.9")).toBe(1);
    expect(vergleicheVersionen("1.5", "1.5.0")).toBe(0);
  });

  it("macht aus unlesbaren Stellen keine neue Version", () => {
    expect(vergleicheVersionen("1.5.beta", "1.5.0")).toBe(0);
    expect(vergleicheVersionen("", "1.5.0")).toBe(-1);
  });
});

describe("sollHinweisZeigen", () => {
  it("zeigt nichts ohne verfuegbare Fassung", () => {
    expect(sollHinweisZeigen({ verfuegbar: null, weggewischt: null })).toBe(false);
  });

  it("zeigt den Hinweis fuer eine neue Fassung", () => {
    expect(sollHinweisZeigen({ verfuegbar: "1.5.2", weggewischt: null })).toBe(true);
  });

  it("schweigt zu einer weggewischten Fassung", () => {
    expect(sollHinweisZeigen({ verfuegbar: "1.5.2", weggewischt: "1.5.2" })).toBe(false);
  });

  it("meldet sich bei der naechsten Fassung wieder", () => {
    // Sonst waere der Hinweis nach dem ersten Wegwischen dauerhaft tot — und
    // genau die naechste Fassung koennte die mit der wichtigen Korrektur sein.
    expect(sollHinweisZeigen({ verfuegbar: "1.6.0", weggewischt: "1.5.2" })).toBe(true);
  });
});
