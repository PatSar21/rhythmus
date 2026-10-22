import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { zuLoeschen } from "../../src/lib/monatsExperiment.ts";

/**
 * Löscht Abgaben des Monats-Experiments, deren Aufbewahrung abgelaufen ist
 * (zwei Jahre nach Annahmeschluss, Datenschutzerklärung Abschnitt 4a).
 * Läuft von selbst, damit niemand daran denken muss.
 */
export default async () => {
  const speicher = getStore({ name: "monats-experiment", region: "eu-central-1" });
  for (const id of zuLoeschen()) {
    const { blobs } = await speicher.list({ prefix: `${id}/` });
    for (const b of blobs) await speicher.delete(b.key);
    console.log(`${id}: ${blobs.length} Abgaben gelöscht`);
  }
};

export const config: Config = {
  // Am 1. jedes Monats um 03:00 UTC (04:00 bzw. 05:00 in Deutschland).
  schedule: "0 3 1 * *",
};
