import { LP_UNTERTITEL } from "../lib/lebensphasenFakten";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppState } from "../context/AppState";
import Landing from "./Landing";
import NativeWelcome from "./NativeWelcome";
import { Icon } from "../components/icons";
import { useToast } from "../components/Toast";
import { getCyclePhase, getLifeStage, translatePhase, translateLifeStage } from "../lib/content";
import { getNutritionTargets } from "../lib/nutrition";
import { phaseStil } from "../lib/phaseStil";
import { Capacitor } from "@capacitor/core";
import { LIFE_STAGES } from "../lib/content";
import { t } from "../lib/i18n";
import { dietLabel, getActivityFactor } from "../lib/nutrition";
import { getCycleInfo, initialPeriodLog, toLocalDateKey } from "../lib/cycle";
import { markWalkthroughSeen } from "../components/Walkthrough";
import {
  outOfRangeFields,
  requiredBodyDataComplete,
  resolveBodyData,
  type BodyDraft,
  type BodyValue,
} from "../lib/bodyData";
import type { DietType, LifeStageId, TrainingIntensity } from "../lib/types";
import { OHNE_TEXTE } from "../lib/ohnePeriode";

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
  const [periodLength, setPeriodLength] = useState(profile.periodLength ?? 5);
  /** "Ich habe keine Periode (mehr)" – mit "Menopause & danach" gleich angehakt (siehe `lib/ohnePeriode.ts`). */
  const [ohne, setOhne] = useState(Boolean(profile.ohnePeriodeSeit));
  const ohneTx = OHNE_TEXTE[profile.language];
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
      ohnePeriodeSeit: ohne ? toLocalDateKey(new Date()) : undefined,
      cycleLength,
      periodLength,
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
    // Ohne Periode gibt es nichts einzutragen.
    const ersterEintrag = ohne ? null : initialPeriodLog(lastPeriodStart || toLocalDateKey(new Date()), new Date(), periodLength);
    if (ersterEintrag) await addPeriodLog(ersterEintrag.startDate, ersterEintrag.endDate);

    navigate("/");
  }

  const toast = useToast();

  if (step === "welcome") {
    // In der installierten App der Willkommensbildschirm aus dem Handoff v4; im
    // Browser bleibt die Landingpage die Startseite.
    const Welcome = Capacitor.isNativePlatform() ? NativeWelcome : Landing;
    return <Welcome consentGiven={consentGiven} onConsentChange={setConsentGiven} onStart={handleStart} />;
  }

  // Live-Vorschau: welcher Zyklustag heute waere, mit den Angaben von eben.
  const vorschau = lastPeriodStart ? getCycleInfo(lastPeriodStart, cycleLength, new Date(), periodLength) : null;
  const vorschauPhase = vorschau ? translatePhase(getCyclePhase(vorschau.phase), lang) : null;
  const koerperOk = requiredBodyDataComplete(bodyDraft) && bodyOutOfRange.length === 0;
  const entwurf = { ...profile, ...(koerperOk ? resolveBodyData(bodyDraft) : {}), trainingDaysPerWeek, trainingIntensity, lifeStage };
  const kcal = koerperOk ? getNutritionTargets(entwurf, getLifeStage(lifeStage)).calorieTarget : null;

  const schritt: Record<Exclude<Step, "welcome">, { index?: number; titel: string; unter?: string; zurueck: Step; weiter: () => void; gesperrt?: string }> = {
    name: { index: 1, titel: t("Wie dürfen wir dich nennen?", lang), unter: t("Nur für die Begrüßung. Der Name bleibt auf deinem Gerät.", lang), zurueck: "welcome", weiter: () => goTo("lifestage") },
    lifestage: {
      index: 2,
      titel: t("In welcher Lebensphase bist du gerade?", lang),
      unter: t("Dazu zeigt Rhythmus, was die Forschung für diese Jahre weiß.", lang),
      zurueck: "name",
      weiter: () => goTo("cycle"),
    },
    cycle: {
      index: 3,
      titel: ohne ? ohneTx.onboardingTitel : t("Wann hat deine letzte Periode begonnen?", lang),
      unter: ohne ? ohneTx.onboardingUnter : t("Damit Rhythmus weiß, in welcher Zyklusphase du heute bist.", lang),
      zurueck: "lifestage",
      weiter: () => goTo("body"),
      gesperrt: ohne || lastPeriodStart ? undefined : t("Bitte wähle den ersten Tag deiner letzten Periode – ungefähr genügt.", lang),
    },
    body: {
      index: 4,
      titel: t("Ein paar Körperdaten", lang),
      unter: t("Damit Portionsgrößen und Nährstoffziele zu dir passen, nicht zu einer Durchschnittsperson.", lang),
      zurueck: "cycle",
      weiter: () => goTo("diet"),
      gesperrt: koerperOk
        ? undefined
        : bodyOutOfRange.length > 0
          ? t("Ein Wert liegt außerhalb des möglichen Bereichs – bitte noch einmal prüfen.", lang)
          : t("Gewicht, Größe und Alter braucht Rhythmus für dein Kalorienziel.", lang),
    },
    diet: {
      index: 5,
      titel: t("Wie ernährst du dich?", lang),
      unter: t("Rezepte und Einkaufslisten passen sich automatisch an. Du kannst das jederzeit in den Einstellungen ändern.", lang),
      zurueck: "body",
      weiter: () => goTo("done"),
    },
    done: { titel: "", zurueck: "diet", weiter: () => void finish() },
  };
  const aktuell = schritt[step];

  const koerperFeld = (feld: keyof BodyDraft, label: string, wert: BodyValue, setzen: (v: BodyValue) => void, optional?: boolean) => (
    <div className="field">
      <label htmlFor={`ob-${feld}`}>{t(label, lang)}</label>
      <input
        id={`ob-${feld}`}
        type="number"
        inputMode="decimal"
        value={wert}
        placeholder={optional ? t("optional", lang) : undefined}
        onChange={(e) => setzen(e.target.value === "" ? "" : Number(e.target.value))}
      />
    </div>
  );

  return (
    <div className="onboarding">
      {step !== "done" && (
        <div className="ob-kopf">
          <button type="button" className="bk" onClick={() => goTo(aktuell.zurueck)}>
            {t("← Zurück", lang)}
          </button>
          <div className="ob-sprachen">
            {(["de", "en", "es"] as const).map((l) => (
              <button key={l} type="button" onClick={() => saveProfile({ ...profile, language: l })} className={profile.language === l ? "an" : ""} aria-pressed={profile.language === l}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <span className="ob-schritt">
            {t("Schritt", lang)} {aktuell.index} {t("von", lang)} {TOTAL_STEPS}
          </span>
        </div>
      )}
      {aktuell.index !== undefined && (
        <div className="ob-fortschritt" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <i key={i} className={i < (aktuell.index ?? 0) ? "an" : ""} />
          ))}
        </div>
      )}

      <div className="ob-inhalt">
        {step !== "done" && (
          <>
            <h1 className="ob-titel">{aktuell.titel}</h1>
            {aktuell.unter && <p className="ob-unter">{aktuell.unter}</p>}
          </>
        )}

        {step === "name" && (
          <input
            autoFocus
            className="ob-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Vorname", lang)}
            aria-label={t("Vorname", lang)}
          />
        )}

        {step === "lifestage" && (
          <div className="ob-karten" role="radiogroup">
            {LIFE_STAGES.map((st) => (
              <button key={st.id} type="button" role="radio" aria-checked={lifeStage === st.id} onClick={() => {
                  setLifeStage(st.id);
                  if (st.id === "menopause") setOhne(true);
                }} className={`ob-karte ${lifeStage === st.id ? "an" : ""}`}>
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
        )}

        {step === "cycle" && (
          <>
            <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
              <button className="switchrow" role="switch" aria-checked={ohne} onClick={() => setOhne(!ohne)}>
                <span className="tx">
                  <b>{ohneTx.schalter}</b>
                  <span>{ohneTx.schalterHilfe}</span>
                </span>
                <span className={`sw ${ohne ? "on" : ""}`}>
                  <i />
                </span>
              </button>
            </div>
            {ohne && <div className="infobox">{ohneTx.onboardingAn}</div>}
          </>
        )}

        {step === "cycle" && !ohne && (
          <>
            <div className="card">
              <div className="field" style={{ marginBottom: 14 }}>
                <label htmlFor="ob-periode">{t("Erster Tag der letzten Periode", lang)}</label>
                <input id="ob-periode" type="date" value={lastPeriodStart} max={toLocalDateKey(new Date())} onChange={(e) => setLastPeriodStart(e.target.value)} />
              </div>
              <ObStepper label={t("Durchschnittliche Zykluslänge", lang)} wert={cycleLength} min={21} max={40} einheit={t("Tage", lang)} onChange={setCycleLength} />
              <ObStepper label={t("Periodendauer", lang)} wert={periodLength} min={2} max={10} einheit={t("Tage", lang)} onChange={setPeriodLength} />
            </div>
            {vorschau && vorschauPhase && (
              <div className="ob-vorschau" style={{ background: phaseStil(vorschau.phase).hero, color: phaseStil(vorschau.phase).schrift }}>
                <div>
                  <span>{t("Damit bist du heute an", lang)}</span>
                  <b>
                    {t("Zyklustag", lang)} {vorschau.dayOfCycle}
                  </b>
                </div>
                <em>{vorschauPhase.label}</em>
              </div>
            )}
            <p className="hint" style={{ textAlign: "left" }}>
              {lifeStage === "perimenopause"
                ? t("In der Perimenopause wird der Zyklus oft unregelmäßig – nutze einen groben Schätzwert, du kannst das Datum jederzeit korrigieren.", lang)
                : t("Unsicher? Schätze einfach. Sobald du Perioden einträgst, rechnet Rhythmus mit deinen echten Werten.", lang)}
            </p>
          </>
        )}

        {step === "body" && (
          <>
            <div className="card">
              <div className="fieldgrid">
                {koerperFeld("weightKg", "Gewicht (kg)", weightKg, setWeightKg)}
                {koerperFeld("heightCm", "Größe (cm)", heightCm, setHeightCm)}
                {koerperFeld("age", "Alter", age, setAge)}
                {koerperFeld("targetWeightKg", "Zielgewicht (kg)", targetWeightKg, setTargetWeightKg, true)}
              </div>
              <p className="hint" style={{ textAlign: "left", marginBottom: 0 }}>
                {t("Kein Zielgewicht im Kopf? Lass das Feld einfach leer – dann rechnet Rhythmus mit deinem aktuellen Gewicht.", lang)}
              </p>
            </div>
            <div className="slabel">{t("Training", lang)}</div>
            <div className="card">
              <ObStepper label={t("Trainingstage pro Woche", lang)} wert={trainingDaysPerWeek} min={0} max={7} einheit="×" onChange={setTrainingDaysPerWeek} />
              <div className="radio-titel" style={{ marginTop: 14 }}>
                {t("Trainingsintensität", lang)}
              </div>
              <div className="seg" style={{ marginBottom: 0 }}>
                {INTENSITY_OPTIONS.map((i) => (
                  <button key={i} type="button" onClick={() => setTrainingIntensity(i)} className={trainingIntensity === i ? "on" : ""}>
                    {t(INTENSITY_LABEL_DE[i], lang)}
                  </button>
                ))}
              </div>
            </div>
            <div className="ob-kcal">
              <div>
                <span>{t("Dein Kalorienziel", lang)}</span>
                <b>{kcal ? `${kcal} kcal` : "–"}</b>
              </div>
              <div>
                <span>{t("Aktivitätsfaktor", lang)}</span>
                <b>{getActivityFactor(trainingDaysPerWeek, trainingIntensity).toFixed(2)}×</b>
              </div>
            </div>
          </>
        )}

        {step === "diet" && (
          <div className="ob-karten" role="radiogroup">
            {DIET_OPTIONS.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={dietType === d.id} onClick={() => setDietType(d.id)} className={`ob-karte ${dietType === d.id ? "an" : ""}`}>
                <span className="rz-text">
                  <b>{dietLabel(d.id, lang)}</b>
                  <span>{t(d.hint, lang)}</span>
                </span>
                <span className="radio" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        {step === "done" && (
          <div className="ob-fertig">
            <div className="ob-haken">
              <Icon name="check" size={34} strokeWidth={2.6} />
            </div>
            <h1 className="ob-titel" style={{ textAlign: "center" }}>
              {t("Alles bereit", lang)}
              {name ? `, ${name}` : ""}.
            </h1>
            <p className="ob-unter" style={{ textAlign: "center" }}>
              {t("Dein Plan für heute ist da.", lang)}
            </p>
            <div className="card ob-summe">
              {[
                [t("Lebensphase", lang), translateLifeStage(getLifeStage(lifeStage), lang).label],
                [t("Heute", lang), ohne ? ohneTx.heroTag : vorschau && vorschauPhase ? `${t("Zyklustag", lang)} ${vorschau.dayOfCycle} · ${vorschauPhase.label}` : "–"],
                [t("Kalorienziel", lang), kcal ? `${kcal} kcal` : "–"],
                [t("Training", lang), `${trainingDaysPerWeek}× ${t("pro Woche", lang)} · ${t(INTENSITY_LABEL_DE[trainingIntensity], lang)}`],
                [t("Ernährung", lang), dietLabel(dietType, lang)],
              ].map(([k, v]) => (
                <div key={k} className="ob-summe-zeile">
                  <span>{k}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
            <p className="hint">{t("Alles lässt sich später unter Profil → Einstellungen ändern.", lang)}</p>
          </div>
        )}
      </div>

      <div className="ob-fuss">
        <button
          type="button"
          className={`ob-cta ${aktuell.gesperrt ? "gesperrt" : ""}`}
          aria-disabled={!!aktuell.gesperrt}
          onClick={() => (aktuell.gesperrt ? toast(aktuell.gesperrt) : aktuell.weiter())}
        >
          {step === "done" ? t("Zu meinem Heute", lang) : t("Weiter", lang)}
        </button>
      </div>
    </div>
  );
}

function ObStepper({ label, wert, min, max, einheit, onChange }: { label: string; wert: number; min: number; max: number; einheit: string; onChange: (n: number) => void }) {
  return (
    <div className="stepslider">
      <div className="stepslider-kopf">
        <span>{label}</span>
        <div className="stepper">
          <button type="button" aria-label={`${label} −`} onClick={() => onChange(Math.max(min, wert - 1))}>
            −
          </button>
          <b>
            {wert} {einheit}
          </b>
          <button type="button" aria-label={`${label} +`} onClick={() => onChange(Math.min(max, wert + 1))}>
            +
          </button>
        </div>
      </div>
      <input type="range" min={min} max={max} value={wert} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
