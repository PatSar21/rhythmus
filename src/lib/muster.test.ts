import { addDays } from "date-fns";
import { describe, expect, it } from "vitest";
import { toLocalDateKey } from "./cycle";
import type { CompletedCycle } from "./history";
import { deinMuster, ZYKLEN_BIS_MELDUNG } from "./muster";
import type { EnergyCheckIn, SymptomLog } from "./types";

/**
 * Die Simulation vom 27.09.2026, jetzt gegen den echten Code: erfundene
 * Nutzerinnen mit und ohne echtes Tief, mit Wochentagseffekt, Lücken und
 * Serien schlechter Tage. Geprüft wird das, worauf es ankommt – erfindet die
 * Auswertung Muster? –, und dass sie echte trotzdem findet.
 *
 * Die Grenzen sind bewusst etwas weiter als die Simulationswerte, damit der
 * Test nicht am Zufall der Stichprobe scheitert. Der Zufall ist fest gesät.
 */

let saat = 424242;
function rnd() {
  saat = (saat * 1664525 + 1013904223) % 4294967296;
  return saat / 4294967296;
}
function gauss() {
  return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
}

const MONTAGSTIEF = [0.5, -0.9, 0, 0, 0, 0, 0.5]; // getDay(): 0 = Sonntag
const regelmaessig = () => 28;
const ueblich = () => Math.max(24, Math.min(35, Math.round(29 + 2 * gauss())));

interface Fall {
  zyklen: number;
  laenge: () => number;
  tief?: number;
  wochentag?: number[];
  luecken?: boolean;
}

function nutzerin(f: Fall): { zyklen: CompletedCycle[]; checkIns: EnergyCheckIn[] } {
  let start = addDays(new Date(2025, 0, 1), Math.floor(rnd() * 7));
  const zyklen: CompletedCycle[] = [];
  const checkIns: EnergyCheckIn[] = [];
  let ar = 0;
  for (let z = 0; z < f.zyklen; z++) {
    const L = f.laenge();
    for (let d = 1; d <= L; d++) {
      const tag = addDays(start, d - 1);
      ar = 0.5 * ar + Math.sqrt(0.75) * gauss();
      let x = ar;
      if (f.tief && L - d + 1 <= 4) x += f.tief;
      if (f.wochentag) x += f.wochentag[tag.getDay()];
      const level: EnergyCheckIn["level"] = x < -0.6 ? "niedrig" : x > 0.6 ? "gut" : "ok";
      const pLog = f.luecken ? (level === "niedrig" ? 0.4 : 0.65) : 0.75;
      if (rnd() < pLog) checkIns.push({ date: toLocalDateKey(tag), level });
    }
    const naechster = addDays(start, L);
    zyklen.push({ startDate: toLocalDateKey(start), nextStartDate: toLocalDateKey(naechster), length: L, periodLength: 5 });
    start = naechster;
  }
  return { zyklen, checkIns };
}

function anteilGemeldet(f: Fall, personen: number): number {
  let gemeldet = 0;
  for (let i = 0; i < personen; i++) {
    const { zyklen, checkIns } = nutzerin(f);
    if (deinMuster(zyklen, checkIns, []).stand === "befund") gemeldet++;
  }
  return gemeldet / personen;
}

describe("Dein Muster – erfindet keine Muster", () => {
  it("ohne jeden Effekt, 28 Tage exakt", () => {
    expect(anteilGemeldet({ zyklen: 6, laenge: regelmaessig }, 150)).toBeLessThanOrEqual(0.05);
  });

  it("reines Montagstief bei exakt 28 Tagen wird nicht zum Zyklusmuster", () => {
    // Die Falle der verworfenen Trainingsauswertung: 28 = 4 × 7.
    expect(anteilGemeldet({ zyklen: 6, laenge: regelmaessig, wochentag: MONTAGSTIEF }, 150)).toBeLessThanOrEqual(0.05);
  });

  it("Lücken an schlechten Tagen erzeugen kein Muster", () => {
    expect(anteilGemeldet({ zyklen: 6, laenge: ueblich, luecken: true }, 150)).toBeLessThanOrEqual(0.05);
  });

  it("auch nicht, wenn nach jedem Zyklus neu geprüft wird", () => {
    // Jede Prüfung ist eine neue Gelegenheit. Über zehn Monate zusammengezählt.
    let irgendwann = 0;
    const personen = 80;
    for (let i = 0; i < personen; i++) {
      const { zyklen, checkIns } = nutzerin({ zyklen: 10, laenge: ueblich, wochentag: MONTAGSTIEF });
      for (let n = ZYKLEN_BIS_MELDUNG; n <= zyklen.length; n++) {
        const bis = zyklen[n - 1].nextStartDate;
        if (deinMuster(zyklen.slice(0, n), checkIns.filter((c) => c.date < bis), []).stand === "befund") {
          irgendwann++;
          break;
        }
      }
    }
    expect(irgendwann / personen).toBeLessThanOrEqual(0.08);
  });
});

describe("Dein Muster – findet echte", () => {
  it("ein starkes Tief vor der Periode meistens innerhalb eines Jahres", () => {
    // Gemessen am 28.09.2026 (150 Nutzerinnen): erstmals gemeldet bis Zyklus 6
    // bei 39 %, bis 12 bei 89 %. Ein mittleres Tief bis 12 bei 43 %. Die
    // Auswertung schweigt also oft und lange – das ist der Preis dafür, dass sie
    // kaum etwas erfindet.
    let gemeldet = 0;
    const personen = 60;
    for (let i = 0; i < personen; i++) {
      const { zyklen, checkIns } = nutzerin({ zyklen: 12, laenge: ueblich, tief: -1.2 });
      for (let n = ZYKLEN_BIS_MELDUNG; n <= zyklen.length; n++) {
        const bis = zyklen[n - 1].nextStartDate;
        if (deinMuster(zyklen.slice(0, n), checkIns.filter((c) => c.date < bis), []).stand === "befund") {
          gemeldet++;
          break;
        }
      }
    }
    expect(gemeldet / personen).toBeGreaterThanOrEqual(0.75);
  });

  it("und benennt die richtige Stelle mit Zahlen", () => {
    let gefunden = null;
    for (let i = 0; i < 20 && !gefunden; i++) {
      const { zyklen, checkIns } = nutzerin({ zyklen: 8, laenge: ueblich, tief: -1.5 });
      const m = deinMuster(zyklen, checkIns, []);
      if (m.stand === "befund") gefunden = m.befunde[0];
    }
    expect(gefunden).not.toBeNull();
    expect(gefunden!.fenster.art).toBe("vor");
    expect(gefunden!.richtung).toBe("tiefer");
    const anteilDrin = gefunden!.imFenster.treffer / gefunden!.imFenster.tage;
    const anteilSonst = gefunden!.sonst.treffer / gefunden!.sonst.tage;
    expect(anteilDrin).toBeGreaterThan(anteilSonst);
  });
});

describe("Dein Muster – Grenzfälle", () => {
  it("sagt vor dem vierten Zyklus, wie viele noch fehlen", () => {
    const { zyklen, checkIns } = nutzerin({ zyklen: 2, laenge: regelmaessig, tief: -2 });
    expect(deinMuster(zyklen, checkIns, [])).toEqual({ stand: "zu_wenig", abgeschlossen: 2, fehlen: 2 });
  });

  it("gleichbleibende Einträge sind kein Muster", () => {
    const { zyklen, checkIns } = nutzerin({ zyklen: 6, laenge: regelmaessig });
    const immerOk = checkIns.map((c) => ({ ...c, level: "ok" as const }));
    expect(deinMuster(zyklen, immerOk, []).stand).toBe("nichts");
  });

  it("ein Symptom, das an jedem Tag angekreuzt ist, gehört keiner Phase", () => {
    // Der alte `findInsights` meldete es als "Häufung" in der Phase mit dem höchsten Anteil.
    const { zyklen } = nutzerin({ zyklen: 6, laenge: regelmaessig });
    const logs: SymptomLog[] = [];
    for (const c of zyklen) {
      for (let d = 0; d < c.length; d += 2) {
        logs.push({ date: toLocalDateKey(addDays(new Date(`${c.startDate}T12:00:00`), d)), symptoms: ["muedigkeit"] });
      }
    }
    expect(deinMuster(zyklen, [], logs).stand).toBe("nichts");
  });

  it("ein echtes Symptom vor der Periode wird gefunden", () => {
    const { zyklen } = nutzerin({ zyklen: 8, laenge: ueblich });
    const logs: SymptomLog[] = [];
    for (const c of zyklen) {
      for (let d = 1; d <= c.length; d++) {
        if (rnd() > 0.8) continue; // nicht jeden Tag eingetragen
        const vor = c.length - d + 1;
        const symptome: SymptomLog["symptoms"] = [rnd() < 0.5 ? "gute_laune" : "heisshunger"];
        if (vor <= 4 ? rnd() < 0.85 : rnd() < 0.1) symptome.push("kopfschmerz");
        logs.push({ date: toLocalDateKey(addDays(new Date(`${c.startDate}T12:00:00`), d - 1)), symptoms: symptome });
      }
    }
    const m = deinMuster(zyklen, [], logs);
    expect(m.stand).toBe("befund");
    if (m.stand === "befund") {
      expect(m.befunde.some((b) => b.reihe.art === "symptom" && b.reihe.symptom === "kopfschmerz" && b.richtung === "hoeher")).toBe(true);
    }
  });
});
