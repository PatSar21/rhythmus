import { describe, expect, it } from "vitest";
import {
  ID_ENERGY,
  ID_SUPPLEMENTS,
  ID_TRAINING_BASE,
  REMINDER_DEFAULT_TIME,
  REMINDER_IDS,
  buildReminderSchedule,
  reminderTime,
  toOsWeekday,
  toPermission,
} from "./reminderPlan";
import { buildWeeklyPlan } from "./content";
import type { UserProfile } from "./types";

/**
 * Tests für die Erinnerungsplanung.
 *
 * Warum hier: Eine Erinnerung, die am falschen Tag kommt oder doppelt kommt,
 * fällt der Nutzerin sofort auf — und lässt sich, anders als ein Anzeigefehler,
 * nicht durch Weiterblättern umgehen. Die drei Eigenschaften, die dabei zählen,
 * sind: stabile IDs (sonst sammeln sich Kopien), Wochentage passend zum
 * Trainingsplan, und keine Erinnerung ohne den zugehörigen Schalter.
 */

const BASIS: UserProfile = {
  name: "Test",
  lifeStage: "aufbau",
  lastPeriodStart: "2026-09-01",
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
  onboardingComplete: true,
};

function profil(overrides: Partial<UserProfile>): UserProfile {
  return { ...BASIS, ...overrides };
}

describe("buildReminderSchedule", () => {
  it("plant nichts, solange kein Schalter an ist", () => {
    expect(buildReminderSchedule(BASIS)).toEqual([]);
  });

  it("plant je Schalter genau eine tägliche Erinnerung", () => {
    const plan = buildReminderSchedule(profil({ remindEnergyCheckin: true, remindSupplements: true }));
    expect(plan.map((p) => p.id).sort()).toEqual([ID_ENERGY, ID_SUPPLEMENTS]);
    // Ohne Wochentag heißt: wiederholt sich täglich.
    expect(plan.every((p) => p.osWeekday === undefined)).toBe(true);
  });

  it("plant Trainingserinnerungen nur an echten Trainingstagen", () => {
    for (const tage of [1, 2, 3, 4, 5, 6, 7]) {
      const plan = buildReminderSchedule(profil({ remindTrainingDay: true, trainingDaysPerWeek: tage }));
      const woche = buildWeeklyPlan(tage, BASIS.customExercisesByDay, BASIS.customTitleByDay);
      const erwartet = woche
        .map((w, i) => (w.title === "Ruhetag" ? null : ID_TRAINING_BASE + i))
        .filter((id): id is number => id !== null);
      expect(plan.map((p) => p.id).sort()).toEqual(erwartet.sort());
    }
  });

  it("berücksichtigt eigene Übungen an sonst freien Tagen", () => {
    // Sonntag (Index 6) ist bei 4 Trainingstagen ein Ruhetag — mit eigenen
    // Übungen wird daraus ein Trainingstag, und die Erinnerung muss folgen.
    const eigene = [[], [], [], [], [], [], [{ name: "Yoga", sets: 1, reps: "40 Min." }]];
    const plan = buildReminderSchedule(
      profil({ remindTrainingDay: true, customExercisesByDay: eigene, customTitleByDay: ["", "", "", "", "", "", "Yoga"] }),
    );
    expect(plan.map((p) => p.id)).toContain(ID_TRAINING_BASE + 6);
  });

  it("vergibt nur IDs, die die App auch wieder abräumt", () => {
    const alles = profil({ remindEnergyCheckin: true, remindTrainingDay: true, remindSupplements: true, trainingDaysPerWeek: 7 });
    for (const p of buildReminderSchedule(alles)) {
      expect(REMINDER_IDS).toContain(p.id);
    }
  });

  it("vergibt keine ID doppelt", () => {
    const alles = profil({ remindEnergyCheckin: true, remindTrainingDay: true, remindSupplements: true, trainingDaysPerWeek: 7 });
    const ids = buildReminderSchedule(alles).map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("übernimmt die eingestellte Uhrzeit", () => {
    const plan = buildReminderSchedule(
      profil({ remindEnergyCheckin: true, reminderTimes: { remindEnergyCheckin: "06:45" } }),
    );
    expect(plan[0]).toMatchObject({ hour: 6, minute: 45 });
  });

  it("übersetzt Titel und Text in die Profilsprache", () => {
    const de = buildReminderSchedule(profil({ remindEnergyCheckin: true }))[0];
    const en = buildReminderSchedule(profil({ remindEnergyCheckin: true, language: "en" }))[0];
    expect(de.title).toBe("Energie-Check-in");
    expect(en.title).toBe("Energy check-in");
    expect(en.body).not.toBe(de.body);
  });
});

describe("reminderTime", () => {
  it("fällt auf die Voreinstellung zurück, wenn nichts gespeichert ist", () => {
    // Genau der Fall jeder Installation, die vor dieser Version angelegt wurde.
    expect(reminderTime(BASIS, "remindEnergyCheckin")).toBe(REMINDER_DEFAULT_TIME.remindEnergyCheckin);
  });

  it("verwirft unbrauchbare Werte statt sie weiterzureichen", () => {
    for (const kaputt of ["", "9:00", "25:00", "09:60", "abc", "09-00"]) {
      const p = profil({ reminderTimes: { remindSupplements: kaputt } });
      expect(reminderTime(p, "remindSupplements")).toBe(REMINDER_DEFAULT_TIME.remindSupplements);
    }
  });

  it("akzeptiert gültige Uhrzeiten unverändert", () => {
    for (const gut of ["00:00", "07:05", "23:59"]) {
      const p = profil({ reminderTimes: { remindSupplements: gut } });
      expect(reminderTime(p, "remindSupplements")).toBe(gut);
    }
  });
});

describe("toOsWeekday", () => {
  it("bildet Montag-zuerst auf Sonntag-zuerst ab", () => {
    // 0 = Montag … 6 = Sonntag  →  Sonntag = 1 … Samstag = 7.
    expect([0, 1, 2, 3, 4, 5, 6].map(toOsWeekday)).toEqual([2, 3, 4, 5, 6, 7, 1]);
  });

  it("bleibt im gültigen Bereich des Betriebssystems", () => {
    for (let i = 0; i < 7; i++) {
      expect(toOsWeekday(i)).toBeGreaterThanOrEqual(1);
      expect(toOsWeekday(i)).toBeLessThanOrEqual(7);
    }
  });
});

describe("toPermission", () => {
  it("haelt 'noch nie gefragt' von 'abgelehnt' getrennt", () => {
    // Der Fehler, der am 05.09.2026 im Simulator auffiel: Beides wurde als
    // "denied" behandelt. Eine frisch installierte App forderte die Nutzerin
    // dann auf, Benachrichtigungen in den Geraeteeinstellungen zu erlauben —
    // wo die App noch gar nicht gelistet war, weil sie nie gefragt hatte.
    expect(toPermission("prompt")).toBe("prompt");
    expect(toPermission("prompt-with-rationale")).toBe("prompt");
    expect(toPermission("denied")).toBe("denied");
    expect(toPermission("granted")).toBe("granted");
  });

  it("behandelt Unbekanntes als 'noch nie gefragt', nicht als 'abgelehnt'", () => {
    // Im Zweifel den Weg offen lassen, der die Nutzerin weiterbringt.
    expect(toPermission("")).toBe("prompt");
    expect(toPermission("irgendwas")).toBe("prompt");
  });
});
