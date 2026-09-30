import { addDays, format } from "date-fns";
import { describe, expect, it } from "vitest";
import { ANLASS_QUELLEN, TAGE_AUSGEBLIEBEN, terminAnlaesse } from "./terminFragen";
import { baueZyklusbericht } from "./zyklusbericht";
import { artikel } from "./wissen";
import type { PeriodLog, SymptomId, SymptomLog } from "./types";

const k = (d: Date) => format(d, "yyyy-MM-dd");

/** Perioden mit den angegebenen Zykluslängen, ab 1. Januar 2026. */
function perioden(laengen: number[], periode = 5): { logs: PeriodLog[]; starts: Date[] } {
  const starts: Date[] = [new Date(2026, 0, 1)];
  for (const l of laengen) starts.push(addDays(starts[starts.length - 1], l));
  const logs = starts.map((s, i) => ({ id: String(i), startDate: k(s), endDate: k(addDays(s, periode - 1)) }) as PeriodLog);
  return { logs, starts };
}

function ids(laengen: number[], symptome: SymptomLog[] = [], periode = 5, heuteNachLetztem = 3) {
  const { logs, starts } = perioden(laengen, periode);
  const heute = addDays(starts[starts.length - 1], heuteNachLetztem);
  const b = baueZyklusbericht(logs, symptome, "alle", heute);
  return terminAnlaesse(b, logs, symptome, "de", heute).map((a) => a.id);
}

/** Trägt ein Symptom an den Zyklustagen `tage` jedes Zyklus ein. */
function jedesMal(laengen: number[], s: SymptomId, tage: (laenge: number) => number[]): SymptomLog[] {
  const { starts } = perioden(laengen);
  return laengen.flatMap((l, i) => tage(l).map((t) => ({ date: k(addDays(starts[i], t - 1)), symptoms: [s] })));
}

describe("Termin vorbereiten", () => {
  it("schweigt bei unauffälligen Einträgen", () => {
    expect(ids([28, 29, 27, 30])).toEqual([]);
  });

  it("nennt die Zykluslänge erst, wenn mehrere Zyklen außerhalb von 21–35 Tagen liegen", () => {
    expect(ids([28, 40, 29])).not.toContain("zykluslaenge");
    expect(ids([28, 40, 38])).toContain("zykluslaenge");
    expect(ids([19, 20, 28])).toContain("zykluslaenge");
  });

  it("meldet eine ausgebliebene Periode ab drei Monaten", () => {
    expect(ids([28, 28], [], 5, TAGE_AUSGEBLIEBEN - 1)).not.toContain("periode_aus");
    expect(ids([28, 28], [], 5, TAGE_AUSGEBLIEBEN)).toContain("periode_aus");
  });

  it("meldet Blutungen über sieben Tage ab dem zweiten Mal", () => {
    expect(ids([28, 28, 28], [], 7)).not.toContain("blutung");
    expect(ids([28, 28, 28], [], 8)).toContain("blutung");
  });

  it("Krämpfe: in mindestens zwei Zyklen, im Schnitt an zwei Tagen", () => {
    const l = [28, 28, 28];
    expect(ids(l, jedesMal(l, "kraempfe", () => [1]))).not.toContain("kraempfe");
    expect(ids(l, jedesMal(l, "kraempfe", () => [1, 2]))).toContain("kraempfe");
  });

  it("Stimmung zählt nur in der Woche vor der Periode", () => {
    const l = [28, 28, 28];
    expect(ids(l, jedesMal(l, "niedergeschlagen", () => [10]))).not.toContain("stimmung");
    expect(ids(l, jedesMal(l, "niedergeschlagen", (x) => [x - 2]))).toContain("stimmung");
  });

  it("Müdigkeit: in zwei Zyklen und zusammen mindestens sechs Tage", () => {
    const l = [28, 28, 28];
    expect(ids(l, jedesMal(l, "muedigkeit", () => [3]))).not.toContain("muedigkeit");
    expect(ids(l, jedesMal(l, "muedigkeit", () => [3, 4]))).toContain("muedigkeit");
  });

  it("jeder Anlass verweist auf einen Artikel, der diese Quellen führt", () => {
    for (const [id, q] of Object.entries(ANLASS_QUELLEN)) {
      const a = artikel(q.artikel);
      expect(a, id).toBeDefined();
      for (const quelle of q.quellen) expect(a!.sources, `${id}: ${quelle}`).toContain(quelle);
    }
  });

  it("gibt Texte mit echten Zahlen in allen Sprachen", () => {
    const { logs, starts } = perioden([19, 20, 28]);
    const heute = addDays(starts[3], 2);
    const b = baueZyklusbericht(logs, [], "alle", heute);
    for (const lang of ["de", "en", "es"] as const) {
      const [a] = terminAnlaesse(b, logs, [], lang, heute);
      expect(a.beobachtung, lang).toMatch(/2 .* 3 .*19.*28/);
      expect(a.fragen[0], lang).toContain("19");
    }
  });

  it("nennt in Hinweisen und Fragen keine Krankheiten (seit 1.8.1)", async () => {
    const { TERMIN_UI } = await import("./terminFragen");
    const krankheit = /endometrio|gerinnung|coagul|bleeding disorder|pmds|pmdd|tdpm|krebs|cancer|cáncer|eisenmangel|iron deficiency|falta de hierro/i;
    // Alle Anlässe einmal auslösen: kurze Zyklen, lange Perioden, viele Symptome, dazu beide Wechseljahres-Phasen.
    const { logs, starts } = perioden([19, 20, 45, 50], 9);
    const sym: SymptomLog[] = starts.flatMap((s) =>
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((t) => ({ date: k(addDays(s, t - 6)), symptoms: ["kraempfe", "muedigkeit", "gereizt", "hitzewallung"] as SymptomId[] })),
    );
    for (const lang of ["de", "en", "es"] as const) {
      expect(JSON.stringify(TERMIN_UI[lang]), lang).not.toMatch(krankheit);
      for (const kontext of [{}, { lifeStage: "perimenopause", alter: 42 }]) {
        const heute = addDays(starts[starts.length - 1], 120);
        const liste = terminAnlaesse(baueZyklusbericht(logs, sym, "alle", heute), logs, sym, lang, heute, kontext);
        expect(liste.length, lang).toBeGreaterThan(3);
        for (const a of liste) expect(`${a.titel} ${a.hinweis} ${a.fragen.join(" ")}`, `${a.id}/${lang}`).not.toMatch(krankheit);
      }
    }
  });
});
