import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";

/**
 * Einen externen Verweis oeffnen.
 *
 * Im Web genuegt `window.open`. In der nativen App landet `target="_blank"`
 * je nach Plattform mal in Safari, mal nirgends — deshalb dort das
 * System-Browserfenster von Capacitor: es hat einen "Fertig"-Knopf, mit dem man
 * zurueck in die App kommt, statt sie zu verlassen.
 */
export function openExternal(url: string) {
  if (Capacitor.isNativePlatform()) {
    void Browser.open({ url });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Fuer `<a href=…>`: der Verweis bleibt ein echter Link, das Oeffnen uebernimmt die App. */
export function externalLinkProps(url: string) {
  return {
    href: url,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: (e: React.MouseEvent) => {
      if (!Capacitor.isNativePlatform()) return;
      e.preventDefault();
      openExternal(url);
    },
  };
}

/** Die Website, von der der Wissensbereich kommt. */
const SITE = "https://rhythmus.app";

/**
 * Verweise in den Wissensbereich.
 *
 * Im Web sind das gewoehnliche Links auf die statischen Seiten unter /wissen.
 * In der nativen App gehen sie ins System-Browserfenster auf rhythmus.app —
 * aus zwei Gruenden:
 *
 * 1. Der lokale Server von Capacitor liefert fuer einen Verzeichnispfad wie
 *    `/wissen/` nicht dessen `index.html`, sondern die `index.html` der App.
 *    Der Artikel erschiene also nie, man landete wieder in der App-Huelle.
 *    Auf dem iPad geprueft: genau das passierte.
 * 2. Der Wissensbereich waechst weiter. Aus dem Netz gelesen ist er immer
 *    aktuell, statt bis zum naechsten Store-Update einzufrieren.
 *
 * Der eigentliche Funktionsumfang der App bleibt davon unberuehrt und
 * weiterhin vollstaendig offline.
 */
export function wissenLinkProps(path: string) {
  return {
    href: path,
    onClick: (e: React.MouseEvent) => {
      if (!Capacitor.isNativePlatform()) return;
      e.preventDefault();
      openExternal(SITE + path);
    },
  };
}
