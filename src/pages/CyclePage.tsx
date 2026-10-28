import { Link, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getOvulationPrediction, getPhaseSegments, toLocalDateKey } from "../lib/cycle";
import { CYCLE_PHASES, getCyclePhase, translatePhase } from "../lib/content";
import { SYMPTOM_OPTIONS, sichtbareGruppen } from "../lib/symptoms";
import { AppScreen } from "../components/AppScreen";
import { t, formatRelativeDays, datePattern } from "../lib/i18n";
import { SourceNote } from "../components/Sources";
import { CycleHistory } from "../components/CycleHistory";
import { Kalender } from "../components/Kalender";
import { Icon } from "../components/icons";
import { useToast } from "../components/Toast";
import { phaseStil } from "../lib/phaseStil";
import { MIN_ZYKLEN_FUER_SPANNE, berechnePrognose, naechsterEisprung } from "../lib/prognose";
import { spanneDatum, spanneRelativ } from "../lib/prognoseText";
import { externalLinkProps } from "../lib/openExternal";
import { kurzbeleg } from "../lib/phaseFakten";
import { SOURCES } from "../lib/sources";
import { PERI_ARTIKEL, PERI_TEXTE, istPeri, zyklenUnruhig } from "../lib/perimenopause";
import { differenceInCalendarDays } from "date-fns";
import { OHNE_PERIODE_ARTIKEL, OHNE_TEXTE, blutungenSeit, ohnePeriode } from "../lib/ohnePeriode";
import { RueckblickOhnePeriode } from "../components/RueckblickOhnePeriode";
import { PARTNER_TEXTE } from "../lib/partnerLink";

const PHASE_ORDER = ["menstruation", "follikel", "ovulation", "luteal"] as const;
type Reiter = "uebersicht" | "kalender" | "symptome" | "verlauf";
const REITER: { id: Reiter; label: string }[] = [
  { id: "uebersicht", label: "Übersicht" },
  { id: "kalender", label: "Kalender" },
  { id: "symptome", label: "Symptome" },
  { id: "verlauf", label: "Verlauf" },
];

/** Zyklusring (Handoff v4): vier Phasenbogen, weisser Punkt fuer heute. */
function CycleRing({
  dayOfCycle,
  cycleLength,
  segments,
}: {
  dayOfCycle: number;
  cycleLength: number;
  segments: ReturnType<typeof getPhaseSegments>;
}) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const gap = 1.6;
  let offset = 0;
  const arcs = PHASE_ORDER.map((id) => {
    const len = (c * segments[id]) / cycleLength;
    const sichtbar = Math.max(len - gap, 0);
    const arc = (
      <circle
        key={id}
        cx={50}
        cy={50}
        r={r}
        fill="none"
        stroke={phaseStil(id).farbe}
        strokeWidth={8}
        strokeDasharray={`${sichtbar} ${c - sichtbar}`}
        strokeDashoffset={-offset}
        transform="rotate(-90 50 50)"
      />
    );
    offset += len;
    return arc;
  });
  const angle = ((-90 + ((dayOfCycle - 0.5) / cycleLength) * 360) * Math.PI) / 180;
  return (
    // Rein schmueckend: Zyklustag und Phase stehen als Text in der Mitte.
    <svg viewBox="0 0 100 100" width={180} height={180} aria-hidden="true" focusable="false">
      <circle cx={50} cy={50} r={r} fill="none" stroke="var(--sand)" strokeWidth={8} />
      {arcs}
      <circle cx={50 + r * Math.cos(angle)} cy={50 + r * Math.sin(angle)} r={4.6} fill="#fff" stroke="#3d2b52" strokeWidth={1.6} />
    </svg>
  );
}

export default function CyclePage() {
  const { profile, saveProfile, periodLogs, startPeriodToday, endPeriodToday, undoLastPeriodLog, symptomLogs, toggleSymptom, checkIns } =
    useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab") as Reiter | null;
  const tab: Reiter = REITER.some((r) => r.id === tabParam) ? (tabParam as Reiter) : "uebersicht";
  function setTab(naechster: Reiter) {
    setParams(naechster === "uebersicht" ? {} : { tab: naechster }, { replace: true });
    window.scrollTo(0, 0);
  }

  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const { dayOfCycle, phase: currentPhaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const currentPhase = translatePhase(getCyclePhase(currentPhaseId), lang);
  const segments = getPhaseSegments(cycleParams.cycleLength, cycleParams.menstruationLength);
  const prediction = getOvulationPrediction(cycleParams.lastPeriodStart, cycleParams.cycleLength, new Date(), cycleParams.menstruationLength);
  const activePeriodLog = periodLogs.find((l) => !l.endDate);
  const prognose = berechnePrognose(periodLogs, cycleParams.lastPeriodStart, cycleParams.cycleLength);
  const peri = istPeri(profile.lifeStage);
  const periTx = PERI_TEXTE[lang];
  // Perimenopause-Modus: Schwanken die Zyklen stark, gibt es kein Eisprung-Datum mehr.
  const eisprungUnsicher = peri && zyklenUnruhig(prognose);
  const eisprung = prognose.art === "spanne" ? naechsterEisprung(prognose) : null;
  const letzterBeginn = [...periodLogs].sort((a, b) => b.startDate.localeCompare(a.startDate))[0]?.startDate;
  const tageSeitPeriode = letzterBeginn ? differenceInCalendarDays(new Date(), new Date(`${letzterBeginn}T12:00`)) : null;
  const kurzDatum = (d: Date) => format(d, datePattern("d. MMM", lang), { locale });
  const todayKey = toLocalDateKey(new Date());
  const todaysSymptoms = symptomLogs.find((l) => l.date === todayKey)?.symptoms ?? [];
  // Ohne Periode: keine Phasen, kein Ring, keine Vorhersage – nur Kalender, Symptome und Verlauf.
  const ohne = ohnePeriode(profile);
  const ohneTx = OHNE_TEXTE[lang];
  const juengsteBlutung = blutungenSeit(periodLogs, profile.ohnePeriodeSeit)[0];

  return (
    <AppScreen
      title={ohne ? ohneTx.seitenTitel : t("Dein Zyklus", lang)}
      greeting={ohne ? ohneTx.seitenUnter : `${t("Zyklustag", lang)} ${dayOfCycle} ${t("von", lang)} ${cycleParams.cycleLength}`}
    >
      <div className="seg" role="tablist">
        {REITER.map((r) => (
          <button key={r.id} role="tab" aria-selected={tab === r.id} className={tab === r.id ? "on" : ""} onClick={() => setTab(r.id)}>
            {t(r.label, lang)}
          </button>
        ))}
      </div>

      {tab === "uebersicht" && ohne && (
        <>
          <div className="card peri-karte">
            <div className="card-h">{ohneTx.karteTitel}</div>
            <p>{ohneTx.karteText}</p>
            <Link to={`/themen/${OHNE_PERIODE_ARTIKEL}?von=/zyklus`} className="mythos-link">
              {ohneTx.mehr}
            </Link>
          </div>
          <div className="card">
            <div className="card-h">{ohneTx.blutungTitel}</div>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--ink)", marginTop: 0 }}>{ohneTx.blutungText}</p>
            {juengsteBlutung && (
              <div className="infobox">
                {ohneTx.blutungEingetragen(format(new Date(`${juengsteBlutung.startDate}T12:00`), datePattern("d. MMMM yyyy", lang), { locale }))}
              </div>
            )}
            <button className="pbtn ghost" onClick={() => setTab("kalender")}>
              {ohneTx.blutungKnopf}
            </button>
            <Link to="/zyklus/bericht" className="edit" style={{ display: "inline-block", marginTop: 10 }}>
              {ohneTx.berichtLink} →
            </Link>
          </div>
          <Link to="/zyklus/teilen" className="pbtn ghost knopf-link">
            <Icon name="share" size={18} /> {PARTNER_TEXTE[lang].titel}
          </Link>
          <div className="hint" style={{ textAlign: "left", padding: "0 2px 8px" }}>
            {ohneTx.zurueck}
          </div>
        </>
      )}

      {tab === "uebersicht" && !ohne && (
        <>
          {peri && (
            <div className="card peri-karte">
              <div className="card-h">{periTx.titel}</div>
              <p>{prognose.art === "spanne" && zyklenUnruhig(prognose) ? periTx.unruhig(prognose.kuerzester, prognose.laengster) : periTx.ruhig}</p>
              {tageSeitPeriode !== null && tageSeitPeriode >= 0 && <p>{periTx.tageSeit(tageSeitPeriode)}</p>}
              <p>{periTx.verhuetung}</p>
              <p>{periTx.symptome}</p>
              <Link to={`/themen/${PERI_ARTIKEL}?von=/zyklus`} className="mythos-link">
                {periTx.mehr}
              </Link>
            </div>
          )}
          <div className="card">
            <div className="ringwrap">
              <CycleRing dayOfCycle={dayOfCycle} cycleLength={cycleParams.cycleLength} segments={segments} />
              <div
                className="ringctr"
                role="group"
                aria-label={`${t("Zyklustag", lang)} ${dayOfCycle} ${t("von", lang)} ${cycleParams.cycleLength}, ${currentPhase.label}`}
              >
                <div className="big">{dayOfCycle}</div>
                <div className="ph" style={{ color: currentPhase.color }}>
                  {currentPhase.label}
                </div>
                <div className="sm">
                  {t("von", lang)} {cycleParams.cycleLength} {t("Tagen", lang)}
                </div>
              </div>
            </div>
            <div className="legend">
              {PHASE_ORDER.map((id) => (
                <span key={id}>
                  <i style={{ background: phaseStil(id).farbe }} />
                  {translatePhase(getCyclePhase(id), lang).label}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="row">
              <div className="t">
                <b>{t("Errechneter Eisprung", lang)}</b>
                <span>
                  {eisprungUnsicher
                    ? periTx.eisprungUnsicher
                    : eisprung
                      ? `${spanneDatum(eisprung, lang)} · ${t("am ehesten", lang)} ${kurzDatum(eisprung.wahrscheinlich)}`
                      : format(prediction.ovulationDate, datePattern("d. MMMM", lang), { locale })}
                </span>
              </div>
              <div className="meta" style={{ color: "var(--color-phase-ovulation)", fontWeight: 700 }}>
                {eisprungUnsicher ? "–" : eisprung ? spanneRelativ(eisprung, lang) : formatRelativeDays(prediction.daysUntilOvulation, lang)}
              </div>
            </div>
            <div className="row">
              <div className="t">
                <b>{t("Nächste Periode", lang)}</b>
                <span>
                  {prognose.art === "spanne"
                    ? `${spanneDatum(prognose.periode, lang)} · ${t("am ehesten", lang)} ${kurzDatum(prognose.periode.wahrscheinlich)}`
                    : format(prediction.nextPeriodDate, datePattern("d. MMMM", lang), { locale })}
                </span>
              </div>
              <div className="meta" style={{ color: "var(--coral)", fontWeight: 700 }}>
                {prognose.art === "spanne"
                  ? prognose.spaeterAlsSonst
                    ? t("später als sonst", lang)
                    : spanneRelativ(prognose.periode, lang)
                  : formatRelativeDays(prediction.daysUntilNextPeriod, lang)}
              </div>
            </div>
            <details className="why spanne-warum">
              <summary>{t("Warum eine Spanne?", lang)}</summary>
              <p>
                {prognose.art === "spanne"
                  ? lang === "en"
                    ? `Your last ${prognose.zyklen} cycles were ${prognose.kuerzester} to ${prognose.laengster} days long. So your next period will probably start between the earliest and the latest of these. Ovulation usually happens 11 to 17 days before the period, which makes its range wider.`
                    : lang === "es"
                      ? `Tus últimos ${prognose.zyklen} ciclos duraron entre ${prognose.kuerzester} y ${prognose.laengster} días. Por eso tu próxima regla empezará probablemente entre el más corto y el más largo. La ovulación suele ocurrir entre 11 y 17 días antes de la regla, por eso su rango es más amplio.`
                      : `Deine letzten ${prognose.zyklen} Zyklen waren ${prognose.kuerzester} bis ${prognose.laengster} Tage lang. Deine nächste Periode beginnt deshalb wahrscheinlich zwischen dem kürzesten und dem längsten davon. Der Eisprung liegt meist 11 bis 17 Tage vor der Periode, deshalb ist seine Spanne breiter.`
                  : lang === "en"
                    ? `For a range, Rhythmus needs ${MIN_ZYKLEN_FUER_SPANNE} completed cycles; so far you have ${prognose.zyklen}. Until then the date is a rough calculation from the cycle length you set.`
                    : lang === "es"
                      ? `Para un rango, Rhythmus necesita ${MIN_ZYKLEN_FUER_SPANNE} ciclos completos; por ahora tienes ${prognose.zyklen}. Hasta entonces, la fecha es un cálculo aproximado a partir de la duración que has indicado.`
                      : `Für eine Spanne braucht Rhythmus ${MIN_ZYKLEN_FUER_SPANNE} abgeschlossene Zyklen, bisher sind es ${prognose.zyklen}. Bis dahin ist das Datum eine grobe Rechnung aus der eingestellten Zykluslänge.`}
              </p>
              <p className="fakt-quellen">
                {(["mallioubecher2026", "clevelandLuteal"] as const).map((id, i) => (
                  <span key={id}>
                    {i > 0 && " · "}
                    <a {...externalLinkProps(SOURCES[id].url)} className="quellen-link">
                      {kurzbeleg(id, lang)}
                    </a>
                  </span>
                ))}
              </p>
            </details>
            <div className="row">
              <div className="t">
                <b>{t("Zykluslänge", lang)}</b>
                <span>{t("individuell anpassbar", lang)}</span>
              </div>
              <div className="stepper">
                <button
                  aria-label={t("Zykluslänge verringern", lang)}
                  onClick={() => saveProfile({ ...profile, cycleLength: Math.max(21, profile.cycleLength - 1) })}
                >
                  −
                </button>
                <b>{cycleParams.cycleLength}</b>
                <button
                  aria-label={t("Zykluslänge erhöhen", lang)}
                  onClick={() => saveProfile({ ...profile, cycleLength: Math.min(40, profile.cycleLength + 1) })}
                >
                  +
                </button>
              </div>
            </div>
            {activePeriodLog ? (
              <button
                className="pbtn ghost"
                onClick={() => {
                  void endPeriodToday();
                  toast(t("Periode beendet ✓", lang), () => void undoLastPeriodLog());
                }}
              >
                {t("Periode heute beendet", lang)}
              </button>
            ) : (
              <button
                className="pbtn"
                onClick={() => {
                  void startPeriodToday();
                  toast(t("Periode eingetragen ✓", lang), () => void undoLastPeriodLog());
                }}
              >
                {t("Periode eintragen", lang)}
              </button>
            )}
            {/* Malliou-Becher et al. 2026: Der Eisprung verschob sich innerhalb eines
                Jahres bei mehr als der Haelfte der Frauen um eine Woche oder mehr. */}
            <div className="hint">{t("Eine Rechnung, keine Messung. Nicht zur Verhütung geeignet.", lang)}</div>
          </div>

          {CYCLE_PHASES.map((rawPhase) => {
            const phase = translatePhase(rawPhase, lang);
            const isCurrent = phase.id === currentPhaseId;
            const stil = phaseStil(phase.id);
            return (
              <Link
                key={phase.id}
                to={`/zyklus/${phase.id}`}
                className="card phasenkarte"
                style={isCurrent ? { background: stil.toenung } : undefined}
              >
                <div className="phasenkarte-kopf">
                  <span className="phasenkarte-name">
                    <i style={{ background: stil.farbe }} />
                    {phase.label}
                  </span>
                  {isCurrent && (
                    <span className="badge" style={{ background: stil.farbe, color: stil.schrift }}>
                      {t("Heute", lang)}
                    </span>
                  )}
                  <Icon name="chevron" size={18} className="chev" />
                </div>
                <p>{phase.kurz}</p>
                <p className="phasenkarte-essen">{phase.ernaehrungKurz}</p>
              </Link>
            );
          })}

          <div className="hint" style={{ textAlign: "left", padding: "0 2px 8px" }}>
            {t(
              "Die Phasen sind aus deinen Periodendaten errechnet. Bei hormoneller Verhütung oder unregelmäßigem Zyklus (z. B. in der Perimenopause) sind sie nur eine grobe Rechnung. Tippe auf eine Phase für das, was die Forschung dazu weiß.",
              lang,
            )}
          </div>
          <Link to="/zyklus/teilen" className="pbtn ghost knopf-link">
            <Icon name="share" size={18} /> {PARTNER_TEXTE[lang].titel}
          </Link>
        </>
      )}

      {tab === "kalender" && <Kalender />}

      {tab === "symptome" && (
        <>
          <div className="card">
            <div className="card-h">
              {t("Heute", lang)}
              <span className="zaehler">
                {todaysSymptoms.length} {t(todaysSymptoms.length === 1 ? "Eintrag" : "Einträge", lang)}
              </span>
            </div>
            {sichtbareGruppen(profile.lifeStage, todaysSymptoms).map((g) => (
              <div key={g.id} className="symptomgruppe">
                <div className="gruppen-titel">{t(g.label, lang)}</div>
                <div className="chips">
                  {SYMPTOM_OPTIONS.filter((s) => s.gruppe === g.id).map((s) => (
                    <button
                      key={s.id}
                      className={`chip ${todaysSymptoms.includes(s.id) ? "on" : ""}`}
                      aria-pressed={todaysSymptoms.includes(s.id)}
                      onClick={() => toggleSymptom(todayKey, s.id)}
                    >
                      {t(s.label, lang)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
              {ohne ? ohneTx.symptomeHilfe : t("Wird sofort gespeichert. Was du hier ankreuzt, wertet der Reiter „Verlauf“ nach Zyklusphase aus.", lang)}
            </div>
          </div>
          <Link to="/zyklus/bericht" className="pbtn ghost knopf-link">
            <Icon name="doc" size={18} /> {t("Zyklusbericht als PDF", lang)}
          </Link>
        </>
      )}

      {tab === "verlauf" && ohne && <RueckblickOhnePeriode checkIns={checkIns} symptomLogs={symptomLogs} lang={lang} />}

      {tab === "verlauf" && !ohne && (
        <CycleHistory periodLogs={periodLogs} symptomLogs={symptomLogs} checkIns={checkIns} lang={lang} onLogPeriod={() => setTab("kalender")} />
      )}

      {tab !== "verlauf" && !ohne && <SourceNote topic="zyklus" />}
    </AppScreen>
  );
}
