import { buildWeeklyPlan } from "./content";
import { t } from "./i18n";
import type { ReminderKey, UserProfile } from "./types";

/**
 * Der Plan, WAS wann als Erinnerung erscheinen soll — bewusst ohne jede
 * Capacitor-Abhängigkeit.
 *
 * Warum getrennt von `notifications.ts`: Die Entscheidung "an welchen Tagen und
 * zu welcher Uhrzeit meldet sich Rhythmus" ist die einzige Stelle, an der etwas
 * schiefgehen kann, das die Nutzerin merkt — eine Erinnerung am falschen Tag
 * oder gar keine. Reine Funktionen lassen sich testen; die Plugin-Anbindung
 * daneben besteht nur noch aus Weiterreichen.
 */

/** Voreingestellte Uhrzeit je Erinnerung, "HH:MM" — änderbar in den Einstellungen. */
export const REMINDER_DEFAULT_TIME: Record<ReminderKey, string> = {
  // Morgens, aber nach dem Aufstehen: Das Check-in fragt nach dem Gefühl des Tages.
  remindEnergyCheckin: "09:00",
  // Vor dem Training, nicht danach.
  remindTrainingDay: "17:30",
  // Zum Frühstück, weil die meisten Supplemente zur Mahlzeit genommen werden.
  remindSupplements: "08:00",
};

/**
 * Feste Benachrichtigungs-IDs. Sie müssen über App-Starts hinweg stabil bleiben:
 * Neu geplant wird immer unter derselben ID, sonst sammelt das Betriebssystem
 * mit jedem Speichern in den Einstellungen eine weitere Kopie derselben
 * Erinnerung an.
 */
export const ID_ENERGY = 101;
export const ID_SUPPLEMENTS = 102;
/** + Wochentagsindex 0 (Montag) … 6 (Sonntag). */
export const ID_TRAINING_BASE = 110;

/** Alle IDs, die dieser App gehören — nur diese werden je abgeräumt. */
export const REMINDER_IDS: number[] = [
  ID_ENERGY,
  ID_SUPPLEMENTS,
  ...Array.from({ length: 7 }, (_, i) => ID_TRAINING_BASE + i),
];

/**
 * Wochentag in der Zählweise des Betriebssystems: Sonntag = 1 … Samstag = 7.
 * Rhythmus zählt intern montagsbasiert (0 = Montag), wie überall sonst in der App.
 */
export function toOsWeekday(weekdayIndexMondayFirst: number): number {
  return weekdayIndexMondayFirst === 6 ? 1 : weekdayIndexMondayFirst + 2;
}

/**
 * Die vier Zustaende, die die Erlaubnis fuer Benachrichtigungen annehmen kann.
 *
 * `prompt` heisst: Es wurde noch nie gefragt — und das muss von `denied`
 * getrennt bleiben. Am 05.09.2026 warf `checkReminderPermission` beides in
 * einen Topf. Ergebnis im Simulator: Eine frisch installierte App begruesste
 * die Nutzerin mit "Benachrichtigungen sind ausgeschaltet, aktiviere sie in den
 * Geraeteeinstellungen" — wo Rhythmus zu diesem Zeitpunkt noch gar nicht
 * auftaucht, weil es nie gefragt hatte.
 */
export type ReminderPermission = "granted" | "prompt" | "denied" | "unsupported";

/** Uebersetzt den `display`-Wert des Plugins in unsere vier Zustaende. */
export function toPermission(display: string): ReminderPermission {
  if (display === "granted") return "granted";
  if (display === "denied") return "denied";
  // "prompt" und "prompt-with-rationale" — beides heisst: noch nicht gefragt.
  return "prompt";
}

export interface PlannedReminder {
  id: number;
  title: string;
  body: string;
  hour: number;
  minute: number;
  /** Fehlt der Wochentag, wiederholt sich die Erinnerung täglich. */
  osWeekday?: number;
}

/** Die eingestellte Uhrzeit einer Erinnerung — mit Rückfall auf die Voreinstellung. */
export function reminderTime(profile: UserProfile, key: ReminderKey): string {
  const raw = profile.reminderTimes?.[key];
  return raw && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw) ? raw : REMINDER_DEFAULT_TIME[key];
}

function splitTime(time: string): { hour: number; minute: number } {
  const [hour, minute] = time.split(":").map(Number);
  return { hour, minute };
}

/**
 * Baut aus dem Profil die Liste der zu planenden Erinnerungen.
 *
 * Das Trainingstag-Signal kommt aus demselben `buildWeeklyPlan`, das auch die
 * Trainingsseite zeichnet — inklusive eigener Übungen an sonst freien Tagen.
 * Deshalb entsteht pro Trainingstag eine eigene, wöchentlich wiederkehrende
 * Erinnerung statt einer täglichen, die an Ruhetagen ins Leere ginge.
 */
export function buildReminderSchedule(profile: UserProfile): PlannedReminder[] {
  const lang = profile.language;
  const planned: PlannedReminder[] = [];

  if (profile.remindEnergyCheckin) {
    planned.push({
      id: ID_ENERGY,
      title: t("Energie-Check-in", lang),
      body: t("Wie fühlst du dich heute? Ein Tipp genügt.", lang),
      ...splitTime(reminderTime(profile, "remindEnergyCheckin")),
    });
  }

  if (profile.remindSupplements) {
    planned.push({
      id: ID_SUPPLEMENTS,
      title: t("Supplemente", lang),
      body: t("Denk an deine Supplemente für heute.", lang),
      ...splitTime(reminderTime(profile, "remindSupplements")),
    });
  }

  if (profile.remindTrainingDay) {
    const { hour, minute } = splitTime(reminderTime(profile, "remindTrainingDay"));
    const week = buildWeeklyPlan(
      profile.trainingDaysPerWeek,
      profile.customExercisesByDay,
      profile.customTitleByDay,
    );
    week.forEach((workout, weekdayIndex) => {
      if (workout.title === "Ruhetag") return;
      planned.push({
        id: ID_TRAINING_BASE + weekdayIndex,
        title: t("Trainingstag", lang),
        body: `${t("Heute steht an:", lang)} ${t(workout.title, lang)}`,
        hour,
        minute,
        osWeekday: toOsWeekday(weekdayIndex),
      });
    });
  }

  return planned;
}
