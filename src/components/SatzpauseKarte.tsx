import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import type { Language } from "../lib/types";
import {
  SATZPAUSE_TEXTE,
  SCHRITT_SEK,
  VORWAHL_SEK,
  anhalten,
  formatUhr,
  formatVorwahl,
  ladeSatzpause,
  restMs,
  speichereSatzpause,
  starten,
  verstellen,
  waehlen,
  zuruecksetzen,
  zustand,
  type Satzpause,
} from "../lib/satzpause";
import { ensureReminderPermission, planeSatzpauseEnde, storniereSatzpauseEnde } from "../lib/notifications";
import { SOURCES } from "../lib/sources";
import { externalLinkProps } from "../lib/openExternal";

/** Drei kurze Töne über Web Audio – keine Datei, nichts aus dem Netz. */
function piepen(ctx: AudioContext | null) {
  if (!ctx) return;
  try {
    for (let i = 0; i < 3; i++) {
      const t0 = ctx.currentTime + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    }
  } catch {
    /* ohne Ton bleibt die Anzeige */
  }
}

/** Ein Signal, das erst nach mehr als 5 Sekunden bemerkt wird, kommt nicht mehr: Dann war die App weg. */
const VERSPAETET_MS = 5000;

/**
 * Countdown zwischen zwei Sätzen auf der Trainingsseite. Läuft er, bleibt die
 * Karte beim Scrollen durch die Übungen unten im Blick (CSS `sticky`).
 */
export function SatzpauseKarte({ lang }: { lang: Language }) {
  const tx = SATZPAUSE_TEXTE[lang];
  const [z, setZ] = useState<Satzpause>(ladeSatzpause);
  const [jetzt, setJetzt] = useState(() => Date.now());
  const audio = useRef<AudioContext | null>(null);
  const gemeldet = useRef<number | null>(null);
  const status = zustand(z, jetzt);

  function aendern(neu: Satzpause) {
    setZ(neu);
    speichereSatzpause(neu);
    setJetzt(Date.now());
  }

  // Ticken nur, solange etwas läuft. 250 ms, damit die Sekunde pünktlich springt.
  useEffect(() => {
    if (z.endetUm === null) return;
    const tick = () => setJetzt(Date.now());
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [z.endetUm]);

  // Ende melden, genau einmal je Countdown.
  useEffect(() => {
    if (status !== "fertig" || z.endetUm === null || gemeldet.current === z.endetUm) return;
    gemeldet.current = z.endetUm;
    if (jetzt - z.endetUm > VERSPAETET_MS) return;
    if (z.ton) piepen(audio.current);
    try {
      navigator.vibrate?.([200, 100, 200]);
    } catch {
      /* nicht jedes Gerät vibriert */
    }
  }, [status, z.endetUm, z.ton, jetzt]);

  // Nativ: Geht die App in den Hintergrund, übernimmt eine Mitteilung das Signal.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const weg = CapApp.addListener("pause", () => {
      const aktuell = ladeSatzpause();
      if (aktuell.endetUm !== null) void planeSatzpauseEnde(aktuell.endetUm, tx.mitteilungTitel, tx.mitteilungText);
    });
    const zurueck = CapApp.addListener("resume", () => {
      void storniereSatzpauseEnde();
      setJetzt(Date.now());
    });
    return () => {
      void weg.then((h) => h.remove());
      void zurueck.then((h) => h.remove());
    };
  }, [tx.mitteilungTitel, tx.mitteilungText]);

  function los() {
    // Der Ton braucht einen Audio-Kontext aus einer Berührung heraus (iOS).
    if (!audio.current && typeof AudioContext !== "undefined") {
      try {
        audio.current = new AudioContext();
      } catch {
        audio.current = null;
      }
    }
    void audio.current?.resume?.();
    if (Capacitor.isNativePlatform()) void ensureReminderPermission();
    aendern(starten(status === "fertig" ? zuruecksetzen(z) : z, Date.now()));
  }

  const rest = restMs(z, jetzt);
  const gesamt = z.endetUm !== null || z.restMs !== null ? Math.max(z.dauer * 1000, rest) : z.dauer * 1000;
  const anteil = gesamt > 0 ? rest / gesamt : 0;
  const R = 52;
  const U = 2 * Math.PI * R;

  return (
    <div className={`card satzpause ${status !== "bereit" ? "aktiv" : ""}`}>
      <div className="card-h">{tx.titel}</div>

      <div className="sp-mitte">
        <div className="sp-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <circle cx="60" cy="60" r={R} className="sp-ring-grund" />
            <circle
              cx="60"
              cy="60"
              r={R}
              className="sp-ring-rest"
              strokeDasharray={U}
              strokeDashoffset={U * (1 - anteil)}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="sp-zeit" role="timer" aria-live="off">
            <b>{status === "fertig" ? "0:00" : formatUhr(rest)}</b>
            <span>{status === "laeuft" ? tx.laeuft : status === "pause" ? tx.angehalten : status === "fertig" ? tx.fertig : formatVorwahl(z.dauer, lang)}</span>
          </div>
        </div>
        {/* Nur das Ende wird vorgelesen, nicht jede Sekunde. */}
        <span className="sr-only" aria-live="polite">
          {status === "fertig" ? tx.fertig : ""}
        </span>

        <div className="sp-schritte">
          <button type="button" className="knopf hell" aria-label={tx.minus} onClick={() => aendern(verstellen(z, -SCHRITT_SEK, Date.now()))}>
            −15
          </button>
          <button type="button" className="knopf hell" aria-label={tx.plus} onClick={() => aendern(verstellen(z, SCHRITT_SEK, Date.now()))}>
            +15
          </button>
        </div>
      </div>

      {status === "bereit" && (
        <div className="themen-chips sp-vorwahl" role="group" aria-label={tx.vorwahl}>
          {VORWAHL_SEK.map((s) => (
            <button key={s} type="button" className={`chip ${z.dauer === s ? "on" : ""}`} aria-pressed={z.dauer === s} onClick={() => aendern(waehlen(z, s))}>
              {formatVorwahl(s, lang)}
            </button>
          ))}
        </div>
      )}

      <div className="knopfreihe">
        {status === "laeuft" ? (
          <button type="button" className="knopf dunkel sp-haupt" onClick={() => aendern(anhalten(z, Date.now()))}>
            {tx.pause}
          </button>
        ) : (
          <button type="button" className="knopf dunkel sp-haupt" onClick={los}>
            {status === "pause" ? tx.weiter : status === "fertig" ? tx.nochmal : tx.start}
          </button>
        )}
        {status !== "bereit" && (
          <button type="button" className="knopf hell" onClick={() => aendern(zuruecksetzen(z))}>
            {tx.zurueck}
          </button>
        )}
      </div>

      {status === "bereit" && (
        <>
          <button type="button" className="switchrow sp-ton" role="switch" aria-checked={z.ton} onClick={() => aendern({ ...z, ton: !z.ton })}>
            <span className="tx">
              <b>{tx.ton}</b>
            </span>
            <span className={`sw ${z.ton ? "on" : ""}`}>
              <i />
            </span>
          </button>
          <p className="sp-hinweis">
            {status === "bereit" && <>{tx.hilfe} </>}
            {tx.beleg}{" "}
            <a {...externalLinkProps(SOURCES.singer2024.url)} className="quellen-link">
              Singer et al. 2024
            </a>
          </p>
        </>
      )}
    </div>
  );
}
