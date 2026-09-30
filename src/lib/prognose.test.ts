import { describe, expect, it } from "vitest";
import { berechnePrognose, tageBis } from "./prognose";
import type { PeriodLog } from "./types";

const log = (id: string, start: string): PeriodLog => ({ id, startDate: start, endDate: null });
// Zyklen: 27, 30, 28, 29 Tage; laufender Zyklus ab 2026-09-20
const logs = [log("a", "2026-05-18"), log("b", "2026-06-14"), log("c", "2026-07-14"), log("d", "2026-08-11"), log("e", "2026-09-09")];
const mitLaufendem = [...logs, log("f", "2026-10-07")];

describe("Prognose mit Spanne", () => {
  it("nimmt kuerzesten, laengsten und mittleren eigenen Zyklus", () => {
    const p = berechnePrognose(logs, "2026-09-09", 28, new Date(2026, 8, 20));
    expect(p.art).toBe("spanne");
    if (p.art !== "spanne") return;
    expect(p.kuerzester).toBe(27);
    expect(p.laengster).toBe(30);
    expect(p.periode.frueh).toEqual(new Date(2026, 9, 6));
    expect(p.periode.spaet).toEqual(new Date(2026, 9, 9));
    expect(p.periode.wahrscheinlich).toEqual(new Date(2026, 9, 8)); // Median von 27, 28, 29, 30 = 28,5, gerundet 29
  });

  it("rechnet den Eisprung mit 11 bis 17 Tagen Lutealphase zurueck", () => {
    const p = berechnePrognose(logs, "2026-09-09", 28, new Date(2026, 8, 20));
    if (p.art !== "spanne") throw new Error();
    expect(tageBis(p.eisprung.frueh, p.periode.frueh)).toBe(-17);
    expect(tageBis(p.eisprung.spaet, p.periode.spaet)).toBe(-11);
  });

  it("sagt ehrlich, wenn es fuer eine Spanne zu wenig Zyklen gibt", () => {
    const p = berechnePrognose(logs.slice(0, 3), "2026-07-14", 28, new Date(2026, 6, 20));
    expect(p.art).toBe("zu_wenig");
    if (p.art !== "zu_wenig") return;
    expect(p.zyklen).toBe(2);
    expect(p.periode).toEqual(new Date(2026, 7, 11));
  });

  it("merkt, wenn die Periode spaeter kommt als in allen eigenen Zyklen", () => {
    const p = berechnePrognose(logs, "2026-09-09", 28, new Date(2026, 9, 12));
    if (p.art !== "spanne") throw new Error();
    expect(p.spaeterAlsSonst).toBe(true);
  });

  it("nutzt nur die letzten sechs Zyklen", () => {
    const p = berechnePrognose(mitLaufendem, "2026-10-07", 28, new Date(2026, 9, 10));
    if (p.art !== "spanne") throw new Error();
    expect(p.zyklen).toBe(5);
  });
});
