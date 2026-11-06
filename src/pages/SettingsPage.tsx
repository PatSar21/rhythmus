import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { formatiereFassung, ladeFassung, type AppFassung } from "../lib/appVersion";
import { getActivityFactor, getNutritionTargets } from "../lib/nutrition";
import { LIFE_STAGES, getLifeStage } from "../lib/content";
import { LP_UNTERTITEL } from "../lib/lebensphasenFakten";
import { Icon, type IconName } from "../components/icons";
import { useToast } from "../components/Toast";
import { applyPreference, getStoredPreference, type ThemePreference } from "../lib/theme";
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";
import { openStoreForRating, SHARE_URL } from "../lib/rate";
import { letzteSicherungGelesen, tageSeitSicherung } from "../lib/autoBackup";
import { resetWalkthrough } from "../components/Walkthrough";
import { getEffectiveCycleParams, toLocalDateKey } from "../lib/cycle";
import { applyBackup, backupFilename, buildBackup, merkeManuelleSicherung } from "../lib/backup";
import { downloadTextFile } from "../lib/download";
import type { DietType, Language, ReminderKey, TrainingIntensity, UserProfile } from "../lib/types";
import { reminderTime } from "../lib/reminderPlan";
import { OHNE_TEXTE, ohnePeriode, ohnePeriodeNachLebensphase } from "../lib/ohnePeriode";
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

/** Abschnitte in der Reihenfolge des Handoff v4: erst deine Angaben, dann die App. */
const ABSCHNITTE: { id: string; label: string }[] = [
  { id: "profil", label: "Profil" },
  { id: "zyklus", label: "Zyklus" },
  { id: "koerper", label: "Körper" },
  { id: "training", label: "Training" },
  { id: "ernaehrung", label: "Ernährung" },
  { id: "erinnerungen", label: "Erinnerungen" },
  { id: "sprache", label: "Sprache" },
  { id: "sicherung", label: "Sicherung" },
  { id: "daten", label: "Daten" },
  { id: "ueber", label: "Über" },
];

const PERIOD_MIN = 2;
const PERIOD_MAX = 10;

/** Stepper plus Schieberegler (Handoff v4). */
function StepperSlider({ wert, min, max, onChange, label, einheit }: { wert: number; min: number; max: number; onChange: (n: number) => void; label: string; einheit: string }) {
  return (
    <div className="stepslider">
      <div className="stepslider-kopf">
        <span>{label}</span>
        <div className="stepper">
          <button type="button" aria-label={`${label} −`} onClick={() => onChange(Math.max(min, wert - 1))}>
            −
          </button>
          <b>{wert}</b>
          <button type="button" aria-label={`${label} +`} onClick={() => onChange(Math.min(max, wert + 1))}>
            +
          </button>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={wert}
        aria-label={`${label} (${einheit})`}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export default function SettingsPage() {
  const { profile, saveProfile, periodLogs, deleteAccount } = useAppState();
  const lang = profile.language;
  const toast = useToast();
  /**
   * Zahlenfelder duerfen waehrend der Eingabe LEER sein.
   *
   * Vorher lief jede Eingabe durch `Number(e.target.value)`. Wer das Feld
   * loeschte, um seinen eigenen Wert einzutragen, bekam eine 0 hineingeschrieben
   * und tippte dann gegen sie an: aus "53" wurde "053". Seit dem Handoff v4
   * speichert jede Aenderung sofort – Koerperdaten aber nur, wenn sie plausibel
   * sind; sonst bleibt der alte Wert stehen und ein Hinweis sagt, warum.
   */
  const [weightKg, setWeightKg] = useState<BodyValue>(profile.weightKg);
  const [heightCm, setHeightCm] = useState<BodyValue>(profile.heightCm);
  const [age, setAge] = useState<BodyValue>(profile.age);
  const [targetWeightKg, setTargetWeightKg] = useState<BodyValue>(profile.targetWeightKg);
  const [name, setName] = useState(profile.name);
  const bodyDraft: BodyDraft = { weightKg, heightCm, age, targetWeightKg };
  const bodyUsable = requiredBodyDataComplete(bodyDraft) && outOfRangeFields(bodyDraft).length === 0;
  const [notifPermission, setNotifPermission] = useState<ReminderPermission>("unsupported");
  const [theme, setTheme] = useState<ThemePreference>(getStoredPreference());
  const [shareStatus, setShareStatus] = useState<"idle" | "copied">("idle");
  // Die Fassung wird asynchron geholt: nativ aus dem Paket, im Web aus
  // package.json. Bis sie da ist, steht die Zeile nicht da.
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

  // Vom Profil kommend (#sicherung, #koerper …) direkt zum Abschnitt springen.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) setTimeout(() => springe(id, false), 50);
  }, []);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [importState, setImportState] = useState<"idle" | "done" | "error">("idle");

  const effective = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const hasHistory = periodLogs.length >= 2;
  const activityFactor = getActivityFactor(profile.trainingDaysPerWeek, profile.trainingIntensity);
  const targets = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const nativeReminders = remindersSupported();

  useEffect(() => {
    void checkReminderPermission().then(setNotifPermission);
  }, []);

  function speichere(patch: Partial<UserProfile>) {
    void saveProfile({ ...profile, ...patch });
  }

  function aendereKoerper(feld: keyof BodyDraft, roh: string) {
    const wert: BodyValue = roh === "" ? "" : Number(roh);
    const neu = { ...bodyDraft, [feld]: wert };
    if (feld === "weightKg") setWeightKg(wert);
    if (feld === "heightCm") setHeightCm(wert);
    if (feld === "age") setAge(wert);
    if (feld === "targetWeightKg") setTargetWeightKg(wert);
    if (requiredBodyDataComplete(neu) && outOfRangeFields(neu).length === 0) speichere(resolveBodyData(neu));
  }

  function springe(id: string, weich = true) {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top: y, behavior: weich ? "smooth" : "auto" });
  }

  /**
   * Die Erlaubnis wird erst beim Einschalten erfragt, nicht beim Öffnen der
   * Seite: Wer keine Erinnerung will, soll auch nicht danach gefragt werden.
   */
  async function toggleReminder(key: ReminderKey, next: boolean) {
    speichere({ [key]: next } as Partial<UserProfile>);
    if (!next || !nativeReminders) return;
    setNotifPermission(await ensureReminderPermission());
  }

  function handleThemeChange(next: ThemePreference) {
    setTheme(next);
    applyPreference(next);
  }

  async function handleShare() {
    // Frueher `window.location.origin` – in der nativen App ist das
    // `capacitor://localhost`. Weiterempfohlen wurde also eine Adresse, die auf
    // keinem anderen Geraet existiert.
    const url = SHARE_URL;
    const text = t("Zyklus, Training und Ernährung in einer App, zu jeder Phase mit Quellen. Kostenlos und ohne Konto.", lang);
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
        // abgebrochen
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setShareStatus("copied");
    toast(t("Link kopiert ✓", lang));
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
    setTimeout(() => window.location.reload(), 700);
  }

  // Nur zur Anzeige: der Merker der stillen Sicherung.
  const autoBackupTage = tageSeitSicherung(letzteSicherungGelesen(), new Date());
  const bmi = targets.bmi;

  const ueberLinks: { icon: IconName; label: string; onClick?: () => void; to?: string }[] = [
    { icon: "share", label: shareStatus === "copied" ? "Link kopiert ✓" : "Rhythmus weiterempfehlen", onClick: () => void handleShare() },
    { icon: "star", label: "Rhythmus bewerten", onClick: openStoreForRating },
    {
      icon: "compass",
      label: "Rundgang erneut ansehen",
      onClick: () => {
        resetWalkthrough();
        window.location.href = "/";
      },
    },
    { icon: "chat", label: "Hilfe & FAQ", to: "/hilfe" },
    { icon: "lock", label: "Datenschutzerklärung", to: "/datenschutz" },
    { icon: "doc", label: "Impressum", to: "/impressum" },
  ];

  return (
    <>
      <div className="backbar">
        <Link to="/profil" className="bk">
          {t("← Profil", lang)}
        </Link>
      </div>
      <div className="setttl">{t("Einstellungen", lang)}</div>
      <div className="auto-gespeichert">
        <i /> {t("Änderungen werden automatisch gespeichert", lang)}
      </div>

      <nav className="sprungleiste" aria-label={t("Abschnitte", lang)}>
        {ABSCHNITTE.map((a) => (
          <button key={a.id} type="button" className="chip" onClick={() => springe(a.id)}>
            {t(a.label, lang)}
          </button>
        ))}
      </nav>

      <div className="app-body einstellungen" style={{ paddingBottom: 40 }}>
        {/* 1 · Profil */}
        <section id="profil">
          <div className="slabel">{t("Dein Profil", lang)}</div>
          <div className="card">
            <div className="field">
              <label htmlFor="s-name">{t("Name", lang)}</label>
              <input
                id="s-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => name.trim() !== profile.name && speichere({ name: name.trim() })}
              />
            </div>
          </div>
          <div className="card radioliste" role="radiogroup" aria-label={t("Lebensphase", lang)}>
            <div className="radio-titel">{t("Lebensphase", lang)}</div>
            {LIFE_STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                role="radio"
                aria-checked={profile.lifeStage === st.id}
                className={`radiozeile ${profile.lifeStage === st.id ? "an" : ""}`}
                onClick={() => {
                  const seit = ohnePeriodeNachLebensphase(st.id, profile.ohnePeriodeSeit, toLocalDateKey(new Date()));
                  speichere({ lifeStage: st.id, ohnePeriodeSeit: seit });
                  if (seit && !profile.ohnePeriodeSeit) toast(OHNE_TEXTE[lang].menopauseHinweis);
                }}
              >
                <span className="rz-text">
                  <b>
                    {t(st.label, lang)} <em>{t(st.ageRange, lang)}</em>
                  </b>
                  <span>{LP_UNTERTITEL[lang][st.id]}</span>
                </span>
                <span className="radio" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        {/* 2 · Zyklus */}
        <section id="zyklus">
          <div className="slabel">{t("Zyklus", lang)}</div>
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            <button
              className="switchrow"
              role="switch"
              aria-checked={ohnePeriode(profile)}
              onClick={() => speichere({ ohnePeriodeSeit: ohnePeriode(profile) ? undefined : toLocalDateKey(new Date()) })}
            >
              <span className="tx">
                <b>{OHNE_TEXTE[lang].schalter}</b>
                <span>{OHNE_TEXTE[lang].schalterHilfe}</span>
              </span>
              <span className={`sw ${ohnePeriode(profile) ? "on" : ""}`}>
                <i />
              </span>
            </button>
          </div>
          {!ohnePeriode(profile) && (
            <div className="card">
              <div className="field" style={{ marginBottom: 14 }}>
                <label htmlFor="s-periode">{t("Letzter Periodenbeginn", lang)}</label>
                <input
                  id="s-periode"
                  type="date"
                  value={profile.lastPeriodStart}
                  max={toLocalDateKey(new Date())}
                  onChange={(e) => e.target.value && speichere({ lastPeriodStart: e.target.value })}
                />
              </div>
              <StepperSlider
                wert={profile.cycleLength}
                min={CYCLE_MIN}
                max={CYCLE_MAX}
                label={t("Zykluslänge", lang)}
                einheit={t("Tage", lang)}
                onChange={(n) => speichere({ cycleLength: n })}
              />
              <StepperSlider
                wert={profile.periodLength ?? 5}
                min={PERIOD_MIN}
                max={PERIOD_MAX}
                label={t("Periodendauer", lang)}
                einheit={t("Tage", lang)}
                onChange={(n) => speichere({ periodLength: n })}
              />
              <div className="shelp" style={{ marginTop: 10 }}>
                {t(
                  "Startwert, bis du deine Periode über „Periode eintragen\" einträgst – danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.",
                  lang,
                )}
              </div>
              {hasHistory && (
                <div className="infobox">
                  {t("Aus deiner Historie berechnet:", lang)}{" "}
                  <b>
                    {effective.cycleLength} {t("Tage Zyklus,", lang)} {effective.menstruationLength} {t("Tage Periode", lang)}
                  </b>{" "}
                  – {t("überschreibt die Werte oben automatisch.", lang)}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 3 · Körperdaten */}
        <section id="koerper">
          <div className="slabel">{t("Körperdaten", lang)}</div>
          <div className="card">
            <div className="fieldgrid">
              {(
                [
                  ["weightKg", "Gewicht (kg)", weightKg],
                  ["heightCm", "Größe (cm)", heightCm],
                  ["age", "Alter", age],
                  ["targetWeightKg", "Zielgewicht (kg)", targetWeightKg],
                ] as const
              ).map(([feld, label, wert]) => (
                <div key={feld} className="field">
                  <label htmlFor={`s-${feld}`}>{t(label, lang)}</label>
                  <input
                    id={`s-${feld}`}
                    type="number"
                    inputMode="decimal"
                    value={wert}
                    min={BODY_LIMITS[feld].min}
                    max={BODY_LIMITS[feld].max}
                    onChange={(e) => aendereKoerper(feld, e.target.value)}
                  />
                </div>
              ))}
            </div>
            {!bodyUsable ? (
              <div className="infobox" style={{ background: "var(--tint-coral)" }}>
                <b style={{ color: "var(--coral-deep)" }}>{t("Bitte Körperdaten prüfen.", lang)}</b>{" "}
                {t("Gewicht, Größe und Alter müssen ausgefüllt und plausibel sein – sie tragen dein Kalorien- und Proteinziel.", lang)}
              </div>
            ) : (
              <div className="bmi-zeile">
                <span>BMI</span>
                <b>
                  {bmi.toFixed(1)} · {targets.bmiCategory}
                </b>
              </div>
            )}
          </div>
        </section>

        {/* 4 · Training */}
        <section id="training">
          <div className="slabel">{t("Training", lang)}</div>
          <div className="card">
            <StepperSlider
              wert={profile.trainingDaysPerWeek}
              min={DAYS_MIN}
              max={DAYS_MAX}
              label={t("Trainingstage pro Woche", lang)}
              einheit={t("Tage", lang)}
              onChange={(n) => speichere({ trainingDaysPerWeek: n })}
            />
            <div className="radio-titel" style={{ marginTop: 14 }}>
              {t("Trainingsintensität", lang)}
            </div>
            <div className="seg" style={{ marginBottom: 12 }}>
              {INTENSITY_OPTIONS.map((i) => (
                <button key={i} className={profile.trainingIntensity === i ? "on" : ""} onClick={() => speichere({ trainingIntensity: i })}>
                  {t(INTENSITY_LABEL_DE[i], lang)}
                </button>
              ))}
            </div>
            <div className="live-kacheln">
              <div style={{ background: "var(--tint-purple)" }}>
                <b>{activityFactor.toFixed(2)}×</b>
                <span>{t("Aktivitätsfaktor", lang)}</span>
              </div>
              <div style={{ background: "var(--tint-orange)" }}>
                <b>{targets.calorieTarget}</b>
                <span>{t("kcal-Ziel", lang)}</span>
              </div>
            </div>
            <div className="shelp" style={{ marginTop: 10, marginBottom: 0 }}>
              {t("wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.", lang)}
            </div>
          </div>
        </section>

        {/* 5 · Ernährungsform */}
        <section id="ernaehrung">
          <div className="slabel">{t("Ernährungsform", lang)}</div>
          <div className="card radioliste" role="radiogroup" aria-label={t("Ernährungsform", lang)}>
            {DIET_OPTIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={profile.dietType === d.id}
                className={`radiozeile ${profile.dietType === d.id ? "an" : ""}`}
                onClick={() => speichere({ dietType: d.id })}
              >
                <span className="rz-text">
                  <b>{t(d.label, lang)}</b>
                  <span>{t(d.hint, lang)}</span>
                </span>
                <span className="radio" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        {/* 6 · Erinnerungen */}
        <section id="erinnerungen">
          <div className="slabel">{t("Erinnerungen", lang)}</div>
          <div className="shelp">
            {nativeReminders
              ? t("Die Erinnerungen kommen als Benachrichtigung auf dein Gerät – auch wenn Rhythmus geschlossen ist.", lang)
              : t("Im Browser erscheinen die Erinnerungen auf der Startseite. Benachrichtigungen auf dein Gerät gibt es in der App aus dem App Store oder Play Store.", lang)}
          </div>
          {nativeReminders && notifPermission === "denied" && (
            <div className="infobox" style={{ background: "var(--tint-coral)", marginBottom: 10 }}>
              <b style={{ color: "var(--coral-deep)" }}>{t("Benachrichtigungen sind für Rhythmus ausgeschaltet.", lang)}</b>{" "}
              {t("Erlaube sie in den Einstellungen deines Geräts. Bis dahin erscheinen die Erinnerungen nur auf der Startseite.", lang)}
            </div>
          )}
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            {REMINDER_OPTIONS.map((r) => {
              const active = profile[r.key];
              return (
                <div key={r.key}>
                  <button className="switchrow" role="switch" aria-checked={active} onClick={() => void toggleReminder(r.key, !active)}>
                    <span className="tx">
                      <b>{t(r.label, lang)}</b>
                      <span>{t(r.hint, lang)}</span>
                    </span>
                    <span className={`sw ${active ? "on" : ""}`}>
                      <i />
                    </span>
                  </button>
                  {active && (
                    <div className="timerow">
                      <label htmlFor={`time-${r.key}`}>{t("Uhrzeit", lang)}</label>
                      <input
                        id={`time-${r.key}`}
                        type="time"
                        value={reminderTime(profile, r.key)}
                        onChange={(e) =>
                          e.target.value && speichere({ reminderTimes: { ...(profile.reminderTimes ?? {}), [r.key]: e.target.value } })
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7 · Sprache & Darstellung */}
        <section id="sprache">
          <div className="slabel">{t("Sprache & Darstellung", lang)}</div>
          <div className="card">
            <div className="radio-titel">{t("Sprache", lang)}</div>
            {/* Die Sprache wird sofort gespeichert – die ganze Oberflaeche wechselt
                beim Antippen sichtbar, das liest sich wie "erledigt". */}
            <div className="seg">
              {(["de", "en", "es"] as Language[]).map((l) => (
                <button key={l} className={lang === l ? "on" : ""} onClick={() => speichere({ language: l })}>
                  {l === "de" ? t("Deutsch", lang) : l === "en" ? t("Englisch", lang) : t("Spanisch", lang)}
                </button>
              ))}
            </div>
            <div className="radio-titel">{t("Darstellung", lang)}</div>
            <div className="seg" style={{ marginBottom: 6 }}>
              {(["system", "light", "dark"] as ThemePreference[]).map((p) => (
                <button key={p} className={theme === p ? "on" : ""} onClick={() => handleThemeChange(p)}>
                  {p === "system" ? t("Automatisch", lang) : p === "light" ? t("Hell", lang) : t("Dunkel", lang)}
                </button>
              ))}
            </div>
            <div className="shelp" style={{ margin: 0 }}>{t("Automatisch folgt der Einstellung deines Geräts.", lang)}</div>
          </div>
        </section>

        {/* 8 · Daten sichern */}
        <section id="sicherung">
          <div className="slabel">{t("Daten sichern", lang)}</div>
          <div className="card">
            <div className="shelp" style={{ marginTop: 0 }}>
              {t(
                "Rhythmus speichert alles nur auf diesem Gerät. Lade dir regelmäßig eine Sicherung herunter – sonst sind deine Daten weg, wenn du die App entfernst oder das Gerät wechselst.",
                lang,
              )}
            </div>
            <button className="savebig dunkel" style={{ marginTop: 4 }} onClick={handleExport}>
              <Icon name="share" size={18} /> {t("Sicherung herunterladen", lang)}
            </button>
            <button className="share-btn" onClick={() => fileInput.current?.click()}>
              {t("Sicherung einspielen", lang)}
            </button>
            {/* Die stille Sicherung sichtbar machen. Etwas, das im Hintergrund
                passiert und nirgends steht, ist fuer die Nutzerin dasselbe wie nichts. */}
            {Capacitor.isNativePlatform() && (
              <div className="infobox">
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
                if (file) void handleImportFile(file);
              }}
            />
            {importState === "done" && <div className="infobox">{t("Sicherung eingespielt – die App wird neu geladen.", lang)}</div>}
            {importState === "error" && (
              <div className="infobox" style={{ background: "var(--tint-coral)" }}>
                <b style={{ color: "var(--coral-deep)" }}>{t("Datei konnte nicht gelesen werden.", lang)}</b>{" "}
                {t("Bitte wähle eine Sicherungsdatei, die du hier exportiert hast.", lang)}
              </div>
            )}
            <div className="hint" style={{ textAlign: "left" }}>
              {t("Beim Einspielen wird dein aktueller Stand vollständig ersetzt.", lang)}
            </div>
          </div>
        </section>

        {/* 9 · Deine Daten */}
        <section id="daten">
          <div className="slabel">{t("Deine Daten", lang)}</div>
          <div className="acct">{t("Ohne Konto – deine Daten bleiben lokal auf diesem Gerät.", lang)}</div>
          <Link to="/profil/daten" className="mythos-link">
            {t("Was Rhythmus über dich weiß", lang)} →
          </Link>
          {showDeleteConfirm ? (
            <div className="loeschen-bestaetigen">
              <b>{t("Alle Daten wirklich löschen?", lang)}</b>
              <p>
                {t(
                  "Alle deine Daten – Profil, Zyklus- und Trainingshistorie, eigene Rezepte – werden unwiderruflich gelöscht. Das kann nicht rückgängig gemacht werden.",
                  lang,
                )}
              </p>
              <div className="knopfreihe">
                <button type="button" className="optbtn" onClick={() => setShowDeleteConfirm(false)}>
                  {t("Abbrechen", lang)}
                </button>
                <button
                  type="button"
                  className="loeschen-knopf"
                  disabled={deleteBusy}
                  onClick={async () => {
                    setDeleteBusy(true);
                    await deleteAccount();
                    setDeleteBusy(false);
                  }}
                >
                  {deleteBusy ? t("Wird gelöscht …", lang) : t("Endgültig löschen", lang)}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="loeschen-start" onClick={() => setShowDeleteConfirm(true)}>
              {t("Alle Daten löschen", lang)}
            </button>
          )}
        </section>

        {/* 10 · Über Rhythmus */}
        <section id="ueber">
          <div className="slabel">{t("Über Rhythmus", lang)}</div>
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            {ueberLinks.map((l) =>
              l.to ? (
                <Link key={l.label} to={l.to} className="setrow2">
                  <div className="si ic-lila">
                    <Icon name={l.icon} size={18} />
                  </div>
                  {t(l.label, lang)}
                  <Icon name="chevron" size={16} className="chev" />
                </Link>
              ) : (
                <button key={l.label} type="button" className="setrow2" onClick={l.onClick}>
                  <div className="si ic-lila">
                    <Icon name={l.icon} size={18} />
                  </div>
                  {t(l.label, lang)}
                  <Icon name="chevron" size={16} className="chev" />
                </button>
              ),
            )}
          </div>
          <div className="shelp" style={{ marginTop: 8 }}>{t("Öffnet die Store-Seite. Bewertungen helfen anderen, die App zu finden.", lang)}</div>
          {/* Transparenzhinweis: die App ist mit KI-Unterstuetzung entstanden. */}
          <div className="shelp" style={{ textAlign: "center", paddingTop: 16 }}>
            {t("Rhythmus wurde mit Unterstützung von künstlicher Intelligenz entwickelt.", lang)}
          </div>
          {/* Ohne diese Zeile liess sich bei einer Fehlermeldung nicht feststellen,
              welcher Stand gemeint war. */}
          {fassung && (
            <div className="shelp" style={{ textAlign: "center", paddingTop: 12, paddingBottom: 4 }}>
              {t("Version", lang)} {formatiereFassung(fassung)}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
