import { istBlutung } from "../lib/symptoms";
import type { Experiment, ExperimentEintrag } from "../lib/experimente";
import { createContext, useContext, useState, type ReactNode } from "react";
import { addDays } from "date-fns";
import { toLocalDateKey } from "../lib/cycle";
import { cancelAllReminders } from "../lib/notifications";
import { frageNachBewertung } from "../lib/rate";
import { setzeAbweichung, uebernimmBisherigeAuswahl } from "../lib/supplementList";
import type {
  UserProfile,
  EnergyCheckIn,
  CustomRecipe,
  CustomShoppingItem,
  PeriodLog,
  TrainingLogEntry,
  TrainingSet,
  SymptomLog,
  SymptomId,
  SupplementIntakeLog,
  CustomSupplement,
  SupplementOverride,
} from "../lib/types";

/** Lokale Sitzung — kein Konto, alle Daten bleiben auf diesem Gerät. */
export interface LocalSession {
  user: {
    email: string | null;
    created_at: string;
    identities?: { provider: string }[];
    user_metadata?: Record<string, unknown>;
  };
}

const EMPTY_PROFILE: UserProfile = {
  name: "",
  lifeStage: "aufbau",
  lastPeriodStart: toLocalDateKey(new Date()),
  cycleLength: 28,
  dietType: "omnivor",
  weightKg: 65,
  heightCm: 168,
  age: 30,
  targetWeightKg: 65,
  language: "de",
  trainingDaysPerWeek: 4,
  trainingIntensity: "moderat",
  customExercisesByDay: [[], [], [], [], [], [], []],
  customTitleByDay: ["", "", "", "", "", "", ""],
  remindEnergyCheckin: false,
  remindTrainingDay: false,
  remindSupplements: false,
  onboardingComplete: false,
};

interface AppStateValue {
  loading: boolean;
  session: LocalSession | null;
  profile: UserProfile;
  saveProfile: (profile: UserProfile) => Promise<void>;
  checkIns: EnergyCheckIn[];
  addCheckIn: (checkIn: EnergyCheckIn) => Promise<void>;
  todaysCheckIn: EnergyCheckIn | undefined;
  customRecipes: CustomRecipe[];
  addCustomRecipe: (recipe: Omit<CustomRecipe, "id">) => Promise<void>;
  deleteCustomRecipe: (id: string) => Promise<void>;
  customShoppingItems: CustomShoppingItem[];
  addCustomShoppingItem: (text: string) => Promise<void>;
  deleteCustomShoppingItem: (id: string) => Promise<void>;
  periodLogs: PeriodLog[];
  startPeriodToday: () => Promise<void>;
  endPeriodToday: () => Promise<void>;
  undoLastPeriodLog: () => Promise<void>;
  addPeriodLog: (startDate: string, endDate: string | null) => Promise<void>;
  updatePeriodLog: (id: string, updates: { startDate: string; endDate: string | null }) => Promise<void>;
  deletePeriodLog: (id: string) => Promise<void>;
  trainingLogs: TrainingLogEntry[];
  addTrainingSet: (date: string, exerciseName: string, set: TrainingSet) => Promise<void>;
  removeTrainingSet: (date: string, exerciseName: string, index: number) => Promise<void>;
  symptomLogs: SymptomLog[];
  toggleSymptom: (date: string, symptomId: SymptomId) => Promise<void>;
  supplementIntakeLogs: SupplementIntakeLog[];
  toggleSupplementIntake: (date: string, supplementId: string) => Promise<void>;
  /** Datumsschlüssel der Tage, an denen das Training abgehakt wurde. */
  completedWorkouts: string[];
  toggleWorkoutDone: (date: string) => Promise<void>;
  /** Abgehakte Uebungen je Tag (Handoff v4: Uebungsliste zum Abhaken). */
  doneExercises: Record<string, string[]>;
  toggleExerciseDone: (date: string, exerciseName: string) => void;
  /** Eigene Experimente (1.8.0), siehe lib/experimente. */
  experimente: Experiment[];
  experimentEintraege: ExperimentEintrag[];
  speichereExperiment: (e: Experiment) => void;
  loescheExperiment: (id: string) => void;
  setzeExperimentWert: (eintrag: ExperimentEintrag) => void;
  resetExercisesDone: (date: string) => void;
  customSupplements: CustomSupplement[];
  updateCustomSupplement: (id: string, patch: Partial<Omit<CustomSupplement, "id">>) => Promise<void>;
  supplementOverrides: SupplementOverride[];
  setSupplementOverride: (id: string, patch: Partial<Omit<SupplementOverride, "id">>) => Promise<void>;
  addCustomSupplement: (name: string, doseLabel?: string, note?: string) => Promise<void>;
  deleteCustomSupplement: (id: string) => Promise<void>;
  startLocalSession: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<{ error: string | null }>;
}

const AppStateContext = createContext<AppStateValue | null>(null);

const PREFIX = "rhythmus:";

const KEYS = {
  session: `${PREFIX}session`,
  profile: `${PREFIX}profile`,
  checkIns: `${PREFIX}checkIns`,
  customRecipes: `${PREFIX}customRecipes`,
  customShoppingItems: `${PREFIX}customShoppingItems`,
  periodLogs: `${PREFIX}periodLogs`,
  trainingLogs: `${PREFIX}trainingLogs`,
  symptomLogs: `${PREFIX}symptomLogs`,
  supplementIntakeLogs: `${PREFIX}supplementIntakeLogs`,
  customSupplements: `${PREFIX}customSupplements`,
  supplementOverrides: `${PREFIX}supplementOverrides`,
  /** Gesetzt, sobald die Abweichungen auf die Auswahl-Logik umgezogen sind. */
  supplementAuswahl: `${PREFIX}supplementAuswahl`,
  completedWorkouts: `${PREFIX}completedWorkouts`,
  doneExercises: `${PREFIX}doneExercises`,
  experimente: `${PREFIX}experimente`,
  experimentEintraege: `${PREFIX}experimentEintraege`,
} as const;

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Speicher voll oder blockiert — In-Memory-Zustand bleibt trotzdem konsistent.
  }
}

/**
 * Die Abweichungen an der Supplementliste, beim ersten Laden einmalig auf die
 * Auswahl-Logik umgezogen (siehe `uebernimmBisherigeAuswahl`). Laeuft auch
 * nach dem Einspielen einer alten Sicherung wieder: Die bringt den Merker
 * nicht mit.
 */
function readSupplementOverrides(): SupplementOverride[] {
  const gespeichert = readStored<SupplementOverride[]>(KEYS.supplementOverrides, []);
  if (readStored(KEYS.supplementAuswahl, false)) return gespeichert;
  const umgezogen = uebernimmBisherigeAuswahl(
    gespeichert,
    readStored<SupplementIntakeLog[]>(KEYS.supplementIntakeLogs, []),
  );
  writeStored(KEYS.supplementOverrides, umgezogen);
  writeStored(KEYS.supplementAuswahl, true);
  return umgezogen;
}

function readSession(): LocalSession | null {
  const startedAt = readStored<string | null>(KEYS.session, null);
  if (!startedAt) return null;
  return { user: { email: null, created_at: startedAt, identities: [{ provider: "local" }] } };
}

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LocalSession | null>(() => readSession());
  const [profile, setProfileState] = useState<UserProfile>(() =>
    readSession() ? { ...EMPTY_PROFILE, ...readStored<Partial<UserProfile>>(KEYS.profile, {}) } : EMPTY_PROFILE,
  );
  const [checkIns, setCheckIns] = useState<EnergyCheckIn[]>(() => readStored(KEYS.checkIns, []));
  const [customRecipes, setCustomRecipes] = useState<CustomRecipe[]>(() => readStored(KEYS.customRecipes, []));
  const [customShoppingItems, setCustomShoppingItems] = useState<CustomShoppingItem[]>(() =>
    readStored(KEYS.customShoppingItems, []),
  );
  const [periodLogs, setPeriodLogs] = useState<PeriodLog[]>(() => readStored(KEYS.periodLogs, []));
  const [trainingLogs, setTrainingLogs] = useState<TrainingLogEntry[]>(() => readStored(KEYS.trainingLogs, []));
  const [symptomLogs, setSymptomLogs] = useState<SymptomLog[]>(() => readStored(KEYS.symptomLogs, []));
  const [supplementIntakeLogs, setSupplementIntakeLogs] = useState<SupplementIntakeLog[]>(() =>
    readStored(KEYS.supplementIntakeLogs, []),
  );
  const [customSupplements, setCustomSupplements] = useState<CustomSupplement[]>(() =>
    readStored(KEYS.customSupplements, []),
  );
  const [supplementOverrides, setSupplementOverrides] = useState<SupplementOverride[]>(() =>
    readSupplementOverrides(),
  );
  const [completedWorkouts, setCompletedWorkouts] = useState<string[]>(() => readStored(KEYS.completedWorkouts, []));
  const [doneExercises, setDoneExercises] = useState<Record<string, string[]>>(() => readStored(KEYS.doneExercises, {}));
  const [experimente, setExperimente] = useState<Experiment[]>(() => readStored(KEYS.experimente, []));
  const [experimentEintraege, setExperimentEintraege] = useState<ExperimentEintrag[]>(() => readStored(KEYS.experimentEintraege, []));

  function speichereExperiment(e: Experiment) {
    setExperimente((prev) => {
      const next = [...prev.filter((x) => x.id !== e.id), e];
      writeStored(KEYS.experimente, next);
      return next;
    });
  }

  function loescheExperiment(id: string) {
    setExperimente((prev) => {
      const next = prev.filter((x) => x.id !== id);
      writeStored(KEYS.experimente, next);
      return next;
    });
    setExperimentEintraege((prev) => {
      const next = prev.filter((x) => x.experimentId !== id);
      writeStored(KEYS.experimentEintraege, next);
      return next;
    });
  }

  function setzeExperimentWert(eintrag: ExperimentEintrag) {
    setExperimentEintraege((prev) => {
      const next = [...prev.filter((x) => !(x.experimentId === eintrag.experimentId && x.date === eintrag.date)), eintrag];
      writeStored(KEYS.experimentEintraege, next);
      return next;
    });
  }

  async function saveProfile(next: UserProfile) {
    setProfileState(next);
    // Vor dem Start (Willkommensseite) nur In-Memory — persistiert wird erst mit aktiver Sitzung.
    if (!session) return;
    writeStored(KEYS.profile, next);
  }

  async function addCheckIn(checkIn: EnergyCheckIn) {
    setCheckIns((prev) => {
      const next = [...prev.filter((c) => c.date !== checkIn.date), checkIn];
      writeStored(KEYS.checkIns, next);
      return next;
    });
  }

  async function addCustomRecipe(recipe: Omit<CustomRecipe, "id">) {
    setCustomRecipes((prev) => {
      const next = [...prev, { ...recipe, id: newId() }];
      writeStored(KEYS.customRecipes, next);
      return next;
    });
  }

  async function deleteCustomRecipe(id: string) {
    setCustomRecipes((prev) => {
      const next = prev.filter((r) => r.id !== id);
      writeStored(KEYS.customRecipes, next);
      return next;
    });
  }

  async function addCustomShoppingItem(text: string) {
    setCustomShoppingItems((prev) => {
      const next = [...prev, { id: newId(), text }];
      writeStored(KEYS.customShoppingItems, next);
      return next;
    });
  }

  async function deleteCustomShoppingItem(id: string) {
    setCustomShoppingItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      writeStored(KEYS.customShoppingItems, next);
      return next;
    });
  }

  async function startPeriodToday() {
    const today = toLocalDateKey(new Date());
    setPeriodLogs((prev) => {
      const active = prev.find((l) => !l.endDate);
      if (active?.startDate === today) return prev;
      let next = prev;
      if (active) {
        const dayBefore = toLocalDateKey(addDays(new Date(), -1));
        next = next.map((l) => (l.id === active.id ? { ...l, endDate: dayBefore } : l));
      }
      next = [...next, { id: newId(), startDate: today, endDate: null }];
      writeStored(KEYS.periodLogs, next);
      return next;
    });
  }

  async function endPeriodToday() {
    const today = toLocalDateKey(new Date());
    setPeriodLogs((prev) => {
      const active = prev.find((l) => !l.endDate);
      if (!active) return prev;
      const next = prev.map((l) => (l.id === active.id ? { ...l, endDate: today } : l));
      writeStored(KEYS.periodLogs, next);
      return next;
    });
  }

  async function undoLastPeriodLog() {
    setPeriodLogs((prev) => {
      const sorted = [...prev].sort((a, b) => a.startDate.localeCompare(b.startDate));
      const last = sorted[sorted.length - 1];
      if (!last) return prev;
      const next = prev.filter((l) => l.id !== last.id);
      writeStored(KEYS.periodLogs, next);
      return next;
    });
  }

  async function addPeriodLog(startDate: string, endDate: string | null) {
    setPeriodLogs((prev) => {
      const next = [...prev, { id: newId(), startDate, endDate }];
      writeStored(KEYS.periodLogs, next);
      return next;
    });
  }

  async function updatePeriodLog(id: string, updates: { startDate: string; endDate: string | null }) {
    setPeriodLogs((prev) => {
      const next = prev.map((l) =>
        l.id === id ? { ...l, startDate: updates.startDate, endDate: updates.endDate } : l,
      );
      writeStored(KEYS.periodLogs, next);
      return next;
    });
  }

  async function deletePeriodLog(id: string) {
    setPeriodLogs((prev) => {
      const next = prev.filter((l) => l.id !== id);
      writeStored(KEYS.periodLogs, next);
      return next;
    });
  }

  async function addTrainingSet(date: string, exerciseName: string, set: TrainingSet) {
    setTrainingLogs((prev) => {
      const existing = prev.find((l) => l.date === date && l.exerciseName === exerciseName);
      const newSets = [...(existing?.sets ?? []), set];
      const withoutEntry = prev.filter((l) => !(l.date === date && l.exerciseName === exerciseName));
      const next = [...withoutEntry, { date, exerciseName, sets: newSets }];
      writeStored(KEYS.trainingLogs, next);
      return next;
    });
  }

  async function removeTrainingSet(date: string, exerciseName: string, index: number) {
    setTrainingLogs((prev) => {
      const existing = prev.find((l) => l.date === date && l.exerciseName === exerciseName);
      if (!existing) return prev;
      const newSets = existing.sets.filter((_, i) => i !== index);
      const next = prev.map((l) => (l.date === date && l.exerciseName === exerciseName ? { ...l, sets: newSets } : l));
      writeStored(KEYS.trainingLogs, next);
      return next;
    });
  }

  async function toggleSymptom(date: string, symptomId: SymptomId) {
    setSymptomLogs((prev) => {
      const existing = prev.find((l) => l.date === date);
      const has = existing?.symptoms.includes(symptomId) ?? false;
      // Blutungsstaerke gibt es pro Tag nur einmal: eine neue ersetzt die alte.
      const newSymptoms = has
        ? existing!.symptoms.filter((s) => s !== symptomId)
        : [...(existing?.symptoms ?? []).filter((s) => !(istBlutung(symptomId) && istBlutung(s))), symptomId];
      const withoutEntry = prev.filter((l) => l.date !== date);
      const next = [...withoutEntry, { date, symptoms: newSymptoms }];
      writeStored(KEYS.symptomLogs, next);
      return next;
    });
  }

  async function toggleSupplementIntake(date: string, supplementId: string) {
    setSupplementIntakeLogs((prev) => {
      const existing = prev.find((l) => l.date === date);
      const has = existing?.takenIds.includes(supplementId) ?? false;
      const newTakenIds = has
        ? existing!.takenIds.filter((id) => id !== supplementId)
        : [...(existing?.takenIds ?? []), supplementId];
      const withoutEntry = prev.filter((l) => l.date !== date);
      const next = [...withoutEntry, { date, takenIds: newTakenIds }];
      writeStored(KEYS.supplementIntakeLogs, next);
      return next;
    });
  }

  function toggleExerciseDone(date: string, exerciseName: string) {
    setDoneExercises((prev) => {
      const tag = prev[date] ?? [];
      const nextTag = tag.includes(exerciseName) ? tag.filter((n) => n !== exerciseName) : [...tag, exerciseName];
      // Nur die letzten 60 Tage behalten; aeltere Haekchen braucht niemand mehr,
      // gezaehlt wird die Woche ueber `completedWorkouts`.
      const grenze = new Date();
      grenze.setDate(grenze.getDate() - 60);
      const grenzKey = grenze.toISOString().slice(0, 10);
      const next: Record<string, string[]> = {};
      for (const [k, v] of Object.entries({ ...prev, [date]: nextTag })) if (k >= grenzKey && v.length) next[k] = v;
      writeStored(KEYS.doneExercises, next);
      return next;
    });
  }

  function resetExercisesDone(date: string) {
    setDoneExercises((prev) => {
      if (!prev[date]) return prev;
      const next = { ...prev };
      delete next[date];
      writeStored(KEYS.doneExercises, next);
      return next;
    });
  }

  async function toggleWorkoutDone(date: string) {
    setCompletedWorkouts((prev) => {
      const abgehakt = !prev.includes(date);
      const next = abgehakt ? [...prev, date] : prev.filter((d) => d !== date);
      writeStored(KEYS.completedWorkouts, next);
      // Der Moment, in dem jemand ein Training abhakt, ist der beste im ganzen
      // Ablauf, um nach einer Bewertung zu fragen — etwas ist gerade gelungen.
      // Beim Abwaehlen ausdruecklich nicht. Die Funktion prueft selbst, ob die
      // App lange genug benutzt wird, und fragt hoechstens einmal.
      if (abgehakt) void frageNachBewertung({
        startedAt: session?.user.created_at,
        abgehakteTrainings: next.length,
        eingetragenePerioden: periodLogs.length,
      });
      return next;
    });
  }

  async function addCustomSupplement(name: string, doseLabel?: string, note?: string) {
    setCustomSupplements((prev) => {
      const next = [...prev, { id: newId(), name, doseLabel, note }];
      writeStored(KEYS.customSupplements, next);
      return next;
    });
  }

  async function updateCustomSupplement(id: string, patch: Partial<Omit<CustomSupplement, "id">>) {
    setCustomSupplements((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...patch } : s));
      writeStored(KEYS.customSupplements, next);
      return next;
    });
  }

  /**
   * Eine Abweichung an einem vorgegebenen Listeneintrag.
   *
   * `setzeAbweichung` wirft Eintraege weg, an denen nichts mehr abweicht —
   * sonst wuechse die Liste bei jedem Antippen, und eine spaetere Aenderung an
   * der Vorgabe kaeme nie mehr bei der Nutzerin an.
   */
  async function setSupplementOverride(id: string, patch: Partial<Omit<SupplementOverride, "id">>) {
    setSupplementOverrides((prev) => {
      const next = setzeAbweichung(prev, id, patch);
      writeStored(KEYS.supplementOverrides, next);
      return next;
    });
  }

  async function deleteCustomSupplement(id: string) {
    setCustomSupplements((prev) => {
      const next = prev.filter((s) => s.id !== id);
      writeStored(KEYS.customSupplements, next);
      return next;
    });
  }

  async function startLocalSession() {
    const startedAt = new Date().toISOString();
    writeStored(KEYS.session, startedAt);
    setSession({ user: { email: null, created_at: startedAt, identities: [{ provider: "local" }] } });
    // Auf der Willkommensseite gewählte Sprache übernehmen, sofern kein gespeichertes Profil sie überschreibt.
    setProfileState((cur) => ({
      ...EMPTY_PROFILE,
      language: cur.language,
      ...readStored<Partial<UserProfile>>(KEYS.profile, {}),
    }));
    setCheckIns(readStored(KEYS.checkIns, []));
    setCustomRecipes(readStored(KEYS.customRecipes, []));
    setCustomShoppingItems(readStored(KEYS.customShoppingItems, []));
    setPeriodLogs(readStored(KEYS.periodLogs, []));
    setTrainingLogs(readStored(KEYS.trainingLogs, []));
    setSymptomLogs(readStored(KEYS.symptomLogs, []));
    setSupplementIntakeLogs(readStored(KEYS.supplementIntakeLogs, []));
    setCustomSupplements(readStored(KEYS.customSupplements, []));
    setSupplementOverrides(readSupplementOverrides());
    setCompletedWorkouts(readStored(KEYS.completedWorkouts, []));
    setDoneExercises(readStored(KEYS.doneExercises, {}));
    setExperimente(readStored(KEYS.experimente, []));
    setExperimentEintraege(readStored(KEYS.experimentEintraege, []));
  }

  async function signOut() {
    // Sperrt die App zurück auf die Willkommensseite; die Daten bleiben auf dem Gerät erhalten.
    localStorage.removeItem(KEYS.session);
    setSession(null);
    setProfileState(EMPTY_PROFILE);
  }

  async function deleteAccount() {
    // Zuerst die geplanten Benachrichtigungen zuruecknehmen: Sonst meldet sich
    // eine App weiter, deren Daten die Nutzerin gerade geloescht hat.
    await cancelAllReminders();
    for (const key of Object.values(KEYS)) localStorage.removeItem(key);
    setSession(null);
    setProfileState(EMPTY_PROFILE);
    setCheckIns([]);
    setCustomRecipes([]);
    setCustomShoppingItems([]);
    setPeriodLogs([]);
    setTrainingLogs([]);
    setSymptomLogs([]);
    setSupplementIntakeLogs([]);
    setCustomSupplements([]);
    setSupplementOverrides([]);
    setCompletedWorkouts([]);
    setDoneExercises({});
    setExperimente([]);
    setExperimentEintraege([]);
    return { error: null };
  }

  const today = toLocalDateKey(new Date());
  const todaysCheckIn = checkIns.find((c) => c.date === today);

  return (
    <AppStateContext.Provider
      value={{
        loading: false,
        session,
        profile,
        saveProfile,
        checkIns,
        addCheckIn,
        todaysCheckIn,
        customRecipes,
        addCustomRecipe,
        deleteCustomRecipe,
        customShoppingItems,
        addCustomShoppingItem,
        deleteCustomShoppingItem,
        periodLogs,
        startPeriodToday,
        endPeriodToday,
        undoLastPeriodLog,
        addPeriodLog,
        updatePeriodLog,
        deletePeriodLog,
        trainingLogs,
        addTrainingSet,
        removeTrainingSet,
        symptomLogs,
        toggleSymptom,
        supplementIntakeLogs,
        toggleSupplementIntake,
        completedWorkouts,
        toggleWorkoutDone,
        doneExercises,
        toggleExerciseDone,
        resetExercisesDone,
        experimente,
        experimentEintraege,
        speichereExperiment,
        loescheExperiment,
        setzeExperimentWert,
        customSupplements,
        updateCustomSupplement,
        supplementOverrides,
        setSupplementOverride,
        addCustomSupplement,
        deleteCustomSupplement,
        startLocalSession,
        signOut,
        deleteAccount,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
