import { Capacitor } from "@capacitor/core";
import { API_PFAD, type Gesamtbild, type MonatsErgebnis } from "./monatsExperiment";
import { SITE } from "./teilen";

/**
 * Die einzigen zwei Anfragen, die Rhythmus von sich aus an einen Server
 * schickt – und nur, wenn die Nutzerin den jeweiligen Knopf drückt. Beide
 * laufen durch das Netzwerkprotokoll (`netzprotokoll.ts`) und stehen damit
 * unter „Was Rhythmus über dich weiß“.
 *
 * `text/plain` statt JSON-Kopfzeile, damit der Browser keine Vorabanfrage
 * (CORS-Preflight) schickt. Der Server liest den Text trotzdem als JSON.
 */
const basis = () => (Capacitor.isNativePlatform() ? SITE : "");

export async function schickeErgebnis(id: string, ergebnis: MonatsErgebnis): Promise<boolean> {
  try {
    const r = await fetch(`${basis()}${API_PFAD}`, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ id, ergebnis }),
    });
    return r.status === 201;
  } catch {
    return false;
  }
}

export async function holeGesamtbild(id: string): Promise<Gesamtbild | null> {
  try {
    const r = await fetch(`${basis()}${API_PFAD}?id=${encodeURIComponent(id)}`);
    if (!r.ok) return null;
    const d = (await r.json()) as Gesamtbild;
    return typeof d?.genug === "boolean" ? d : null;
  } catch {
    return null;
  }
}
