import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import type { Language } from "../lib/types";
import { mitHerkunft } from "../lib/herkunft";
import {
  ESSENSPAUSE_ARTIKEL,
  ESSENSPAUSE_TEXTE,
  auswerten,
  formatDauer,
  imVorschlag,
  ladeEssenspause,
  letzteKorrigieren,
  letzteLoeschen,
  mahlzeitEintragen,
  seitLetzter,
  speichereEssenspause,
  type Essenspause,
} from "../lib/essenspause";

/**
 * Karte „Essenspause“ auf Ernährung · Heute. Aus, bis man sie einschaltet;
 * dann zählt sie ab der letzten eingetragenen Mahlzeit hoch. Keine Farbe für
 * „zu früh“, kein Lob für „länger“ (siehe lib/essenspause.ts).
 */
export function EssenspauseKarte({ lang }: { lang: Language }) {
  const tx = ESSENSPAUSE_TEXTE[lang];
  const [z, setZ] = useState<Essenspause>(ladeEssenspause);
  const [jetzt, setJetzt] = useState(() => new Date());
  const [korrektur, setKorrektur] = useState<string | null>(null);

  // Minutengenau reicht; beim Zurückkehren in den Tab sofort nachziehen.
  useEffect(() => {
    if (!z.an) return;
    const tick = () => setJetzt(new Date());
    const id = window.setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [z.an]);

  function aendern(neu: Essenspause) {
    setZ(neu);
    speichereEssenspause(neu);
    setJetzt(new Date());
  }

  const artikelLink = (
    <Link to={mitHerkunft(`/themen/${ESSENSPAUSE_ARTIKEL}`, "/ernaehrung")} className="mythos-link">
      {tx.artikel}
    </Link>
  );

  if (!z.an) {
    return (
      <div className="card essenspause">
        <div className="card-h">{tx.titel}</div>
        <p className="ep-text">{tx.aus}</p>
        <p className="ep-text">{tx.vorschlag}</p>
        <p className="ep-hinweis" style={{ margin: "0 0 12px" }}>{tx.nichtFuer}</p>
        <button type="button" className="knopf rosa" onClick={() => aendern({ ...z, an: true })}>
          {tx.einschalten}
        </button>
        <div className="ep-fuss">{artikelLink}</div>
      </div>
    );
  }

  const dauer = seitLetzter(z, jetzt);
  const letzte = z.mahlzeiten.at(-1);
  const a = auswerten(z, jetzt);

  return (
    <div className="card essenspause">
      <div className="card-h">{tx.titel}</div>
      {dauer === null || !letzte ? (
        <p className="ep-text">{tx.leer}</p>
      ) : (
        <div className="ep-anzeige" role="timer" aria-live="off">
          <b>{formatDauer(dauer, lang)}</b>
          <span>{tx.seit(format(new Date(letzte), "HH:mm"))}</span>
          {imVorschlag(dauer) && <span className="ep-erreicht">{tx.erreicht}</span>}
        </div>
      )}

      <button type="button" className="knopf dunkel ep-gegessen" onClick={() => aendern(mahlzeitEintragen(z, new Date()))}>
        {tx.gegessen}
      </button>

      {letzte &&
        (korrektur !== null ? (
          <div className="ep-korrektur">
            <label>
              <span>{tx.korrigierenLabel}</span>
              <input type="time" value={korrektur} onChange={(e) => setKorrektur(e.target.value)} />
            </label>
            <div className="knopfreihe">
              <button type="button" className="optbtn" onClick={() => setKorrektur(null)}>
                {tx.abbrechen}
              </button>
              <button
                type="button"
                className="knopf rosa"
                onClick={() => {
                  aendern(letzteKorrigieren(z, korrektur));
                  setKorrektur(null);
                }}
              >
                {tx.speichern}
              </button>
            </div>
          </div>
        ) : (
          <div className="daten-knoepfe">
            <button type="button" className="knopf hell" onClick={() => setKorrektur(format(new Date(letzte), "HH:mm"))}>
              {tx.korrigieren}
            </button>
            <button type="button" className="knopf hell" onClick={() => aendern(letzteLoeschen(z))}>
              {tx.loeschen}
            </button>
          </div>
        ))}

      <p className="ep-auswertung">
        {a.medianTag !== null ? tx.tagsueber(formatDauer(a.medianTag, lang), a.tagsueber.length) : tx.zuWenig}
        {a.medianNacht !== null && <> {tx.nachts(formatDauer(a.medianNacht, lang))}</>}
      </p>

      <p className="ep-hinweis">{tx.vorschlag}</p>
      <p className="ep-hinweis">{tx.nichtFuer}</p>
      <p className="ep-hinweis">{tx.lokal}</p>
      <div className="ep-fuss">
        {artikelLink}
        <button type="button" className="text-knopf" onClick={() => aendern({ ...z, an: false })}>
          {tx.ausschalten}
        </button>
      </div>
    </div>
  );
}
