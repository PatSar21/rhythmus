export type LifeStageId = "aufbau" | "familie" | "perimenopause" | "menopause";

export type CyclePhaseId = "menstruation" | "follikel" | "ovulation" | "luteal";

export type DietType = "omnivor" | "vegetarisch" | "vegan";

export type Language = "de" | "en" | "es";

export type TrainingIntensity = "leicht" | "moderat" | "intensiv";

/** Die drei Erinnerungen, die die Nutzerin einzeln an- und abschalten kann. */
export type ReminderKey = "remindEnergyCheckin" | "remindTrainingDay" | "remindSupplements";

export interface LifeStage {
  id: LifeStageId;
  label: string;
  ageRange: string;
  // Beschreibung, Bewegung, Ernährung und Nährstoffe stehen seit 1.6.0 mit
  // Quellen in `lib/lebensphasenFakten.ts`; das Proteinziel rechnet nach DGE.
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
}

export interface Workout {
  title: string;
  exercises: Exercise[];
}

export interface Ingredient {
  name: string;
  /** Basismenge für eine Referenzperson (~70 kg, ~2000 kcal/Tag). 0 = wird nicht skaliert (z. B. "nach Geschmack"). */
  amount: number;
  unit: string;
  vegetarianName?: string;
  veganName?: string;
  /** Nur nötig, wenn sich mit der veganen Zutat auch Menge/Einheit ändert (z. B. Eier → Seidentofu in Gramm). */
  veganAmount?: number;
  veganUnit?: string;
}

export type MealType = "fruehstueck" | "mittag" | "abendessen";

/**
 * Meteorologische Jahreszeit — bestimmt, welche Rezepte angeboten werden.
 *
 * Vorher waren es nur zwei Halbjahre (Apr–Sep, Okt–Mär). Damit lag der halbe
 * September bei den Sommergerichten und der halbe März bei den Wintergerichten,
 * und Kürbis, Spargel oder Feldsalat hatten gar keine eigene Zeit.
 */
export type Season = "fruehling" | "sommer" | "herbst" | "winter";

export interface Recipe {
  title: string;
  mealType: MealType;
  /**
   * Zyklusphasen, zu deren Ernährungsschwerpunkt das Gericht passt. Ein Gericht darf zu
   * mehreren gehören — Linsen mit Vitamin-C-Quelle taugen für die Menstruation (Eisen)
   * genauso wie für die Lutealphase (komplexe Kohlenhydrate, Magnesium).
   */
  phases: CyclePhaseId[];
  /** Jahreszeiten, in denen die Hauptzutaten hier Saison haben. */
  seasons: Season[];
  /** Anteil am Tageskalorienziel, mit dem diese Mahlzeit skaliert wird (z. B. 0.3 = 30 %). */
  calorieShare: number;
  vegetarianTitle?: string;
  veganTitle?: string;
  ingredients: Ingredient[];
  steps: string[];
}

export interface CyclePhase {
  id: CyclePhaseId;
  label: string;
  color: string;
  colorSoft: string;
  /** Ein Satz, was im Körper passiert – ohne Anweisung. Ausführlich in `lib/phaseFakten.ts`. */
  kurz: string;
  /** Die Ernährungslage in einer Zeile, deckungsgleich mit `phaseFakten`. */
  ernaehrungKurz: string;
  /** Nur wo belegt (Menstruation: Eisen). Leer heißt: keine Phasenregel. */
  lebensmittel: string[];
}

export interface UserProfile {
  name: string;
  lifeStage: LifeStageId;
  lastPeriodStart: string; // ISO date
  cycleLength: number;
  /** Periodendauer in Tagen (2–10), Startwert bis zur eigenen Historie. Aeltere Profile haben ihn nicht: dann 5. */
  periodLength?: number;
  /**
   * Gesetzt, wenn sie angibt, keine Periode (mehr) zu haben: nach der
   * Menopause, nach einer Gebaermutterentfernung, unter Verhuetung ohne
   * Blutung. Der Wert ist das Datum der Angabe, damit sich spaeter eintragene
   * Blutungen davon unterscheiden lassen (siehe `lib/ohnePeriode.ts`).
   * Fehlt er, gilt die Zyklusrechnung wie bisher.
   */
  ohnePeriodeSeit?: string;
  dietType: DietType;
  weightKg: number;
  heightCm: number;
  age: number;
  targetWeightKg: number;
  language: Language;
  /** Echte Trainingstage pro Woche — treibt die automatische Kalorienbedarfsberechnung. */
  trainingDaysPerWeek: number;
  trainingIntensity: TrainingIntensity;
  /**
   * Eigene Übungsliste pro Wochentag (Mo–So, Index 0–6). Ein leeres Array an Index i bedeutet
   * "Standardplan für diesen Tag"; sonst ersetzt die hinterlegte Liste die generischen
   * Kraft-/Cardio-/Ruhetag-Übungen für genau diesen Tag.
   */
  customExercisesByDay: Exercise[][];
  /** Eigene Überschrift pro Wochentag (z. B. "Yoga"), nur wirksam wenn customExercisesByDay an dem Tag gesetzt ist. Leer = "Eigenes Training". */
  customTitleByDay: string[];
  /**
   * Erinnerungen, die die Nutzerin selbst per Schalter aktiviert. Sie erscheinen
   * als Hinweis auf der Startseite und werden in der nativen App zusätzlich als
   * Benachrichtigung geplant (siehe `lib/reminderPlan`).
   */
  remindEnergyCheckin: boolean;
  remindTrainingDay: boolean;
  remindSupplements: boolean;
  /**
   * Uhrzeit je Erinnerung im Format "HH:MM". Fehlt der Eintrag — und in jeder
   * Installation, die vor dieser Version angelegt wurde, fehlt er —, gilt
   * `REMINDER_DEFAULT_TIME`. Deshalb optional: Der gespeicherte Stand älterer
   * Installationen bleibt gültig, ohne Wanderung des Datenbestands.
   */
  reminderTimes?: Partial<Record<ReminderKey, string>>;
  onboardingComplete: boolean;
}

export interface EnergyCheckIn {
  date: string; // ISO date, one per day
  level: "niedrig" | "ok" | "gut";
}

/** Selbst angelegtes Wunschgericht der Nutzerin — unabhängig vom automatischen Phasen-/Saison-Rezeptpool. */
export interface CustomRecipe {
  id: string;
  mealType: MealType;
  title: string;
  /** Freitext, eine Zutat pro Zeile. */
  ingredients: string;
  /** Freitext, ein Zubereitungsschritt pro Zeile. */
  steps: string;
}

/** Frei von der Nutzerin ergänzter Posten auf der Einkaufsliste (z. B. Dinge, die keine Rezeptzutat sind). */
export interface CustomShoppingItem {
  id: string;
  text: string;
}

/** Ein geloggter Periodenzeitraum. `endDate` ist null, solange die Periode noch läuft. */
export interface PeriodLog {
  id: string;
  startDate: string; // ISO date
  endDate: string | null; // ISO date
}

export interface TrainingSet {
  /** kg, 0 = ohne Zusatzgewicht. */
  weight: number;
  reps: number;
}

/** Tatsächlich absolvierte Sätze einer Übung an einem Tag — unabhängig vom vorgeschlagenen Trainingsplan. */
export interface TrainingLogEntry {
  date: string; // ISO date
  exerciseName: string;
  sets: TrainingSet[];
}

export type SymptomId =
  | "kopfschmerz"
  | "muedigkeit"
  | "kraempfe"
  | "heisshunger"
  | "gute_laune"
  // Seit dem Umbau auf das Handoff v4: mehr Koerper- und Stimmungssymptome und
  // die Blutungsstaerke (eine pro Tag), die der Zyklusbericht auswertet.
  | "rueckenschmerz"
  | "brustspannen"
  | "blaehbauch"
  | "unreine_haut"
  | "gereizt"
  | "niedergeschlagen"
  | "aengstlich"
  | "blutung_schmier"
  | "blutung_leicht"
  | "blutung_mittel"
  | "blutung_stark"
  // Seit dem Perimenopause-Modus: Anzeichen, die der NHS für die Wechseljahre
  // nennt. Sichtbar in den Lebensphasen Perimenopause und Menopause.
  | "hitzewallung"
  | "nachtschweiss"
  | "schlafprobleme"
  | "herzklopfen"
  | "gelenkschmerzen"
  | "konzentration";

/** An einem Tag angekreuzte Symptome/Stimmungen — freiwillig, unabhängig vom Energie-Check-in. */
export interface SymptomLog {
  date: string; // ISO date
  symptoms: SymptomId[];
}

/** An einem Tag als "genommen" markierte Supplemente — IDs aus SUPPLEMENTS oder eigene CustomSupplement-IDs. */
export interface SupplementIntakeLog {
  date: string; // ISO date
  takenIds: string[];
}

/**
 * Ein von der Nutzerin selbst angelegter Eintrag in der Supplementliste.
 *
 * Hatte frueher nur einen Namen. Dosierung und Notiz kamen dazu, weil ohne sie
 * jeder eigene Eintrag weniger aussagte als die vorgegebenen — und die Liste
 * soll ihr gehoeren, nicht uns.
 */
export interface CustomSupplement {
  id: string;
  name: string;
  /** Eigene Dosierung, etwa "300 mg abends". */
  doseLabel?: string;
  /** Freie Notiz, etwa woher die Empfehlung stammt. */
  note?: string;
}

/**
 * Was die Nutzerin an einem vorgegebenen Listeneintrag geaendert hat.
 *
 * Die Vorgabe selbst bleibt unangetastet: Sie stammt aus dem Blueprint-Protokoll
 * und ist als solche gekennzeichnet. Ueberschrieben wird nur die Anzeige, und
 * die App zeigt beides nebeneinander — sonst liesse sich spaeter nicht mehr
 * sagen, welche Menge aus dem Protokoll kommt und welche von ihr.
 */
export interface SupplementOverride {
  /** `id` aus `SUPPLEMENTS`. */
  id: string;
  /** Eigene Dosierung. Leer heisst: die vorgegebene gilt. */
  doseLabel?: string;
  /** Eigene Notiz. */
  note?: string;
  /** Steht auf ihrer Liste. Ohne diese Angabe bleibt die Vorgabe im Katalog. */
  adopted?: boolean;
  /**
   * Frueher: ausgeblendet. Wird nur noch beim einmaligen Umzug gelesen
   * (`uebernimmBisherigeAuswahl`) und danach nicht mehr geschrieben.
   */
  hidden?: boolean;
}
