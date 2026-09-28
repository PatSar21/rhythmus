import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { AppScreen } from "../components/AppScreen";
import { t } from "../lib/i18n";
import { mitHerkunft } from "../lib/herkunft";
import { ARTIKEL, TEILS_DEUTSCH, THEMA_LABEL, THEMEN_REIHENFOLGE, ansicht } from "../lib/wissen";

/**
 * Reiter "Wissen" (seit 1.7.0 an der Stelle von "Supps").
 *
 * Oben die eigene Supplement-Liste – sie ist ein Werkzeug, kein Artikel, aber
 * sie gehört thematisch hierher. Darunter die Artikel nach Themen, dieselben
 * wie auf rhythmus.app/wissen/.
 */
export default function WissenPage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const liste = ARTIKEL.map((a) => ansicht(a, lang));
  const hinweis = liste.some((a) => !a.uebersetzt) ? TEILS_DEUTSCH[lang] : null;

  return (
    <AppScreen title={t("Wissen", lang)} greeting={`${ARTIKEL.length} ${t("Artikel", lang)}`}>
      <Link to="/supplemente" className="card" style={{ display: "block", textDecoration: "none" }}>
        <div className="row" style={{ borderBottom: "none", padding: 0 }}>
          <div className="dot ic-coral">🌿</div>
          <div className="t">
            <b>{t("Deine Supplemente", lang)}</b>
            <span>{t("Deine eigene Liste, ohne Marken und ohne Vorbelegung.", lang)}</span>
          </div>
          <div className="meta">→</div>
        </div>
      </Link>

      {hinweis && <div className="infobox" style={{ marginTop: 0, marginBottom: 14 }}>{hinweis}</div>}

      {THEMEN_REIHENFOLGE.map((thema) => {
        // Übersetzte zuerst: Wer Englisch eingestellt hat, sieht oben, was sie lesen kann.
        const gruppe = liste.filter((a) => a.thema === thema).sort((x, y) => Number(y.uebersetzt) - Number(x.uebersetzt));
        if (gruppe.length === 0) return null;
        return (
          <div key={thema} className="card">
            <div className="card-h">{THEMA_LABEL[lang][thema]}</div>
            {gruppe.map((a) => (
              <Link
                key={a.slug}
                to={mitHerkunft(`/themen/${a.slug}`, "/themen")}
                className="row"
                style={{ textDecoration: "none" }}
              >
                <div className="t">
                  <b>
                    {a.title}
                    {!a.uebersetzt && <span className="sprachmarke">DE</span>}
                  </b>
                  <span>{a.description}</span>
                </div>
                <div className="meta">→</div>
              </Link>
            ))}
          </div>
        );
      })}

      <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
        {t("Jede Aussage mit Quelle. Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.", lang)}
      </div>
    </AppScreen>
  );
}
