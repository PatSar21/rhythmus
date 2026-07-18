import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { LIFE_STAGES } from "../lib/content";
import { t } from "../lib/i18n";
import { dietLabel, getActivityFactor } from "../lib/nutrition";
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
  const { profile, saveProfile, session, signInWithGoogle, signUpWithEmail, signInWithEmail, resendConfirmation } = useAppState();
  const navigate = useNavigate();
  const lang = profile.language;
  const [step, setStep] = useState<Step>(session ? "name" : "welcome");
  const [signingIn, setSigningIn] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailMode, setEmailMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendDone, setResendDone] = useState(false);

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
  const [customSport, setCustomSport] = useState(profile.customSport);
  const [dietType, setDietType] = useState<DietType>(profile.dietType);

  function goTo(next: Step) {
    setStep(next);
  }

  async function handleGoogleSignIn() {
    setSigningIn(true);
    await signInWithGoogle();
  }

  async function handleEmailSubmit() {
    setEmailBusy(true);
    setEmailError("");
    if (emailMode === "signup") {
      const { error, needsConfirmation } = await signUpWithEmail(email, password);
      setEmailBusy(false);
      if (error) {
        setEmailError(error);
      } else if (needsConfirmation) {
        setConfirmationSent(true);
      }
    } else {
      const { error } = await signInWithEmail(email, password);
      setEmailBusy(false);
      if (error) setEmailError(error);
    }
  }

  async function handleResendConfirmation() {
    setResendBusy(true);
    const { error } = await resendConfirmation(email);
    setResendBusy(false);
    if (error) setEmailError(error);
    else setResendDone(true);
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
      customSport,
      remindEnergyCheckin: profile.remindEnergyCheckin,
      remindTrainingDay: profile.remindTrainingDay,
      remindSupplements: profile.remindSupplements,
      dietType,
      language: profile.language,
      onboardingComplete: true,
    });
    navigate("/");
  }

  return (
    <div className="flex min-h-full flex-col bg-bg px-6 pb-10 pt-14">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
        {step === "welcome" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="mb-7 flex flex-col items-center gap-3">
              <div className="h-px w-10 bg-accent" />
              <span className="text-xs font-medium uppercase tracking-[0.25em] text-ink-soft">{t("Willkommen bei", lang)}</span>
            </div>
            <h1 className="wordmark font-serif text-4xl text-ink">Rhythmus</h1>
            <p className="mt-4 text-ink-soft">
              {t("Sport, Ernährung und Energie abgestimmt auf deine Lebensphase und deinen Zyklus.", lang)}
            </p>

            <label className="mt-8 flex items-start gap-2.5 text-left">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
              />
              <span className="text-xs text-ink-soft">
                {lang === "de" ? (
                  <>
                    Ich habe die{" "}
                    <Link to="/datenschutz" onClick={(e) => e.stopPropagation()} className="underline underline-offset-2">
                      Datenschutzerklärung
                    </Link>{" "}
                    gelesen und willige ausdrücklich in die Verarbeitung meiner Gesundheits- und Zyklusdaten ein.
                  </>
                ) : (
                  <>
                    I have read the{" "}
                    <Link to="/datenschutz" onClick={(e) => e.stopPropagation()} className="underline underline-offset-2">
                      privacy policy
                    </Link>{" "}
                    and expressly consent to the processing of my health and cycle data.
                  </>
                )}
              </span>
            </label>

            <button
              onClick={handleGoogleSignIn}
              disabled={signingIn || !consentGiven}
              className="mt-4 w-full rounded-lg bg-accent py-3.5 font-medium tracking-wide text-accent-ink transition-opacity active:opacity-90 disabled:opacity-40"
            >
              {signingIn ? t("Wird geöffnet …", lang) : t("Mit Google anmelden", lang)}
            </button>

            {!showEmailForm && !confirmationSent && (
              <>
                <div className="mt-4 flex w-full items-center gap-3">
                  <span className="h-px flex-1 bg-ink/10" />
                  <span className="text-xs text-ink-soft">{t("oder", lang)}</span>
                  <span className="h-px flex-1 bg-ink/10" />
                </div>
                <button
                  onClick={() => setShowEmailForm(true)}
                  className="mt-4 w-full rounded-lg border border-ink/15 py-3.5 font-medium tracking-wide text-ink transition-colors active:opacity-90"
                >
                  {t("Mit E-Mail anmelden", lang)}
                </button>
              </>
            )}

            {confirmationSent && (
              <div className="mt-4 rounded-lg border border-ink/10 bg-surface p-3.5 text-xs text-ink-soft">
                <p>{t("Bestätigungslink wurde an deine E-Mail geschickt — bitte E-Mail-Postfach prüfen.", lang)}</p>
                {resendDone ? (
                  <p className="mt-2 text-ink">{t("Bestätigungslink erneut gesendet ✓", lang)}</p>
                ) : (
                  <button
                    onClick={handleResendConfirmation}
                    disabled={resendBusy}
                    className="mt-2 text-ink-soft underline underline-offset-2 disabled:opacity-60"
                  >
                    {resendBusy ? t("Wird gesendet …", lang) : t("Kein E-Mail erhalten? Erneut senden", lang)}
                  </button>
                )}
              </div>
            )}

            {showEmailForm && !confirmationSent && (
              <div className="mt-5 flex w-full flex-col gap-2.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("E-Mail-Adresse", lang)}
                  className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("Passwort", lang)}
                  className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                />
                {emailError && <p className="text-xs text-phase-menstruation">{emailError}</p>}
                <button
                  onClick={handleEmailSubmit}
                  disabled={!email || !password || emailBusy || (emailMode === "signup" && !consentGiven)}
                  className="rounded-lg bg-accent py-3 text-sm font-medium text-accent-ink transition-opacity active:opacity-90 disabled:opacity-40"
                >
                  {emailMode === "signup" ? t("Registrieren", lang) : t("Anmelden", lang)}
                </button>
                {emailMode === "signup" && !consentGiven && (
                  <p className="text-xs text-ink-soft">
                    {t("Bitte bestätige oben die Einwilligung, um dich zu registrieren.", lang)}
                  </p>
                )}
                <button
                  onClick={() => setEmailMode(emailMode === "signup" ? "signin" : "signup")}
                  className="text-xs text-ink-soft underline underline-offset-2"
                >
                  {emailMode === "signup" ? t("Schon ein Konto? Anmelden", lang) : t("Neu hier? Registrieren", lang)}
                </button>
              </div>
            )}

            <p className="mt-4 text-xs text-ink-soft">
              {t("Deine Daten sind privat und nur für dich sichtbar.", lang)}
            </p>
          </div>
        )}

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
              className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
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
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    lifeStage === s.id ? "border-accent bg-accent/10" : "border-ink/10 bg-surface"
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-lg text-ink">{t(s.label, lang)}</span>
                    <span className="text-xs text-ink-soft">{t(s.ageRange, lang)}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">{t(s.tagline, lang)}</p>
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
                  max={new Date().toISOString().slice(0, 10)}
                  className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent [color-scheme:dark]"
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
                  <input
                    type="range"
                    min={0}
                    max={7}
                    value={trainingDaysPerWeek}
                    onChange={(e) => setTrainingDaysPerWeek(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                </label>
                <div className="mt-4">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Trainingsintensität", lang)}</span>
                  <div className="flex gap-2">
                    {INTENSITY_OPTIONS.map((i) => (
                      <button
                        key={i}
                        onClick={() => setTrainingIntensity(i)}
                        className={`flex-1 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                          trainingIntensity === i ? "border-accent bg-accent/10 text-ink" : "border-ink/10 bg-surface text-ink-soft"
                        }`}
                      >
                        {t(INTENSITY_LABEL_DE[i], lang)}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-surface px-3.5 py-2.5 text-xs text-ink-soft">
                  {t("Aktivitätsfaktor", lang)}: <strong className="text-ink">{getActivityFactor(trainingDaysPerWeek, trainingIntensity).toFixed(2)}×</strong>
                  <br />
                  {t("Wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.", lang)}
                </p>
                <label className="mt-4 block">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Eigene Sportart (optional)", lang)}</span>
                  <input
                    type="text"
                    value={customSport}
                    onChange={(e) => setCustomSport(e.target.value)}
                    placeholder={t("z. B. Laufen, Schwimmen, Yoga, Fußball …", lang)}
                    className="w-full rounded-lg border border-ink/10 bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
                  />
                  <p className="mt-1.5 text-xs text-ink-soft">
                    {t(
                      "Trägst du hier deine eigene Sportart ein, ersetzt sie an deinen Trainingstagen den Rhythmus-Standardplan (Kraft/Cardio).",
                      lang,
                    )}
                  </p>
                </label>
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
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    dietType === d.id ? "border-accent bg-accent/10" : "border-ink/10 bg-surface"
                  }`}
                >
                  <span className="font-serif text-lg text-ink">{dietLabel(d.id, lang)}</span>
                  <p className="mt-1 text-sm text-ink-soft">{t(d.hint, lang)}</p>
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
  return (
    <div className="flex flex-1 flex-col">
      <button onClick={onBack} className="mb-6 self-start text-sm text-ink-soft">
        {backLabel}
      </button>
      <h1 className="font-serif text-2xl text-ink">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>}
      <div className="mt-6 flex-1">{children}</div>
      <button
        onClick={onNext}
        disabled={nextDisabled}
        className="mt-8 w-full rounded-lg bg-accent py-3.5 font-medium tracking-wide text-accent-ink transition-opacity active:opacity-90 disabled:opacity-40"
      >
        {nextLabel}
      </button>
    </div>
  );
}
