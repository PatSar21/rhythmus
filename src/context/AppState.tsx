import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { addDays } from "date-fns";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import { toLocalDateKey } from "../lib/cycle";
import type {
  UserProfile,
  EnergyCheckIn,
  LifeStageId,
  DietType,
  Language,
  TrainingIntensity,
  CustomRecipe,
  CustomShoppingItem,
  MealType,
  PeriodLog,
  TrainingLogEntry,
  TrainingSet,
} from "../lib/types";

const EMPTY_PROFILE: UserProfile = {
  name: "",
  lifeStage: "aufbau",
  lastPeriodStart: new Date().toISOString().slice(0, 10),
  cycleLength: 28,
  dietType: "omnivor",
  weightKg: 65,
  heightCm: 168,
  age: 30,
  targetWeightKg: 65,
  language: "de",
  trainingDaysPerWeek: 4,
  trainingIntensity: "moderat",
  customSport: "",
  remindEnergyCheckin: false,
  remindTrainingDay: false,
  remindSupplements: false,
  onboardingComplete: false,
};

interface AppStateValue {
  loading: boolean;
  session: Session | null;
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
  trainingLogs: TrainingLogEntry[];
  addTrainingSet: (date: string, exerciseName: string, set: TrainingSet) => Promise<void>;
  removeTrainingSet: (date: string, exerciseName: string, index: number) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  resendConfirmation: (email: string) => Promise<{ error: string | null }>;
  linkEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<{ error: string | null }>;
}

const AppStateContext = createContext<AppStateValue | null>(null);

interface ProfileRow {
  id: string;
  name: string | null;
  life_stage: LifeStageId;
  last_period_start: string;
  cycle_length: number;
  diet_type: DietType | null;
  weight_kg: number | null;
  height_cm: number | null;
  age: number | null;
  target_weight_kg: number | null;
  language: Language | null;
  training_days_per_week: number | null;
  training_intensity: TrainingIntensity | null;
  custom_sport: string | null;
  remind_energy_checkin: boolean | null;
  remind_training_day: boolean | null;
  remind_supplements: boolean | null;
  onboarding_complete: boolean;
}

interface CustomRecipeRow {
  id: string;
  meal_type: MealType;
  title: string;
  ingredients: string;
  steps: string;
}

function rowToCustomRecipe(row: CustomRecipeRow): CustomRecipe {
  return { id: row.id, mealType: row.meal_type, title: row.title, ingredients: row.ingredients, steps: row.steps };
}

interface CustomShoppingItemRow {
  id: string;
  text: string;
}

interface PeriodLogRow {
  id: string;
  start_date: string;
  end_date: string | null;
}

function rowToPeriodLog(row: PeriodLogRow): PeriodLog {
  return { id: row.id, startDate: row.start_date, endDate: row.end_date };
}

interface TrainingLogRow {
  date: string;
  exercise_name: string;
  sets: TrainingSet[];
}

function rowToTrainingLog(row: TrainingLogRow): TrainingLogEntry {
  return { date: row.date, exerciseName: row.exercise_name, sets: row.sets };
}

function rowToProfile(row: ProfileRow): UserProfile {
  return {
    name: row.name ?? "",
    lifeStage: row.life_stage,
    lastPeriodStart: row.last_period_start,
    cycleLength: row.cycle_length,
    dietType: row.diet_type ?? EMPTY_PROFILE.dietType,
    weightKg: row.weight_kg ?? EMPTY_PROFILE.weightKg,
    heightCm: row.height_cm ?? EMPTY_PROFILE.heightCm,
    age: row.age ?? EMPTY_PROFILE.age,
    targetWeightKg: row.target_weight_kg ?? EMPTY_PROFILE.targetWeightKg,
    language: row.language ?? EMPTY_PROFILE.language,
    trainingDaysPerWeek: row.training_days_per_week ?? EMPTY_PROFILE.trainingDaysPerWeek,
    trainingIntensity: row.training_intensity ?? EMPTY_PROFILE.trainingIntensity,
    customSport: row.custom_sport ?? EMPTY_PROFILE.customSport,
    remindEnergyCheckin: row.remind_energy_checkin ?? EMPTY_PROFILE.remindEnergyCheckin,
    remindTrainingDay: row.remind_training_day ?? EMPTY_PROFILE.remindTrainingDay,
    remindSupplements: row.remind_supplements ?? EMPTY_PROFILE.remindSupplements,
    onboardingComplete: row.onboarding_complete,
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfileState] = useState<UserProfile>(EMPTY_PROFILE);
  const [checkIns, setCheckIns] = useState<EnergyCheckIn[]>([]);
  const [customRecipes, setCustomRecipes] = useState<CustomRecipe[]>([]);
  const [customShoppingItems, setCustomShoppingItems] = useState<CustomShoppingItem[]>([]);
  const [periodLogs, setPeriodLogs] = useState<PeriodLog[]>([]);
  const [trainingLogs, setTrainingLogs] = useState<TrainingLogEntry[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setProfileState(EMPTY_PROFILE);
      setCheckIns([]);
      setCustomRecipes([]);
      setCustomShoppingItems([]);
      setPeriodLogs([]);
      setTrainingLogs([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    async function load() {
      const [
        { data: profileRow },
        { data: checkinRows },
        { data: recipeRows },
        { data: itemRows },
        { data: periodRows },
        { data: trainingRows },
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", session!.user.id).maybeSingle(),
        supabase.from("energy_checkins").select("date, level").eq("user_id", session!.user.id),
        supabase
          .from("custom_recipes")
          .select("id, meal_type, title, ingredients, steps")
          .eq("user_id", session!.user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("custom_shopping_items")
          .select("id, text")
          .eq("user_id", session!.user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("period_logs")
          .select("id, start_date, end_date")
          .eq("user_id", session!.user.id)
          .order("start_date", { ascending: true }),
        supabase.from("training_logs").select("date, exercise_name, sets").eq("user_id", session!.user.id),
      ]);

      if (cancelled) return;

      if (profileRow) {
        setProfileState(rowToProfile(profileRow as ProfileRow));
      } else {
        const fullName = (session!.user.user_metadata?.full_name as string | undefined) ?? "";
        setProfileState({ ...EMPTY_PROFILE, name: fullName.split(" ")[0] ?? "" });
      }
      setCheckIns((checkinRows as EnergyCheckIn[]) ?? []);
      setCustomRecipes(((recipeRows as CustomRecipeRow[]) ?? []).map(rowToCustomRecipe));
      setCustomShoppingItems((itemRows as CustomShoppingItemRow[]) ?? []);
      setPeriodLogs(((periodRows as PeriodLogRow[]) ?? []).map(rowToPeriodLog));
      setTrainingLogs(((trainingRows as TrainingLogRow[]) ?? []).map(rowToTrainingLog));
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session]);

  async function saveProfile(next: UserProfile) {
    setProfileState(next);
    if (!session) return;
    await supabase.from("profiles").upsert({
      id: session.user.id,
      name: next.name,
      life_stage: next.lifeStage,
      last_period_start: next.lastPeriodStart,
      cycle_length: next.cycleLength,
      diet_type: next.dietType,
      weight_kg: next.weightKg,
      height_cm: next.heightCm,
      age: next.age,
      target_weight_kg: next.targetWeightKg,
      language: next.language,
      training_days_per_week: next.trainingDaysPerWeek,
      training_intensity: next.trainingIntensity,
      custom_sport: next.customSport,
      remind_energy_checkin: next.remindEnergyCheckin,
      remind_training_day: next.remindTrainingDay,
      remind_supplements: next.remindSupplements,
      onboarding_complete: next.onboardingComplete,
    });
  }

  async function addCheckIn(checkIn: EnergyCheckIn) {
    setCheckIns((prev) => [...prev.filter((c) => c.date !== checkIn.date), checkIn]);
    if (!session) return;
    await supabase
      .from("energy_checkins")
      .upsert(
        { user_id: session.user.id, date: checkIn.date, level: checkIn.level },
        { onConflict: "user_id,date" },
      );
  }

  async function addCustomRecipe(recipe: Omit<CustomRecipe, "id">) {
    if (!session) return;
    const { data } = await supabase
      .from("custom_recipes")
      .insert({
        user_id: session.user.id,
        meal_type: recipe.mealType,
        title: recipe.title,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
      })
      .select("id, meal_type, title, ingredients, steps")
      .single();
    if (data) setCustomRecipes((prev) => [...prev, rowToCustomRecipe(data as CustomRecipeRow)]);
  }

  async function deleteCustomRecipe(id: string) {
    setCustomRecipes((prev) => prev.filter((r) => r.id !== id));
    if (!session) return;
    await supabase.from("custom_recipes").delete().eq("id", id);
  }

  async function addCustomShoppingItem(text: string) {
    if (!session) return;
    const { data } = await supabase
      .from("custom_shopping_items")
      .insert({ user_id: session.user.id, text })
      .select("id, text")
      .single();
    if (data) setCustomShoppingItems((prev) => [...prev, data as CustomShoppingItemRow]);
  }

  async function deleteCustomShoppingItem(id: string) {
    setCustomShoppingItems((prev) => prev.filter((i) => i.id !== id));
    if (!session) return;
    await supabase.from("custom_shopping_items").delete().eq("id", id);
  }

  async function startPeriodToday() {
    if (!session) return;
    const today = toLocalDateKey(new Date());
    const active = periodLogs.find((l) => !l.endDate);

    if (active) {
      if (active.startDate === today) return;
      const dayBefore = toLocalDateKey(addDays(new Date(), -1));
      await supabase.from("period_logs").update({ end_date: dayBefore }).eq("id", active.id);
      setPeriodLogs((prev) => prev.map((l) => (l.id === active.id ? { ...l, endDate: dayBefore } : l)));
    }

    const { data } = await supabase
      .from("period_logs")
      .insert({ user_id: session.user.id, start_date: today, end_date: null })
      .select("id, start_date, end_date")
      .single();
    if (data) setPeriodLogs((prev) => [...prev, rowToPeriodLog(data as PeriodLogRow)]);
  }

  async function endPeriodToday() {
    if (!session) return;
    const active = periodLogs.find((l) => !l.endDate);
    if (!active) return;
    const today = toLocalDateKey(new Date());
    setPeriodLogs((prev) => prev.map((l) => (l.id === active.id ? { ...l, endDate: today } : l)));
    await supabase.from("period_logs").update({ end_date: today }).eq("id", active.id);
  }

  async function undoLastPeriodLog() {
    const sorted = [...periodLogs].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const last = sorted[sorted.length - 1];
    if (!last) return;
    setPeriodLogs((prev) => prev.filter((l) => l.id !== last.id));
    if (!session) return;
    await supabase.from("period_logs").delete().eq("id", last.id);
  }

  async function addTrainingSet(date: string, exerciseName: string, set: TrainingSet) {
    const existing = trainingLogs.find((l) => l.date === date && l.exerciseName === exerciseName);
    const newSets = [...(existing?.sets ?? []), set];
    setTrainingLogs((prev) => {
      const withoutEntry = prev.filter((l) => !(l.date === date && l.exerciseName === exerciseName));
      return [...withoutEntry, { date, exerciseName, sets: newSets }];
    });
    if (!session) return;
    await supabase
      .from("training_logs")
      .upsert(
        { user_id: session.user.id, date, exercise_name: exerciseName, sets: newSets },
        { onConflict: "user_id,date,exercise_name" },
      );
  }

  async function removeTrainingSet(date: string, exerciseName: string, index: number) {
    const existing = trainingLogs.find((l) => l.date === date && l.exerciseName === exerciseName);
    if (!existing) return;
    const newSets = existing.sets.filter((_, i) => i !== index);
    setTrainingLogs((prev) =>
      prev.map((l) => (l.date === date && l.exerciseName === exerciseName ? { ...l, sets: newSets } : l)),
    );
    if (!session) return;
    await supabase
      .from("training_logs")
      .upsert(
        { user_id: session.user.id, date, exercise_name: exerciseName, sets: newSets },
        { onConflict: "user_id,date,exercise_name" },
      );
  }

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  }

  async function signUpWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) return { error: error.message, needsConfirmation: false };
    const needsConfirmation = !data.session;
    return { error: null, needsConfirmation };
  }

  async function signInWithEmail(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  }

  async function resendConfirmation(email: string) {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    return { error: error ? error.message : null };
  }

  async function linkEmail(email: string, password: string) {
    const { error } = await supabase.auth.updateUser({ email, password });
    return { error: error ? error.message : null };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function deleteAccount() {
    const { error } = await supabase.rpc("delete_own_account");
    if (error) return { error: error.message };
    await supabase.auth.signOut();
    return { error: null };
  }

  const today = toLocalDateKey(new Date());
  const todaysCheckIn = checkIns.find((c) => c.date === today);

  return (
    <AppStateContext.Provider
      value={{
        loading,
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
        trainingLogs,
        addTrainingSet,
        removeTrainingSet,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        resendConfirmation,
        linkEmail,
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
