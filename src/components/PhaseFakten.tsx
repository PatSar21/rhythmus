import { externalLinkProps } from "../lib/openExternal";
import {
  NUR_NATUERLICHER_ZYKLUS,
  PHASE_FAKTEN,
  STUFE_LABEL,
  THEMA_LABEL,
  WAS_BEKANNT_IST,
  kurzbeleg,
  type Thema,
} from "../lib/phaseFakten";
import { SOURCES } from "../lib/sources";
import type { CyclePhaseId, Language } from "../lib/types";

/**
 * "Was bekannt ist" zu einer Zyklusphase: je Absatz eine Einstufung und die
 * Quelle direkt darunter, nicht nur gesammelt am Seitenende. Die Einstufung
 * steht vor dem Text, damit man weiß, wie ernst man ihn nehmen kann, bevor
 * man ihn liest.
 *
 * `themen` begrenzt die Auswahl – die Trainingsseite zeigt nur "training".
 */
export function PhaseFakten({
  phase,
  lang,
  themen,
  titel = true,
}: {
  phase: CyclePhaseId;
  lang: Language;
  themen?: Thema[];
  titel?: boolean;
}) {
  const bloecke = PHASE_FAKTEN[lang][phase].filter((b) => !themen || themen.includes(b.thema));
  return (
    <div className="card fakten">
      {titel && <div className="card-h">{WAS_BEKANNT_IST[lang]}</div>}
      {bloecke.map((b) => (
        <div key={b.thema} className="fakt">
          <div className="fakt-kopf">
            <b>{THEMA_LABEL[lang][b.thema]}</b>
            {b.stufe && <span className={`stufe stufe-${b.stufe}`}>{STUFE_LABEL[lang][b.stufe]}</span>}
          </div>
          <p>{b.text}</p>
          {b.quellen.length > 0 && (
            <div className="fakt-quellen">
              {b.quellen.map((id, i) => (
                <span key={id}>
                  {i > 0 && " · "}
                  <a {...externalLinkProps(SOURCES[id].url)} className="quellen-link">
                    {kurzbeleg(id)}
                  </a>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
        {NUR_NATUERLICHER_ZYKLUS[lang]}
      </div>
    </div>
  );
}
