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
 * Interner Zugang (seit 22.10.2026): Mit `&intern=1` und dem Kopf `x-rhythmus-schluessel`,
 * der der Umgebungsvariable MONATS_INTERN_SCHLUESSEL entspricht, liefert GET
 * die Zählung auch unter der Mindestzahl. Es sind dieselben gezählten Wörter,
 * keine weiteren Daten (Datenschutzerklärung Abschnitt 4a). Ohne gesetzte
 * Variable gibt es diesen Zugang nicht.
 *
 * Die App ruft von capacitor://localhost (iOS) und https://localhost (Android)
 * aus auf. Für diese beiden und die eigene Website erlauben wir das Lesen der
 * Antwort; andere Seiten bekommen keine Freigabe.
 */

const speicher = () => getStore({ name: "monats-experiment", region: "eu-central-1" });
const HERKUNFT = ["https://rhythmus.app", "capacitor://localhost", "https://localhost"];

/** Vergleich in konstanter Zeit, damit die Antwortdauer den Schlüssel nicht verrät. */
function gleich(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let unterschied = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) unterschied |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return unterschied === 0;
}

// Leerzeichen und Zeilenumbrüche am Rand zählen nicht: Beim Einfügen in die Netlify-Oberfläche rutschen sie leicht mit.
const internSoll = () => (Netlify.env.get("MONATS_INTERN_SCHLUESSEL") ?? "").trim();

function intern(req: Request): boolean {
  const soll = internSoll();
  const ist = (req.headers.get("x-rhythmus-schluessel") ?? "").trim();
  return soll.length >= 32 && gleich(ist, soll);
}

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
    const url = new URL(req.url);
    const id = url.searchParams.get("id") ?? "";
    if (!monatsExperiment(id)) return antwort(404, { fehler: "unbekannt" }, req);
    const { blobs } = await speicher().list({ prefix: `${id}/` });
    const zaehlung = zaehle(blobs.map((b) => b.key), id);
    // "intern=1" in der Adresse, damit der CDN-Cache die öffentliche Antwort nicht für den internen Abruf hält.
    if (url.searchParams.get("intern") === "1") {
      return intern(req)
        ? antwort(200, { intern: true, zaehlung }, req, { "cache-control": "no-store" })
        : // Verrät nur, ob die Variable in dieser Funktion ankommt – nie ihren Wert oder ihre Länge.
          antwort(403, { fehler: "schluessel", eingerichtet: internSoll().length >= 32 }, req, { "cache-control": "no-store" });
    }
    return antwort(200, gesamtbild(zaehlung), req, { "cache-control": "public, max-age=300" });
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
