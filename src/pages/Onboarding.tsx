import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppState";
import Landing from "./Landing";
import { LIFE_STAGES } from "../lib/content";
import { t } from "../lib/i18n";
import { dietLabel, getActivityFactor } from "../lib/nutrition";
import { toLocalDateKey } from "../lib/cycle";
import type { DietType, LifeStageId, TrainingIntensity } from "../lib/types";

const STEPS = ["welcome", "name", "lifestage", "cycle", "body", "diet", "done"] as const;
type Step = (typeof STEPS)[number];

const DIET_OPTIONS: { id: DietType; hint: string }[] = [
  { id: "omnivor", hint: "Fleisch, Fisch, alles dabei" },
  { id: "vegetarisch", hint: "Kein Fleisch, kein Fisch" },
  { id: "vegan", hint: "Rein pflanzlich" },
];

const INTENSITY_OPTIONS: TrainingIntensity[] = ["leicht", "moderat", "intensiv"];
const INTENSITY_LABEL_DE: Record<TrainingIntensity, string> = { leicht: "Leicht", moderat: "Moderat", intensiv: "Intensiv" };

export default function Onboarding() {
  const { profile, saveProfile, session, startLocalSession } = useAppState();
  const navigate = useNavigate();
  const lang = profile.language;
  const [step, setStep] = useState<Step>(session ? "name" : "welcome");
  const [consentGiven, setConsentGiven] = useState(false);

  const [name, setName] = useState(profile.name);
  const [lifeStage, setLifeStage] = useState<LifeStageId>(profile.lifeStage);
  const [lastPeriodStart, setLastPeriodStart] = useState(profile.lastPeriodStart);
  const [cycleLength, setCycleLength] = useState(profile.cycleLength);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [age, setAge] = useState(profile.age);
  const [targetWeightKg, setTargetWeightKg] = useState(profile.targetWeightKg);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState(profile.trainingDaysPerWeek);
  const [trainingIntensity, setTrainingIntensity] = useState<TrainingIntensity>(profile.trainingIntensity);
  const [dietType, setDietType] = useState<DietType>(profile.dietType);

  function goTo(next: Step) {
    setStep(next);
  }

  async function handleStart() {
    // Ist das Onboarding bereits abgeschlossen, wechselt die Shell direkt in die App;
    // andernfalls geht es hier mit dem ersten Schritt weiter.
    await startLocalSession();
    setStep("name");
  }

  async function finish() {
    await saveProfile({
      name,
      lifeStage,
      lastPeriodStart,
      cycleLength,
      weightKg,
      heightCm,
      age,
      targetWeightKg,
      trainingDaysPerWeek,
      trainingIntensity,
      customExercisesByDay: profile.customExercisesByDay,
      customTitleByDay: profile.customTitleByDay,
      remindEnergyCheckin: profile.remindEnergyCheckin,
      remindTrainingDay: profile.remindTrainingDay,
      remindSupplements: profile.remindSupplements,
      dietType,
      language: profile.language,
      onboardingComplete: true,
    });
    navigate("/");
  }

  if (step === "welcome") {
    return <Landing consentGiven={consentGiven} onConsentChange={setConsentGiven} onStart={handleStart} />;
  }

  return (
    <div className="flex min-h-full flex-col bg-bg px-6 pb-10 pt-14">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
        {step === "name" && (
          <StepShell
            title={t("Wie dürfen wir dich nennen?", lang)}
            onBack={() => goTo("welcome")}
            onNext={() => goTo("lifestage")}
            nextDisabled={false}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
          >
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("Vorname", lang)}
              className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
            />
          </StepShell>
        )}

        {step === "lifestage" && (
          <StepShell
            title={t("In welcher Lebensphase bist du gerade?", lang)}
            subtitle={t("Das bestimmt Trainings- und Ernährungsschwerpunkte.", lang)}
            onBack={() => goTo("name")}
            onNext={() => goTo("cycle")}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
          >
            <div className="flex flex-col gap-3">
              {LIFE_STAGES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setLifeStage(s.id)}
                  className={`optrow ${lifeStage === s.id ? "on" : ""}`}
                >
                  <b style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    {t(s.label, lang)}
                    <span style={{ fontSize: 11, color: "var(--muted)", fontWeight: 500 }}>{t(s.ageRange, lang)}</span>
                  </b>
                  <span>{t(s.tagline, lang)}</span>
                </button>
              ))}
            </div>
          </StepShell>
        )}

        {step === "cycle" && (
          <StepShell
            title={t("Ein Detail zu deinem Zyklus", lang)}
            subtitle={t("Damit wir wissen, in welcher Zyklusphase du heute bist. Du kannst das jederzeit ändern.", lang)}
            onBack={() => goTo("lifestage")}
            onNext={() => goTo("body")}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
          >
            <div className="flex flex-col gap-5">
              <label className="block">
                <span className="mb-1.5 block text-sm text-ink-soft">{t("Letzter Periodenbeginn", lang)}</span>
                <input
                  type="date"
                  value={lastPeriodStart}
                  onChange={(e) => setLastPeriodStart(e.target.value)}
                  max={toLocalDateKey(new Date())}
                  className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm text-ink-soft">
                  {t("Durchschnittliche Zykluslänge:", lang)} <strong className="text-ink">{cycleLength} {t("Tage", lang)}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCycleLength((v) => Math.max(21, v - 1))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-lg text-ink transition-opacity active:opacity-70"
                    aria-label="−1"
                  >
                    −
                  </button>
                  <input
                    type="range"
                    min={21}
                    max={40}
                    step={1}
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    className="w-full accent-accent"
                    style={{ touchAction: "manipulation" }}
                  />
                  <button
                    type="button"
                    onClick={() => setCycleLength((v) => Math.min(40, v + 1))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-lg text-ink transition-opacity active:opacity-70"
                    aria-label="+1"
                  >
                    +
                  </button>
                </div>
              </label>
              {lifeStage === "perimenopause" && (
                <p className="rounded-lg border border-ink/10 px-3.5 py-2.5 text-xs text-ink-soft" style={{ backgroundColor: "var(--color-phase-luteal-soft)" }}>
                  {t(
                    "In der Perimenopause wird der Zyklus oft unregelmäßig — nutze einen groben Schätzwert, du kannst das Datum jederzeit korrigieren.",
                    lang,
                  )}
                </p>
              )}
            </div>
          </StepShell>
        )}

        {step === "body" && (
          <StepShell
            title={t("Ein paar Körperdaten", lang)}
            subtitle={t("Damit Portionsgrößen und Nährstoffziele zu dir passen, nicht zu einer Durchschnittsperson.", lang)}
            onBack={() => goTo("cycle")}
            onNext={() => goTo("diet")}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
          >
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Gewicht (kg)", lang)}</span>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    min={30}
                    max={200}
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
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
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Alter", lang)}</span>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    min={14}
                    max={90}
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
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
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
                  />
                </label>
              </div>
              <p className="text-xs text-ink-soft">
                {t("Kein Zielgewicht im Kopf? Einfach dasselbe wie dein aktuelles Gewicht eintragen.", lang)}
              </p>
              <div className="border-t border-ink/10 pt-5">
                <span className="mb-1.5 block text-sm font-semibold uppercase tracking-wide text-ink-soft">
                  {t("Training", lang)}
                </span>
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-sm text-ink-soft">
                    {t("Trainingstage pro Woche:", lang)} <strong className="text-ink">{trainingDaysPerWeek}</strong>
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setTrainingDaysPerWeek((v) => Math.max(0, v - 1))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-lg text-ink transition-opacity active:opacity-70"
                      aria-label="−1"
                    >
                      −
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={7}
                      step={1}
                      value={trainingDaysPerWeek}
                      onChange={(e) => setTrainingDaysPerWeek(Number(e.target.value))}
                      className="w-full accent-accent"
                      style={{ touchAction: "manipulation" }}
                    />
                    <button
                      type="button"
                      onClick={() => setTrainingDaysPerWeek((v) => Math.min(7, v + 1))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-lg text-ink transition-opacity active:opacity-70"
                      aria-label="+1"
                    >
                      +
                    </button>
                  </div>
                </label>
                <div className="mt-4">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Trainingsintensität", lang)}</span>
                  <div className="flex gap-2">
                    {INTENSITY_OPTIONS.map((i) => (
                      <button
                        key={i}
                        onClick={() => setTrainingIntensity(i)}
                        className={`optbtn ${trainingIntensity === i ? "on" : ""}`}
                        style={{ padding: "11px 4px", fontSize: 13 }}
                      >
                        {t(INTENSITY_LABEL_DE[i], lang)}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="infobox">
                  {t("Aktivitätsfaktor", lang)}: <strong className="text-ink">{getActivityFactor(trainingDaysPerWeek, trainingIntensity).toFixed(2)}×</strong>
                  <br />
                  {t("Wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.", lang)}
                </p>
                <p className="mt-4 rounded-lg bg-surface px-3.5 py-2.5 text-xs text-ink-soft">
                  {t(
                    "Übungen pro Tag anpassen kannst du später jederzeit auf der Sport-Seite — direkt bei den Übungen, die du ändern möchtest.",
                    lang,
                  )}
                </p>
              </div>
            </div>
          </StepShell>
        )}

        {step === "diet" && (
          <StepShell
            title={t("Wie ernährst du dich?", lang)}
            subtitle={t("Rezepte und Einkaufslisten passen sich automatisch an. Du kannst das jederzeit in den Einstellungen ändern.", lang)}
            onBack={() => goTo("body")}
            onNext={() => goTo("done")}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
          >
            <div className="flex flex-col gap-3">
              {DIET_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDietType(d.id)}
                  className={`optrow ${dietType === d.id ? "on" : ""}`}
                >
                  <b>{dietLabel(d.id, lang)}</b>
                  <span>{t(d.hint, lang)}</span>
                </button>
              ))}
            </div>
          </StepShell>
        )}

        {step === "done" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="mb-6 h-px w-10 bg-accent" />
            <h1 className="font-serif text-2xl text-ink">{t("Alles bereit", lang)}{name ? `, ${name}` : ""}.</h1>
            <p className="mt-2 text-ink-soft">{t("Dein Plan für heute ist da.", lang)}</p>
            <button
              onClick={finish}
              className="mt-10 w-full rounded-lg bg-accent py-3.5 font-medium tracking-wide text-accent-ink transition-opacity active:opacity-90"
            >
              {t("Los geht's", lang)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function StepShell({
  title,
  subtitle,
  onBack,
  onNext,
  nextDisabled,
  nextLabel,
  backLabel,
  children,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel: string;
  backLabel: string;
  children: React.ReactNode;
}) {
  const { profile, saveProfile } = useAppState();
  return (
    <div className="flex flex-1 flex-col">
      <div className="backbar" style={{ padding: "0 0 2px" }}>
        <button onClick={onBack} className="bk">
          {backLabel}
        </button>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {(["de", "en", "es"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => saveProfile({ ...profile, language: l })}
              className={`chip ${profile.language === l ? "on" : ""}`}
              style={{ padding: "4px 10px", fontSize: 10 }}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <img className="blogo" src="/logo-mark.png" alt="" style={{ marginLeft: 10 }} />
      </div>
      <div className="setttl" style={{ padding: "6px 0 6px" }}>
        {title}
      </div>
      {subtitle && (
        <div className="shelp" style={{ margin: 0, paddingBottom: 8 }}>
          {subtitle}
        </div>
      )}
      <div className="mt-4 flex-1">{children}</div>
      <button onClick={onNext} disabled={nextDisabled} className="savebig" style={{ marginTop: 28 }}>
        {nextLabel}
      </button>
    </div>
  );
}
