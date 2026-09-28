import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { externalLinkProps } from "../lib/openExternal";
import { SOURCES, SOURCES_BY_TOPIC, quelleZeilen, type SourceId, type SourceTopic } from "../lib/sources";

/**
 * Belegliste.
 *
 * Titel und Zeitschrift bleiben in der Originalsprache – eine Quellenangabe
 * uebersetzt man nicht. Jeder Eintrag ist anklickbar und fuehrt direkt zur
 * Studie oder zum Merkblatt.
 */
export function SourceList({ ids }: { ids: SourceId[] }) {
  const { profile } = useAppState();
  return (
    <ul className="quellen-liste">
      {ids.map((id) => {
        const s = SOURCES[id];
        const z = quelleZeilen(id, profile.language);
        return (
          <li key={id}>
            {z.authors}:{" "}
            <a {...externalLinkProps(s.url)} className="quellen-link">
              {s.title}
            </a>
            . <span className="quellen-org">{z.publisher}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Der aufklappbare Quellenblock unter einer Seite mit Gesundheitsinhalten.
 * Steht bewusst auf der Seite selbst und nicht nur in der Hilfe: die Belege
 * sollen dort sein, wo die Aussage steht.
 */
export function SourceNote({ topic }: { topic: SourceTopic }) {
  const { profile } = useAppState();
  const lang = profile.language;
  const ids = SOURCES_BY_TOPIC[topic];

  return (
    <details className="card group quellen-box">
      <summary className="cursor-pointer list-none font-medium text-ink marker:content-none">
        <span className="flex items-center justify-between gap-3">
          {t("Quellen zu diesen Angaben", lang)} ({ids.length})
          <span className="shrink-0 text-ink-soft transition-transform group-open:rotate-45">+</span>
        </span>
      </summary>
      <SourceList ids={ids} />
      <p className="quellen-fuss">
        {t("Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.", lang)}{" "}
        <Link to="/hilfe" className="quellen-link">
          {t("Alle Quellen ansehen", lang)}
        </Link>
      </p>
    </details>
  );
}
