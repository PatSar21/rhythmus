import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

// IndexNow prüft, ob unter https://rhythmus.app/<schlüssel>.txt genau dieser
// Schlüssel steht. Ändert jemand den Schlüssel im Skript, aber nicht die Datei
// (oder umgekehrt), lehnt Bing jede Meldung mit 403 ab.
const wurzel = join(__dirname, "../..");

describe("IndexNow", () => {
  it("Schlüssel im Skript und Schlüsseldatei in public/ stimmen überein", () => {
    const skript = readFileSync(join(wurzel, "scripts/indexnow.mjs"), "utf-8");
    const schluessel = /const SCHLUESSEL = "([0-9a-f]{8,128})"/.exec(skript)?.[1];
    expect(schluessel).toBeDefined();
    const datei = join(wurzel, "public", `${schluessel}.txt`);
    expect(existsSync(datei)).toBe(true);
    expect(readFileSync(datei, "utf-8").trim()).toBe(schluessel);
  });
});
