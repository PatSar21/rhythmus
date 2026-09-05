/**
 * Einmalige Übernahme der Daten aus dem alten, kontobasierten Rhythmus.
 *
 * Die neue App hat bewusst kein Backend. Dieses Modul existiert nur als Brücke:
 * Es meldet sich einmalig bei Supabase an, holt die Daten der Nutzerin, legt
 * sie im lokalen Speicher ab und meldet sich sofort wieder ab. Danach wird
 * Supabase nie wieder angesprochen.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import type {
  CustomRecipe,
  CustomShoppingItem,
  CustomSupplement,
  EnergyCheckIn,
  PeriodLog,
  SupplementIntakeLog,
  SymptomLog,
  TrainingLogEntry,
  UserProfile,
} from "./types";

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Ohne Zugangsdaten im Build gibt es nichts zu übernehmen — der Einstieg bleibt dann verborgen. */
export const migrationAvailable = Boolean(URL && KEY);

let client: SupabaseClient | null = null;
function supabase(): SupabaseClient {
  if (!client) {
    if (!URL || !KEY) throw new Error("Supabase-Zugangsdaten fehlen");
    // Die Sitzung wird nicht dauerhaft gespeichert: Diese Anmeldung dient
    // ausschließlich dem einmaligen Datenabruf.
    client = createClient(URL, KEY, {
      auth: {
        // Die Sitzung muss die Weiterleitung überleben, sonst geht bei der
        // Google-Anmeldung der PKCE-Prüfwert verloren. Direkt nach dem Abruf
        // wird sie über signOut() wieder entfernt.
        persistSession: true,
        autoRefreshToken: false,
        flowType: "pkce",
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

export interface MigrationSummary {
  name: string;
  perioden: number;
  checkins: number;
  trainings: number;
  symptome: number;
  rezepte: number;
  einkauf: number;
  supplemente: number;
}

const PREFIX = "rhythmus:";
const put = (key: string, value: unknown) => localStorage.setItem(PREFIX + key, JSON.stringify(value));

interface ProfileRow {
  name: string | null;
  life_stage: UserProfile["lifeStage"];
  last_period_start: string;
  cycle_length: number;
  diet_type: UserProfile["dietType"] | null;
  weight_kg: number | null;
  height_cm: number | null;
  age: number | null;
  target_weight_kg: number | null;
  language: UserProfile["language"] | null;
  training_days_per_week: number | null;
  training_intensity: UserProfile["trainingIntensity"] | null;
  custom_exercises_by_day: UserProfile["customExercisesByDay"] | null;
  custom_title_by_day: UserProfile["customTitleByDay"] | null;
  remind_energy_checkin: boolean | null;
  remind_training_day: boolean | null;
  remind_supplements: boolean | null;
}

/** Meldet sich mit E-Mail und Passwort an. */
export async function signInWithEmail(email: string, password: string): Promise<{ error: string | null }> {
  const { error } = await supabase().auth.signInWithPassword({ email, password });
  return { error: error ? error.message : null };
}

/** Rückkehradresse der nativen App — muss in Supabase als Redirect-URL erlaubt sein. */
export const NATIVE_REDIRECT = "de.rhythmus.app://uebernehmen";

/**
 * Startet die Google-Anmeldung.
 *
 * Im Browser wird die Seite verlassen und kehrt zurück. In der nativen App
 * gibt es keine solche Rückkehr — dort öffnen wir ein System-Browserfenster
 * und fangen die Rückkehr über das eigene URL-Schema wieder ein.
 */
export async function signInWithGoogle(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/uebernehmen` },
    });
    return;
  }

  const { data, error } = await supabase().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true },
  });
  if (error || !data?.url) throw new Error(error?.message ?? "Anmeldung konnte nicht geöffnet werden");
  await Browser.open({ url: data.url });
}

/**
 * Horcht in der nativen App auf die Rückkehr aus dem Browserfenster und tauscht
 * den mitgelieferten Code gegen eine Sitzung. Gibt eine Funktion zum Abmelden
 * des Horchers zurück.
 */
export function listenForNativeReturn(onSession: () => void): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};

  const handle = CapApp.addListener("appUrlOpen", async ({ url }) => {
    if (!url.startsWith(NATIVE_REDIRECT.split("://")[0] + "://")) return;
    try {
      await Browser.close();
    } catch {
      // Auf Android schließt sich das Fenster teils schon von selbst.
    }
    // Supabase liefert je nach Ablauf einen Code (PKCE) oder Token im Fragment.
    const query = url.includes("?") ? url.split("?")[1].split("#")[0] : "";
    const code = new URLSearchParams(query).get("code");
    if (code) {
      const { error } = await supabase().auth.exchangeCodeForSession(code);
      if (error) return;
    } else if (url.includes("#")) {
      const frag = new URLSearchParams(url.split("#")[1]);
      const access_token = frag.get("access_token");
      const refresh_token = frag.get("refresh_token");
      if (!access_token || !refresh_token) return;
      const { error } = await supabase().auth.setSession({ access_token, refresh_token });
      if (error) return;
    } else {
      return;
    }
    onSession();
  });

  return () => {
    void handle.then((h) => h.remove());
  };
}

/** Prüft, ob nach der Google-Rückkehr eine Sitzung vorliegt. */
export async function hasSession(): Promise<boolean> {
  const { data } = await supabase().auth.getSession();
  return Boolean(data.session);
}

export async function signOut(): Promise<void> {
  try {
    await supabase().auth.signOut();
  } catch {
    // Abmelden ist Aufräumarbeit — ein Fehler darf die Übernahme nicht gefährden.
  }
  // Sicherheitshalber alle von Supabase angelegten Schlüssel entfernen.
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith("sb-")) localStorage.removeItem(key);
    }
  } catch {
    // Speicher nicht verfügbar — unkritisch.
  }
}

/**
 * Holt alle Daten der angemeldeten Nutzerin und schreibt sie in den lokalen
 * Speicher. Vorhandene lokale Daten werden dabei ersetzt.
 */
export async function importFromAccount(): Promise<{ summary: MigrationSummary } | { error: string }> {
  const sb = supabase();
  const { data: sessionData } = await sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return { error: "keine-sitzung" };

  const uid = user.id;
  const [profile, checkins, recipes, items, periods, trainings, symptoms, intakes, supps] = await Promise.all([
    sb.from("profiles").select("*").eq("id", uid).maybeSingle(),
    sb.from("energy_checkins").select("date, level").eq("user_id", uid),
    sb.from("custom_recipes").select("id, meal_type, title, ingredients, steps").eq("user_id", uid),
    sb.from("custom_shopping_items").select("id, text").eq("user_id", uid),
    sb.from("period_logs").select("id, start_date, end_date").eq("user_id", uid).order("start_date"),
    sb.from("training_logs").select("date, exercise_name, sets").eq("user_id", uid),
    sb.from("symptom_logs").select("date, symptoms").eq("user_id", uid),
    sb.from("supplement_intake_logs").select("date, taken_ids").eq("user_id", uid),
    sb.from("custom_supplements").select("id, name").eq("user_id", uid),
  ]);

  const firstError = [profile, checkins, recipes, items, periods, trainings, symptoms, intakes, supps].find(
    (r) => r.error,
  );
  if (firstError?.error) return { error: firstError.error.message };

  return {
    summary: applyRows(
      {
        profile: profile.data as ProfileRow | null,
        checkins: checkins.data ?? [],
        recipes: recipes.data ?? [],
        items: items.data ?? [],
        periods: periods.data ?? [],
        trainings: trainings.data ?? [],
        symptoms: symptoms.data ?? [],
        intakes: intakes.data ?? [],
        supps: supps.data ?? [],
      },
      (user.user_metadata?.full_name as string | undefined) ?? "",
    ),
  };
}

export interface RawRows {
  profile: ProfileRow | null;
  checkins: unknown[];
  recipes: unknown[];
  items: unknown[];
  periods: unknown[];
  trainings: unknown[];
  symptoms: unknown[];
  intakes: unknown[];
  supps: unknown[];
}

/**
 * Wandelt die Zeilen aus dem alten Konto in das Format der neuen App um und
 * legt sie im lokalen Speicher ab. Bewusst vom Netzwerkzugriff getrennt,
 * damit die Umwandlung eigenständig prüfbar ist.
 */
export function applyRows(raw: RawRows, fallbackFullName: string): MigrationSummary {
  const row = raw.profile;
  const fallbackName = fallbackFullName.split(" ")[0] ?? "";

  const mappedProfile: UserProfile = {
    name: row?.name ?? fallbackName,
    lifeStage: row?.life_stage ?? "aufbau",
    lastPeriodStart: row?.last_period_start ?? new Date().toISOString().slice(0, 10),
    cycleLength: row?.cycle_length ?? 28,
    dietType: row?.diet_type ?? "omnivor",
    weightKg: row?.weight_kg ?? 65,
    heightCm: row?.height_cm ?? 168,
    age: row?.age ?? 30,
    targetWeightKg: row?.target_weight_kg ?? 65,
    language: row?.language ?? "de",
    trainingDaysPerWeek: row?.training_days_per_week ?? 4,
    trainingIntensity: row?.training_intensity ?? "moderat",
    customExercisesByDay: row?.custom_exercises_by_day ?? [[], [], [], [], [], [], []],
    customTitleByDay: row?.custom_title_by_day ?? ["", "", "", "", "", "", ""],
    remindEnergyCheckin: row?.remind_energy_checkin ?? false,
    remindTrainingDay: row?.remind_training_day ?? false,
    remindSupplements: row?.remind_supplements ?? false,
    // Wer Daten übernimmt, hat das Onboarding hinter sich.
    onboardingComplete: true,
  };

  const periodLogs: PeriodLog[] = ((raw.periods) as { id: string; start_date: string; end_date: string | null }[])
    .map((p) => ({ id: p.id, startDate: p.start_date, endDate: p.end_date }));
  const trainingLogs: TrainingLogEntry[] = (
    (raw.trainings) as { date: string; exercise_name: string; sets: TrainingLogEntry["sets"] }[]
  ).map((t) => ({ date: t.date, exerciseName: t.exercise_name, sets: t.sets ?? [] }));
  const symptomLogs: SymptomLog[] = ((raw.symptoms) as SymptomLog[]).map((s) => ({
    date: s.date,
    symptoms: s.symptoms ?? [],
  }));
  const intakeLogs: SupplementIntakeLog[] = (
    (raw.intakes) as { date: string; taken_ids: string[] }[]
  ).map((i) => ({ date: i.date, takenIds: i.taken_ids ?? [] }));
  const customRecipes: CustomRecipe[] = (
    (raw.recipes) as { id: string; meal_type: CustomRecipe["mealType"]; title: string; ingredients: string; steps: string }[]
  ).map((r) => ({ id: r.id, mealType: r.meal_type, title: r.title, ingredients: r.ingredients, steps: r.steps }));
  const checkIns = raw.checkins as EnergyCheckIn[];
  const shoppingItems = raw.items as CustomShoppingItem[];
  const customSupplements = raw.supps as CustomSupplement[];

  put("profile", mappedProfile);
  put("checkIns", checkIns);
  put("periodLogs", periodLogs);
  put("trainingLogs", trainingLogs);
  put("symptomLogs", symptomLogs);
  put("supplementIntakeLogs", intakeLogs);
  put("customRecipes", customRecipes);
  put("customShoppingItems", shoppingItems);
  put("customSupplements", customSupplements);
  // Das alte Konto kannte kein Abhaken von Trainings — startet leer.
  put("completedWorkouts", []);
  put("session", new Date().toISOString());

  return {
    name: mappedProfile.name,
    perioden: periodLogs.length,
    checkins: checkIns.length,
    trainings: trainingLogs.length,
    symptome: symptomLogs.length,
    rezepte: customRecipes.length,
    einkauf: shoppingItems.length,
    supplemente: customSupplements.length,
  };
}
