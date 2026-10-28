import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

// Die CSP in netlify.toml gibt Inline-Skripte nur per Hash frei. Ändert sich
// eines (Farbschema in index.html, Rechner aus seo/build-seiten.py), würde der
// Browser es still blockieren. Dieser Test fängt das vorher ab.
const wurzel = join(__dirname, "../..");

function htmlDateien(ordner: string): string[] {
  return readdirSync(ordner).flatMap((n) => {
    const p = join(ordner, n);
    return statSync(p).isDirectory() ? htmlDateien(p) : n.endsWith(".html") ? [p] : [];
  });
}

describe("Content-Security-Policy", () => {
  const toml = readFileSync(join(wurzel, "netlify.toml"), "utf-8");
  const csp = /Content-Security-Policy = "([^"]+)"/.exec(toml)?.[1] ?? "";

  it("gibt jedes Inline-Skript per Hash frei", () => {
    const fehlt: string[] = [];
    for (const datei of [join(wurzel, "index.html"), ...htmlDateien(join(wurzel, "public"))]) {
      for (const m of readFileSync(datei, "utf-8").matchAll(/<script>([\s\S]*?)<\/script>/g)) {
        const hash = `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`;
        if (!csp.includes(hash)) fehlt.push(`${datei.replace(wurzel, "")}: ${hash}`);
      }
    }
    expect(fehlt).toEqual([]);
  });

  it("lässt keine fremden Quellen und kein unsafe-inline für Skripte zu", () => {
    const skript = /script-src ([^;]+)/.exec(csp)?.[1] ?? "";
    expect(skript).not.toContain("unsafe-inline");
    expect(csp).not.toMatch(/https?:\/\//);
  });
});
