import { useState } from "react";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { BEREICHE, baueEinkauf, type Bereich } from "../lib/einkauf";
import { datePattern, t } from "../lib/i18n";
import { downloadTextFile } from "../lib/download";
import { Icon, type IconName } from "./icons";
import { useEinkaufHaken } from "./useEinkaufHaken";
import type { Wochentag } from "./useWoche";

const BEREICH_ICON: Record<Bereich, IconName> = { obst_gemuese: "leaf", getreide: "wheat", kuehl: "snow", vorrat: "jar" };

/**
 * Einkauf-Reiter (Handoff v4): Kopfkarte mit Fortschritt, darunter die Posten nach
 * Supermarkt-Bereichen, zuletzt die eigenen Produkte. Wahlweise fuer die ganze
 * Woche oder nur fuer heute – beides gab es vorher als zwei getrennte Listen.
 */
export function Wocheneinkauf({ woche, scaleFactor }: { woche: Wochentag[]; scaleFactor: number }) {
  const { profile, customShoppingItems, addCustomShoppingItem, deleteCustomShoppingItem } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const { istAbgehakt, toggle } = useEinkaufHaken();
  const [nurHeute, setNurHeute] = useState(false);
  const [erledigteAus, setErledigteAus] = useState(false);
  const [neu, setNeu] = useState("");

  const tage = nurHeute ? woche.slice(0, 1) : woche;
  const posten = baueEinkauf(tage, profile.dietType, scaleFactor, lang);
  const eigene = customShoppingItems.map((c) => ({ key: `eigen:${c.id}`, id: c.id, name: c.text }));
  const alle = [...posten.map((p) => p.key), ...eigene.map((e) => e.key)];
  const erledigt = alle.filter(istAbgehakt).length;
  const tagKurz = (d: Date) => format(d, "EEEEEE", { locale });
  const zeitraum = nurHeute
    ? format(woche[0].datum, datePattern("EEEE, d. MMMM", lang), { locale })
    : `${format(woche[0].datum, datePattern("d. MMM", lang), { locale })} – ${format(woche[woche.length - 1].datum, datePattern("d. MMM", lang), { locale })}`;

  function teilen() {
    const zeilen = [`Rhythmus – ${t("Einkauf", lang)} (${zeitraum})`, ""];
    for (const b of BEREICHE) {
      const inB = posten.filter((p) => p.bereich === b.id);
      if (!inB.length) continue;
      zeilen.push(t(b.label, lang).toUpperCase());
      for (const p of inB) zeilen.push(`[${istAbgehakt(p.key) ? "x" : " "}] ${p.name}${p.menge ? ` – ${p.menge}` : ""}`);
      zeilen.push("");
    }
    if (eigene.length) {
      zeilen.push(t("Eigene Produkte", lang).toUpperCase());
      for (const e of eigene) zeilen.push(`[${istAbgehakt(e.key) ? "x" : " "}] ${e.name}`);
    }
    void downloadTextFile("rhythmus-einkauf.txt", zeilen.join("\n"));
  }

  function hinzu() {
    const text = neu.trim();
    if (!text) return;
    void addCustomShoppingItem(text);
    setNeu("");
  }

  return (
    <>
      <div className="card einkauf-kopf">
        <div className="seg" style={{ marginBottom: 12 }}>
          <button className={!nurHeute ? "on" : ""} onClick={() => setNurHeute(false)}>
            {t("Ganze Woche", lang)}
          </button>
          <button className={nurHeute ? "on" : ""} onClick={() => setNurHeute(true)}>
            {t("Nur heute", lang)}
          </button>
        </div>
        <div className="einkauf-zeitraum">
          <b className="capitalize">{zeitraum}</b>
          <span>
            {erledigt} {t("von", lang)} {alle.length} {t("erledigt", lang)}
          </span>
        </div>
        <div className="bar gruen" role="progressbar" aria-valuemin={0} aria-valuemax={alle.length} aria-valuenow={erledigt}>
          <i style={{ width: `${alle.length ? (erledigt / alle.length) * 100 : 0}%` }} />
        </div>
        <div className="einkauf-knoepfe">
          <button type="button" className="optbtn" onClick={() => setErledigteAus((v) => !v)}>
            {erledigteAus ? t("Erledigte zeigen", lang) : t("Erledigte ausblenden", lang)}
          </button>
          <button type="button" className="optbtn" onClick={teilen}>
            <Icon name="share" size={16} /> {t("Liste teilen", lang)}
          </button>
        </div>
      </div>

      {BEREICHE.map((b) => {
        const inB = posten.filter((p) => p.bereich === b.id && !(erledigteAus && istAbgehakt(p.key)));
        if (!inB.length) return null;
        return (
          <div key={b.id} className="card shop">
            <div className="bereich-kopf">
              <Icon name={BEREICH_ICON[b.id]} size={18} />
              <b>{t(b.label, lang)}</b>
              <span>{inB.length}</span>
            </div>
            {inB.map((p) => {
              const an = istAbgehakt(p.key);
              return (
                <div key={p.key} className="it">
                  <button type="button" className={`check ${an ? "on" : ""}`} aria-pressed={an} aria-label={p.name} onClick={() => toggle(p.key)}>
                    {an && <Icon name="check" size={16} strokeWidth={2.6} />}
                  </button>
                  <span className="it-name">
                    <span className={an ? "durch" : ""}>{p.name}</span>
                    <em>{p.menge ? `${t("für", lang)} ${p.tage.map(tagKurz).join(", ")}` : t("vorrätig?", lang)}</em>
                  </span>
                  <span className="it-menge">{p.menge}</span>
                </div>
              );
            })}
          </div>
        );
      })}

      <div className="card shop">
        <div className="bereich-kopf">
          <Icon name="receipt" size={18} />
          <b>{t("Eigene Produkte", lang)}</b>
          <span>{eigene.length}</span>
        </div>
        {eigene
          .filter((e) => !(erledigteAus && istAbgehakt(e.key)))
          .map((e) => {
            const an = istAbgehakt(e.key);
            return (
              <div key={e.key} className="it">
                <button type="button" className={`check ${an ? "on" : ""}`} aria-pressed={an} aria-label={e.name} onClick={() => toggle(e.key)}>
                  {an && <Icon name="check" size={16} strokeWidth={2.6} />}
                </button>
                <span className="it-name">
                  <span className={an ? "durch" : ""}>{e.name}</span>
                </span>
                <button type="button" className="rm" onClick={() => deleteCustomShoppingItem(e.id)} aria-label={t("Entfernen", lang)}>
                  ×
                </button>
              </div>
            );
          })}
        <div className="addfield">
          <input
            type="text"
            value={neu}
            onChange={(e) => setNeu(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && hinzu()}
            placeholder={t("Eigenes Produkt hinzufügen…", lang)}
            aria-label={t("Eigenes Produkt hinzufügen…", lang)}
          />
          <button type="button" onClick={hinzu} disabled={!neu.trim()}>
            {t("Hinzufügen", lang)}
          </button>
        </div>
      </div>
    </>
  );
}
