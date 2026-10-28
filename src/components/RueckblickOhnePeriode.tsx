import { Link } from "react-router-dom";
import { ENERGY_LABEL_DE, ENERGY_LEVELS } from "../lib/energy";
import { t } from "../lib/i18n";
import { OHNE_TEXTE, rueckblick } from "../lib/ohnePeriode";
import { SYMPTOM_OPTIONS } from "../lib/symptoms";
import type { EnergyCheckIn, Language, SymptomLog } from "../lib/types";
import { Icon } from "./icons";

/**
 * Reiter "Verlauf" im Modus ohne Periode. Die Zyklus-Auswertung
 * (`CycleHistory`) braucht Perioden; hier steht nur, wie oft was in den
 * letzten 30 Tagen eingetragen wurde – gezaehlt, nicht gedeutet.
 */
export function RueckblickOhnePeriode({ checkIns, symptomLogs, lang }: { checkIns: EnergyCheckIn[]; symptomLogs: SymptomLog[]; lang: Language }) {
  const tx = OHNE_TEXTE[lang];
  const r = rueckblick(checkIns, symptomLogs);
  const energieTage = ENERGY_LEVELS.reduce((s, l) => s + r.energie[l], 0);
  const leer = energieTage === 0 && r.symptome.length === 0;
  const label = (id: string) => t(SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id, lang);

  return (
    <>
      <div className="card">
        <div className="card-h">{tx.rueckblickTitel(r.tage)}</div>
        {leer ? (
          <p style={{ fontSize: "0.8125rem", color: "var(--muted)", lineHeight: 1.5 }}>{tx.rueckblickLeer}</p>
        ) : (
          <>
            <div className="row">
              <div className="dot ic-orange">
                <Icon name="bolt" />
              </div>
              <div className="t">
                <b>{tx.energieZeile}</b>
                <span>
                  {ENERGY_LEVELS.map((l) => `${t(ENERGY_LABEL_DE[l], lang)}: ${tx.tageEinheit(r.energie[l])}`).join(" · ")}
                </span>
              </div>
            </div>
            <div className="row" style={{ borderBottom: "none" }}>
              <div className="dot ic-purple">
                <Icon name="doc" />
              </div>
              <div className="t">
                <b>{tx.symptomZeile}</b>
                <span>
                  {r.symptome.length === 0
                    ? tx.keineSymptome
                    : r.symptome.map(([id, n]) => `${label(id)} (${tx.tageEinheit(n)})`).join(", ")}
                </span>
              </div>
            </div>
          </>
        )}
        <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
          {tx.rueckblickHinweis}
        </div>
      </div>
      <Link to="/experimente" className="pbtn ghost knopf-link">
        <Icon name="sparkle" size={18} /> {t("Eigene Experimente", lang)}
      </Link>
    </>
  );
}
