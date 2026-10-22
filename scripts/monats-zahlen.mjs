#!/usr/bin/env node
/**
 * Zählung des Experiments des Monats abrufen, auch unter der Mindestzahl.
 *
 *   node scripts/monats-zahlen.mjs            alle Experimente
 *   node scripts/monats-zahlen.mjs 2026-10-koffein
 *
 * Liest den Schlüssel aus ../rhythmus-geheim/monats-intern-schluessel.txt
 * (oder RHYTHMUS_SCHLUESSEL_DATEI) und schickt ihn nur als Kopfzeile an die
 * eigene Funktion. Er wird nie ausgegeben.
 *
 * Einordnung, die zu jeder Zahl gehört (siehe experimente.test.ts,
 * Simulationen): Ohne jeden Effekt meldet die Auswertung bei etwa 3 bis 4 %
 * der Teilnehmerinnen einen Unterschied, bei einem deutlichen Effekt bei etwa
 * 79 %. Erst mit diesem Vergleich sagt ein Anteil „ja“ etwas.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const DATEI = process.env.RHYTHMUS_SCHLUESSEL_DATEI ?? join(HIER, "..", "..", "rhythmus-geheim", "monats-intern-schluessel.txt");
const URL_BASIS = "https://rhythmus.app/.netlify/functions/monats-experiment";
const ZUFALL = "3–4 %";

// Die Ids stehen in src/lib/monatsExperiment.ts; hier per Muster gelesen, damit das Skript ohne Build läuft.
const quelle = readFileSync(join(HIER, "..", "src", "lib", "monatsExperiment.ts"), "utf8");
const alle = [...quelle.matchAll(/id: "(\d{4}-\d{2}-[a-z-]+)"/g)].map((m) => m[1]);
const gewuenscht = process.argv[2] ? [process.argv[2]] : alle;

let schluessel;
try {
  schluessel = readFileSync(DATEI, "utf8").trim();
} catch {
  console.error(`Kein Schlüssel unter ${DATEI}.`);
  process.exit(1);
}

const prozent = (x, n) => (n ? `${Math.round((x / n) * 100)} %` : "–");
for (const id of gewuenscht) {
  const r = await fetch(`${URL_BASIS}?id=${encodeURIComponent(id)}&intern=1`, { headers: { "x-rhythmus-schluessel": schluessel } });
  if (r.status === 403) {
    console.error("Schlüssel abgelehnt – stimmt MONATS_INTERN_SCHLUESSEL bei Netlify, und wurde danach neu deployt?");
    process.exit(2);
  }
  if (!r.ok) {
    console.log(`${id}: Fehler ${r.status}`);
    continue;
  }
  const { zaehlung: z } = await r.json();
  console.log(
    `${id}: ${z.n} Abgaben · ja ${z.ja} (${prozent(z.ja, z.n)}) · nein ${z.nein} (${prozent(z.nein, z.n)}) · unklar ${z.unklar} (${prozent(z.unklar, z.n)}) · Zufall allein: ${ZUFALL} ja${z.n < 30 ? " · unter 30: nicht veröffentlichen" : ""}`,
  );
}
