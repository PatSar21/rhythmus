#!/usr/bin/env node
/**
 * Meldet geänderte Seiten per IndexNow an Bing (und weitere teilnehmende
 * Suchmaschinen). Bing ist die Grundlage für Copilot, und ChatGPT-Zitate
 * überschneiden sich laut Anbieteranalysen stark mit Bing-Ergebnissen.
 * Google nimmt an IndexNow nicht teil, dort reicht die Sitemap.
 *
 * Nach einem Web-Deploy aufrufen (RELEASE.md):
 *   node scripts/indexnow.mjs                 # alle URLs aus public/sitemap.xml
 *   node scripts/indexnow.mjs /haeufige-fragen/ /wissen/heisshunger-vor-der-periode/
 *
 * Der Schlüssel ist kein Geheimnis: IndexNow verlangt, dass er öffentlich unter
 * https://rhythmus.app/<schlüssel>.txt liegt (public/<schlüssel>.txt). Er belegt
 * nur, dass die Meldung von dieser Domain kommt.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "rhythmus.app";
const SCHLUESSEL = "6ff38242728f3a4995e4aa0e63783a3b";
const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..");

const pfade = process.argv.slice(2);
const urls = pfade.length
  ? pfade.map((p) => `https://${HOST}${p.startsWith("/") ? p : `/${p}`}`)
  : [...readFileSync(join(wurzel, "public", "sitemap.xml"), "utf-8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (!urls.length) {
  console.error("Keine URLs gefunden.");
  process.exit(1);
}

const antwort = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: SCHLUESSEL,
    keyLocation: `https://${HOST}/${SCHLUESSEL}.txt`,
    urlList: urls,
  }),
});

// 200 = angenommen, 202 = angenommen, Schlüssel wird noch geprüft.
// 403 = Schlüsseldatei nicht gefunden (Deploy abgewartet?), 422 = URL gehört nicht zur Domain.
console.log(`IndexNow: ${urls.length} URL(s) gemeldet, Antwort ${antwort.status} ${antwort.statusText}`);
if (!antwort.ok) process.exit(1);
