import { describe, expect, it } from "vitest";
import { NAV_REIHENFOLGE } from "./navigation";
import { zielSeite } from "./swipeNavigation";

/**
 * Die Leiste unten und das Wischen folgen derselben Liste. Waeren es zwei
 * Listen, koennte das Wischen eine andere Reihenfolge haben als die Zeichen
 * unten — und niemand haette eine Chance, sich das zu merken.
 */
describe("Reihenfolge der Hauptseiten", () => {
  it("enthaelt jede Seite genau einmal", () => {
    expect(new Set(NAV_REIHENFOLGE).size).toBe(NAV_REIHENFOLGE.length);
  });

  it("beginnt bei Heute und endet beim Profil", () => {
    expect(NAV_REIHENFOLGE[0]).toBe("/");
    expect(NAV_REIHENFOLGE[NAV_REIHENFOLGE.length - 1]).toBe("/profil");
  });

  it("laesst sich von vorn bis hinten durchwischen", () => {
    let pfad: string | null = NAV_REIHENFOLGE[0];
    const weg: string[] = [pfad];
    for (let i = 0; i < NAV_REIHENFOLGE.length; i++) {
      pfad = zielSeite(pfad!, "vor", NAV_REIHENFOLGE);
      if (!pfad) break;
      weg.push(pfad);
    }
    expect(weg).toEqual([...NAV_REIHENFOLGE]);
  });
});
