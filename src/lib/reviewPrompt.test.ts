import { describe, expect, it } from "vitest";
import { MIN_TAGE, sollNachBewertungFragen, tageSeit, type ReviewLage } from "./reviewPrompt";

/** Eine Lage, in der gefragt werden darf — die Tests veraendern jeweils ein Feld. */
const benutzt: ReviewLage = {
  tageSeitStart: 30,
  abgehakteTrainings: 5,
  eingetragenePerioden: 2,
  schonGefragt: false,
};

describe("sollNachBewertungFragen", () => {
  it("fragt, wenn die App eine Weile benutzt wird", () => {
    expect(sollNachBewertungFragen(benutzt)).toBe(true);
  });

  it("fragt nie ein zweites Mal", () => {
    expect(sollNachBewertungFragen({ ...benutzt, schonGefragt: true })).toBe(false);
  });

  it("fragt nicht in der ersten Woche", () => {
    expect(sollNachBewertungFragen({ ...benutzt, tageSeitStart: MIN_TAGE - 1 })).toBe(false);
    expect(sollNachBewertungFragen({ ...benutzt, tageSeitStart: MIN_TAGE })).toBe(true);
  });

  it("fragt nicht, wenn die App zwar installiert, aber nicht benutzt wird", () => {
    expect(
      sollNachBewertungFragen({ ...benutzt, abgehakteTrainings: 0, eingetragenePerioden: 0 }),
    ).toBe(false);
  });

  it("lässt Training allein genügen — nicht jede trägt ihre Periode ein", () => {
    expect(
      sollNachBewertungFragen({ ...benutzt, abgehakteTrainings: 3, eingetragenePerioden: 0 }),
    ).toBe(true);
  });

  it("lässt Zyklen allein genügen — nicht jede nutzt den Trainingsplan", () => {
    expect(
      sollNachBewertungFragen({ ...benutzt, abgehakteTrainings: 0, eingetragenePerioden: 2 }),
    ).toBe(true);
  });

  it("zählt nur ganze Tage", () => {
    const start = new Date("2026-09-01T22:00:00");
    expect(tageSeit(start, new Date("2026-09-02T06:00:00"))).toBe(0);
    expect(tageSeit(start, new Date("2026-09-08T23:00:00"))).toBe(7);
  });

  it("gibt bei einer Uhr, die zurücklief, keine negativen Tage zurück", () => {
    expect(tageSeit(new Date("2026-09-10T12:00:00"), new Date("2026-09-01T12:00:00"))).toBe(0);
  });
});
