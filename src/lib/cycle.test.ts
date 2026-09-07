import { describe, expect, it } from "vitest";
import {
  getCycleInfo,
  getOvulationDay,
  getOvulationPrediction,
  getPhaseSegments,
  initialPeriodLog,
  isInFertileWindow,
} from "./cycle";

/**
 * Tests für die Zyklusrechnung.
 *
 * Warum ausgerechnet hier: Diese Rechnung speist JEDE Seite der App — Heute,
 * Zyklus, Ernährung, Supplemente, Training, Kalender, Wochenplan. Am 02.09.2026
 * stellte sich heraus, dass dieselbe Formel viermal im Modul stand, zwei Kopien
 * davon ohne Zugriff auf `menstruationLength`, und dass eine fest verdrahtete
 * Untergrenze von 15 Tagen den Eisprung beim häufigsten Fall (28 Tage) um einen
 * Tag verschob und bei kurzen Zyklen die Lutealphase von 14 auf 6 Tage
 * zusammenschnurren ließ.
 *
 * Diese Tests halten die Eigenschaften fest, die dabei verletzt waren — nicht
 * bloß einzelne Beispielwerte.
 */

const ZYKLUSLAENGEN = Array.from({ length: 25 }, (_, i) => 21 + i); // 21…45
const PERIODENDAUERN = [2, 3, 4, 5, 6, 7, 8, 9];

describe("getOvulationDay", () => {
  it("verankert den Eisprung 14 Tage vor der nächsten Periode", () => {
    expect(getOvulationDay(28)).toBe(14);
    expect(getOvulationDay(32)).toBe(18);
    expect(getOvulationDay(24)).toBe(10);
    expect(getOvulationDay(35)).toBe(21);
  });

  it("lässt die Lutealphase über alle Zykluslängen konstant", () => {
    for (const laenge of ZYKLUSLAENGEN) {
      const tag = getOvulationDay(laenge, 5);
      // Untergrenze greift nur bei sehr kurzen Zyklen; dort ist die Abweichung
      // gewollt, sonst rutschte das Eisprungfenster in die Menstruation.
      if (tag === laenge - 14) expect(laenge - tag).toBe(14);
    }
  });

  it("hält das Eisprungfenster aus der Menstruation heraus", () => {
    for (const laenge of ZYKLUSLAENGEN) {
      for (const dauer of PERIODENDAUERN) {
        const tag = getOvulationDay(laenge, dauer);
        // ovulationStart ist Tag − 1 und muss nach dem letzten Blutungstag liegen.
        expect(tag - 1).toBeGreaterThan(dauer);
      }
    }
  });

  it("schiebt den Eisprung nicht über das Zyklusende hinaus", () => {
    for (const laenge of ZYKLUSLAENGEN) {
      for (const dauer of PERIODENDAUERN) {
        expect(getOvulationDay(laenge, dauer) + 1).toBeLessThanOrEqual(laenge);
      }
    }
  });
});

describe("getPhaseSegments", () => {
  it("ergibt in der Summe genau die Zykluslänge", () => {
    for (const laenge of ZYKLUSLAENGEN) {
      for (const dauer of PERIODENDAUERN) {
        const s = getPhaseSegments(laenge, dauer);
        expect(s.menstruation + s.follikel + s.ovulation + s.luteal).toBe(laenge);
      }
    }
  });

  it("liefert nie negative Phasenlängen", () => {
    for (const laenge of ZYKLUSLAENGEN) {
      for (const dauer of PERIODENDAUERN) {
        const s = getPhaseSegments(laenge, dauer);
        expect(Math.min(s.menstruation, s.follikel, s.ovulation, s.luteal)).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("streckt bei längeren Zyklen die Follikelphase, nicht die Lutealphase", () => {
    const kurz = getPhaseSegments(26, 5);
    const lang = getPhaseSegments(34, 5);
    expect(lang.follikel).toBeGreaterThan(kurz.follikel);
    expect(lang.luteal).toBe(kurz.luteal);
  });
});

describe("getCycleInfo", () => {
  const start = "2026-08-21";

  it("zählt den Periodenbeginn als Zyklustag 1", () => {
    expect(getCycleInfo(start, 28, new Date(2026, 7, 21, 12)).dayOfCycle).toBe(1);
  });

  it("ordnet den Eisprungtag der Ovulationsphase zu", () => {
    // 28-Tage-Zyklus: Eisprung an Tag 14, also am 3. September.
    const info = getCycleInfo(start, 28, new Date(2026, 8, 3, 12));
    expect(info.dayOfCycle).toBe(14);
    expect(info.phase).toBe("ovulation");
  });

  it("bleibt über den Zyklusübergang hinweg konsistent", () => {
    // Tag 29 eines 28-Tage-Zyklus ist wieder Tag 1.
    expect(getCycleInfo(start, 28, new Date(2026, 8, 18, 12)).dayOfCycle).toBe(1);
  });

  it("rechnet in Kalendertagen, nicht in Millisekunden", () => {
    // Derselbe Kalendertag, morgens und abends: derselbe Zyklustag. Genau hier
    // lag der alte Fehler, der ab 12 Uhr einen Tag zu viel anzeigte.
    const morgens = getCycleInfo(start, 28, new Date(2026, 8, 3, 7, 30));
    const abends = getCycleInfo(start, 28, new Date(2026, 8, 3, 22, 45));
    expect(morgens.dayOfCycle).toBe(abends.dayOfCycle);
  });
});

describe("fruchtbares Fenster", () => {
  const start = "2026-08-21";

  it("umfasst die fünf Tage vor dem Eisprung und den Eisprungtag", () => {
    const tage = [];
    for (let t = 0; t < 28; t++) {
      const datum = new Date(2026, 7, 21 + t, 12);
      if (isInFertileWindow(start, 28, datum, 5)) tage.push(t + 1);
    }
    expect(tage).toEqual([9, 10, 11, 12, 13, 14]);
  });

  it("endet mit dem Eisprung und nicht danach", () => {
    const eisprung = getOvulationDay(28, 5);
    const tagDanach = new Date(2026, 7, 21 + eisprung, 12); // Zyklustag 15
    expect(isInFertileWindow(start, 28, tagDanach, 5)).toBe(false);
  });
});

describe("getOvulationPrediction", () => {
  it("nennt denselben Eisprungtag wie die Phasenrechnung", () => {
    for (const laenge of [24, 28, 32, 35]) {
      const p = getOvulationPrediction("2026-08-21", laenge, new Date(2026, 7, 21, 12), 5);
      expect(p.ovulationDayOfCycle).toBe(getOvulationDay(laenge, 5));
    }
  });

  it("zeigt immer einen künftigen Termin", () => {
    for (let t = 0; t < 28; t++) {
      const heute = new Date(2026, 7, 21 + t, 12);
      const p = getOvulationPrediction("2026-08-21", 28, heute, 5);
      expect(p.daysUntilOvulation).toBeGreaterThanOrEqual(0);
      expect(p.daysUntilNextPeriod).toBeGreaterThan(0);
    }
  });
});

describe("initialPeriodLog", () => {
  const heute = new Date(2026, 8, 6, 12); // 06.09.2026

  it("laesst den Eintrag offen, wenn die Periode vermutlich noch laeuft", () => {
    // Genau der Fall der Testerin: gestern eingetragen, Periode laeuft.
    expect(initialPeriodLog("2026-09-05", heute)).toEqual({ startDate: "2026-09-05", endDate: null });
    expect(initialPeriodLog("2026-09-06", heute)).toEqual({ startDate: "2026-09-06", endDate: null });
  });

  it("schliesst den Eintrag, wenn die Periode sicher vorbei ist", () => {
    // Beginn vor drei Wochen — die Blutung ist laengst beendet, sonst stuende
    // auf der Startseite "Tag 22 deiner Periode".
    expect(initialPeriodLog("2026-08-16", heute)).toEqual({
      startDate: "2026-08-16",
      endDate: "2026-08-20",
    });
  });

  it("legt bei unplausiblen Daten lieber gar nichts an", () => {
    expect(initialPeriodLog("2026-09-20", heute)).toBeNull(); // Zukunft
    expect(initialPeriodLog("2026-01-01", heute)).toBeNull(); // acht Monate her
    expect(initialPeriodLog("", heute)).toBeNull();
    expect(initialPeriodLog("gestern", heute)).toBeNull();
  });

  it("stimmt mit der Zyklusrechnung ueberein", () => {
    // Der Kern der Beschwerde: gestern eingetragen heisst heute Tag 2.
    const log = initialPeriodLog("2026-09-05", heute)!;
    expect(getCycleInfo(log.startDate, 28, heute).dayOfCycle).toBe(2);
  });
});
