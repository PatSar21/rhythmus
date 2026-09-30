import { addDays, format } from "date-fns";
import { describe, expect, it } from "vitest";
import { istPeri, zyklenUnruhig } from "./perimenopause";
import { berechnePrognose } from "./prognose";
import { sichtbareGruppen } from "./symptoms";
import { terminAnlaesse } from "./terminFragen";
import { baueZyklusbericht } from "./zyklusbericht";
import type { PeriodLog, SymptomLog } from "./types";

const k = (d: Date) => format(d, "yyyy-MM-dd");

function logs(laengen: number[], dauern?: number[]): { logs: PeriodLog[]; letzter: Date } {
  const starts = [new Date(2026, 0, 1)];
  for (const l of laengen) starts.push(addDays(starts[starts.length - 1], l));
  return {
    logs: starts.map((s, i) => ({ id: String(i), startDate: k(s), endDate: k(addDays(s, (dauern?.[i] ?? 5) - 1)) })),
    letzter: starts[starts.length - 1],
  };
}

function anlaesse(laengen: number[], kontext: { lifeStage?: string; alter?: number | null }, opt: { dauern?: number[]; symptome?: SymptomLog[]; nach?: number } = {}) {
  const { logs: l, letzter } = logs(laengen, opt.dauern);
  const heute = addDays(letzter, opt.nach ?? 3);
  const b = baueZyklusbericht(l, opt.symptome ?? [], "alle", heute);
  return terminAnlaesse(b, l, opt.symptome ?? [], "de", heute, kontext).map((a) => a.id);
}

describe("Perimenopause-Modus", () => {
  it("gilt nur in der Lebensphase Perimenopause", () => {
    expect(istPeri("perimenopause")).toBe(true);
    expect(istPeri("menopause")).toBe(false);
  });

  it("nennt keinen Eisprung mehr, wenn die Zyklen stark schwanken", () => {
    const ruhig = logs([28, 29, 27, 28]);
    const unruhig = logs([24, 38, 29, 45]);
    expect(zyklenUnruhig(berechnePrognose(ruhig.logs, k(ruhig.letzter), 28, addDays(ruhig.letzter, 2)))).toBe(false);
    expect(zyklenUnruhig(berechnePrognose(unruhig.logs, k(unruhig.letzter), 28, addDays(unruhig.letzter, 2)))).toBe(true);
  });

  it("zeigt die Gruppe Wechseljahre in Peri und Menopause, sonst nur bei vorhandenen Einträgen", () => {
    const ids = (ls: string, heute: Parameters<typeof sichtbareGruppen>[1] = []) => sichtbareGruppen(ls, heute).map((g) => g.id);
    expect(ids("perimenopause")).toContain("wechseljahre");
    expect(ids("menopause")).toContain("wechseljahre");
    expect(ids("aufbau")).not.toContain("wechseljahre");
    expect(ids("aufbau", ["hitzewallung"])).toContain("wechseljahre");
  });

  it("ersetzt in den Wechseljahren die allgemeinen Anlässe zu Zykluslänge und Ausbleiben", () => {
    const lang = [28, 45, 50];
    expect(anlaesse(lang, {}, { nach: 100 })).toEqual(expect.arrayContaining(["zykluslaenge", "periode_aus"]));
    const peri = anlaesse(lang, { lifeStage: "perimenopause", alter: 49 }, { nach: 100 });
    expect(peri).not.toContain("zykluslaenge");
    expect(peri).not.toContain("periode_aus");
  });

  it("meldet belastende Beschwerden ab zehn Tagen in den letzten 60", () => {
    const { letzter } = logs([28, 28]);
    const heute = addDays(letzter, 3);
    const tage = (n: number): SymptomLog[] => Array.from({ length: n }, (_, i) => ({ date: k(addDays(heute, -i)), symptoms: ["hitzewallung"] }));
    expect(anlaesse([28, 28], { lifeStage: "perimenopause", alter: 50 }, { symptome: tage(9) })).not.toContain("peri_beschwerden");
    expect(anlaesse([28, 28], { lifeStage: "perimenopause", alter: 50 }, { symptome: tage(10) })).toContain("peri_beschwerden");
    expect(anlaesse([28, 28], { lifeStage: "aufbau", alter: 30 }, { symptome: tage(20) })).not.toContain("peri_beschwerden");
  });

  it("meldet länger werdende Blutungen, eine Blutung nach über einem Jahr Pause und Wechseljahre vor 45", () => {
    expect(anlaesse([28, 30, 27, 29, 31], { lifeStage: "perimenopause", alter: 50 }, { dauern: [5, 5, 4, 5, 8, 9] })).toContain("peri_blutung_staerker");
    expect(anlaesse([28, 30, 27, 29, 31], { lifeStage: "perimenopause", alter: 50 }, { dauern: [5, 5, 4, 5, 8, 5] })).not.toContain("peri_blutung_staerker");
    expect(anlaesse([40, 380], { lifeStage: "menopause", alter: 53 })).toContain("peri_blutung_nach_pause");
    expect(anlaesse([28, 28], { lifeStage: "perimenopause", alter: 42 })).toContain("peri_frueh");
    expect(anlaesse([28, 28], { lifeStage: "perimenopause", alter: 47 })).not.toContain("peri_frueh");
  });
});
