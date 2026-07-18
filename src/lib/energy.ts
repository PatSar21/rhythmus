import { toLocalDateKey } from "./cycle";
import type { EnergyCheckIn } from "./types";

export type EnergyLevel = EnergyCheckIn["level"];

export const ENERGY_LEVELS: EnergyLevel[] = ["niedrig", "ok", "gut"];

export const ENERGY_EMOJI: Record<EnergyLevel, string> = {
  niedrig: "🌙",
  ok: "🌤️",
  gut: "☀️",
};

export const ENERGY_LABEL_DE: Record<EnergyLevel, string> = {
  niedrig: "Niedrig",
  ok: "Geht so",
  gut: "Gut",
};

export function findCheckIn(checkIns: EnergyCheckIn[], date: Date): EnergyCheckIn | undefined {
  const key = toLocalDateKey(date);
  return checkIns.find((c) => c.date === key);
}

/** Prüft, ob die letzten `minDays` Tage bis `onDate` (inklusive) durchgehend als "niedrig" erfasst wurden. */
export function isLowEnergyStreak(checkIns: EnergyCheckIn[], onDate: Date, minDays = 3): boolean {
  const byDate = new Map(checkIns.map((c) => [c.date, c.level]));
  for (let i = 0; i < minDays; i++) {
    const d = new Date(onDate);
    d.setDate(d.getDate() - i);
    if (byDate.get(toLocalDateKey(d)) !== "niedrig") return false;
  }
  return true;
}
