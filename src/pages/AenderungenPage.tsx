import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { t } from "../lib/i18n";
import { mitHerkunft } from "../lib/herkunft";
import { openExternal } from "../lib/openExternal";
import { AENDERUNGEN_UI, UPDATES, leseGesehen, merkeGesehen, quelle } from "../lib/evidenzUpdates";
import { ansicht, artikel, quelleLokal } from "../lib/wissen";

/**
 * Evidenz-Updates: jede inhaltliche Änderung mit Vorher, Jetzt und Begründung.
 * Was seit dem letzten Besuch dazukam, ist markiert; der Besuch setzt den Stand.
 */
export default function AenderungenPage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const ui = AENDERUNGEN_UI[lang];
  const [gesehen] = useState(() => leseGesehen());
  const [offen, setOffen] = useState<string | null>(null);

  useEffect(() => {
    merkeGesehen();
  }, []);

  const datum = (iso: string) =>
    new Date(`${iso}T12:00`).toLocaleDateString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "de-DE", { day: "numeric", month: "long", year: "numeric" });

  return (
    <SubPage backTo="/themen" backLabel={t("← Wissen", lang)} title={ui.titel}>
      <p className="bericht-zweck">{ui.einleitung}</p>
      {UPDATES.map((u) => {
        const tx = u[lang];
        const neu = gesehen !== null && u.datum > gesehen;
        const art = u.artikel ? artikel(u.artikel) : undefined;
        const qOffen = offen === u.id;
        return (
          <article key={u.id} id={u.id} className="card aenderung">
            <div className="aenderung-kopf">
              <span>
                {datum(u.datum)} · {u.version ? `${t("Version", lang)} ${u.version}` : ui.nie}
              </span>
              {neu && <span className="urteil ic-coral">{t("Neu", lang)}</span>}
            </div>
            <h2 className="mythos-behauptung">{tx.titel}</h2>
            <dl className="aenderung-teile">
              <dt>{ui.vorher}</dt>
              <dd>{tx.vorher}</dd>
              <dt>{ui.jetzt}</dt>
              <dd>{tx.jetzt}</dd>
              <dt>{ui.warum}</dt>
              <dd>{tx.warum}</dd>
            </dl>
            <div className="mythos-fuss">
              {art && (
                <Link to={mitHerkunft(`/themen/${u.artikel}`, "/themen/aenderungen")} className="mythos-link">
                  {t("Zum Artikel", lang)}: {ansicht(art, lang).title}
                </Link>
              )}
              {u.quellen.length > 0 ? (
                <button type="button" className="mythos-quellen-knopf" aria-expanded={qOffen} onClick={() => setOffen(qOffen ? null : u.id)}>
                  {t("Quellen", lang)} ({u.quellen.length})
                </button>
              ) : (
                <span className="aenderung-eigen">{ui.eigene}</span>
              )}
            </div>
            {qOffen && (
              <ol className="quellen-liste">
                {u.quellen.map((id) => {
                  const q = quelle(id);
                  if (!q) return null;
                  return (
                    <li key={id}>
                      <span dangerouslySetInnerHTML={{ __html: quelleLokal(q[0], lang) }} />:{" "}
                      <a
                        href={q[3]}
                        className="quellen-link"
                        onClick={(e) => {
                          e.preventDefault();
                          openExternal(q[3]);
                        }}
                        dangerouslySetInnerHTML={{ __html: q[1] }}
                      />
                      . <span className="quellen-org" dangerouslySetInnerHTML={{ __html: quelleLokal(q[2], lang) }} />
                    </li>
                  );
                })}
              </ol>
            )}
          </article>
        );
      })}
    </SubPage>
  );
}
