import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { gesamtbild, monatsExperiment, pruefeAbgabe, zaehle } from "../../src/lib/monatsExperiment.ts";

/**
 * Anonyme Ergebnisse des Monats-Experiments (src/lib/monatsExperiment.ts).
 *
 * Gespeichert wird je Abgabe ein leerer Eintrag mit dem Schlüssel
 * `<experiment>/<ja|nein|unklar>/<zufall>` – kein Zeitpunkt, keine IP, kein
 * Inhalt aus der App. Gezählt wird über die Schlüssel, nicht über einen
 * Zähler, weil Blobs keine gleichzeitigen Schreibzugriffe absichert.
 *
 * Speicherort: Frankfurt (eu-central-1). Die Region muss bei JEDEM Aufruf
 * stehen, sonst landet man still im US-Standardspeicher.
 *
 * Die App ruft von capacitor://localhost (iOS) und https://localhost (Android)
 * aus auf. Für diese beiden und die eigene Website erlauben wir das Lesen der
 * Antwort; andere Seiten bekommen keine Freigabe.
 */

const speicher = () => getStore({ name: "monats-experiment", region: "eu-central-1" });
const HERKUNFT = ["https://rhythmus.app", "capacitor://localhost", "https://localhost"];

function antwort(status: number, body: unknown, req: Request, extra: Record<string, string> = {}) {
  const herkunft = req.headers.get("origin") ?? "";
  const headers: Record<string, string> = { "content-type": "application/json; charset=utf-8", ...extra };
  if (HERKUNFT.includes(herkunft)) {
    headers["access-control-allow-origin"] = herkunft;
    headers["vary"] = "Origin";
  }
  return new Response(body === null ? null : JSON.stringify(body), { status, headers });
}

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return antwort(204, null, req, { "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" });
  }

  if (req.method === "GET") {
    const id = new URL(req.url).searchParams.get("id") ?? "";
    if (!monatsExperiment(id)) return antwort(404, { fehler: "unbekannt" }, req);
    const { blobs } = await speicher().list({ prefix: `${id}/` });
    return antwort(200, gesamtbild(zaehle(blobs.map((b) => b.key), id)), req, { "cache-control": "public, max-age=300" });
  }

  if (req.method === "POST") {
    const text = await req.text();
    if (text.length > 200) return antwort(413, { fehler: "zu_gross" }, req);
    let roh: unknown;
    try {
      roh = JSON.parse(text);
    } catch {
      return antwort(400, { fehler: "kein_json" }, req);
    }
    const abgabe = pruefeAbgabe(roh);
    if (!abgabe) return antwort(400, { fehler: "ungueltig" }, req);
    await speicher().set(`${abgabe.id}/${abgabe.ergebnis}/${crypto.randomUUID()}`, "", { onlyIfNew: true });
    return antwort(201, { ok: true }, req);
  }

  return antwort(405, { fehler: "methode" }, req);
};

// Ohne `path`: erreichbar unter /.netlify/functions/monats-experiment (API_PFAD), siehe dort.
export const config: Config = {
  method: ["GET", "POST", "OPTIONS"],
  // Grobe Bremse gegen Massenabgaben. Netlify zählt dafür selbst; wir speichern keine IP.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
