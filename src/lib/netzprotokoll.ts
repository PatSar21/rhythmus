/**
 * Protokoll aller Netzwerkzugriffe dieser Sitzung.
 *
 * "Wir übertragen nichts" lässt sich behaupten. Dieses Protokoll macht es
 * nachprüfbar: Es startet vor dem ersten Bildschirm (`main.tsx`) und schreibt
 * jede Anfrage mit, die die Seite stellt.
 *
 * - Dateien, die der Browser selbst lädt (Skripte, Stile, Bilder, Schriften),
 *   kommen aus der Resource-Timing-Schnittstelle. Solche Abrufe schicken nichts
 *   mit außer der Adresse.
 * - `fetch`, `XMLHttpRequest` und `sendBeacon` werden umhüllt. Nur über diese
 *   Wege könnte Code Inhalte verschicken. Die Hülle vermerkt Methode, Ziel und
 *   ob ein Inhalt dabei war – den Inhalt selbst speichert sie nicht.
 *
 * Was es nicht sieht: Aufrufe der nativen Hülle an Apple oder Google (Update-
 * Abfrage, Bewertungsdialog) und den Abruf durch den Service Worker. Das steht
 * so auf der Seite, die das Protokoll zeigt.
 */

export type NetzArt = "lokal" | "app" | "fremd";

export interface NetzEintrag {
  zeit: number;
  url: string;
  host: string;
  art: NetzArt;
  /** GET, POST … bei vom Browser geladenen Dateien immer GET. */
  methode: string;
  /** Wurde ein Inhalt mitgeschickt (Formular, JSON, Datei)? */
  mitInhalt: boolean;
  quelle: "datei" | "fetch" | "xhr" | "beacon" | "seite";
}

const MAX = 500;
const eintraege: NetzEintrag[] = [];
let gestartet = false;

function einordnen(url: string): { host: string; art: NetzArt; url: string } {
  let u: URL;
  try {
    u = new URL(url, location.href);
  } catch {
    return { host: "?", art: "fremd", url };
  }
  if (u.protocol === "data:" || u.protocol === "blob:") return { host: u.protocol.replace(":", ""), art: "lokal", url: u.protocol };
  // rhythmus.app zählt auch in der nativen App als eigene Adresse: Dorthin gehen
  // nur Wissensartikel und, auf Knopfdruck, das Monats-Experiment.
  const eigen = u.host === location.host || u.host === "rhythmus.app";
  const geraet = ["localhost", "127.0.0.1"].includes(u.hostname) || location.protocol === "capacitor:";
  return {
    host: u.host,
    art: eigen ? (geraet ? "lokal" : "app") : "fremd",
    // Ohne Suchteil: Der gehört nicht ins Protokoll, falls dort je etwas stünde.
    url: `${u.origin}${u.pathname}`,
  };
}

export function vermerke(url: string, methode: string, mitInhalt: boolean, quelle: NetzEintrag["quelle"], zeit = Date.now()) {
  const e = einordnen(url);
  eintraege.push({ zeit, url: e.url, host: e.host, art: e.art, methode: methode.toUpperCase(), mitInhalt, quelle });
  if (eintraege.length > MAX) eintraege.shift();
}

function hatInhalt(body: unknown): boolean {
  if (body === undefined || body === null) return false;
  if (typeof body === "string") return body.length > 0;
  if (typeof Blob !== "undefined" && body instanceof Blob) return body.size > 0;
  if (body instanceof ArrayBuffer) return body.byteLength > 0;
  if (ArrayBuffer.isView(body)) return body.byteLength > 0;
  return true;
}

/** Startet die Aufzeichnung. Mehrfacher Aufruf ist harmlos. */
export function starteNetzprotokoll() {
  if (gestartet || typeof window === "undefined") return;
  gestartet = true;
  const start = performance.timeOrigin || Date.now();

  vermerke(location.href, "GET", false, "seite", start);

  const ueberFetch = new Set(["fetch", "xmlhttprequest", "beacon"]);
  const aufnehmen = (e: PerformanceEntry) => {
    const r = e as PerformanceResourceTiming;
    if (ueberFetch.has(r.initiatorType)) return; // die Hüllen unten haben sie schon
    vermerke(r.name, "GET", false, "datei", start + r.startTime);
  };
  try {
    performance.getEntriesByType("resource").forEach(aufnehmen);
    new PerformanceObserver((liste) => liste.getEntries().forEach(aufnehmen)).observe({ type: "resource", buffered: false });
  } catch {
    /* ältere WebViews: dann nur die Hüllen */
  }

  const origFetch = window.fetch?.bind(window);
  if (origFetch) {
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const req = typeof Request !== "undefined" && input instanceof Request ? input : null;
      const url = req ? req.url : String(input);
      const methode = init?.method ?? req?.method ?? "GET";
      const mitInhalt = hatInhalt(init?.body) || (!!req && !["GET", "HEAD"].includes(req.method.toUpperCase()));
      vermerke(url, methode, mitInhalt, "fetch");
      return origFetch(input, init);
    };
  }

  const X = window.XMLHttpRequest?.prototype;
  if (X) {
    const origOpen = X.open;
    const origSend = X.send;
    X.open = function (this: XMLHttpRequest & { __rz?: [string, string] }, methode: string, url: string | URL, ...rest: unknown[]) {
      this.__rz = [methode, String(url)];
      return (origOpen as (...a: unknown[]) => void).call(this, methode, url, ...rest);
    } as typeof X.open;
    X.send = function (this: XMLHttpRequest & { __rz?: [string, string] }, body?: Document | XMLHttpRequestBodyInit | null) {
      const [methode, url] = this.__rz ?? ["GET", "?"];
      vermerke(url, methode, hatInhalt(body), "xhr");
      return origSend.call(this, body);
    };
  }

  if (navigator.sendBeacon) {
    const origBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      vermerke(String(url), "POST", hatInhalt(data), "beacon");
      return origBeacon(url, data);
    };
  }
}

export function netzEintraege(): NetzEintrag[] {
  return [...eintraege];
}

export interface NetzZusammenfassung {
  gesamt: number;
  mitInhalt: number;
  fremd: number;
  hosts: { host: string; art: NetzArt; anzahl: number }[];
}

export function zusammenfassen(liste: NetzEintrag[]): NetzZusammenfassung {
  const hosts = new Map<string, { host: string; art: NetzArt; anzahl: number }>();
  for (const e of liste) {
    const h = hosts.get(e.host) ?? { host: e.host, art: e.art, anzahl: 0 };
    h.anzahl++;
    hosts.set(e.host, h);
  }
  return {
    gesamt: liste.length,
    mitInhalt: liste.filter((e) => e.mitInhalt).length,
    fremd: liste.filter((e) => e.art === "fremd").length,
    hosts: [...hosts.values()].sort((a, b) => b.anzahl - a.anzahl),
  };
}

/** Nur für Tests. */
export function _leere() {
  eintraege.length = 0;
}
