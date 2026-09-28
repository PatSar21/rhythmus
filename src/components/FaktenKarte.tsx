import { externalLinkProps } from "../lib/openExternal";
import { STUFE_LABEL, kurzbeleg, type Stufe } from "../lib/phaseFakten";
import { SOURCES, type SourceId } from "../lib/sources";
import type { Language } from "../lib/types";

export interface FaktenBlock {
  thema: string;
  stufe?: Stufe;
  text: string;
  quellen: SourceId[];
}

/**
 * Sachtexte mit Einstufung und Beleg je Absatz – für Zyklusphasen
 * (`PhaseFakten`) und Lebensphasen gleichermaßen. Die Einstufung steht vor
 * dem Text, damit man weiß, wie ernst man ihn nehmen kann, bevor man ihn liest.
 */
export function FaktenKarte({
  titel,
  bloecke,
  themaLabel,
  lang,
  fuss,
  kinder,
}: {
  titel?: string;
  bloecke: FaktenBlock[];
  themaLabel: (thema: string) => string;
  lang: Language;
  fuss?: string;
  kinder?: React.ReactNode;
}) {
  return (
    <div className="card fakten">
      {titel && <div className="card-h">{titel}</div>}
      {bloecke.map((b) => (
        <div key={b.thema} className="fakt">
          <div className="fakt-kopf">
            <b>{themaLabel(b.thema)}</b>
            {b.stufe && <span className={`stufe stufe-${b.stufe}`}>{STUFE_LABEL[lang][b.stufe]}</span>}
          </div>
          <p>{b.text}</p>
          {b.quellen.length > 0 && (
            <div className="fakt-quellen">
              {b.quellen.map((id, i) => (
                <span key={id}>
                  {i > 0 && " · "}
                  <a {...externalLinkProps(SOURCES[id].url)} className="quellen-link">
                    {kurzbeleg(id, lang)}
                  </a>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
      {kinder}
      {fuss && (
        <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
          {fuss}
        </div>
      )}
    </div>
  );
}
