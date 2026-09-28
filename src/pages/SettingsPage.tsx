import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { formatiereFassung, ladeFassung, type AppFassung } from "../lib/appVersion";
import { getActivityFactor } from "../lib/nutrition";
import { applyPreference, getStoredPreference, type ThemePreference } from "../lib/theme";
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";
import { openStoreForRating, SHARE_URL } from "../lib/rate";
import { letzteSicherungGelesen, tageSeitSicherung } from "../lib/autoBackup";
import { resetWalkthrough } from "../components/Walkthrough";
import { getEffectiveCycleParams, toLocalDateKey } from "../lib/cycle";
import { IconDownload, IconShare } from "../components/icons";
import { applyBackup, backupFilename, buildBackup, merkeManuelleSicherung } from "../lib/backup";
import { downloadTextFile } from "../lib/download";
import type { DietType, Language, ReminderKey, TrainingIntensity } from "../lib/types";
import { reminderTime } from "../lib/reminderPlan";
import {
  BODY_LIMITS,
  outOfRangeFields,
  requiredBodyDataComplete,
  resolveBodyData,
  type BodyDraft,
  type BodyValue,
} from "../lib/bodyData";
import {
  checkReminderPermission,
  ensureReminderPermission,
  remindersSupported,
  type ReminderPermission,
} from "../lib/notifications";

const DIET_OPTIONS: { id: DietType; label: string; hint: string }[] = [
  { id: "omnivor", label: "Alles", hint: "Fleisch, Fisch, alles dabei" },
  { id: "vegetarisch", label: "Vegetarisch", hint: "Kein Fleisch, kein Fisch" },
  { id: "vegan", label: "Vegan", hint: "Rein pflanzlich" },
];

const INTENSITY_OPTIONS: TrainingIntensity[] = ["leicht", "moderat", "intensiv"];
const INTENSITY_LABEL_DE: Record<TrainingIntensity, string> = {
  leicht: "Leicht",
  moderat: "Moderat",
  intensiv: "Intensiv",
};

const REMINDER_OPTIONS: {
  key: ReminderKey;
  label: string;
  hint: string;
}[] = [
  {
    key: "remindEnergyCheckin",
    label: "Tägliches Energie-Check-in",
    hint: "Erinnert dich einmal täglich daran, dein Energielevel einzutragen – und zeigt den Hinweis zusätzlich auf der Startseite.",
  },
  {
    key: "remindTrainingDay",
    label: "Trainingstag-Erinnerung",
    hint: "Meldet sich an deinen Trainingstagen mit dem Training des Tages.",
  },
  {
    key: "remindSupplements",
    label: "Supplement-Erinnerung",
    hint: "Erinnert dich täglich an deine Supplemente – und zeigt auf der Startseite, was auf deiner Liste steht.",
  },
];

const CYCLE_MIN = 21;
const CYCLE_MAX = 40;
const DAYS_MIN = 1;
const DAYS_MAX = 7;

export default function SettingsPage() {
  const { profile, saveProfile, periodLogs, deleteAccount } = useAppState();
  /**
   * Zahlenfelder duerfen waehrend der Eingabe LEER sein.
   *
   * Vorher lief jede Eingabe durch `Number(e.target.value)`. Wer das Feld
   * loeschte, um seinen eigenen Wert einzutragen, bekam eine 0 hineingeschrieben
   * und tippte dann gegen sie an: aus "53" wurde "053", aus "168" wurde "016".
   * Eine Testerin ist genau darueber gestolpert – bei allen vier Feldern.
   *
   * Die Folge stand danach auf der Startseite: ein Kalorienziel von 50 kcal,
   * gerechnet aus 16 cm Koerpergroesse.
   */
  const [weightKg, setWeightKg] = useState<BodyValue>(profile.weightKg);
  const [heightCm, setHeightCm] = useState<BodyValue>(profile.heightCm);
  const [age, setAge] = useState<BodyValue>(profile.age);
  const [targetWeightKg, setTargetWeightKg] = useState<BodyValue>(profile.targetWeightKg);
  const bodyDraft: BodyDraft = { weightKg, heightCm, age, targetWeightKg };
  const bodyUsable = requiredBodyDataComplete(bodyDraft) && outOfRangeFields(bodyDraft).length === 0;
  const [dietType, setDietType] = useState<DietType>(profile.dietType);
  const [language, setLanguage] = useState<Language>(profile.language);
  const [lastPeriodStart, setLastPeriodStart] = useState(profile.lastPeriodStart);
  const [cycleLength, setCycleLength] = useState(profile.cycleLength);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState(profile.trainingDaysPerWeek);
  const [trainingIntensity, setTrainingIntensity] = useState<TrainingIntensity>(profile.trainingIntensity);
  const [remindEnergyCheckin, setRemindEnergyCheckin] = useState(profile.remindEnergyCheckin);
  const [remindTrainingDay, setRemindTrainingDay] = useState(profile.remindTrainingDay);
  const [remindSupplements, setRemindSupplements] = useState(profile.remindSupplements);
  const [reminderTimes, setReminderTimes] = useState<Record<ReminderKey, string>>({
    remindEnergyCheckin: reminderTime(profile, "remindEnergyCheckin"),
    remindTrainingDay: reminderTime(profile, "remindTrainingDay"),
    remindSupplements: reminderTime(profile, "remindSupplements"),
  });
  const [notifPermission, setNotifPermission] = useState<ReminderPermission>("unsupported");
  const [theme, setTheme] = useState<ThemePreference>(getStoredPreference());
  const [saved, setSaved] = useState(false);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied">("idle");
  // Die Fassung wird asynchron geholt: nativ aus dem Paket, im Web aus
  // package.json. Bis sie da ist, steht die Zeile nicht da — eine halbe Sekunde
  // ohne Versionsnummer ist unauffaelliger als ein Platzhalter.
  const [fassung, setFassung] = useState<AppFassung | null>(null);
  useEffect(() => {
    let abgemeldet = false;
    ladeFassung().then((f) => {
      if (!abgemeldet) setFassung(f);
    });
    return () => {
      abgemeldet = true;
    };
  }, []);

  // Vom Sicherungshinweis im Profil kommend (#sicherung) direkt dorthin springen.
  useEffect(() => {
    if (window.location.hash === "#sicherung") {
      document.getElementById("sicherung")?.scrollIntoView({ block: "start" });
    }
  }, []);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [importState, setImportState] = useState<"idle" | "done" | "error">("idle");

  const lang = language;
  const effective = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const hasHistory = periodLogs.length >= 2;
  const activityFactor = getActivityFactor(trainingDaysPerWeek, trainingIntensity);

  const reminderState: Record<ReminderKey, boolean> = {
    remindEnergyCheckin,
    remindTrainingDay,
    remindSupplements,
  };
  const reminderSetters: Record<ReminderKey, (v: boolean) => void> = {
    remindEnergyCheckin: setRemindEnergyCheckin,
    remindTrainingDay: setRemindTrainingDay,
    remindSupplements: setRemindSupplements,
  };
  const nativeReminders = remindersSupported();

  useEffect(() => {
    void checkReminderPermission().then(setNotifPermission);
  }, []);

  /**
   * Die Erlaubnis wird erst beim Einschalten erfragt, nicht beim Öffnen der
   * Seite: Wer keine Erinnerung will, soll auch nicht danach gefragt werden.
   * Das System fragt genau einmal – danach entscheidet nur noch die
   * Geräteeinstellung, worauf der Hinweis unten verweist.
   */
  async function toggleReminder(key: ReminderKey, next: boolean) {
    reminderSetters[key](next);
    if (!next || !nativeReminders) return;
    setNotifPermission(await ensureReminderPermission());
  }

  /**
   * Die Sprache wird sofort gespeichert, nicht erst mit "Speichern".
   *
   * Die ganze Oberflaeche wechselt beim Antippen sichtbar die Sprache – das
   * liest sich wie "erledigt". Wer die Einstellungen danach verliess, ohne zu
   * speichern, landete aber wieder in der alten Sprache. Genau das ist beim
   * Erstellen der spanischen Store-Screenshots am 05.09.2026 passiert.
   *
   * Gespeichert wird bewusst `profile` plus Sprache, nicht der lokale
   * Formularstand: sonst wuerden halb getippte Koerperdaten mit uebernommen.
   * Die Darstellung (hell/dunkel) verhaelt sich schon immer so.
   */
  function handleLanguageChange(next: Language) {
    setLanguage(next);
    void saveProfile({ ...profile, language: next });
  }

  function handleThemeChange(next: ThemePreference) {
    setTheme(next);
    applyPreference(next);
  }

  async function handleShare() {
    // Frueher `window.location.origin` – in der nativen App ist das
    // `capacitor://localhost` bzw. `https://localhost`. Weiterempfohlen wurde
    // also eine Adresse, die auf keinem anderen Geraet existiert.
    const url = SHARE_URL;
    const text = t("Zyklus, Training und Ernährung in einer App, zu jeder Phase mit Quellen. Kostenlos und ohne Konto.", lang);

    // In der App das native Teilen-Blatt ueber das Plugin. Die Web-Share-API
    // steht in der WKWebView nicht zuverlaessig bereit.
    if (Capacitor.isNativePlatform()) {
      try {
        await Share.share({ title: "Rhythmus", text, url, dialogTitle: t("Rhythmus weiterempfehlen", lang) });
      } catch {
        // Teilen-Blatt abgebrochen – kein Fehlerzustand noetig.
      }
      return;
    }

    const shareData = { title: "Rhythmus", text, url };
    const nav = navigator as Navigator & {
      share?: (data: typeof shareData) => Promise<void>;
      canShare?: (data: typeof shareData) => boolean;
    };
    if (nav.share && (!nav.canShare || nav.canShare(shareData))) {
      try {
        await nav.share(shareData);
      } catch {
        // Nutzerin hat den Teilen-Dialog abgebrochen – kein Fehlerzustand nötig.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setShareStatus("copied");
    setTimeout(() => setShareStatus("idle"), 2000);
  }

  async function handleExport() {
    await downloadTextFile(backupFilename(), JSON.stringify(buildBackup(), null, 2));
    merkeManuelleSicherung();
  }

  async function handleImportFile(file: File) {
    const result = applyBackup(await file.text());
    if (!result.ok) {
      setImportState("error");
      return;
    }
    setImportState("done");
    // Neu laden, damit alle Seiten den eingespielten Stand sicher übernehmen.
    setTimeout(() => window.location.reload(), 700);
  }

  async function handleSave() {
    // Sollte durch den gesperrten Knopf nicht vorkommen – aber ein unsinniger
    // Koerperwert wandert sonst still in jede Naehrstoffrechnung.
    if (!bodyUsable) return;
    await saveProfile({
      ...profile,
      ...resolveBodyData(bodyDraft),
      dietType,
      language,
      lastPeriodStart,
      cycleLength,
      trainingDaysPerWeek,
      trainingIntensity,
      remindEnergyCheckin,
      remindTrainingDay,
      remindSupplements,
      reminderTimes,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  // Ungespeicherte Aenderungen? Sprache und Darstellung speichern sofort und
  // zaehlen nicht mit. Ist etwas offen, haengt der Knopf unten am Bildschirm
  // und sagt es – vorher lag er mitten auf der Seite, und wer vorbeiscrollte,
  // verlor die Eingaben beim Verlassen ohne Hinweis.
  const entwurf = {
    ...resolveBodyData(bodyDraft),
    dietType,
    lastPeriodStart,
    cycleLength,
    trainingDaysPerWeek,
    trainingIntensity,
    remindEnergyCheckin,
    remindTrainingDay,
    remindSupplements,
    reminderTimes,
  };
  const gespeichertStand = {
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    targetWeightKg: profile.targetWeightKg,
    dietType: profile.dietType,
    lastPeriodStart: profile.lastPeriodStart,
    cycleLength: profile.cycleLength,
    trainingDaysPerWeek: profile.trainingDaysPerWeek,
    trainingIntensity: profile.trainingIntensity,
    remindEnergyCheckin: profile.remindEnergyCheckin,
    remindTrainingDay: profile.remindTrainingDay,
    remindSupplements: profile.remindSupplements,
    reminderTimes: {
      remindEnergyCheckin: reminderTime(profile, "remindEnergyCheckin"),
      remindTrainingDay: reminderTime(profile, "remindTrainingDay"),
      remindSupplements: reminderTime(profile, "remindSupplements"),
    },
  };
  const ungespeichert = Object.entries(gespeichertStand).some(
    ([k, v]) => JSON.stringify(v) !== JSON.stringify((entwurf as Record<string, unknown>)[k]),
  );

  // Nur zur Anzeige: der Merker der stillen Sicherung.
  const autoBackupTage = tageSeitSicherung(letzteSicherungGelesen(), new Date());

  const cyclePct = ((cycleLength - CYCLE_MIN) / (CYCLE_MAX - CYCLE_MIN)) * 100;
  const daysPct = ((trainingDaysPerWeek - DAYS_MIN) / (DAYS_MAX - DAYS_MIN)) * 100;

  return (
    <>
      <div className="backbar">
        <Link to="/profil" className="bk">
          {t("← Zurück", lang)}
        </Link>
        <img className="blogo" src="/logo-mark.png" alt="" />
      </div>
      <div className="setttl">{t("Einstellungen", lang)}</div>

      <div className="app-body" style={{ paddingBottom: 40 }}>
        <button className="share-btn" onClick={handleShare}>
          <IconShare className="h-4 w-4" />
          {shareStatus === "copied" ? t("Link kopiert ✓", lang) : t("Rhythmus weiterempfehlen", lang)}
        </button>

        <button className="share-btn" style={{ marginTop: 9 }} onClick={openStoreForRating}>
          ⭐ {t("Rhythmus bewerten", lang)}
        </button>
        <div className="shelp">{t("Öffnet die Store-Seite. Bewertungen helfen anderen, die App zu finden.", lang)}</div>

        <button
          className="share-btn"
          onClick={() => {
            resetWalkthrough();
            window.location.href = "/";
          }}
        >
          🧭 {t("Rundgang erneut ansehen", lang)}
        </button>

        <div className="slabel">{t("Sprache", lang)}</div>
        <div className="two">
          {(["de", "en", "es"] as Language[]).map((l) => (
            <button key={l} className={`optbtn ${language === l ? "on" : ""}`} onClick={() => handleLanguageChange(l)}>
              {l === "de" ? t("Deutsch", lang) : l === "en" ? t("Englisch", lang) : t("Spanisch", lang)}
            </button>
          ))}
        </div>

        <div className="slabel">{t("Darstellung", lang)}</div>
        <div className="two">
          {(["system", "light", "dark"] as ThemePreference[]).map((p) => (
            <button
              key={p}
              className={`optbtn ${theme === p ? "on" : ""}`}
              onClick={() => handleThemeChange(p)}
            >
              {p === "system" ? t("Automatisch", lang) : p === "light" ? t("Hell", lang) : t("Dunkel", lang)}
            </button>
          ))}
        </div>
        <div className="shelp">{t("Automatisch folgt der Einstellung deines Geräts.", lang)}</div>

        <div className="slabel">{t("Ernährungsform", lang)}</div>
        {DIET_OPTIONS.map((d) => (
          <button key={d.id} className={`optrow ${dietType === d.id ? "on" : ""}`} onClick={() => setDietType(d.id)}>
            <b>{t(d.label, lang)}</b>
            <span>{t(d.hint, lang)}</span>
          </button>
        ))}

        <div className="slabel">{t("Zyklus", lang)}</div>
        <div className="shelp">
          {t(
            "Startwert, bis du deine Periode über „Periode eintragen\" einträgst – danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.",
            lang,
          )}
        </div>
        <div className="fieldwrap">
          <div className="field" style={{ marginBottom: 14 }}>
            <label>{t("Letzter Periodenbeginn", lang)}</label>
            <input
              type="date"
              value={lastPeriodStart}
              max={toLocalDateKey(new Date())}
              onChange={(e) => setLastPeriodStart(e.target.value)}
            />
          </div>
          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            {t("Durchschnittliche Zykluslänge:", lang)}{" "}
            <b style={{ color: "var(--darkpurple)" }}>
              {cycleLength} {t("Tage", lang)}
            </b>
          </label>
          <div className="slider">
            <button className="rd" onClick={() => setCycleLength((v) => Math.max(CYCLE_MIN, v - 1))}>
              −
            </button>
            <div className="track">
              <i style={{ width: `${cyclePct}%` }} />
              <b style={{ left: `${cyclePct}%` }} />
            </div>
            <button className="rd" onClick={() => setCycleLength((v) => Math.min(CYCLE_MAX, v + 1))}>
              +
            </button>
          </div>
          {hasHistory && (
            <div className="infobox">
              {t("Aus deiner Historie berechnet:", lang)}{" "}
              <b>
                {effective.cycleLength} {t("Tage Zyklus,", lang)} {effective.menstruationLength}{" "}
                {t("Tage Periode", lang)}
              </b>{" "}
              – {t("überschreibt die Werte oben automatisch.", lang)}
            </div>
          )}
        </div>

        <div className="slabel">{t("Körperdaten", lang)}</div>
        <div className="fieldgrid">
          <div className="field">
            <label>{t("Gewicht (kg)", lang)}</label>
            <input
              type="number"
              value={weightKg}
              min={BODY_LIMITS.weightKg.min}
              max={BODY_LIMITS.weightKg.max}
              onChange={(e) => setWeightKg(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>{t("Größe (cm)", lang)}</label>
            <input
              type="number"
              value={heightCm}
              min={BODY_LIMITS.heightCm.min}
              max={BODY_LIMITS.heightCm.max}
              onChange={(e) => setHeightCm(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>{t("Alter", lang)}</label>
            <input
              type="number"
              value={age}
              min={BODY_LIMITS.age.min}
              max={BODY_LIMITS.age.max}
              onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>{t("Zielgewicht (kg)", lang)}</label>
            <input
              type="number"
              value={targetWeightKg}
              min={BODY_LIMITS.targetWeightKg.min}
              max={BODY_LIMITS.targetWeightKg.max}
              onChange={(e) => setTargetWeightKg(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
        </div>

        <div className="slabel">{t("Training", lang)}</div>
        <div className="fieldwrap">
          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            {t("Trainingstage pro Woche:", lang)}{" "}
            <b style={{ color: "var(--darkpurple)" }}>{trainingDaysPerWeek}</b>
          </label>
          <div className="slider">
            <button className="rd" onClick={() => setTrainingDaysPerWeek((v) => Math.max(DAYS_MIN, v - 1))}>
              −
            </button>
            <div className="track">
              <i style={{ width: `${daysPct}%` }} />
              <b style={{ left: `${daysPct}%` }} />
            </div>
            <button className="rd" onClick={() => setTrainingDaysPerWeek((v) => Math.min(DAYS_MAX, v + 1))}>
              +
            </button>
          </div>
          <label style={{ fontSize: 12, color: "var(--muted)", display: "block", margin: "12px 0 8px" }}>
            {t("Trainingsintensität", lang)}
          </label>
          <div className="two" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {INTENSITY_OPTIONS.map((i) => (
              <button
                key={i}
                className={`optbtn ${trainingIntensity === i ? "on" : ""}`}
                style={{ padding: "11px 4px" }}
                onClick={() => setTrainingIntensity(i)}
              >
                {t(INTENSITY_LABEL_DE[i], lang)}
              </button>
            ))}
          </div>
          <div className="infobox" style={{ marginTop: 12 }}>
            <b>
              {t("Aktivitätsfaktor:", lang)} {activityFactor.toFixed(2)}×
            </b>{" "}
            –{" "}
            {t(
              "wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.",
              lang,
            )}
          </div>
        </div>

        <div className="slabel">{t("Erinnerungen", lang)}</div>
        <div className="shelp">
          {nativeReminders
            ? t("Die Erinnerungen kommen als Benachrichtigung auf dein Gerät – auch wenn Rhythmus geschlossen ist.", lang)
            : t("Im Browser erscheinen die Erinnerungen auf der Startseite. Benachrichtigungen auf dein Gerät gibt es in der App aus dem App Store oder Play Store.", lang)}
        </div>
        {nativeReminders && notifPermission === "denied" && (
          <div className="infobox" style={{ background: "var(--tint-coral)" }}>
            <b style={{ color: "var(--coral-text)" }}>{t("Benachrichtigungen sind für Rhythmus ausgeschaltet.", lang)}</b>{" "}
            {t("Erlaube sie in den Einstellungen deines Geräts. Bis dahin erscheinen die Erinnerungen nur auf der Startseite.", lang)}
          </div>
        )}
        {REMINDER_OPTIONS.map((r) => {
          const active = reminderState[r.key];
          return (
            <div key={r.key}>
              <button
                className="switchrow"
                style={active ? { marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } : undefined}
                onClick={() => void toggleReminder(r.key, !active)}
                aria-pressed={active}
              >
                <span className={`sw ${active ? "on" : ""}`}>
                  <i />
                </span>
                <span className="tx">
                  <b>{t(r.label, lang)}</b>
                  <span>{t(r.hint, lang)}</span>
                </span>
              </button>
              {active && (
                <div className="timerow">
                  <label htmlFor={`time-${r.key}`}>{t("Uhrzeit", lang)}</label>
                  <input
                    id={`time-${r.key}`}
                    type="time"
                    value={reminderTimes[r.key]}
                    onChange={(e) =>
                      setReminderTimes((prev) => ({ ...prev, [r.key]: e.target.value || prev[r.key] }))
                    }
                  />
                </div>
              )}
            </div>
          );
        })}

        {!bodyUsable && (
          <div className="infobox" style={{ background: "var(--tint-coral)" }}>
            <b style={{ color: "var(--coral-text)" }}>{t("Bitte Körperdaten prüfen.", lang)}</b>{" "}
            {t(
              "Gewicht, Größe und Alter müssen ausgefüllt und plausibel sein – sie tragen dein Kalorien- und Proteinziel.",
              lang,
            )}
          </div>
        )}
        <button
          className={`savebig ${ungespeichert ? "offen" : ""}`}
          onClick={handleSave}
          disabled={!bodyUsable || (!ungespeichert && !saved)}
        >
          {saved
            ? t("Gespeichert ✓", lang)
            : ungespeichert
              ? t("Änderungen speichern", lang)
              : t("Alles gespeichert", lang)}
        </button>

        <div className="hr" />

        <div className="slabel" id="sicherung">{t("Daten sichern", lang)}</div>
        <div className="shelp">
          {t(
            "Rhythmus speichert alles nur auf diesem Gerät. Lade dir regelmäßig eine Sicherung herunter – sonst sind deine Daten weg, wenn du die App entfernst oder das Gerät wechselst.",
            lang,
          )}
        </div>
        <button className="share-btn" onClick={handleExport}>
          <IconDownload className="h-4 w-4" />
          {t("Sicherung herunterladen", lang)}
        </button>
        <button className="share-btn" style={{ marginTop: 9 }} onClick={() => fileInput.current?.click()}>
          {t("Sicherung einspielen", lang)}
        </button>

        {/* Die stille Sicherung sichtbar machen. Etwas, das im Hintergrund
            passiert und nirgends steht, ist fuer die Nutzerin dasselbe wie
            nichts – sie kann sich nicht darauf verlassen, was sie nicht sieht.
            Der zweite Satz nennt die Grenze: ohne Geraetesicherung nuetzt die
            Datei nichts, und auf ein fremdes Geraet kommt man damit nicht. */}
        {Capacitor.isNativePlatform() && (
          <div className="infobox" style={{ marginTop: 10 }}>
            {autoBackupTage === null
              ? t("Zusätzlich legt Rhythmus automatisch eine Sicherung im App-Ordner an – beim nächsten Start zum ersten Mal.", lang)
              : autoBackupTage === 0
                ? t("Automatische Sicherung im App-Ordner: heute angelegt.", lang)
                : `${t("Automatische Sicherung im App-Ordner: vor", lang)} ${autoBackupTage} ${t("Tagen", lang)}.`}{" "}
            {t(
              "Sie wandert in die Gerätesicherung von iOS bzw. Android und kommt auf einem neuen Gerät zurück. Ohne Gerätesicherung und für den Wechsel auf ein fremdes Gerät brauchst du den Knopf oben.",
              lang,
            )}
          </div>
        )}
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) handleImportFile(file);
          }}
        />
        {importState === "done" && (
          <div className="infobox">{t("Sicherung eingespielt – die App wird neu geladen.", lang)}</div>
        )}
        {importState === "error" && (
          <div className="infobox" style={{ background: "var(--tint-coral)" }}>
            <b style={{ color: "var(--coral-text)" }}>
              {t("Datei konnte nicht gelesen werden.", lang)}
            </b>{" "}
            {t("Bitte wähle eine Sicherungsdatei, die du hier exportiert hast.", lang)}
          </div>
        )}
        <div className="shelp" style={{ marginTop: 10 }}>
          {t("Beim Einspielen wird dein aktueller Stand vollständig ersetzt.", lang)}
        </div>

        <div className="hr" />

        <div className="slabel">{t("Deine Daten", lang)}</div>
        <div className="acct">{t("Ohne Konto – deine Daten bleiben lokal auf diesem Gerät.", lang)}</div>

        {showDeleteConfirm ? (
          <div className="kontocard" style={{ borderColor: "var(--coral)" }}>
            <b>{t("Alle Daten wirklich löschen?", lang)}</b>
            <p>
              {t(
                "Alle deine Daten – Profil, Zyklus- und Trainingshistorie, eigene Rezepte – werden unwiderruflich gelöscht. Das kann nicht rückgängig gemacht werden.",
                lang,
              )}
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="savebig"
                style={{ margin: 0, padding: 11, fontSize: 13, background: "linear-gradient(135deg,#d4536f,#e67a96)" }}
                disabled={deleteBusy}
                onClick={async () => {
                  setDeleteBusy(true);
                  await deleteAccount();
                  setDeleteBusy(false);
                }}
              >
                {deleteBusy ? t("Wird gelöscht …", lang) : t("Endgültig löschen", lang)}
              </button>
              <button className="optbtn" style={{ padding: 11 }} onClick={() => setShowDeleteConfirm(false)}>
                {t("Abbrechen", lang)}
              </button>
            </div>
          </div>
        ) : (
          <button className="danger" onClick={() => setShowDeleteConfirm(true)}>
            {t("Alle Daten löschen", lang)}
          </button>
        )}

        <div className="hr" />

        <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingBottom: 6 }}>
          <Link to="/hilfe" className="privacy">
            {t("Hilfe & FAQ", lang)}
          </Link>
          <Link to="/datenschutz" className="privacy">
            {t("Datenschutzerklärung", lang)}
          </Link>
          <Link to="/impressum" className="privacy">
            {t("Impressum", lang)}
          </Link>
        </div>

        {/* Ohne diese Zeile liess sich bei einer Fehlermeldung nicht feststellen,
            welcher Stand gemeint war — weder von uns noch von der Nutzerin. */}
        {fassung && (
          <div className="shelp" style={{ textAlign: "center", paddingTop: 12, paddingBottom: 4 }}>
            {t("Version", lang)} {formatiereFassung(fassung)}
          </div>
        )}
      </div>
    </>
  );
}
