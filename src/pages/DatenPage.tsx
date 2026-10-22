import { useState } from "react";
import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { Capacitor } from "@capacitor/core";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { Icon } from "../components/icons";
import { datePattern, t } from "../lib/i18n";
import { inventar, lokaleDaten, type InventarZeile } from "../lib/datenInventar";
import { netzEintraege, zusammenfassen, type NetzArt } from "../lib/netzprotokoll";
import { exodusUrl } from "../lib/exodus";
import { externalLinkProps } from "../lib/openExternal";

const LOCALES = { de, en: enUS, es };

/**
 * "Was Rhythmus über dich weiß" (USP-Plan, Punkt 4): alles, was die App
 * gespeichert hat, und ein Protokoll der Netzwerkzugriffe dieser Sitzung.
 * Datenschutz zum Nachsehen statt zum Glauben.
 */
export default function DatenPage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const locale = LOCALES[lang];
  const [zeilen] = useState(() => inventar(lokaleDaten()));
  const [netz, setNetz] = useState(() => netzEintraege());
  const [offen, setOffen] = useState<string | null>(null);
  const [protokollOffen, setProtokollOffen] = useState(false);
  const nativ = Capacitor.isNativePlatform();

  const eintraege = zeilen.filter((z) => z.gruppe === "eintraege");
  const technik = zeilen.filter((z) => z.gruppe === "technik");
  const summeEintraege = eintraege.reduce((s, z) => s + (z.liste ? z.anzahl : z.anzahl > 0 ? 1 : 0), 0);
  const kb = zeilen.reduce((s, z) => s + z.bytes, 0) / 1024;
  const zf = zusammenfassen(netz);

  const datum = (iso: string) => format(parseISO(iso), datePattern("d. MMMM yyyy", lang), { locale });
  const zahl = (n: number, d = 0) => n.toLocaleString(lang === "en" ? "en-GB" : lang, { maximumFractionDigits: d, minimumFractionDigits: d });

  const artLabel: Record<NetzArt, string> = {
    lokal: t("dieses Gerät", lang),
    // Seit dem Monats-Experiment nicht mehr nur Dateien: auch die beiden Knöpfe dort.
    app: "rhythmus.app",
    fremd: t("fremde Adresse", lang),
  };

  function zeile(z: InventarZeile) {
    const auf = offen === z.key;
    const unter = z.liste
      ? `${zahl(z.anzahl)} ${t(z.anzahl === 1 ? "Eintrag" : "Einträge", lang)}${z.seit ? ` · ${t("seit", lang)} ${datum(z.seit)}` : ""}`
      : z.anzahl > 1
        ? `${zahl(z.anzahl)} ${t("Angaben", lang)}`
        : z.roh.length <= 40
          ? z.roh
          : t("1 Angabe", lang);
    return (
      <div key={z.key} className="daten-zeile">
        <button type="button" className="row daten-kopf" aria-expanded={auf} onClick={() => setOffen(auf ? null : z.key)}>
          <div className="t">
            <b>{t(z.label, lang)}</b>
            <span>{unter}</span>
          </div>
          <div className="meta">{z.bytes < 103 ? `< ${zahl(0.1, 1)}` : zahl(z.bytes / 1024, 1)} KB</div>
          <Icon name="chevron" size={16} className={`chev ${auf ? "auf" : ""}`} />
        </button>
        {auf && (
          <>
            <p className="daten-schluessel">
              {t("Gespeichert unter", lang)} <code>{z.key}</code>
            </p>
            <pre className="daten-roh">{z.roh}</pre>
          </>
        )}
      </div>
    );
  }

  return (
    <SubPage backTo="/profil" backLabel={t("← Profil", lang)} title={t("Was Rhythmus über dich weiß", lang)}>
      <div className="card daten-bilanz">
        <div className="daten-zahlen">
          <div>
            <b>{zahl(summeEintraege)}</b>
            <span>{t("Einträge auf diesem Gerät", lang)}</span>
          </div>
          <div>
            <b>{zahl(kb, 1)} KB</b>
            <span>{t("Speicherplatz", lang)}</span>
          </div>
          <div>
            <b>0</b>
            <span>{t("davon bei uns", lang)}</span>
          </div>
        </div>
        <p>
          {t(
            "Alles, was Rhythmus über dich weiß, steht unten, vollständig und im Wortlaut. Es liegt nur auf diesem Gerät. Wir betreiben keinen Server, auf dem deine Einträge landen könnten, und sehen sie deshalb nie.",
            lang,
          )}
        </p>
      </div>

      <div className="card">
        <div className="card-h">{t("Deine Einträge", lang)}</div>
        {eintraege.length === 0 && <p className="daten-leer">{t("Noch nichts gespeichert.", lang)}</p>}
        {eintraege.map(zeile)}
      </div>

      <div className="card">
        <div className="card-h">{t("Technische Merkzettel", lang)}</div>
        <p className="daten-leer">{t("Kleine Vermerke, damit die App weiß, was sie dir schon gezeigt hat. Auch sie bleiben auf dem Gerät.", lang)}</p>
        {technik.map(zeile)}
      </div>

      <div className="card">
        <div className="card-h">{t("Netzwerk seit dem Öffnen der App", lang)}</div>
        <div className="daten-zahlen">
          <div>
            <b>{zahl(zf.gesamt)}</b>
            <span>{t("Abrufe", lang)}</span>
          </div>
          <div className={zf.mitInhalt === 0 ? "gut" : "warnung"}>
            <b>{zahl(zf.mitInhalt)}</b>
            <span>{t("mit Inhalt von dir", lang)}</span>
          </div>
          <div className={zf.fremd === 0 ? "gut" : "warnung"}>
            <b>{zahl(zf.fremd)}</b>
            <span>{t("an fremde Adressen", lang)}</span>
          </div>
        </div>
        {zf.hosts.map((h) => (
          <div key={h.host} className="row">
            <div className="t">
              <b>{h.host}</b>
              <span>{artLabel[h.art]}</span>
            </div>
            <div className="meta">{zahl(h.anzahl)}</div>
          </div>
        ))}
        <p className="daten-leer">
          {nativ
            ? t(
                "In der App aus dem Store liegen alle Programmdateien auf dem Gerät. Die Abrufe oben gehen deshalb nicht ins Internet.",
                lang,
              )
            : t(
                "Im Browser lädt die App ihre Programmdateien von rhythmus.app. Dabei wird nur die Adresse der Datei abgerufen, nichts von dir mitgeschickt.",
                lang,
              )}{" "}
          {t(
            "Das Protokoll zählt jeden Abruf dieser Seite. Nicht sehen kann es, was das Betriebssystem oder der Store selbst tun; das steht im nächsten Abschnitt.",
            lang,
          )}
        </p>
        <div className="daten-knoepfe">
          <button type="button" className="knopf hell" onClick={() => setNetz(netzEintraege())}>
            {t("Aktualisieren", lang)}
          </button>
          <button type="button" className="knopf hell" aria-expanded={protokollOffen} onClick={() => setProtokollOffen(!protokollOffen)}>
            {protokollOffen ? t("Protokoll ausblenden", lang) : t("Protokoll zeigen", lang)}
          </button>
        </div>
        {protokollOffen && (
          <ol className="daten-protokoll">
            {netz
              .slice()
              .reverse()
              .map((e, i) => (
                <li key={i}>
                  <span>{format(e.zeit, "HH:mm:ss")}</span>
                  <b>{e.methode}</b>
                  <code>{e.url.replace(/^https?:\/\/[^/]+/, "") || e.url}</code>
                  {e.mitInhalt && <em>{t("mit Inhalt", lang)}</em>}
                </li>
              ))}
          </ol>
        )}
      </div>

      <div className="card">
        <div className="card-h">{t("Wer sonst etwas mitbekommt", lang)}</div>
        <ul className="daten-liste">
          <li>
            <b>{t("Unser Hoster Netlify", lang)}</b>{" "}
            {t(
              "sieht beim Laden der Website technisch bedingt IP-Adresse, Zeitpunkt und abgerufene Datei. Deine Einträge sieht Netlify nicht, weil sie nie verschickt werden.",
              lang,
            )}
          </li>
          <li>
            <b>{t("Apple und Google", lang)}</b>{" "}
            {t(
              "wissen, dass du die App installiert hast. Die App fragt dort gelegentlich, ob es ein Update gibt, und kann um eine Bewertung bitten. Beides enthält keine Einträge von dir.",
              lang,
            )}
          </li>
          <li>
            <b>{t("Erinnerungen", lang)}</b>{" "}
            {t("plant dein Gerät selbst. Kein Server schickt sie.", lang)}
          </li>
          <li>
            <b>{t("Sicherung und Zyklusbericht", lang)}</b>{" "}
            {t("entstehen auf dem Gerät. Wohin die Datei danach geht, entscheidest du.", lang)}
          </li>
        </ul>
        <p className="daten-leer">
          <b>{t("Unabhängig geprüft", lang)}:</b>{" "}
          {t("Exodus Privacy hat die Android-App untersucht und keinen einzigen Tracker gefunden.", lang)}{" "}
          <a className="mythos-link" {...externalLinkProps(exodusUrl(lang))}>
            {t("Bericht ansehen", lang)} →
          </a>
        </p>
        <Link to={`/datenschutz`} className="mythos-link">
          {t("Zur Datenschutzerklärung", lang)}
        </Link>
      </div>

      <div className="card">
        <div className="card-h">{t("Selbst nachprüfen", lang)}</div>
        <p className="daten-leer" style={{ marginTop: 0 }}>
          {t(
            "Schalte den Flugmodus ein und benutze die App weiter. Alles funktioniert, weil nichts davon ein Netz braucht. Mitnehmen oder löschen kannst du deine Daten jederzeit selbst:",
            lang,
          )}
        </p>
        <div className="daten-knoepfe">
          <Link to="/einstellungen#sicherung" className="knopf hell">
            {t("Sicherung herunterladen", lang)}
          </Link>
          <Link to="/einstellungen#daten" className="knopf hell">
            {t("Alle Daten löschen", lang)}
          </Link>
        </div>
      </div>
    </SubPage>
  );
}
