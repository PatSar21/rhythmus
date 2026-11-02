import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { REMINDER_IDS, buildReminderSchedule, toPermission, type ReminderPermission } from "./reminderPlan";
import type { UserProfile } from "./types";
import { SATZPAUSE_NOTIFICATION_ID } from "./satzpause";

export type { ReminderPermission };

/**
 * Anbindung der Erinnerungen an das Betriebssystem.
 *
 * Bis hierher waren die drei Schalter in den Einstellungen reine
 * Startseiten-Hinweise: Sie erschienen erst, wenn die Nutzerin die App ohnehin
 * geöffnet hatte. Erinnert wurde also nur, wer sich schon erinnert hatte.
 *
 * Nur nativ. Im Browser gibt es keine verlässliche Möglichkeit, eine
 * wiederkehrende Benachrichtigung zu planen, ohne einen Push-Server — und einen
 * Server hat Rhythmus bewusst nicht. Auf dem Web bleibt es deshalb bei den
 * Hinweisen auf der Startseite; die Einstellungen sagen das auch so.
 */

export function remindersSupported(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("LocalNotifications");
}

export async function checkReminderPermission(): Promise<ReminderPermission> {
  if (!remindersSupported()) return "unsupported";
  try {
    const current = await LocalNotifications.checkPermissions();
    return toPermission(current.display);
  } catch {
    return "unsupported";
  }
}

/**
 * Fragt die Erlaubnis an, falls noch nicht entschieden. Ein einmal abgelehntes
 * Recht lässt sich aus der App heraus nicht erneut erfragen — dann bleibt nur
 * der Hinweis auf die Systemeinstellungen, den die Einstellungsseite zeigt.
 */
export async function ensureReminderPermission(): Promise<ReminderPermission> {
  if (!remindersSupported()) return "unsupported";
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === "granted") return "granted";
    if (current.display === "denied") return "denied";
    const asked = await LocalNotifications.requestPermissions();
    return toPermission(asked.display);
  } catch {
    return "unsupported";
  }
}

/**
 * Bringt die geplanten Benachrichtigungen auf den Stand des Profils.
 *
 * Bewusst "abräumen und neu planen" statt "Unterschied berechnen": Der Plan ist
 * klein (höchstens neun Einträge), und jeder Zustand des Systems führt so zum
 * selben Ergebnis. Abgeräumt wird ausschließlich, was diese App selbst angelegt
 * hat — erkennbar an den festen IDs aus `reminderPlan`.
 */
export async function syncReminders(profile: UserProfile): Promise<void> {
  if (!remindersSupported()) return;
  try {
    const pending = await LocalNotifications.getPending();
    const own = pending.notifications.filter((n) => REMINDER_IDS.includes(n.id));
    if (own.length > 0) {
      await LocalNotifications.cancel({ notifications: own.map((n) => ({ id: n.id })) });
    }

    const planned = buildReminderSchedule(profile);
    if (planned.length === 0) return;

    // Erst hier prüfen: Wer alle Schalter ausgeschaltet hat, soll nicht nach
    // einer Erlaubnis gefragt werden, die die App gar nicht braucht.
    const current = await LocalNotifications.checkPermissions();
    if (current.display !== "granted") return;

    await LocalNotifications.schedule({
      notifications: planned.map((p) => ({
        id: p.id,
        title: p.title,
        body: p.body,
        schedule: {
          on: p.osWeekday === undefined
            ? { hour: p.hour, minute: p.minute }
            : { weekday: p.osWeekday, hour: p.hour, minute: p.minute },
          // Ohne exakte Alarme: Eine Erinnerung darf ein paar Minuten später
          // kommen. Das erspart die SCHEDULE_EXACT_ALARM-Berechtigung, die im
          // Play Store eine eigene Begründung verlangt.
          allowWhileIdle: false,
        },
      })),
    });
  } catch {
    // Erinnerungen sind Beiwerk. Schlägt das Planen fehl (Erlaubnis entzogen,
    // Plugin nicht verfügbar), bleibt die App vollständig benutzbar.
  }
}

/** Nimmt alle von Rhythmus geplanten Erinnerungen zurück — beim Löschen aller Daten. */
export async function cancelAllReminders(): Promise<void> {
  if (!remindersSupported()) return;
  try {
    const pending = await LocalNotifications.getPending();
    const own = pending.notifications.filter((n) => REMINDER_IDS.includes(n.id) || n.id === SATZPAUSE_NOTIFICATION_ID);
    if (own.length > 0) {
      await LocalNotifications.cancel({ notifications: own.map((n) => ({ id: n.id })) });
    }
  } catch {
    // siehe oben
  }
}

/**
 * Satzpause: eine einzelne Mitteilung zum Ende des Countdowns. Nur geplant,
 * solange die App im Hintergrund ist; im Vordergrund meldet sich die Karte
 * selbst mit Ton und Vibration (siehe `SatzpauseKarte`).
 */
export async function planeSatzpauseEnde(endetUm: number, titel: string, text: string): Promise<void> {
  if (!remindersSupported() || endetUm <= Date.now() + 1000) return;
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display !== "granted") return;
    await LocalNotifications.schedule({
      notifications: [{ id: SATZPAUSE_NOTIFICATION_ID, title: titel, body: text, schedule: { at: new Date(endetUm), allowWhileIdle: true } }],
    });
  } catch {
    // Ohne Mitteilung bleibt die Restzeit beim Zurückkehren trotzdem richtig.
  }
}

export async function storniereSatzpauseEnde(): Promise<void> {
  if (!remindersSupported()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: SATZPAUSE_NOTIFICATION_ID }] });
  } catch {
    // nichts geplant
  }
}
