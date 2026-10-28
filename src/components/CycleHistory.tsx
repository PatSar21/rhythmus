import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { parseLocalDateKey } from "../lib/cycle";
import { getCyclePhase, translatePhase } from "../lib/content";
import { SYMPTOM_OPTIONS } from "../lib/symptoms";
import { ENERGY_LABEL_DE } from "../lib/energy";
import { Link } from "react-router-dom";
import { mitHerkunft } from "../lib/herkunft";
import { METHODIK_PFAD } from "../lib/wissen";
import { Icon } from "./icons";
import { istBlutung } from "../lib/symptoms";
import { phaseStil } from "../lib/phaseStil";
import { t, datePattern } from "../lib/i18n";
import {
  MIN_DAYS_FOR_INSIGHT,
  PHASE_IDS,
  buildCycleHistory,
  cycleStats,
  energyByPhase,
  symptomsByPhase,
  type Regularity,
} from "../lib/history";
import type { CyclePhaseId, EnergyCheckIn, Language, PeriodLog, SymptomId, SymptomLog } from "../lib/types";
import { SourceNote } from "./Sources";
import { useMemo } from "react";
import { deinMuster } from "../lib/muster";
import { DEIN_MUSTER, KEINE_DIAGNOSE, WAS_GEPRUEFT, WIE_GEPRUEFT, befundSatz, befundTitel, standSatz } from "../lib/musterText";

/** Die letzten Zyklen als Säulen (Handoff v4) – sechs passen nebeneinander. */
const MAX_BARS = 6;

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
  return t(ENERGY_LABEL_DE[level], lang);
}

/**
 * Der Verlauf: was in den eigenen Einträgen steht, zurückgegeben an die, die sie
 * gemacht hat.
 *
 * Bis hierher war Rhythmus eine Einbahnstraße – Perioden, Energie und Symptome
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
  lang,
  onLogPeriod,
}: {
  periodLogs: PeriodLog[];
  symptomLogs: SymptomLog[];
  checkIns: EnergyCheckIn[];
  lang: Language;
  /**
   * Fuehrt zum Kalender, wo sich Perioden eintragen UND nachtragen lassen.
   *
   * Ohne das war der Leerzustand eine Sackgasse: Er sagte, man solle die
   * Periode eintragen, bot dafuer aber keinen Weg an. Wer drei vergangene
   * Zyklen aus dem Kopf nachtraegt, hat hier sofort eine Auswertung – das ist
   * der schnellste Weg zu etwas, das diese Seite ueberhaupt zeigen kann.
   */
  onLogPeriod?: () => void;
}) {
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const { cycles, skipped } = buildCycleHistory(periodLogs);
  const stats = cycleStats(cycles);
  const energy = energyByPhase(checkIns, cycles);
  const symptoms = symptomsByPhase(symptomLogs, cycles);
  // Die Auswertung rechnet ~500 Zufallsvergleiche je Reihe – nur neu, wenn sich Einträge ändern.
  const muster = useMemo(() => deinMuster(cycles, checkIns, symptomLogs), [periodLogs, checkIns, symptomLogs]); // eslint-disable-line react-hooks/exhaustive-deps

  const phaseLabel = (id: CyclePhaseId) => translatePhase(getCyclePhase(id), lang).label;
  const phaseColor = (id: CyclePhaseId) => translatePhase(getCyclePhase(id), lang).color;

  if (!stats) {
    return (
      <>
        <div className="card">
          <div className="card-h">{t("Noch kein Verlauf", lang)}</div>
          <p style={{ fontSize: "0.8125rem", color: "var(--muted)", lineHeight: 1.5 }}>
            {t(
              "Sobald zwei Perioden eingetragen sind, entsteht hier deine eigene Auswertung: Zykluslängen, Energie pro Phase und wiederkehrende Symptome.",
              lang,
            )}
          </p>
          <div className="infobox">
            {periodLogs.length === 0
              ? t("Trage deine Periode ein – vergangene Zyklen kannst du dabei nachtragen.", lang)
              : t("Ein Eintrag ist da. Mit dem nächsten Periodenbeginn steht dein erster Zyklus hier.", lang)}
          </div>
          {onLogPeriod && (
            <button className="addset" style={{ width: "100%" }} onClick={onLogPeriod}>
              {periodLogs.length === 0
                ? t("Zum Kalender – Periode eintragen oder nachtragen →", lang)
                : t("Zum Kalender – weiteren Zyklus nachtragen →", lang)}
            </button>
          )}
        </div>
        <SourceNote topic="zyklus" />
      </>
    );
  }

  // Handoff v4: die letzten sechs Zyklen als Saeulen, der juengste hervorgehoben.
  const saeulen = cycles.slice(-MAX_BARS);
  const maxLength = Math.max(...saeulen.map((c) => c.length));
  const untergrenze = Math.min(...saeulen.map((c) => c.length)) - 3;
  const zaehlung = new Map<SymptomId, number>();
  for (const log of symptomLogs) for (const id of log.symptoms) if (!istBlutung(id)) zaehlung.set(id, (zaehlung.get(id) ?? 0) + 1);
  const haeufigste = [...zaehlung.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <div className="card">
        <div className="card-h">{DEIN_MUSTER[lang]}</div>
        <p style={{ fontSize: "0.8125rem", lineHeight: 1.5, color: "var(--ink)" }}>{standSatz(muster, lang)}</p>
        {muster.stand === "befund" &&
          muster.befunde.map((b) => (
            <div key={`${b.reihe.art}-${b.reihe.art === "symptom" ? b.reihe.symptom : ""}`} className="row">
              <div className="dot ic-purple">
                <Icon name={b.reihe.art === "energie" ? "bolt" : "doc"} />
              </div>
              <div className="t">
                <b>{befundTitel(b, lang)}</b>
                <span>{befundSatz(b, lang)}</span>
              </div>
            </div>
          ))}
        {muster.stand === "zu_wenig" && <div className="infobox">{WAS_GEPRUEFT[lang]}</div>}
        <details className="why">
          <summary>{WIE_GEPRUEFT[lang].titel}</summary>
          <p style={{ fontSize: "0.78125rem", lineHeight: 1.6, color: "var(--ink)", marginTop: 8 }}>{WIE_GEPRUEFT[lang].text}</p>
          <Link to={mitHerkunft(METHODIK_PFAD, "/zyklus?tab=verlauf")} className="quellen-link" style={{ fontSize: "0.78125rem" }}>
            {t("Wie wir Studien bewerten", lang)}
          </Link>
        </details>
        <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
          {KEINE_DIAGNOSE[lang]}
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Deine Zyklen", lang)}
          <span style={{ color: "var(--purple-text)", textTransform: "none", letterSpacing: 0 }}>
            {stats.count} {t("ausgewertet", lang)}
          </span>
        </div>
        <div className="mgrid" style={{ marginBottom: 4 }}>
          <div className="metric">
            <div className="ic ic-purple"><Icon name="chart" /></div>
            <div className="val">{stats.average}</div>
            <div className="lbl">{t("Ø Zykluslänge", lang)}</div>
          </div>
          <div className="metric">
            <div className="ic ic-coral"><Icon name="drop" /></div>
            <div className="val">{stats.averagePeriodLength ?? "–"}</div>
            <div className="lbl">{t("Ø Periodendauer", lang)}</div>
          </div>
          <div className="metric">
            <div className="ic ic-blue"><Icon name="swap" /></div>
            <div className="val">
              {stats.shortest}–{stats.longest}
            </div>
            <div className="lbl">{t("kürzester–längster", lang)}</div>
          </div>
          <div className="metric">
            <div className="ic ic-orange"><Icon name="sparkle" /></div>
            <div className="val" style={{ fontSize: "0.9375rem" }}>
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
        <div className="card-h">
          {t("Zykluslängen", lang)}
          <span className="zaehler">
            {t("letzte", lang)} {saeulen.length}
          </span>
        </div>
        <div className="saeulen" role="img" aria-label={saeulen.map((c) => `${c.length} ${t("Tage", lang)}`).join(", ")}>
          {saeulen.map((cycle, i) => (
            <div key={cycle.startDate} className="saeule">
              <b>{cycle.length}</b>
              <i
                className={i === saeulen.length - 1 ? "aktuell" : ""}
                style={{ height: `${Math.round(((cycle.length - untergrenze) / (maxLength - untergrenze || 1)) * 70 + 30)}%` }}
              />
              <span>{format(parseLocalDateKey(cycle.startDate), datePattern("MMM", lang), { locale })}</span>
            </div>
          ))}
        </div>
      </div>

      <Link to="/experimente" className="card supp-karte">
        <div className="dot ic-blue">
          <Icon name="sparkle" />
        </div>
        <div className="t">
          <b>{t("Eigene Experimente", lang)}</b>
          <span>{t("Finde selbst heraus, was bei dir so ist – etwa, ob du vor der Periode schlechter schläfst.", lang)}</span>
        </div>
        <Icon name="chevron" size={18} className="chev" />
      </Link>

      <div className="card bericht-karte">
        <div>
          <b>{t("Zyklusbericht für deinen Termin", lang)}</b>
          <span>{t("Zykluslängen, Symptome und Blutung auf einer Seite. Wird auf deinem Gerät erstellt.", lang)}</span>
        </div>
        <Link to="/zyklus/bericht" className="bericht-btn">
          {t("Als PDF exportieren", lang)}
        </Link>
      </div>

      {haeufigste.length > 0 && (
        <div className="card">
          <div className="card-h">{t("Häufigste Symptome", lang)}</div>
          {haeufigste.map(([id, n]) => (
            <div key={id} className="row">
              <div className="t">
                <b>{t(SYMPTOM_LABEL[id], lang)}</b>
              </div>
              <div className="meta">{n}×</div>
            </div>
          ))}
        </div>
      )}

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
              <div className="gi" style={{ background: phaseStil(id).farbe }} />
              <div className="gt">
                <b style={{ color: phaseColor(id) }}>{phaseLabel(id)}</b>
                <div className="gbar">
                  <i
                    style={{
                      // Skala 1–3 auf 0–100 %; ohne belastbare Grundlage bleibt der Balken leer.
                      width: belastbar ? `${Math.round((((tally.average as number) - 1) / 2) * 100)}%` : 0,
                      background: phaseStil(id).farbe,
                    }}
                  />
                </div>
              </div>
              <div
                className="gv"
                style={{ fontSize: "0.6875rem", color: belastbar ? undefined : "var(--muted)", fontWeight: belastbar ? undefined : 500 }}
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
          {t("Tagen steht nur die Anzahl – für eine Einordnung ist das zu wenig.", lang)}
        </div>
      </div>

      <div className="card">
        <div className="card-h">{t("Symptome pro Phase", lang)}</div>
        {PHASE_IDS.every((id) => symptoms[id].daysWithEntry === 0) ? (
          <p style={{ fontSize: "0.8125rem", color: "var(--muted)" }}>
            {t("Noch keine Symptome eingetragen – du findest sie im Reiter „Symptome“.", lang)}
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
          {t("Ob etwas davon an derselben Stelle im Zyklus wiederkehrt, prüft „Dein Muster“ oben.", lang)}
        </div>
      </div>
      <SourceNote topic="zyklus" />
    </>
  );
}
