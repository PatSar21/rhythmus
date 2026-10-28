import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { AppScreen } from "../components/AppScreen";
import { Icon } from "../components/icons";
import { t } from "../lib/i18n";
import { mitHerkunft } from "../lib/herkunft";
import { toLocalDateKey } from "../lib/cycle";
import { baueListe, meineListe } from "../lib/supplementList";
import { MYTHEN } from "../lib/mythen";
import { AENDERUNGEN_UI, UPDATES, leseGesehen, startStandSetzen, ungesehen } from "../lib/evidenzUpdates";
import { ARTIKEL, TEILS_DEUTSCH, THEMA_LABEL, THEMEN_REIHENFOLGE, ansicht, lesezeit, type Thema } from "../lib/wissen";
import { FRAGE_UI, frageLink } from "../lib/rueckmeldung";

/**
 * Reiter "Wissen" (Handoff v4): Suche, Themen-Chips, die eigene
 * Supplement-Liste als Karte und darunter die Artikel mit Lesezeit – dieselben
 * wie auf rhythmus.app/wissen/.
 */
export default function WissenPage() {
  const { profile, supplementOverrides, customSupplements, supplementIntakeLogs } = useAppState();
  const lang = profile.language;
  const [suche, setSuche] = useState("");
  const [thema, setThema] = useState<Thema | "alle">("alle");
  const [neu] = useState(() => ungesehen(leseGesehen()));
  useEffect(() => startStandSetzen(), []);

  const liste = ARTIKEL.map((a) => ansicht(a, lang)).sort((x, y) => Number(y.uebersetzt) - Number(x.uebersetzt));
  const hinweis = liste.some((a) => !a.uebersetzt) ? TEILS_DEUTSCH[lang] : null;
  const q = suche.trim().toLowerCase();
  const treffer = liste.filter(
    (a) =>
      (thema === "alle" || a.thema === thema) &&
      (!q || `${a.title} ${a.description} ${a.lead}`.toLowerCase().includes(q)),
  );

  const eigene = meineListe(baueListe(supplementOverrides, customSupplements));
  const heuteGenommen = supplementIntakeLogs.find((l) => l.date === toLocalDateKey(new Date()))?.takenIds ?? [];
  const genommen = eigene.filter((e) => heuteGenommen.includes(e.id)).length;

  return (
    <AppScreen title={t("Wissen", lang)} greeting={`${ARTIKEL.length} ${t("Artikel", lang)}`}>
      <label className="suche">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder={t("Artikel durchsuchen", lang)}
          aria-label={t("Artikel durchsuchen", lang)}
        />
      </label>

      <div className="themen-chips" role="group" aria-label={t("Themen", lang)}>
        {(["alle", ...THEMEN_REIHENFOLGE] as const).map((th) => (
          <button key={th} type="button" className={`chip ${thema === th ? "on" : ""}`} aria-pressed={thema === th} onClick={() => setThema(th)}>
            {th === "alle" ? t("Alle", lang) : THEMA_LABEL[lang][th]}
          </button>
        ))}
      </div>

      <Link to="/themen/mythen" className="card supp-karte">
        <div className="dot ic-coral">
          <Icon name="check" />
        </div>
        <div className="t">
          <b>{t("Mythen-Check", lang)}</b>
          <span>{`${MYTHEN.length} ${t("verbreitete Behauptungen, geprüft mit Quelle", lang)}`}</span>
        </div>
        <Icon name="chevron" size={18} className="chev" />
      </Link>

      <Link to="/themen/aenderungen" className="card supp-karte">
        <div className="dot ic-blue">
          <Icon name="swap" />
        </div>
        <div className="t">
          <b>
            {AENDERUNGEN_UI[lang].titel}
            {neu > 0 && <span className="urteil ic-coral" style={{ marginLeft: 8, verticalAlign: "middle", whiteSpace: "nowrap" }}>{`${neu} ${t("neu", lang)}`}</span>}
          </b>
          <span>{`${UPDATES.length} ${t("Änderungen mit Begründung und Quelle", lang)}`}</span>
        </div>
        <Icon name="chevron" size={18} className="chev" />
      </Link>

      <Link to="/supplemente" className="card supp-karte">
        <div className="dot ic-green">
          <Icon name="leaf" />
        </div>
        <div className="t">
          <b>{t("Deine Supplemente", lang)}</b>
          <span>
            {eigene.length
              ? `${genommen} ${t("von", lang)} ${eigene.length} ${t("heute genommen", lang)}`
              : t("Deine eigene Liste, ohne Marken und ohne Vorbelegung.", lang)}
          </span>
        </div>
        <Icon name="chevron" size={18} className="chev" />
      </Link>

      {/* Von euch gefragt: Fragen per Mail, keine Antworten im Einzelnen (siehe lib/rueckmeldung.ts). */}
      <a href={frageLink(lang)} className="card supp-karte">
        <div className="dot ic-purple">
          <Icon name="chat" />
        </div>
        <div className="t">
          <b>{FRAGE_UI[lang].titel}</b>
          <span>{FRAGE_UI[lang].text}</span>
        </div>
        <Icon name="chevron" size={18} className="chev" />
      </a>

      {hinweis && <div className="infobox" style={{ marginTop: 0, marginBottom: 12 }}>{hinweis}</div>}

      <div className="card">
        <div className="card-h">
          {thema === "alle" ? t("Alle Artikel", lang) : THEMA_LABEL[lang][thema]}
          <span className="zaehler">{treffer.length}</span>
        </div>
        {treffer.length === 0 && <p style={{ fontSize: "0.875rem", color: "var(--muted-2)", margin: "4px 0 8px" }}>{t("Kein Artikel passt zu deiner Suche.", lang)}</p>}
        {treffer.map((a) => (
          <Link key={a.slug} to={mitHerkunft(`/themen/${a.slug}`, "/themen")} className="artikel-zeile">
            <span className="az-text">
              <b>
                {a.title}
                {!a.uebersetzt && <span className="sprachmarke">DE</span>}
                {a.gefragt && <span className="sprachmarke gefragt-marke">{FRAGE_UI[lang].marke}</span>}
              </b>
              <span>{a.description}</span>
              <em>
                {lesezeit(a)} {t("Min Lesezeit", lang)}
              </em>
            </span>
            <Icon name="chevron" size={18} className="chev" />
          </Link>
        ))}
      </div>

      <div className="hint" style={{ textAlign: "left", paddingLeft: 2 }}>
        {t("Jede Aussage mit Quelle. Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.", lang)}
      </div>
    </AppScreen>
  );
}
