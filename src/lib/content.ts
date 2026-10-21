import type {
  LifeStage,
  CyclePhase,
  CyclePhaseId,
  Workout,
  Exercise,
  DietType,
  Recipe,
  Language,
  MealType,
  Season,
} from "./types";
import { adaptIngredientName, formatIngredient } from "./nutrition";
import { getSeason } from "./cycle";
import { t, translateUnit } from "./i18n";
import { RECIPES } from "./recipes";
import { poolAbTag, tagesnummer, waehleAusPool } from "./mealRotation";

// Nur noch Name und Altersspanne. Die Anweisungslisten ("Krafttraining 4x/Woche",
// "Kalzium 1200–1500 mg", "+300 kcal ab 2. Trimester", Supplemente nach Profil)
// sind am 28.09.2026 durch `lib/lebensphasenFakten.ts` ersetzt worden.
export const LIFE_STAGES: LifeStage[] = [
  { id: "aufbau", label: "Aufbaujahre", ageRange: "ca. 15–29" },
  { id: "familie", label: "Kernjahre", ageRange: "ca. 28–40" },
  { id: "perimenopause", label: "Perimenopause", ageRange: "ca. 38–50" },
  { id: "menopause", label: "Menopause & danach", ageRange: "50+" },
];

// Seit 1.6.0 beschreibend statt anweisend – siehe `lib/phaseFakten.ts` und
// docs/sachtexte-1.6.0-entwurf.md. Vorher standen hier "Volumen runter",
// "heute der beste Tag für schwere Sätze", "+100–300 kcal" und "Salz verstärkt
// PMS"; nichts davon trägt die Studienlage 2020–2026.
export const CYCLE_PHASES: CyclePhase[] = [
  {
    id: "menstruation",
    label: "Menstruation",
    color: "var(--color-phase-menstruation)",
    colorSoft: "var(--color-phase-menstruation-soft)",
    kurz: "Die Schleimhaut wird abgestoßen, die Hormone sind niedrig.",
    ernaehrungKurz: "Mit der Periode geht Eisen verloren – empfohlen sind 16 mg am Tag",
    lebensmittel: [
      "Hülsenfrüchte wie Linsen und Kichererbsen",
      "Vollkornprodukte",
      "Fleisch",
      "Dazu Vitamin C, etwa aus Paprika oder Zitrusfrüchten",
    ],
  },
  {
    id: "follikel",
    label: "Follikelphase",
    color: "var(--color-phase-follikel)",
    colorSoft: "var(--color-phase-follikel-soft)",
    kurz: "Östrogen steigt, in den Eierstöcken reifen Follikel heran.",
    ernaehrungKurz: "Für diese Phase ist keine eigene Ernährungsregel belegt",
    lebensmittel: [],
  },
  {
    id: "ovulation",
    label: "Ovulation",
    color: "var(--color-phase-ovulation)",
    colorSoft: "var(--color-phase-ovulation-soft)",
    kurz: "Ein Anstieg des Hormons LH löst den Eisprung aus.",
    ernaehrungKurz: "Für diese Phase ist keine eigene Ernährungsregel belegt",
    lebensmittel: [],
  },
  {
    id: "luteal",
    label: "Lutealphase",
    color: "var(--color-phase-luteal)",
    colorSoft: "var(--color-phase-luteal-soft)",
    kurz: "Der Gelbkörper bildet Progesteron.",
    ernaehrungKurz: "Ruheumsatz leicht höher, etwa 3–5 % – ein kleiner, unsicherer Effekt",
    lebensmittel: [],
  },
];

/** Die Lebensmittelzeilen einer Phase, ohne Fleisch bei vegetarischer oder veganer Ernährung. */
export function phaseLebensmittel(phase: CyclePhase, diet: DietType): string[] {
  return diet === "omnivor" ? phase.lebensmittel : phase.lebensmittel.filter((l) => l !== "Fleisch");
}

// Index 0 = Montag ... 6 = Sonntag
const REST_EXERCISE = "Kein Training – optional leichter Spaziergang";

export const WEEKLY_WORKOUTS: Workout[] = [
  {
    title: "Krafttraining Unterkörper (schwer)",
    exercises: [
      { name: "Kniebeuge", sets: 4, reps: "8 Wdh." },
      { name: "Rumänisches Kreuzheben", sets: 3, reps: "10 Wdh." },
      { name: "Ausfallschritte", sets: 3, reps: "10 pro Seite" },
      { name: "Hüftheben (Glute Bridge)", sets: 3, reps: "12 Wdh." },
      { name: "Wadenheben", sets: 3, reps: "15 Wdh." },
    ],
  },
  {
    title: "Zone-2-Cardio",
    exercises: [
      { name: "Zügiges Gehen, Rad oder Schwimmen", sets: 1, reps: "30-45 Min." },
      { name: "Cool-down / lockeres Auslaufen", sets: 1, reps: "5 Min." },
    ],
  },
  {
    title: "Krafttraining Oberkörper + Rumpf",
    exercises: [
      { name: "Bankdrücken oder Liegestütz", sets: 4, reps: "8 Wdh." },
      { name: "Rudern vorgebeugt", sets: 4, reps: "10 Wdh." },
      { name: "Schulterdrücken", sets: 3, reps: "10 Wdh." },
      { name: "Bizepscurls", sets: 3, reps: "12 Wdh." },
      { name: "Plank", sets: 3, reps: "45 Sek." },
    ],
  },
  {
    title: "Mobility & aktive Erholung",
    exercises: [
      { name: "Katze-Kuh", sets: 2, reps: "10 Wdh." },
      { name: "Hüftöffner", sets: 2, reps: "30 Sek. pro Seite" },
      { name: "Schulterkreisen & Dehnung", sets: 2, reps: "10 Wdh." },
      { name: "Ruhiger Spaziergang", sets: 1, reps: "20 Min." },
    ],
  },
  {
    title: "Krafttraining Ganzkörper",
    exercises: [
      { name: "Kreuzheben", sets: 4, reps: "6 Wdh." },
      { name: "Kniebeuge", sets: 3, reps: "8 Wdh." },
      { name: "Klimmzüge oder Latzug", sets: 3, reps: "8 Wdh." },
      { name: "Überkopfdrücken", sets: 3, reps: "10 Wdh." },
      { name: "Ausfallschritte", sets: 3, reps: "10 pro Seite" },
    ],
  },
  {
    title: "HIIT oder lange, lockere Bewegung",
    exercises: [
      { name: "Seilspringen", sets: 3, reps: "1 Min." },
      { name: "Kettlebell Swings", sets: 4, reps: "15 Wdh." },
      { name: "Burpees", sets: 3, reps: "10 Wdh." },
      { name: "Sprints (Rad oder Laufen)", sets: 6, reps: "20 Sek." },
    ],
  },
  {
    title: "Ruhetag",
    exercises: [{ name: REST_EXERCISE, sets: 1, reps: "frei" }],
  },
];

/**
 * Ein Ruhetag ohne eigene Uebungen. Der Standard-Ruhetag traegt eine
 * Platzhalter-Uebung ("optional leichter Spaziergang"), die nie als Satz
 * protokolliert oder als Training abgehakt werden sollte. Wer an einem Ruhetag
 * eigene Uebungen eintraegt, bekommt die Erfassung wieder.
 */
export function isPlainRestDay(workout: Workout): boolean {
  return workout.exercises.every((e) => e.name === REST_EXERCISE);
}

/** Wochentagsnamen, Index 0 = Montag ... 6 = Sonntag. */
export const WEEKDAY_LABELS_DE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

// Wie sich N Trainingstage/Woche auf Mo–So verteilen (0 = Montag ... 6 = Sonntag).
const TRAINING_DAY_PATTERN: Record<number, number[]> = {
  0: [],
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

/**
 * Baut den 7-Tage-Plan (Mo–So) passend zu den tatsächlichen Trainingstagen/Woche.
 * An trainingsfreien Tagen steht automatisch der Ruhetag; sind für einen Tag eigene Übungen
 * hinterlegt (`customExercisesByDay[weekdayIndex]`), ersetzen sie an genau diesem Tag die
 * generischen Kraft-/Cardio-/Ruhetag-Übungen – unabhängig von den anderen Wochentagen.
 */
export function buildWeeklyPlan(
  trainingDaysPerWeek: number,
  customExercisesByDay?: Exercise[][],
  customTitleByDay?: string[],
): Workout[] {
  const days = Math.min(7, Math.max(0, Math.round(trainingDaysPerWeek)));
  const trainingIndices = new Set(TRAINING_DAY_PATTERN[days]);
  const gymWorkouts = WEEKLY_WORKOUTS.slice(0, 6);
  const restWorkout = WEEKLY_WORKOUTS[6];

  let gymSlot = 0;
  return Array.from({ length: 7 }, (_, weekdayIndex) => {
    const customExercises = customExercisesByDay?.[weekdayIndex];
    if (customExercises && customExercises.length > 0) {
      const title = customTitleByDay?.[weekdayIndex]?.trim() || "Eigenes Training";
      return { title, exercises: customExercises };
    }
    if (!trainingIndices.has(weekdayIndex)) return restWorkout;
    const workout = gymWorkouts[gymSlot % gymWorkouts.length];
    gymSlot++;
    return workout;
  });
}

export function getWeeklyWorkout(
  weekdayIndex: number,
  trainingDaysPerWeek: number,
  customExercisesByDay?: Exercise[][],
  customTitleByDay?: string[],
): Workout {
  const plan = buildWeeklyPlan(trainingDaysPerWeek, customExercisesByDay, customTitleByDay);
  return plan[((weekdayIndex % 7) + 7) % 7];
}

/** Sanftere Alternative für Tage mit niedrig angegebener Energie – Mobility statt geplantem Krafttraining. */
export function getGentleAlternativeWorkout(): Workout {
  return WEEKLY_WORKOUTS[3];
}

export function getLifeStage(id: string): LifeStage {
  return LIFE_STAGES.find((s) => s.id === id) ?? LIFE_STAGES[0];
}

export function getCyclePhase(id: string): CyclePhase {
  return CYCLE_PHASES.find((p) => p.id === id) ?? CYCLE_PHASES[0];
}

/**
 * Weichere Verlaufsfarben je Zyklusphase – für große Flächen (Phasen-Banner, Kalendertage,
 * Ring-Diagramm), auf denen dunkle Schrift statt weißer Schrift genutzt wird. `CYCLE_PHASES[].color`
 * bleibt die dunklere, textlesbare Variante für Badges/kleine Schrift auf hellem Grund.
 */
export const PHASE_GRADIENT_STOPS: Record<string, { start: string; end: string }> = {
  menstruation: { start: "#d4536f", end: "#e67a96" },
  follikel: { start: "#ff9a36", end: "#ffc85c" },
  ovulation: { start: "#a366ff", end: "#d49fff" },
  luteal: { start: "#1e90ff", end: "#5ac8ff" },
};

export const PHASE_FILL_GRADIENT: Record<string, string> = Object.fromEntries(
  Object.entries(PHASE_GRADIENT_STOPS).map(([id, s]) => [id, `linear-gradient(135deg, ${s.start} 0%, ${s.end} 100%)`]),
);

export const MEAL_ORDER: MealType[] = ["fruehstueck", "mittag", "abendessen"];

const PHASE_ORDER: CyclePhaseId[] = ["menstruation", "follikel", "ovulation", "luteal"];

/**
 * Alle Gerichte, die zu dieser Phase, dieser Jahreszeit und dieser Mahlzeit passen.
 * Ohne Phase (`null`, Modus ohne Periode) zaehlt nur die Jahreszeit.
 */
export function getRecipePool(phaseId: CyclePhaseId | null, season: Season, mealType: MealType): Recipe[] {
  return RECIPES.filter(
    (r) => r.mealType === mealType && (phaseId === null || r.phases.includes(phaseId)) && r.seasons.includes(season),
  );
}

/**
 * Die drei Tagesrezepte einer Phase, passend zur Jahreszeit des Datums.
 *
 * Welches Gericht aus dem Pool drankommt, entscheidet `waehleAusPool` — nicht mehr ein
 * Rest-Operator. Der hatte die Auswahl an einen festen Takt gekoppelt, bei vier Gerichten
 * pro Pool also an einen Viertagesrhythmus, den man im Wochenplan sofort sah.
 */
export function getPhaseRecipes(phase: CyclePhase, onDate: Date = new Date()): Recipe[] {
  const season = getSeason(onDate);
  const tag = tagesnummer(onDate);
  const phasenSalz = Math.max(0, PHASE_ORDER.indexOf(phase.id));
  return MEAL_ORDER.flatMap((mealType, mealIndex) => {
    const pool = getRecipePool(phase.id, season, mealType);
    const gericht = waehleAusPool(pool, tag, phasenSalz * MEAL_ORDER.length + mealIndex);
    return gericht ? [gericht] : [];
  });
}

/**
 * Wie weit ein Menue zurueckschaut: In sieben aufeinanderfolgenden Tagen steht kein
 * Gericht zweimal auf dem Tisch (Regel aus dem Design-Handoff v4: 21 verschiedene
 * Gerichte pro Woche).
 *
 * `getPhaseRecipes` allein kann das nicht zusagen. Es kennt nur die Phase *eines*
 * Tages, und ein Gericht, das zu zwei Phasen passt, kam bei einem Phasenwechsel
 * mitten in der Woche ein zweites Mal. Hier wird deshalb Tag fuer Tag gerechnet und
 * jedes Gericht uebersprungen, das in den sechs Tagen davor schon dran war.
 *
 * Damit jeder Tag auf jedem Bildschirm dasselbe Menue zeigt, beginnt die Rechnung
 * immer an einem festen Anker (alle 28 Tage) mit 14 Tagen Vorlauf – egal, ob die
 * Wochenansicht, der Kalender oder ein einzelnes Rezept fragt.
 */
const MENUE_FENSTER = 7;
const ANKER_ABSTAND = 28;
const VORLAUF = 14;

export function getMenues(start: Date, tage: number, phaseAm: (datum: Date) => CyclePhase | null): Recipe[][] {
  const startNr = tagesnummer(start);
  const ankerNr = Math.floor(startNr / ANKER_ABSTAND) * ANKER_ABSTAND - VORLAUF;
  const ergebnis: Recipe[][] = [];
  const verlauf: Recipe[][] = [];
  for (let nr = ankerNr; nr < startNr + tage; nr++) {
    const datum = new Date(start.getFullYear(), start.getMonth(), start.getDate() + (nr - startNr));
    const phase = phaseAm(datum);
    const season = getSeason(datum);
    const phasenSalz = phase ? Math.max(0, PHASE_ORDER.indexOf(phase.id)) : PHASE_ORDER.length;
    const zuletzt = new Set(verlauf.slice(-(MENUE_FENSTER - 1)).flat());
    const vortag = new Set(verlauf.at(-1) ?? []);
    const menue = MEAL_ORDER.flatMap((mealType, mealIndex) => {
      const kandidaten = poolAbTag(getRecipePool(phase?.id ?? null, season, mealType), nr, phasenSalz * MEAL_ORDER.length + mealIndex);
      const gericht =
        kandidaten.find((r) => !zuletzt.has(r)) ?? kandidaten.find((r) => !vortag.has(r)) ?? kandidaten[0];
      return gericht ? [gericht] : [];
    });
    verlauf.push(menue);
    if (nr >= startNr) ergebnis.push(menue);
  }
  return ergebnis;
}

/** Das Menue eines einzelnen Tages, im Zusammenhang der Tage davor (siehe `getMenues`). */
export function getTagesMenue(datum: Date, phaseAm: (datum: Date) => CyclePhase | null): Recipe[] {
  return getMenues(datum, 1, phaseAm)[0];
}

/** Aggregiert die Zutaten eines Satzes bereits ausgewählter Rezepte zu einer Einkaufsliste, angepasst an Ernährungsform, Portionsgröße und Sprache. */
export function getShoppingList(
  recipes: Recipe[],
  diet: DietType,
  scaleFactor: number,
  lang: Language = "de",
): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const recipe of recipes) {
    const translated = translateRecipe(recipe, lang);
    for (const ingredient of translated.ingredients) {
      const key = adaptIngredientName(ingredient, diet);
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(formatIngredient(ingredient, diet, scaleFactor));
    }
  }
  return list;
}

export function translateLifeStage(stage: LifeStage, lang: Language): LifeStage {
  if (lang === "de") return stage;
  return {
    ...stage,
    label: t(stage.label, lang),
    ageRange: t(stage.ageRange, lang),
  };
}

export function translatePhase(phase: CyclePhase, lang: Language): CyclePhase {
  if (lang === "de") return phase;
  return {
    ...phase,
    label: t(phase.label, lang),
    kurz: t(phase.kurz, lang),
    ernaehrungKurz: t(phase.ernaehrungKurz, lang),
    lebensmittel: phase.lebensmittel.map((s) => t(s, lang)),
  };
}

export function translateRecipe(recipe: Recipe, lang: Language): Recipe {
  if (lang === "de") return recipe;
  return {
    ...recipe,
    title: t(recipe.title, lang),
    vegetarianTitle: recipe.vegetarianTitle ? t(recipe.vegetarianTitle, lang) : undefined,
    veganTitle: recipe.veganTitle ? t(recipe.veganTitle, lang) : undefined,
    ingredients: recipe.ingredients.map((ing) => ({
      ...ing,
      name: t(ing.name, lang),
      unit: translateUnit(ing.unit, lang),
      vegetarianName: ing.vegetarianName ? t(ing.vegetarianName, lang) : undefined,
      veganName: ing.veganName ? t(ing.veganName, lang) : undefined,
      veganUnit: ing.veganUnit ? translateUnit(ing.veganUnit, lang) : undefined,
    })),
    steps: recipe.steps.map((s) => t(s, lang)),
  };
}

export function translateWorkout(workout: Workout, lang: Language): Workout {
  if (lang === "de") return workout;
  return {
    ...workout,
    title: t(workout.title, lang),
    exercises: workout.exercises.map((ex) => ({ ...ex, name: t(ex.name, lang), reps: t(ex.reps, lang) })),
  };
}
