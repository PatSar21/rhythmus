// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { MAX_DAUER_MS, MIN_STRECKE, RANDZONE, darfWischen, richtungVon, zielSeite, type Geste } from "./swipeNavigation";

const BASIS: Geste = { startX: 200, dx: 0, dy: 0, dauerMs: 200, finger: 1, breite: 400 };
const geste = (teil: Partial<Geste>): Geste => ({ ...BASIS, ...teil });

describe("richtungVon", () => {
  it("erkennt Wischen nach links als vorwaerts", () => {
    expect(richtungVon(geste({ dx: -120 }))).toBe("vor");
  });

  it("erkennt Wischen nach rechts als zurueck", () => {
    expect(richtungVon(geste({ dx: 120 }))).toBe("zurueck");
  });

  it("ignoriert zu kurze Strecken", () => {
    expect(richtungVon(geste({ dx: -(MIN_STRECKE - 1) }))).toBeNull();
  });

  it("ignoriert senkrechtes Scrollen", () => {
    // Der wichtigste Fall: Jede Seite ist laenger als der Bildschirm. Ein
    // leicht schraeges Scrollen darf die Seite nicht wechseln.
    expect(richtungVon(geste({ dx: -80, dy: -300 }))).toBeNull();
    expect(richtungVon(geste({ dx: -80, dy: 60 }))).toBeNull();
  });

  it("laesst waagerechtes Wischen mit etwas Abweichung durch", () => {
    expect(richtungVon(geste({ dx: -180, dy: 40 }))).toBe("vor");
  });

  it("ignoriert zwei Finger", () => {
    expect(richtungVon(geste({ dx: -200, finger: 2 }))).toBeNull();
  });

  it("ignoriert langsames Ziehen", () => {
    expect(richtungVon(geste({ dx: -200, dauerMs: MAX_DAUER_MS + 1 }))).toBeNull();
  });

  it("haelt sich vom Bildschirmrand fern", () => {
    // Dort liegt in iOS die systemeigene Zurueck-Geste.
    expect(richtungVon(geste({ startX: RANDZONE - 1, dx: 200 }))).toBeNull();
    expect(richtungVon(geste({ startX: 400 - RANDZONE + 1, dx: -200 }))).toBeNull();
  });
});

describe("zielSeite", () => {
  const REIHE = ["/", "/zyklus", "/ernaehrung", "/supplemente", "/sport", "/profil"];

  it("geht einen Schritt vor und zurueck", () => {
    expect(zielSeite("/zyklus", "vor", REIHE)).toBe("/ernaehrung");
    expect(zielSeite("/zyklus", "zurueck", REIHE)).toBe("/");
  });

  it("bricht an den Enden nicht um", () => {
    // Von "Profil" auf "Heute" zu springen waere kein Blaettern mehr.
    expect(zielSeite("/", "zurueck", REIHE)).toBeNull();
    expect(zielSeite("/profil", "vor", REIHE)).toBeNull();
  });

  it("blaettert auf Unterseiten gar nicht", () => {
    expect(zielSeite("/rezept/luteal/mittag", "vor", REIHE)).toBeNull();
    expect(zielSeite("/einstellungen", "zurueck", REIHE)).toBeNull();
  });

  it("tut ohne Richtung nichts", () => {
    expect(zielSeite("/zyklus", null, REIHE)).toBeNull();
  });
});

describe("darfWischen", () => {
  function baue(html: string): Element {
    const wurzel = document.createElement("div");
    wurzel.innerHTML = html;
    return wurzel.querySelector("[data-ziel]")!;
  }

  it("laesst gewoehnlichen Inhalt zu", () => {
    expect(darfWischen(baue('<div class="card"><b data-ziel>Text</b></div>'))).toBe(true);
  });

  it("haelt sich aus Eingabefeldern heraus", () => {
    // Dort zieht man waagerecht, um Text zu markieren.
    expect(darfWischen(baue("<input data-ziel />"))).toBe(false);
    expect(darfWischen(baue("<textarea data-ziel></textarea>"))).toBe(false);
  });

  it("achtet auf data-no-swipe, auch weiter oben im Baum", () => {
    expect(darfWischen(baue('<div data-no-swipe><span><b data-ziel>x</b></span></div>'))).toBe(false);
  });

  it("kommt ohne Element klar", () => {
    expect(darfWischen(null)).toBe(true);
  });
});
