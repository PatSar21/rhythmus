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
import { tagesnummer, waehleAusPool } from "./mealRotation";

export const LIFE_STAGES: LifeStage[] = [
  {
    id: "aufbau",
    label: "Aufbaujahre",
    ageRange: "ca. 15–29",
    tagline: "Knochendichte und Kraft aufbauen, solange das Fenster offen ist.",
    sport: [
      "Krafttraining 4x/Woche, Gewicht und Wiederholungen stetig steigern",
      "2x/Woche gezielt Stoßbelastung: Sprünge, Seilspringen, schwere Kniebeugen",
      "2x Zone-2-Cardio (30–40 Min) + optional 1x HIIT",
      "Schwerste Einheiten in die Follikelphase und Ovulation legen",
    ],
    ernaehrung: [
      "Kalorien mindestens auf Erhaltungsniveau, kein Dauer-Defizit",
      "Protein: 1,6–1,8 g pro kg Körpergewicht",
      "Kalzium: 1000 mg/Tag (Milchprodukte, angereicherte Pflanzendrinks, grünes Blattgemüse)",
      "Kohlenhydrate hoch an Trainingstagen",
    ],
    supplements: [
      "Vitamin D3, besonders Herbst/Winter",
      "Kreatin (Menge laut Herstellerangabe)",
      "Omega-3, falls wenig fetter Fisch",
      "Eisen nur bei nachgewiesenem Mangel",
    ],
    proteinPerKg: 1.7,
  },
  {
    id: "familie",
    label: "Kernjahre",
    ageRange: "ca. 28–40",
    tagline: "Wie die Aufbaujahre, plus Beckenboden- und Belastungsanpassung, falls Schwangerschaft oder Stillzeit ansteht.",
    sport: [
      "Ohne Kinderwunsch: wie Aufbaujahre, Volumen an Alltag anpassen",
      "Schwangerschaft: moderates Krafttraining, keine neuen Höchstlasten, Beckenboden Pflicht – mit Ärztin/Hebamme abstimmen",
      "Postpartum: erst Rückbildung, dann 6–12 Wochen Beckenboden-/Rumpfreha, danach schrittweiser Aufbau",
    ],
    ernaehrung: [
      "Ohne Schwangerschaft/Stillzeit: wie Aufbaujahre",
      "Schwangerschaft: ca. +300 kcal ab 2. Trimester, Folsäure, mehr Eisen, kein Alkohol",
      "Stillzeit: ca. +500 kcal, mehr Flüssigkeit, Folat/Eisen/DHA weiterführen",
    ],
    supplements: [
      "Kinderwunsch/Schwangerschaft: Folsäure, Jod, DHA – mit Ärztin abstimmen",
      "Kreatin & hochdosierte Supplements in Schwangerschaft pausieren",
      "Stillzeit: Vitamin D3, DHA, Jod fortführen",
    ],
    proteinPerKg: 1.7,
  },
  {
    id: "perimenopause",
    label: "Perimenopause",
    ageRange: "ca. 38–50",
    tagline: "Jetzt intensivieren statt kürzertreten – das schützt Muskeln und Knochen am wirksamsten.",
    sport: [
      "Krafttraining 4x/Woche, Gewichte eher steigern als reduzieren",
      "Fokus auf Grundübungen: Kniebeugen, Kreuzheben, Rudern, Drücken",
      "Stoßbelastung für Knochendichte beibehalten",
      "Deload-Wochen häufiger einplanen, Regeneration ernster nehmen",
    ],
    ernaehrung: [
      "Protein hoch: 1,8–2,0 g pro kg Körpergewicht",
      "Fokus auf Nährstoffdichte statt Kalorienreduktion",
      "Kalzium 1200 mg/Tag",
      "Ballaststoffe hoch für Blutzuckerstabilität",
    ],
    supplements: [
      "Vitamin D3 + K2",
      "Kreatin (Menge laut Herstellerangabe)",
      "Magnesium – trägt zur normalen Funktion des Nervensystems bei",
      "Omega-3, B-Vitamin-Komplex – tragen zur normalen psychischen Funktion bei",
    ],
    proteinPerKg: 1.9,
  },
  {
    id: "menopause",
    label: "Menopause & danach",
    ageRange: "50+",
    tagline: "Knochendichte und Herz-Kreislauf werden gleichrangig zur Priorität Nummer eins.",
    sport: [
      "Krafttraining 3–4x/Woche, schwer, große Muskelgruppen",
      "Stoßbelastung soweit gelenkgesund vertretbar",
      "Cardio hochfahren: 150 Min/Woche moderat + 2x Zone-2 lang",
      "Gleichgewichtstraining aktiv einbauen",
    ],
    ernaehrung: [
      "Protein sehr hoch: 1,8–2,2 g pro kg Körpergewicht",
      "Kalzium 1200–1500 mg/Tag",
      "Herzgesunde Fette priorisieren (Omega-3, Olivenöl)",
      "Nährstoffdichte pro Kalorie erhöhen, nicht nur weniger essen",
    ],
    supplements: [
      "Vitamin D3 + K2",
      "Kalzium, falls Ernährung nicht ausreicht",
      "Kreatin und Vitamin B12",
      "Hormonersatztherapie ist ärztliche Entscheidung, kein Supplement – als Thema mit der Gynäkologin ansprechen",
    ],
    proteinPerKg: 2.0,
  },
];

export const CYCLE_PHASES: CyclePhase[] = [
  {
    id: "menstruation",
    label: "Menstruation",
    color: "var(--color-phase-menstruation)",
    colorSoft: "var(--color-phase-menstruation-soft)",
    trainingFokus: "Leicht bis moderat: Mobility und leichtes Krafttraining",
    ernaehrungFokus: "Eisen, Magnesium, entzündungshemmend",
    intensityNote: "Gewicht und Sätze heute um ca. 20 % reduzieren – Fokus auf Technik statt Maximalkraft.",
    lebensmittel: [
      "Rotes Fleisch, Linsen, Kichererbsen, Spinat",
      "Dazu Vitamin C: Paprika, Zitrone, Orange",
      "Ingwer- und Kurkumatee",
      "Kürbiskerne, dunkle Schokolade (≥70 %)",
    ],
    meiden: ["Stark salzige, verarbeitete Lebensmittel", "Exzessiv Kaffee"],
  },
  {
    id: "follikel",
    label: "Follikelphase",
    color: "var(--color-phase-follikel)",
    colorSoft: "var(--color-phase-follikel-soft)",
    trainingFokus: "Hier die intensivsten Krafteinheiten und PR-Versuche",
    ernaehrungFokus: "Protein hoch, komplexe Kohlenhydrate",
    intensityNote: "Höchste Belastbarkeit im Zyklus – heute ist der beste Tag für schwere Sätze und mehr Gewicht.",
    lebensmittel: [
      "Vollkorn, Quinoa, Süßkartoffel",
      "Mageres Protein: Hähnchen, Fisch, Tofu",
      "Fermentiertes: Kimchi, Joghurt, Sauerkraut",
    ],
    meiden: [],
  },
  {
    id: "ovulation",
    label: "Ovulation",
    color: "var(--color-phase-ovulation)",
    colorSoft: "var(--color-phase-ovulation-soft)",
    trainingFokus: "Höchste Leistungsfähigkeit – HIIT, schwere Sätze",
    ernaehrungFokus: "Antioxidantien, viel Wasser",
    intensityNote: "Spitzenleistung rund um den Eisprung möglich – heute sind PR-Versuche und explosive Übungen gut geeignet.",
    lebensmittel: [
      "Beeren, Zitrusfrüchte",
      "Grünes Blattgemüse",
      "Nüsse und Kürbiskerne (Zink)",
    ],
    meiden: [],
  },
  {
    id: "luteal",
    label: "Lutealphase",
    color: "var(--color-phase-luteal)",
    colorSoft: "var(--color-phase-luteal-soft)",
    trainingFokus: "Volumen runter, Fokus auf Ausdauer und Technik",
    ernaehrungFokus: "Mehr Kalorien (+100–300 kcal), Kalzium, Vitamin B6",
    intensityNote: "Volumen und Gewicht heute etwas reduzieren – Fokus auf saubere Technik und Ausdauer statt Maximalkraft.",
    lebensmittel: [
      "Vollkornprodukte, Hülsenfrüchte",
      "Milchprodukte oder angereicherte Alternativen (Kalzium)",
      "Bananen (B6, Kalium)",
      "Kürbiskerne, Spinat (Magnesium)",
    ],
    meiden: ["Zu viel Salz, Alkohol, Koffein – verstärken PMS-Symptome"],
  },
];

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

/** Alle Gerichte, die zu dieser Phase, dieser Jahreszeit und dieser Mahlzeit passen. */
export function getRecipePool(phaseId: CyclePhaseId, season: Season, mealType: MealType): Recipe[] {
  return RECIPES.filter(
    (r) => r.mealType === mealType && r.phases.includes(phaseId) && r.seasons.includes(season),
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
    tagline: t(stage.tagline, lang),
    sport: stage.sport.map((s) => t(s, lang)),
    ernaehrung: stage.ernaehrung.map((s) => t(s, lang)),
    supplements: stage.supplements.map((s) => t(s, lang)),
  };
}

export function translatePhase(phase: CyclePhase, lang: Language): CyclePhase {
  if (lang === "de") return phase;
  return {
    ...phase,
    label: t(phase.label, lang),
    trainingFokus: t(phase.trainingFokus, lang),
    ernaehrungFokus: t(phase.ernaehrungFokus, lang),
    intensityNote: t(phase.intensityNote, lang),
    lebensmittel: phase.lebensmittel.map((s) => t(s, lang)),
    meiden: phase.meiden.map((s) => t(s, lang)),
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
