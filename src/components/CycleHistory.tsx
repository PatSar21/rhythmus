import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { parseLocalDateKey } from "../lib/cycle";
import { getCyclePhase, translatePhase } from "../lib/content";
import { SYMPTOM_OPTIONS } from "../lib/symptoms";
import { ENERGY_EMOJI, ENERGY_LABEL_DE } from "../lib/energy";
import { t, datePattern } from "../lib/i18n";
import {
  MIN_DAYS_FOR_INSIGHT,
  PHASE_IDS,
  buildCycleHistory,
  cycleStats,
  energyByPhase,
  findInsights,
  symptomsByPhase,
  trainingByPhase,
  trainingContrast,
  type Regularity,
} from "../lib/history";
import type { CyclePhaseId, EnergyCheckIn, Language, PeriodLog, SymptomId, SymptomLog } from "../lib/types";
import { SourceNote } from "./Sources";

/** Die letzten Zyklen im Balken — mehr passt auf einem Telefon nicht lesbar untereinander. */
const MAX_BARS = 12;

const REGULARITY_LABEL: Record<Regularity, string> = {
  sehr_gleichmaessig: "sehr gleichmäßig",
  gleichmaessig: "gleichmäßig",
  schwankend: "schwankend",
  stark_schwankend: "stark schwankend",
};

const SYMPTOM_LABEL: Record<SymptomId, string> = Object.fromEntries(
  SYMPTOM_OPTIONS.map((s) => [s.id, s.label]),
) as Record<SymptomId, string>;

/** Energie-Mittelwert (1–3) als Beschriftung, die zur Skala der Startseite passt. */
function energyLabel(average: number, lang: Language): string {
  const level: EnergyCheckIn["level"] = average < 1.67 ? "niedrig" : average < 2.34 ? "ok" : "gut";
  return `${ENERGY_EMOJI[level]} ${t(ENERGY_LABEL_DE[level], lang)}`;
}

/**
 * Der Verlauf: was in den eigenen Einträgen steht, zurückgegeben an die, die sie
 * gemacht hat.
 *
 * Bis hierher war Rhythmus eine Einbahnstraße — Perioden, Energie und Symptome
 * wanderten hinein und kamen nie wieder heraus. Genau der Rückweg ist der Grund,
 * warum man eine Zyklus-App über Monate hinweg weiter benutzt.
 *
 * Die Zurückhaltung steckt in `lib/history`: Tage außerhalb der geloggten Zeit
 * bekommen keine Phase, und eine Beobachtung braucht eine Mindestzahl an Tagen.
 * Diese Datei zeichnet nur, was dort übrig bleibt.
 */
export function CycleHistory({
  periodLogs,
  symptomLogs,
  checkIns,
  completedWorkouts,
  lang,
  onLogPeriod,
}: {
  periodLogs: PeriodLog[];
  symptomLogs: SymptomLog[];
  checkIns: EnergyCheckIn[];
  /** Datumsschlüssel der abgehakten Trainings. */
  completedWorkouts: string[];
  lang: Language;
  /**
   * Fuehrt zum Kalender, wo sich Perioden eintragen UND nachtragen lassen.
   *
   * Ohne das war der Leerzustand eine Sackgasse: Er sagte, man solle die
   * Periode eintragen, bot dafuer aber keinen Weg an. Wer drei vergangene
   * Zyklen aus dem Kopf nachtraegt, hat hier sofort eine Auswertung — das ist
   * der schnellste Weg zu etwas, das diese Seite ueberhaupt zeigen kann.
   */
  onLogPeriod?: () => void;
}) {
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const { cycles, skipped } = buildCycleHistory(periodLogs);
  const stats = cycleStats(cycles);
  const energy = energyByPhase(checkIns, cycles);
  const symptoms = symptomsByPhase(symptomLogs, cycles);
  const training = trainingByPhase(completedWorkouts, cycles);
  const kontrast = trainingContrast(training);
  const insights = findInsights(energy, symptoms);

  const phaseLabel = (id: CyclePhaseId) => translatePhase(getCyclePhase(id), lang).label;
  const phaseColor = (id: CyclePhaseId) => translatePhase(getCyclePhase(id), lang).color;

  if (!stats) {
    return (
      <>
        <div className="card">
          <div className="card-h">{t("Noch kein Verlauf", lang)}</div>
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>
            {t(
              "Sobald zwei Perioden eingetragen sind, entsteht hier deine eigene Auswertung: Zykluslängen, Energie pro Phase und wiederkehrende Symptome.",
              lang,
            )}
          </p>
          <div className="infobox">
            {periodLogs.length === 0
              ? t("Trage deine Periode ein — vergangene Zyklen kannst du dabei nachtragen.", lang)
              : t("Ein Eintrag ist da. Mit dem nächsten Periodenbeginn steht dein erster Zyklus hier.", lang)}
          </div>
          {onLogPeriod && (
            <button className="addset" style={{ width: "100%" }} onClick={onLogPeriod}>
              {periodLogs.length === 0
                ? t("Zum Kalender — Periode eintragen oder nachtragen →", lang)
                : t("Zum Kalender — weiteren Zyklus nachtragen →", lang)}
            </button>
          )}
        </div>
        <SourceNote topic="zyklus" />
      </>
    );
  }

  const bars = cycles.slice(-MAX_BARS);
  const maxLength = Math.max(...bars.map((c) => c.length));

  return (
    <>
      {insights.length > 0 && (
        <div className="card">
          <div className="card-h">{t("Was auffällt", lang)}</div>
          {insights.map((insight) => (
            <div key={`${insight.kind}-${insight.phase}-${insight.symptom ?? ""}`} className="row">
              <div className="dot ic-purple">{insight.kind === "energie_tief" ? "⚡" : "📋"}</div>
              <div className="t">
                <b style={{ color: phaseColor(insight.phase) }}>{phaseLabel(insight.phase)}</b>
                <span>
                  {insight.kind === "energie_tief"
                    ? t("Hier war deine Energie im Schnitt am niedrigsten.", lang)
                    : `${t(SYMPTOM_LABEL[insight.symptom as SymptomId], lang)} — ${t("an", lang)} ${Math.round(
                        (insight.share ?? 0) * 100,
                      )} % ${t("deiner erfassten Tage in dieser Phase.", lang)}`}
                </span>
              </div>
            </div>
          ))}
          <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
            {t("Beobachtungen aus deinen eigenen Einträgen — keine Diagnose.", lang)}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-h">
          {t("Deine Zyklen", lang)}
          <span style={{ color: "var(--purple)", textTransform: "none", letterSpacing: 0 }}>
            {stats.count} {t("ausgewertet", lang)}
          </span>
        </div>
        <div className="mgrid" style={{ marginBottom: 4 }}>
          <div className="metric">
            <div className="ic ic-purple">📏</div>
            <div className="val">{stats.average}</div>
            <div className="lbl">{t("Ø Zykluslänge", lang)}</div>
          </div>
          <div className="metric">
            <div className="ic ic-coral">🩸</div>
            <div className="val">{stats.averagePeriodLength ?? "–"}</div>
            <div className="lbl">{t("Ø Periodendauer", lang)}</div>
          </div>
          <div className="metric">
            <div className="ic ic-blue">↔</div>
            <div className="val">
              {stats.shortest}–{stats.longest}
            </div>
            <div className="lbl">{t("kürzester–längster", lang)}</div>
          </div>
          <div className="metric">
            <div className="ic ic-orange">〰</div>
            <div className="val" style={{ fontSize: 13 }}>
              {t(REGULARITY_LABEL[stats.regularity], lang)}
            </div>
            <div className="lbl">{t("Schwankung", lang)}</div>
          </div>
        </div>
        {skipped > 0 && (
          <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
            {skipped} {t("Einträge lagen zu dicht beieinander und zählen nicht als eigener Zyklus.", lang)}
          </div>
        )}
        <div className="infobox">
          {t(
            "Das beschreibt deine Einträge, es ist keine Diagnose. Wenn dein Zyklus dauerhaft stark schwankt oder sich plötzlich ändert, ist das einen ärztlichen Termin wert.",
            lang,
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-h">{t("Zykluslängen", lang)}</div>
        {bars.map((cycle) => (
          <div key={cycle.startDate} className="histrow">
            <span className="hlbl">
              {format(parseLocalDateKey(cycle.startDate), datePattern("d. MMM", lang), { locale })}
            </span>
            <span className="hbar">
              <i style={{ width: `${Math.round((cycle.length / maxLength) * 100)}%` }} />
            </span>
            <span className="hval">
              {cycle.length} {t("Tage", lang)}
            </span>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-h">{t("Energie pro Phase", lang)}</div>
        {PHASE_IDS.map((id) => {
          const tally = energy[id];
          // Unter der Mindestzahl an Tagen wird nichts bewertet, nur gezählt.
          // Ein einzelner guter Tag ergibt sonst die Aussage "Menstruation: Gut",
          // und die Klammer mit der 1 dahinter liest niemand.
          const belastbar = tally.average !== null && tally.days >= MIN_DAYS_FOR_INSIGHT;
          return (
            <div key={id} className="goal">
              <div className="gi ic-orange">⚡</div>
              <div className="gt">
                <b style={{ color: phaseColor(id) }}>{phaseLabel(id)}</b>
                <div className="gbar">
                  <i
                    style={{
                      // Skala 1–3 auf 0–100 %; ohne belastbare Grundlage bleibt der Balken leer.
                      width: belastbar ? `${Math.round((((tally.average as number) - 1) / 2) * 100)}%` : 0,
                      background: "linear-gradient(90deg,#f5b860,#e8768c)",
                    }}
                  />
                </div>
              </div>
              <div
                className="gv"
                style={{ fontSize: 11, color: belastbar ? undefined : "var(--muted)", fontWeight: belastbar ? undefined : 500 }}
              >
                {belastbar
                  ? `${energyLabel(tally.average as number, lang)} (${tally.days})`
                  : tally.days === 0
                    ? "–"
                    : `${tally.days} ${t(tally.days === 1 ? "Tag" : "Tage", lang)}`}
              </div>
            </div>
          );
        })}
        <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
          {t("In Klammern: Tage mit Energie-Eintrag in dieser Phase. Unter", lang)} {MIN_DAYS_FOR_INSIGHT}{" "}
          {t("Tagen steht nur die Anzahl — für eine Einordnung ist das zu wenig.", lang)}
        </div>
      </div>

      {/* Training nach Phase. Bewusst nach der Energie und vor den Symptomen:
          Energie ist, wie es sich anfuehlte, Training ist, was tatsaechlich
          passiert ist — die beiden gehoeren nebeneinander gelesen. */}
      <div className="card">
        <div className="card-h">{t("Training pro Phase", lang)}</div>
        {PHASE_IDS.every((id) => training[id].done === 0) ? (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {t(
              "Sobald du Trainings abhakst, siehst du hier, in welcher Phase dir das leichter fällt.",
              lang,
            )}
          </p>
        ) : (
          <>
            {PHASE_IDS.map((id) => {
              const tally = training[id];
              return (
                <div key={id} className="goal">
                  <div className="gi ic-coral">💪</div>
                  <div className="gt">
                    <b style={{ color: phaseColor(id) }}>{phaseLabel(id)}</b>
                    <div className="gbar">
                      <i
                        style={{
                          width: tally.share === null ? 0 : `${Math.round(tally.share * 100)}%`,
                          background: "linear-gradient(90deg,#6fa8c4,#8b7ba8)",
                        }}
                      />
                    </div>
                  </div>
                  <div
                    className="gv"
                    style={{
                      fontSize: 11,
                      color: tally.share === null ? "var(--muted)" : undefined,
                      fontWeight: tally.share === null ? 500 : undefined,
                    }}
                  >
                    {tally.days === 0
                      ? "–"
                      : `${tally.done}/${tally.days}`}
                  </div>
                </div>
              );
            })}
            {kontrast && (
              <div className="infobox" style={{ marginTop: 10 }}>
                {t("Du trainierst in dieser Phase am häufigsten:", lang)}{" "}
                <b style={{ color: phaseColor(kontrast.hoch) }}>{phaseLabel(kontrast.hoch)}</b>
                {" — "}
                {t("am seltensten:", lang)}{" "}
                <b style={{ color: phaseColor(kontrast.niedrig) }}>{phaseLabel(kontrast.niedrig)}</b>.{" "}
                {t(
                  "Das beschreibt deine bisherigen Einträge und erklärt sie nicht: Ob das am Zyklus liegt oder am Kalender, weiß die App nicht.",
                  lang,
                )}
              </div>
            )}
            <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
              {t(
                "Tage mit abgehaktem Training, geteilt durch die Tage dieser Phase — sonst stünde die längere Phase immer vorn.",
                lang,
              )}
            </div>
          </>
        )}
      </div>

      <div className="card">
        <div className="card-h">{t("Symptome pro Phase", lang)}</div>
        {PHASE_IDS.every((id) => symptoms[id].daysWithEntry === 0) ? (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {t("Noch keine Symptome eingetragen — du findest sie im Reiter „Symptome“.", lang)}
          </p>
        ) : (
          PHASE_IDS.map((id) => {
            const tally = symptoms[id];
            const sorted = (Object.entries(tally.counts) as [SymptomId, number][]).sort((a, b) => b[1] - a[1]);
            return (
              <div key={id} className="row">
                <div className="t">
                  <b style={{ color: phaseColor(id) }}>{phaseLabel(id)}</b>
                  <span>
                    {tally.daysWithEntry === 0
                      ? t("Noch keine Einträge in dieser Phase.", lang)
                      : sorted
                          .map(([symptom, count]) => `${t(SYMPTOM_LABEL[symptom], lang)} ${count}×`)
                          .join(" · ")}
                  </span>
                </div>
                {tally.daysWithEntry > 0 && (
                  <div className="meta">
                    {tally.daysWithEntry} {t("Tage", lang)}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
          {t("Ab", lang)} {MIN_DAYS_FOR_INSIGHT}{" "}
          {t("erfassten Tagen je Phase entsteht daraus oben eine Beobachtung.", lang)}
        </div>
      </div>
      <SourceNote topic="zyklus" />
    </>
  );
}
