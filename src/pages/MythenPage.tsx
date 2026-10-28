import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { Icon } from "../components/icons";
import { t } from "../lib/i18n";
import { mitHerkunft } from "../lib/herkunft";
import { openExternal } from "../lib/openExternal";
import { MYTHEN, URTEILE, URTEIL_ERKLAERUNG, URTEIL_KLASSE, URTEIL_LABEL, mythosText, type Urteil } from "../lib/mythen";
import { METHODIK_PFAD, QUELLEN, ansicht, artikel, quelleLokal } from "../lib/wissen";
import { mythosUrl, teile } from "../lib/teilen";
import { useToast } from "../components/Toast";

const ANF = { de: ["„", "“"], en: ["“", "”"], es: ["«", "»"] } as const;

/**
 * Mythen-Check unter "Wissen": Behauptungen, die man oft hört, mit Urteil,
 * kurzer Begründung, Quellen und dem Artikel, in dem alles ausführlich steht.
 */
export default function MythenPage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const [suche, setSuche] = useState("");
  const [filter, setFilter] = useState<Urteil | "alle">("alle");
  const [offen, setOffen] = useState<string | null>(null);
  const toast = useToast();

  const q = suche.trim().toLowerCase();
  const treffer = MYTHEN.filter((m) => {
    const tx = mythosText(m, lang);
    return (filter === "alle" || m.urteil === filter) && (!q || `${tx.behauptung} ${tx.antwort}`.toLowerCase().includes(q));
  });

  return (
    <SubPage
      backTo="/themen"
      backLabel={t("← Wissen", lang)}
      title={t("Mythen-Check", lang)}
      subtitle={`${MYTHEN.length} ${t("Behauptungen, jede mit Quelle", lang)}`}
    >
      <label className="suche">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder={t("Behauptung suchen", lang)}
          aria-label={t("Behauptung suchen", lang)}
        />
      </label>

      <div className="themen-chips" role="group" aria-label={t("Urteil", lang)}>
        {(["alle", ...URTEILE] as const).map((u) => (
          <button key={u} type="button" className={`chip ${filter === u ? "on" : ""}`} aria-pressed={filter === u} onClick={() => setFilter(u)}>
            {u === "alle" ? t("Alle", lang) : URTEIL_LABEL[lang][u]}
            <span className="zaehler">{u === "alle" ? MYTHEN.length : MYTHEN.filter((m) => m.urteil === u).length}</span>
          </button>
        ))}
      </div>

      <div className="infobox" style={{ marginTop: 0, marginBottom: 12 }}>
        {URTEIL_ERKLAERUNG[lang]}{" "}
        <Link to={mitHerkunft(METHODIK_PFAD, "/themen/mythen")} className="quellen-link">
          {t("Wie wir Studien bewerten", lang)}
        </Link>
      </div>

      {treffer.length === 0 && (
        <div className="card">
          <p style={{ fontSize: "0.875rem", color: "var(--muted-2)", margin: 0 }}>{t("Keine Behauptung passt zu deiner Suche.", lang)}</p>
        </div>
      )}

      {treffer.map((m) => {
        const tx = mythosText(m, lang);
        const a = artikel(m.artikel);
        const titel = a ? ansicht(a, lang).title : null;
        const quellenOffen = offen === m.id;
        return (
          <article key={m.id} id={m.id} className="card mythos">
            <span className={`urteil ${URTEIL_KLASSE[m.urteil]}`}>{URTEIL_LABEL[lang][m.urteil]}</span>
            <h2 className="mythos-behauptung">{ANF[lang][0]}{tx.behauptung}{ANF[lang][1]}</h2>
            <p className="mythos-antwort">{tx.antwort}</p>
            <div className="mythos-fuss">
              {titel && (
                <Link to={mitHerkunft(`/themen/${m.artikel}`, "/themen/mythen")} className="mythos-link">
                  {t("Zum Artikel", lang)}: {titel}
                </Link>
              )}
              <button type="button" className="mythos-quellen-knopf" aria-expanded={quellenOffen} onClick={() => setOffen(quellenOffen ? null : m.id)}>
                {t("Quellen", lang)} ({m.quellen.length})
              </button>
              <button
                type="button"
                className="mythos-quellen-knopf"
                onClick={async () => {
                  const r = await teile({ titel: t("Mythen-Check", lang), text: `${ANF[lang][0]}${tx.behauptung}${ANF[lang][1]} – ${URTEIL_LABEL[lang][m.urteil]}.`, url: mythosUrl(m.id, lang) });
                  if (r === "kopiert") toast(t("Link kopiert", lang));
                }}
              >
                {t("Teilen", lang)}
              </button>
            </div>
            {quellenOffen && (
              <ol className="quellen-liste">
                {m.quellen.map((id) => {
                  const qu = QUELLEN[id];
                  if (!qu) return null;
                  return (
                    <li key={id}>
                      <span dangerouslySetInnerHTML={{ __html: quelleLokal(qu[0], lang) }} />:{" "}
                      <a
                        href={qu[3]}
                        className="quellen-link"
                        onClick={(e) => {
                          e.preventDefault();
                          openExternal(qu[3]);
                        }}
                        dangerouslySetInnerHTML={{ __html: qu[1] }}
                      />
                      .{" "}
                      <span className="quellen-org" dangerouslySetInnerHTML={{ __html: quelleLokal(qu[2], lang) }} />
                    </li>
                  );
                })}
              </ol>
            )}
          </article>
        );
      })}

      <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
        {t("Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.", lang)}
      </div>
    </SubPage>
  );
}
