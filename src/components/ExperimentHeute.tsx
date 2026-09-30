import { addDays } from "date-fns";
import { useAppState } from "../context/AppState";
import { toLocalDateKey, parseLocalDateKey } from "../lib/cycle";
import { bezugsTag, planMit, type Experiment } from "../lib/experimente";
import { t } from "../lib/i18n";
import { Icon } from "./icons";

/**
 * Die Frage des Tages zu einem laufenden Experiment: Bewertung 1–5 und, bei
 * Gewohnheiten, der Zufallsplan fuer heute. Steht auf "Heute" und auf der
 * Experimente-Seite.
 */
export function ExperimentHeute({ e }: { e: Experiment }) {
  const { profile, experimentEintraege, setzeExperimentWert } = useAppState();
  const lang = profile.language;
  const heute = toLocalDateKey(new Date());
  const eintrag = experimentEintraege.find((x) => x.experimentId === e.id && x.date === heute);
  const bezug = bezugsTag(e, heute);
  const planFuerBezug = e.art === "gewohnheit" ? planMit(e, bezug) : undefined;
  const planHeute = e.art === "gewohnheit" ? planMit(e, heute) : undefined;
  const mit = eintrag?.mit ?? planFuerBezug;
  const gestern = toLocalDateKey(addDays(parseLocalDateKey(heute), -1));
  const bezugIstGestern = bezug === gestern;
  const imPlanZeitraum = e.art !== "gewohnheit" || bezug >= e.start;

  const frageTag =
    e.bezug === "letzte_nacht"
      ? lang === "en"
        ? `${e.messgroesse} last night?`
        : lang === "es"
          ? `¿${e.messgroesse} anoche?`
          : `${e.messgroesse} letzte Nacht?`
      : lang === "en"
        ? `${e.messgroesse} today?`
        : lang === "es"
          ? `¿${e.messgroesse} hoy?`
          : `${e.messgroesse} heute?`;

  return (
    <div className="exp-heute">
      {e.art === "gewohnheit" && (
        <div className={`exp-plan ${planHeute ? "mit" : "ohne"}`}>
          <Icon name={planHeute ? "check" : "close"} size={16} />
          <span>
            {t("Plan für heute", lang)}: <b>{planHeute ? t("mit", lang) : t("ohne", lang)}</b> {e.gewohnheit}
          </span>
        </div>
      )}
      {imPlanZeitraum && (
        <>
          <div className="exp-frage">{frageTag}</div>
          <div className="exp-skala" role="group" aria-label={frageTag}>
            {[1, 2, 3, 4, 5].map((w) => (
              <button
                key={w}
                type="button"
                className={eintrag?.wert === w ? "an" : ""}
                aria-pressed={eintrag?.wert === w}
                onClick={() => setzeExperimentWert({ experimentId: e.id, date: heute, wert: w, mit: e.art === "gewohnheit" ? mit : undefined })}
              >
                {w}
              </button>
            ))}
          </div>
          <div className="exp-skala-text">
            <span>1 {t("schlecht", lang)}</span>
            <span>5 {t("sehr gut", lang)}</span>
          </div>
          {e.art === "gewohnheit" && eintrag && (
            <label className="exp-abweichung">
              <input
                type="checkbox"
                checked={eintrag.mit !== planFuerBezug}
                onChange={() => setzeExperimentWert({ ...eintrag, mit: !eintrag.mit })}
              />
              <span>
                {bezugIstGestern ? t("Gestern anders gemacht als geplant", lang) : t("Heute anders gemacht als geplant", lang)} (
                {t(planFuerBezug ? "geplant: mit" : "geplant: ohne", lang)})
              </span>
            </label>
          )}
        </>
      )}
    </div>
  );
}
