import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { dietLabel, getActivityFactor } from "../lib/nutrition";
import { applyTheme, getStoredTheme, type Theme } from "../lib/theme";
import { getEffectiveCycleParams } from "../lib/cycle";
import type { DietType, Language, TrainingIntensity } from "../lib/types";

const DIET_OPTIONS: { id: DietType; hint: string }[] = [
  { id: "omnivor", hint: "Fleisch, Fisch, alles dabei" },
  { id: "vegetarisch", hint: "Kein Fleisch, kein Fisch" },
  { id: "vegan", hint: "Rein pflanzlich" },
];

const INTENSITY_OPTIONS: TrainingIntensity[] = ["leicht", "moderat", "intensiv"];
const INTENSITY_LABEL_DE: Record<TrainingIntensity, string> = { leicht: "Leicht", moderat: "Moderat", intensiv: "Intensiv" };

const REMINDER_OPTIONS: { key: "remindEnergyCheckin" | "remindTrainingDay" | "remindSupplements"; label: string; hint: string }[] = [
  {
    key: "remindEnergyCheckin",
    label: "Tägliches Energie-Check-in",
    hint: "Erinnert dich auf der Startseite, wenn du dein Energielevel heute noch nicht eingetragen hast.",
  },
  {
    key: "remindTrainingDay",
    label: "Trainingstag-Erinnerung",
    hint: "Zeigt einen Hinweis, wenn heute laut deinem Plan ein Trainingstag ist.",
  },
  {
    key: "remindSupplements",
    label: "Supplement-Erinnerung",
    hint: "Zeigt die Supplement-Empfehlung deiner aktuellen Lebensphase auf der Startseite.",
  },
];

export default function SettingsPage() {
  const { profile, saveProfile, session, linkEmail, periodLogs, deleteAccount } = useAppState();
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [age, setAge] = useState(profile.age);
  const [targetWeightKg, setTargetWeightKg] = useState(profile.targetWeightKg);
  const [dietType, setDietType] = useState<DietType>(profile.dietType);
  const [language, setLanguage] = useState<Language>(profile.language);
  const [lastPeriodStart, setLastPeriodStart] = useState(profile.lastPeriodStart);
  const [cycleLength, setCycleLength] = useState(profile.cycleLength);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState(profile.trainingDaysPerWeek);
  const [trainingIntensity, setTrainingIntensity] = useState<TrainingIntensity>(profile.trainingIntensity);
  const [customSport, setCustomSport] = useState(profile.customSport);
  const [remindEnergyCheckin, setRemindEnergyCheckin] = useState(profile.remindEnergyCheckin);
  const [remindTrainingDay, setRemindTrainingDay] = useState(profile.remindTrainingDay);
  const [remindSupplements, setRemindSupplements] = useState(profile.remindSupplements);
  const [theme, setTheme] = useState<Theme>(getStoredTheme());
  const [saved, setSaved] = useState(false);

  function handleThemeChange(next: Theme) {
    setTheme(next);
    applyTheme(next);
  }

  const reminderState: Record<string, boolean> = { remindEnergyCheckin, remindTrainingDay, remindSupplements };
  const reminderSetters: Record<string, (v: boolean) => void> = {
    remindEnergyCheckin: setRemindEnergyCheckin,
    remindTrainingDay: setRemindTrainingDay,
    remindSupplements: setRemindSupplements,
  };

  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [linkStatus, setLinkStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [linkErrorMsg, setLinkErrorMsg] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const lang = language;
  const hasPasswordIdentity = session?.user.identities?.some((i) => i.provider === "email") ?? false;

  async function handleSave() {
    await saveProfile({
      ...profile,
      weightKg,
      heightCm,
      age,
      targetWeightKg,
      dietType,
      language,
      lastPeriodStart,
      cycleLength,
      trainingDaysPerWeek,
      trainingIntensity,
      customSport,
      remindEnergyCheckin,
      remindTrainingDay,
      remindSupplements,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleLinkEmail() {
    setLinkStatus("loading");
    const { error } = await linkEmail(emailInput, passwordInput);
    if (error) {
      setLinkErrorMsg(error);
      setLinkStatus("error");
    } else {
      setLinkStatus("done");
    }
  }

  async function handleDeleteAccount() {
    setDeleteBusy(true);
    setDeleteError("");
    const { error } = await deleteAccount();
    setDeleteBusy(false);
    if (error) setDeleteError(error);
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <Link to="/" className="text-sm text-ink-soft">
        {t("← Zurück", lang)}
      </Link>
      <h1 className="mt-4 font-serif text-3xl text-ink">{t("Einstellungen", lang)}</h1>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Sprache", lang)}</h2>
        <div className="mt-2 flex gap-2">
          {(["de", "en"] as Language[]).map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={`flex-1 rounded-lg border p-3.5 text-center font-medium transition-colors ${
                language === l ? "border-accent bg-accent/10 text-ink" : "border-ink/10 bg-surface text-ink-soft"
              }`}
            >
              {l === "de" ? t("Deutsch", lang) : t("Englisch", lang)}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Darstellung", lang)}</h2>
        <div className="mt-2 flex gap-2">
          {(["dark", "light"] as Theme[]).map((th) => (
            <button
              key={th}
              onClick={() => handleThemeChange(th)}
              className={`flex-1 rounded-lg border p-3.5 text-center font-medium transition-colors ${
                theme === th ? "border-accent bg-accent/10 text-ink" : "border-ink/10 bg-surface text-ink-soft"
              }`}
            >
              {th === "dark" ? t("Dunkel", lang) : t("Hell", lang)}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Ernährungsform", lang)}</h2>
        <div className="mt-2 flex flex-col gap-2">
          {DIET_OPTIONS.map((d) => (
            <button
              key={d.id}
              onClick={() => setDietType(d.id)}
              className={`rounded-lg border p-4 text-left transition-colors ${
                dietType === d.id ? "border-accent bg-accent/10" : "border-ink/10 bg-surface"
              }`}
            >
              <span className="font-medium text-ink">{dietLabel(d.id, lang)}</span>
              <p className="mt-0.5 text-sm text-ink-soft">{t(d.hint, lang)}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Zyklus ", lang).trim()}</h2>
        <p className="mt-1 text-xs text-ink-soft">
          {t(
            "Startwert, bis du deine Periode über \"Periode beginnt heute\" auf der Startseite einträgst — danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.",
            lang,
          )}
        </p>
        <div className="mt-2 flex flex-col gap-5 rounded-lg border border-ink/10 bg-surface p-4">
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Letzter Periodenbeginn", lang)}</span>
            <input
              type="date"
              value={lastPeriodStart}
              onChange={(e) => setLastPeriodStart(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
              className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3.5 text-ink outline-none focus:border-accent [color-scheme:dark]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">
              {t("Durchschnittliche Zykluslänge:", lang)} <strong className="text-ink">{cycleLength} {t("Tage", lang)}</strong>
            </span>
            <input
              type="range"
              min={21}
              max={40}
              value={cycleLength}
              onChange={(e) => setCycleLength(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
          {periodLogs.length >= 2 && (
            <p className="rounded-lg bg-bg px-3.5 py-2.5 text-xs text-ink-soft">
              {t("Aus deiner Historie berechnet", lang)}:{" "}
              <strong className="text-ink">
                {getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs).cycleLength} {t("Tage Zyklus", lang)}
              </strong>
              {", "}
              <strong className="text-ink">
                {getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs).menstruationLength}{" "}
                {t("Tage Periode", lang)}
              </strong>
              {" — "}
              {t("überschreibt die Werte oben automatisch.", lang)}
            </p>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Körperdaten", lang)}</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Gewicht (kg)", lang)}</span>
            <input
              type="number"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              min={30}
              max={200}
              className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Größe (cm)", lang)}</span>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              min={120}
              max={220}
              className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Alter", lang)}</span>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              min={14}
              max={90}
              className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Zielgewicht (kg)", lang)}</span>
            <input
              type="number"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(Number(e.target.value))}
              min={30}
              max={200}
              className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
          </label>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Training", lang)}</h2>
        <div className="mt-2 flex flex-col gap-5 rounded-lg border border-ink/10 bg-surface p-4">
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">
              {t("Trainingstage pro Woche:", lang)} <strong className="text-ink">{trainingDaysPerWeek}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={7}
              value={trainingDaysPerWeek}
              onChange={(e) => setTrainingDaysPerWeek(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
          <div>
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Trainingsintensität", lang)}</span>
            <div className="flex gap-2">
              {INTENSITY_OPTIONS.map((i) => (
                <button
                  key={i}
                  onClick={() => setTrainingIntensity(i)}
                  className={`flex-1 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                    trainingIntensity === i ? "border-accent bg-accent/10 text-ink" : "border-ink/10 bg-bg text-ink-soft"
                  }`}
                >
                  {t(INTENSITY_LABEL_DE[i], lang)}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-ink-soft">
            {t("Bestimmt zusammen mit deinen Trainingstagen deinen Aktivitätsfaktor für den Kalorienbedarf.", lang)}
          </p>
          <p className="rounded-lg bg-bg px-3.5 py-2.5 text-xs text-ink-soft">
            {t("Aktivitätsfaktor", lang)}: <strong className="text-ink">{getActivityFactor(trainingDaysPerWeek, trainingIntensity).toFixed(2)}×</strong>
            <br />
            {t("Wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.", lang)}
          </p>
          <label className="block">
            <span className="mb-1.5 block text-sm text-ink-soft">{t("Eigene Sportart (optional)", lang)}</span>
            <input
              type="text"
              value={customSport}
              onChange={(e) => setCustomSport(e.target.value)}
              placeholder={t("z. B. Laufen, Schwimmen, Yoga, Fußball …", lang)}
              className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
            <p className="mt-1.5 text-xs text-ink-soft">
              {t(
                "Trägst du hier deine eigene Sportart ein, ersetzt sie an deinen Trainingstagen den Rhythmus-Standardplan (Kraft/Cardio).",
                lang,
              )}
            </p>
          </label>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Erinnerungen", lang)}</h2>
        <p className="mt-1 text-xs text-ink-soft">
          {t("Wähle selbst, an was dich Rhythmus auf der Startseite erinnern soll.", lang)}
        </p>
        <div className="mt-2 flex flex-col gap-2">
          {REMINDER_OPTIONS.map((r) => {
            const active = reminderState[r.key];
            return (
              <button
                key={r.key}
                onClick={() => reminderSetters[r.key](!active)}
                className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                  active ? "border-accent bg-accent/10" : "border-ink/10 bg-surface"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                    active ? "justify-end bg-accent" : "justify-start bg-ink/15"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-bg" />
                </span>
                <span>
                  <span className="block font-medium text-ink">{t(r.label, lang)}</span>
                  <span className="mt-0.5 block text-xs text-ink-soft">{t(r.hint, lang)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <button
        onClick={handleSave}
        className="mt-8 w-full rounded-lg bg-accent py-3.5 font-medium tracking-wide text-accent-ink transition-opacity active:opacity-90"
      >
        {saved ? t("Gespeichert ✓", lang) : t("Speichern", lang)}
      </button>

      <section className="mt-10 border-t border-ink/10 pt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("Konto", lang)}</h2>
        <p className="mt-2 text-xs text-ink-soft">
          {t("Angemeldet mit", lang)}: {session?.user.email}
        </p>

        {hasPasswordIdentity || linkStatus === "done" ? (
          <p className="mt-3 rounded-lg border border-ink/10 bg-surface p-3.5 text-sm text-ink">
            {t("E-Mail-Konto verbunden ✓", lang)}
          </p>
        ) : (
          <div className="mt-3 rounded-lg border border-ink/10 bg-surface p-4">
            <p className="text-sm font-medium text-ink">{t("E-Mail-Konto verbinden", lang)}</p>
            <p className="mt-1 text-xs text-ink-soft">
              {t("Verknüpfe zusätzlich eine E-Mail-Adresse, damit du dich auch ohne Google anmelden kannst.", lang)}
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={t("E-Mail-Adresse", lang)}
                className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-accent"
              />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={t("Passwort", lang)}
                className="w-full rounded-lg border border-ink/10 bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-accent"
              />
              {linkStatus === "error" && <p className="text-xs text-phase-menstruation">{linkErrorMsg}</p>}
              <button
                onClick={handleLinkEmail}
                disabled={!emailInput || !passwordInput || linkStatus === "loading"}
                className="rounded-lg bg-accent py-2.5 text-sm font-medium text-accent-ink transition-opacity active:opacity-90 disabled:opacity-40"
              >
                {t("Verbinden", lang)}
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-ink/10 pt-6">
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="text-sm text-phase-menstruation underline underline-offset-2"
            >
              {t("Konto löschen", lang)}
            </button>
          ) : (
            <div className="rounded-lg border border-phase-menstruation/40 bg-surface p-4">
              <p className="text-sm font-medium text-ink">{t("Konto wirklich löschen?", lang)}</p>
              <p className="mt-1.5 text-xs text-ink-soft">
                {t(
                  "Alle deine Daten — Profil, Zyklus- und Trainingshistorie, eigene Rezepte — werden unwiderruflich gelöscht. Das kann nicht rückgängig gemacht werden.",
                  lang,
                )}
              </p>
              {deleteError && <p className="mt-2 text-xs text-phase-menstruation">{deleteError}</p>}
              <div className="mt-3 flex gap-2.5">
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteBusy}
                  className="rounded-lg bg-phase-menstruation py-2.5 px-4 text-sm font-medium text-white transition-opacity active:opacity-90 disabled:opacity-60"
                >
                  {deleteBusy ? t("Wird gelöscht …", lang) : t("Endgültig löschen", lang)}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleteBusy}
                  className="rounded-lg border border-ink/15 py-2.5 px-4 text-sm font-medium text-ink transition-opacity active:opacity-90 disabled:opacity-60"
                >
                  {t("Abbrechen", lang)}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6">
          <Link to="/datenschutz" className="text-xs text-ink-soft underline underline-offset-2">
            {t("Datenschutzerklärung", lang)}
          </Link>
        </div>
      </section>
    </div>
  );
}
