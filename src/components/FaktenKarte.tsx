import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { mitHerkunft } from "../lib/herkunft";
import { METHODIK_PFAD } from "../lib/wissen";
import { externalLinkProps } from "../lib/openExternal";
import { t } from "../lib/i18n";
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
  aufklappbar,
}: {
  titel?: string;
  bloecke: FaktenBlock[];
  themaLabel: (thema: string) => string;
  lang: Language;
  fuss?: string;
  kinder?: React.ReactNode;
  /** Handoff v4 (Training): nur der erste Satz, der Rest ueber "Ganze Studienlage lesen". */
  aufklappbar?: boolean;
}) {
  const [offen, setOffen] = useState(!aufklappbar);
  const { pathname } = useLocation();
  const kurz = (text: string) => {
    const m = /^.+?[.!?](\s|$)/.exec(text);
    return m && m[0].length < text.length ? m[0].trim() : text;
  };
  return (
    <div className="card fakten">
      {titel && <div className="card-h">{titel}</div>}
      {bloecke.map((b) => (
        <div key={b.thema} className="fakt">
          <div className="fakt-kopf">
            <b>{themaLabel(b.thema)}</b>
            {b.stufe && <span className={`stufe stufe-${b.stufe}`}>{STUFE_LABEL[lang][b.stufe]}</span>}
          </div>
          <p>{offen ? b.text : kurz(b.text)}</p>
          {offen && b.quellen.length > 0 && (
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
      {aufklappbar && bloecke.some((b) => kurz(b.text) !== b.text) && (
        <button type="button" className="edit mehr" onClick={() => setOffen((o) => !o)} aria-expanded={offen}>
          {offen ? t("Weniger anzeigen", lang) : t("Ganze Studienlage lesen", lang)}
        </button>
      )}
      {offen && bloecke.some((b) => b.stufe) && (
        <Link to={mitHerkunft(METHODIK_PFAD, pathname)} className="quellen-link methodik-link">
          {t("Wie wir Studien bewerten", lang)}
        </Link>
      )}
      {kinder}
      {(offen || !aufklappbar) && fuss && (
        <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
          {fuss}
        </div>
      )}
    </div>
  );
}
