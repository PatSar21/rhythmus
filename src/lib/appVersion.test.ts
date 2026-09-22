import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatiereFassung } from "./appVersion";

/**
 * Die Versionsnummer steht an drei Stellen: package.json (Web),
 * android/app/build.gradle und ios/.../project.pbxproj. `scripts/release.sh`
 * schreibt alle drei in einem Zug — dieser Test haelt fest, dass sie
 * hinterher auch wirklich uebereinstimmen.
 *
 * Ohne ihn faellt ein Auseinanderlaufen nicht auf: Die App laeuft weiter und
 * zeigt in den Einstellungen nur eine falsche Zahl. Genau die Zahl aber, nach
 * der man fragt, wenn jemand einen Fehler meldet.
 */
function ausDatei(pfad: string, muster: RegExp): string {
  const treffer = readFileSync(pfad, "utf8").match(muster);
  if (!treffer) throw new Error(`Version nicht gefunden in ${pfad}`);
  return treffer[1];
}

describe("Versionsnummern", () => {
  const web = ausDatei("package.json", /"version": "([^"]+)"/);
  const android = ausDatei("android/app/build.gradle", /versionName "([^"]+)"/);
  const ios = ausDatei("ios/App/App.xcodeproj/project.pbxproj", /MARKETING_VERSION = ([^;]+);/);

  it("stimmen zwischen Web, Android und iOS ueberein", () => {
    expect({ android, ios }).toEqual({ android: web, ios: web });
  });

  it("haben die Form 1.2.3", () => {
    expect(web).toMatch(/^\d+\.\d+\.\d+$/);
  });
});

describe("formatiereFassung", () => {
  it("nennt nativ die Buildnummer mit", () => {
    expect(formatiereFassung({ version: "1.5.2", build: "24" })).toBe("1.5.2 (24)");
  });

  it("laesst sie im Web weg", () => {
    expect(formatiereFassung({ version: "1.5.2", build: null })).toBe("1.5.2");
  });
});
