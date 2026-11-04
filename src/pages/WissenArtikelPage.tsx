import { useEffect, type MouseEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { Icon } from "../components/icons";
import { t } from "../lib/i18n";
import { leseHerkunft } from "../lib/herkunft";
import { openExternal } from "../lib/openExternal";
import { NUR_DEUTSCH, QUELLEN, THEMA_LABEL, ansicht, appZiel, artikel, lesezeit, quelleLokal } from "../lib/wissen";
import { Link } from "react-router-dom";
import { artikelUrl, teile } from "../lib/teilen";
import { useToast } from "../components/Toast";
import { FRAGE_UI } from "../lib/rueckmeldung";

/** Innerhalb der App vorhandene Seiten, auf die Artikel verlinken dürfen. */
const APP_SEITEN = new Set(["/", "/hilfe", "/datenschutz", "/impressum"]);

/**
 * Ein Artikel aus dem Wissensbereich, offline aus `src/content/wissen.json`.
 *
 * Die Texte sind HTML aus unserer eigenen Datei. Links darin zeigen auf die
 * Webadressen (`/wissen/<slug>/`); ein Klick darauf wird hier abgefangen und in
 * die App umgeleitet. Externe Links öffnen im System-Browser.
 */
export default function WissenArtikelPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { profile } = useAppState();
  const lang = profile.language;
  const toast = useToast();
  const roh = artikel(slug ?? "");
  const a = roh ? ansicht(roh, lang) : undefined;
  const herkunft = leseHerkunft(params.get("von"), { backTo: "/themen", backLabel: "← Wissen" });

  // Ein Link zu einem anderen Artikel tauscht nur den Inhalt – ohne das bliebe
  // man mitten im neuen Text stehen.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  function klick(e: MouseEvent<HTMLDivElement>) {
    const link = (e.target as HTMLElement).closest("a");
    if (!link) return;
    const href = link.getAttribute("href") ?? "";
    e.preventDefault();
    const intern = appZiel(href);
    if (intern) navigate(intern);
    else if (APP_SEITEN.has(href)) navigate(href);
    else if (/^https?:\/\//.test(href)) openExternal(href);
  }

  if (!a) {
    return (
      <SubPage backTo="/themen" backLabel={t("← Wissen", lang)} title={t("Wissen", lang)}>
        <div className="card">{t("Diesen Artikel gibt es nicht mehr.", lang)}</div>
      </SubPage>
    );
  }

  return (
    <>
      <div className="backbar">
        <Link to={herkunft.backTo} className="bk">
          {t(herkunft.backLabel, lang)}
        </Link>
      </div>
      <div className="app-body">
      <div className="artikel-eyebrow">
        {THEMA_LABEL[lang][a.thema]} · {lesezeit(a)} {t("Min", lang)}
        {a.gefragt && ` · ${FRAGE_UI[lang].marke}`}
      </div>
      <h1 className="artikel-titel">{a.title}</h1>
      {a.updated && <div className="artikel-stand">{`${t("Aktualisiert:", lang)} ${a.updated[1]}`}</div>}
      {!a.uebersetzt && NUR_DEUTSCH[lang] && <div className="infobox" style={{ marginTop: 0, marginBottom: 14 }}>{NUR_DEUTSCH[lang]}</div>}
      <div className="card kurz-gesagt">
        <div className="card-h">{t("Kurz gesagt", lang)}</div>
        <p>{a.kurz ?? a.lead}</p>
      </div>
      <div className="card artikel" onClick={klick}>
        {a.kurz && <p>{a.lead}</p>}
        {a.body.map((b, i) => {
          if (b[0] === "h2") return <h2 key={i} dangerouslySetInnerHTML={{ __html: b[1] }} />;
          if (b[0] === "warn") return <div key={i} className="infobox warn" dangerouslySetInnerHTML={{ __html: b[1] }} />;
          if (b[0] === "ul")
            return (
              <ul key={i}>
                {b[1].map((li, j) => (
                  <li key={j} dangerouslySetInnerHTML={{ __html: li }} />
                ))}
              </ul>
            );
          return <p key={i} dangerouslySetInnerHTML={{ __html: b[1] }} />;
        })}
      </div>

      {a.sources.length > 0 && (
        <div className="card" onClick={klick}>
          <div className="card-h">{t("Quellen", lang)}</div>
          <ol className="quellen-liste">
            {a.sources.map((id) => {
              const q = QUELLEN[id];
              if (!q) return null;
              return (
                <li key={id}>
                  <span dangerouslySetInnerHTML={{ __html: quelleLokal(q[0], lang) }} />:{" "}
                  <a href={q[3]} className="quellen-link" dangerouslySetInnerHTML={{ __html: q[1] }} />.{" "}
                  <span className="quellen-org" dangerouslySetInnerHTML={{ __html: quelleLokal(q[2], lang) }} />
                </li>
              );
            })}
          </ol>
        </div>
      )}
      <button
        type="button"
        className="pbtn ghost knopf-link"
        onClick={async () => {
          const r = await teile({ titel: a.title, text: a.title, url: artikelUrl(roh!, lang) });
          if (r === "kopiert") toast(t("Link kopiert", lang));
        }}
      >
        <Icon name="share" size={18} /> {t("Artikel teilen", lang)}
      </button>
      <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
        {t("Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.", lang)}
      </div>
      </div>
    </>
  );
}
