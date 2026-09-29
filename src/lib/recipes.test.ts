import { describe, expect, it } from "vitest";
import { RECIPES } from "./recipes";
import { CYCLE_PHASES, MEAL_ORDER, getMenues, getPhaseRecipes, getRecipePool, getTagesMenue } from "./content";
import { getRecipeTitle } from "./nutrition";
import type { MealType, Season } from "./types";

const SEASONS: Season[] = ["fruehling", "sommer", "herbst", "winter"];

/**
 * Untergrenze fuer jede Kombination aus Phase, Jahreszeit und Mahlzeit.
 *
 * Vorher waren es genau vier — und eine Nutzerin hat gemeldet, dass sich die Gerichte
 * alle vier Tage wiederholen. Sechs ist kein Naturgesetz, sondern die Schwelle, unter
 * die kein Topf mehr fallen soll, ohne dass jemand es merkt.
 */
const MIN_AUSWAHL = 6;

const CALORIE_SHARE: Record<MealType, number> = {
  fruehstueck: 0.25,
  mittag: 0.35,
  abendessen: 0.4,
};

describe("Rezeptbibliothek", () => {
  it("hat fuer jede Phase, Jahreszeit und Mahlzeit genug Auswahl", () => {
    const zuKnapp: string[] = [];
    for (const phase of CYCLE_PHASES) {
      for (const season of SEASONS) {
        for (const mealType of MEAL_ORDER) {
          const anzahl = getRecipePool(phase.id, season, mealType).length;
          if (anzahl < MIN_AUSWAHL) zuKnapp.push(`${phase.id}/${season}/${mealType}: ${anzahl}`);
        }
      }
    }
    expect(zuKnapp).toEqual([]);
  });

  it("vergibt jeden Titel nur einmal", () => {
    const titel = RECIPES.map((r) => r.title);
    const doppelt = titel.filter((t, i) => titel.indexOf(t) !== i);
    expect(doppelt).toEqual([]);
  });

  it("haelt den Kalorienanteil je Mahlzeitentyp ein", () => {
    const abweichend = RECIPES.filter((r) => r.calorieShare !== CALORIE_SHARE[r.mealType]).map((r) => r.title);
    expect(abweichend).toEqual([]);
  });

  it("gibt jedem Rezept mindestens eine Phase und eine Jahreszeit", () => {
    const leer = RECIPES.filter((r) => r.phases.length === 0 || r.seasons.length === 0).map((r) => r.title);
    expect(leer).toEqual([]);
  });

  it("nennt fuer tierische Hauptzutaten einen pflanzlichen Ersatz", () => {
    // Sonst steht bei einer veganen Nutzerin Lachs auf dem Teller.
    const tierisch = /Lachs|Hähnchen|Pute|Rind|Garnelen|Makrele|Wolfsbarsch|Hack/;
    const ohneErsatz = RECIPES.flatMap((r) =>
      r.ingredients
        .filter((i) => tierisch.test(i.name) && !i.veganName)
        .map((i) => `${r.title}: ${i.name}`),
    );
    expect(ohneErsatz).toEqual([]);
  });

  it("nennt bei vegetarisch und vegan kein Tier im Titel", () => {
    // 29.09.2026: 31 Gerichte hiessen fuer Veganerinnen noch "mit Ei", "Lachs" oder "Feta".
    const fleischFisch = /Lachs|Hähnchen|Pute|Rind|Hack|Garnelen|Makrele|Räucherfisch|Wolfsbarsch|Thunfisch|Forelle|Schinken|Speck/;
    const tierprodukt = /\bEi\b|Eier|(?<!Tofu-)Spiegelei|pochiert|Skyr|Quark|Ricotta|Feta|Ziegenkäse|Hüttenkäse|Halloumi|Parmesan|(?<!Pflanzen|Soja|Kokos)[Jj]oghurt|Honig/;
    const falsch: string[] = [];
    for (const r of RECIPES) {
      const veg = getRecipeTitle(r, "vegetarisch");
      const vegan = getRecipeTitle(r, "vegan");
      if (fleischFisch.test(veg)) falsch.push(`vegetarisch: ${veg}`);
      if (fleischFisch.test(vegan) || (tierprodukt.test(vegan) && !/vegan/.test(vegan))) falsch.push(`vegan: ${vegan}`);
    }
    expect(falsch).toEqual([]);
  });
});

describe("getPhaseRecipes", () => {
  it("liefert Fruehstueck, Mittag und Abendessen", () => {
    const rezepte = getPhaseRecipes(CYCLE_PHASES[0], new Date(2026, 8, 17));
    expect(rezepte.map((r) => r.mealType)).toEqual(MEAL_ORDER);
  });

  it("wiederholt in drei Wochen kein Gericht an zwei Tagen hintereinander", () => {
    for (const phase of CYCLE_PHASES) {
      let vortag: string[] = [];
      for (let i = 0; i < 21; i++) {
        const heute = getPhaseRecipes(phase, new Date(2026, 8, 1 + i)).map((r) => r.title);
        for (const titel of heute) {
          expect(vortag, `${phase.id}, Tag ${i}`).not.toContain(titel);
        }
        vortag = heute;
      }
    }
  });

  it("zeigt in vier Tagen nicht wieder dasselbe Essen", () => {
    // Der gemeldete Fehler: `options[dayIndex % options.length]` bei vier Gerichten.
    for (const phase of CYCLE_PHASES) {
      const tag1 = getPhaseRecipes(phase, new Date(2026, 8, 10)).map((r) => r.title);
      const tag5 = getPhaseRecipes(phase, new Date(2026, 8, 14)).map((r) => r.title);
      expect(tag5, phase.id).not.toEqual(tag1);
    }
  });

  it("wechselt mit der Jahreszeit", () => {
    const phase = CYCLE_PHASES[0];
    const imMaerz = new Set(getPhaseRecipes(phase, new Date(2026, 2, 15)).map((r) => r.title));
    const imDezember = getPhaseRecipes(phase, new Date(2026, 11, 15)).map((r) => r.title);
    expect(imDezember.some((t) => !imMaerz.has(t))).toBe(true);
  });
});

describe("getMenues", () => {
  // Ein realistischer Verlauf: 28-Tage-Zyklus, fuenf Tage Periode, Eisprung um Tag 14.
  const phaseAm = (versatz: number) => (datum: Date) => {
    const tag = ((Math.floor(datum.getTime() / 86_400_000) + versatz) % 28 + 28) % 28 + 1;
    const id = tag <= 5 ? "menstruation" : tag <= 12 ? "follikel" : tag <= 15 ? "ovulation" : "luteal";
    return CYCLE_PHASES.find((p) => p.id === id)!;
  };

  it("zeigt in sieben aufeinanderfolgenden Tagen 21 verschiedene Gerichte, ein Jahr lang", () => {
    for (const versatz of [0, 5, 11, 19]) {
      const jahr = getMenues(new Date(2027, 0, 1), 365, phaseAm(versatz));
      for (let i = 0; i + 7 <= jahr.length; i++) {
        const titel = jahr.slice(i, i + 7).flat().map((r) => r.title);
        expect(new Set(titel).size, `Versatz ${versatz}, ab Tag ${i}`).toBe(21);
      }
    }
  });

  it("liefert fuer einen Tag dasselbe, egal ob einzeln oder in der Woche gefragt", () => {
    const pa = phaseAm(3);
    const woche = getMenues(new Date(2027, 4, 10), 7, pa);
    for (let i = 0; i < 7; i++) {
      const tag = getTagesMenue(new Date(2027, 4, 10 + i), pa);
      expect(tag.map((r) => r.title)).toEqual(woche[i].map((r) => r.title));
    }
  });

  it("haelt sich an Phase und Jahreszeit des Tages", () => {
    const pa = phaseAm(7);
    const tage = getMenues(new Date(2027, 2, 1), 60, pa);
    tage.forEach((menue, i) => {
      const datum = new Date(2027, 2, 1 + i);
      for (const r of menue) {
        expect(r.phases).toContain(pa(datum).id);
      }
      expect(menue.map((r) => r.mealType)).toEqual(MEAL_ORDER);
    });
  });
});
