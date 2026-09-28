import { LP_UNTERTITEL } from "../lib/lebensphasenFakten";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppState";
import Landing from "./Landing";
import NativeWelcome from "./NativeWelcome";
import { Capacitor } from "@capacitor/core";
import { LIFE_STAGES } from "../lib/content";
import { t } from "../lib/i18n";
import { dietLabel, getActivityFactor } from "../lib/nutrition";
import { initialPeriodLog, toLocalDateKey } from "../lib/cycle";
import { markWalkthroughSeen } from "../components/Walkthrough";
import {
  outOfRangeFields,
  requiredBodyDataComplete,
  resolveBodyData,
  type BodyDraft,
  type BodyValue,
} from "../lib/bodyData";
import type { DietType, LifeStageId, TrainingIntensity } from "../lib/types";

const STEPS = ["welcome", "name", "lifestage", "cycle", "body", "diet", "done"] as const;
/** Schritte mit Eingabe – Willkommen und Abschluss zaehlen nicht mit. */
const TOTAL_STEPS = 5;
type Step = (typeof STEPS)[number];

const DIET_OPTIONS: { id: DietType; hint: string }[] = [
  { id: "omnivor", hint: "Fleisch, Fisch, alles dabei" },
  { id: "vegetarisch", hint: "Kein Fleisch, kein Fisch" },
  { id: "vegan", hint: "Rein pflanzlich" },
];

const INTENSITY_OPTIONS: TrainingIntensity[] = ["leicht", "moderat", "intensiv"];
const INTENSITY_LABEL_DE: Record<TrainingIntensity, string> = { leicht: "Leicht", moderat: "Moderat", intensiv: "Intensiv" };

export default function Onboarding() {
  const { profile, saveProfile, session, startLocalSession, addPeriodLog } = useAppState();
  const navigate = useNavigate();
  const lang = profile.language;
  const [step, setStep] = useState<Step>(session ? "name" : "welcome");
  const [consentGiven, setConsentGiven] = useState(false);

  const [name, setName] = useState(profile.name);
  const [lifeStage, setLifeStage] = useState<LifeStageId>(profile.lifeStage);
  /**
   * Bewusst LEER, nicht mit `profile.lastPeriodStart` vorbelegt.
   *
   * Das Profil traegt als Startwert das heutige Datum. Wer den Schritt
   * durchtippte – und das Feld sah ja ausgefuellt aus –, sagte der App damit,
   * ihre Periode habe heute begonnen. Auf der Startseite stand danach
   * gleichzeitig "Zyklustag 1 - Menstruation", "28 Tage bis Periode" und ein
   * Knopf "Periode beginnt heute". Drei Aussagen, die sich widersprechen, und
   * die Phasenrechnung der ganzen App daneben.
   *
   * Ohne Auswahl geht es hier nicht weiter.
   */
  const [lastPeriodStart, setLastPeriodStart] = useState("");
  const [cycleLength, setCycleLength] = useState(profile.cycleLength);
  /**
   * Auch hier bewusst LEER statt vorbelegt – dieselbe Ueberlegung wie beim
   * Periodendatum. Vorbelegt standen 65 kg, 168 cm und 30 Jahre da; wer
   * durchtippte, bekam Kalorienziel und BMI einer erfundenen Person. Und zwar
   * auf genau dem Bildschirm, der verspricht, dass die Werte "zu dir passen,
   * nicht zu einer Durchschnittsperson".
   */
  const [weightKg, setWeightKg] = useState<BodyValue>("");
  const [heightCm, setHeightCm] = useState<BodyValue>("");
  const [age, setAge] = useState<BodyValue>("");
  const [targetWeightKg, setTargetWeightKg] = useState<BodyValue>("");
  const bodyDraft: BodyDraft = { weightKg, heightCm, age, targetWeightKg };
  const bodyOutOfRange = outOfRangeFields(bodyDraft);
  const [trainingDaysPerWeek, setTrainingDaysPerWeek] = useState(profile.trainingDaysPerWeek);
  const [trainingIntensity, setTrainingIntensity] = useState<TrainingIntensity>(profile.trainingIntensity);
  const [dietType, setDietType] = useState<DietType>(profile.dietType);

  function goTo(next: Step) {
    setStep(next);
  }

  async function handleStart() {
    // Der Rundgang wird gleich hier als gesehen markiert, nicht erst am Ende.
    //
    // Am Ende war zu spaet: `saveProfile` ist asynchron, die Shell hatte ihren
    // Zustand da laengst gelesen, und der Rundgang legte sich trotzdem ueber
    // die Startseite – direkt nach "Alles bereit, dein Plan fuer heute ist da".
    // Wer die Einrichtung durchlaeuft, braucht danach keine Fuehrung durch
    // dieselben Seiten; ueber "Rundgang erneut ansehen" in den Einstellungen
    // bleibt er erreichbar.
    markWalkthroughSeen();
    await startLocalSession();
    setStep("name");
  }

  async function finish() {
    await saveProfile({
      name,
      lifeStage,
      // Kann nach dem Pflichtfeld eigentlich nicht leer sein – aber ein leerer
      // Datumsschluessel wuerde jede Phasenrechnung sprengen.
      lastPeriodStart: lastPeriodStart || toLocalDateKey(new Date()),
      cycleLength,
      // Leeres Zielgewicht heisst "Gewicht halten", nicht "keine Angabe".
      ...resolveBodyData(bodyDraft),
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
    // Aus der Angabe wird gleich ein Eintrag. Ohne das ueberschreibt der erste
    // Druck auf "Periode beginnt heute" die Angabe still mit dem heutigen Datum.
    const ersterEintrag = initialPeriodLog(lastPeriodStart || toLocalDateKey(new Date()));
    if (ersterEintrag) await addPeriodLog(ersterEintrag.startDate, ersterEintrag.endDate);

    navigate("/");
  }

  if (step === "welcome") {
    // In der installierten App der schlanke Willkommensbildschirm; im Browser
    // bleibt die Landingpage die Startseite. Store-Knoepfe und Website-Footer
    // haben in der App nichts verloren.
    const Welcome = Capacitor.isNativePlatform() ? NativeWelcome : Landing;
    return <Welcome consentGiven={consentGiven} onConsentChange={setConsentGiven} onStart={handleStart} />;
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
            stepIndex={1}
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
            stepIndex={2}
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
                  <span>{LP_UNTERTITEL[lang][s.id]}</span>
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
            nextDisabled={!lastPeriodStart}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
            stepIndex={3}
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
              {!lastPeriodStart && (
                <p className="rounded-lg border border-ink/10 px-3.5 py-2.5 text-xs text-ink-soft">
                  {t(
                    "Ohne dieses Datum kann Rhythmus deine Zyklusphase nicht berechnen – und genau daran hängt alles Weitere. Ungefähr genügt, du kannst es jederzeit korrigieren.",
                    lang,
                  )}
                </p>
              )}
              {lifeStage === "perimenopause" && (
                <p className="rounded-lg border border-ink/10 px-3.5 py-2.5 text-xs text-ink-soft" style={{ backgroundColor: "var(--color-phase-luteal-soft)" }}>
                  {t(
                    "In der Perimenopause wird der Zyklus oft unregelmäßig – nutze einen groben Schätzwert, du kannst das Datum jederzeit korrigieren.",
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
            nextDisabled={!requiredBodyDataComplete(bodyDraft) || bodyOutOfRange.length > 0}
            nextLabel={t("Weiter", lang)}
            backLabel={t("← Zurück", lang)}
            stepIndex={4}
          >
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Gewicht (kg)", lang)}</span>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value === "" ? "" : Number(e.target.value))}
                    min={30}
                    max={250}
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Größe (cm)", lang)}</span>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value === "" ? "" : Number(e.target.value))}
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
                    onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
                    min={12}
                    max={99}
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm text-ink-soft">{t("Zielgewicht (kg)", lang)}</span>
                  <input
                    type="number"
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(e.target.value === "" ? "" : Number(e.target.value))}
                    min={30}
                    max={250}
                    className="tinput" style={{ padding: "13px 14px", fontSize: 15 }}
                  />
                </label>
              </div>
              <p className="text-xs text-ink-soft">
                {t("Kein Zielgewicht im Kopf? Lass das Feld einfach leer – dann rechnet Rhythmus mit deinem aktuellen Gewicht.", lang)}
              </p>
              {bodyOutOfRange.length > 0 && (
                <p
                  className="rounded-lg px-3.5 py-2.5 text-xs"
                  style={{ background: "var(--tint-coral)", color: "var(--coral-text)" }}
                >
                  {t("Ein Wert liegt außerhalb des möglichen Bereichs – bitte noch einmal prüfen.", lang)}
                </p>
              )}
              {!requiredBodyDataComplete(bodyDraft) && bodyOutOfRange.length === 0 && (
                <p className="rounded-lg border border-ink/10 px-3.5 py-2.5 text-xs text-ink-soft">
                  {t(
                    "Gewicht, Größe und Alter braucht Rhythmus, um dein Kalorien- und Proteinziel zu berechnen. Ohne sie stünden dort Werte, die zu einer fremden Person gehören.",
                    lang,
                  )}
                </p>
              )}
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
                    "Übungen pro Tag anpassen kannst du später jederzeit auf der Sport-Seite – direkt bei den Übungen, die du ändern möchtest.",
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
            stepIndex={5}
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
  stepIndex,
  children,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel: string;
  backLabel: string;
  /** 1-basiert; zeigt "Schritt N von 5". Ohne Angabe bleibt die Zeile weg. */
  stepIndex?: number;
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
      {stepIndex !== undefined && (
        // Die Einrichtung hatte keine Fortschrittsanzeige, der Rundgang danach
        // schon – genau andersherum war es sinnvoll.
        <div className="stepbar" aria-label={`${t("Schritt", profile.language)} ${stepIndex} ${t("von", profile.language)} ${TOTAL_STEPS}`}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <i key={i} className={i < stepIndex ? "on" : ""} />
          ))}
          <span>
            {t("Schritt", profile.language)} {stepIndex} {t("von", profile.language)} {TOTAL_STEPS}
          </span>
        </div>
      )}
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
