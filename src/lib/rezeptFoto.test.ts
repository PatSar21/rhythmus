import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RECIPES } from "./recipes";
import { getRecipeTitle } from "./nutrition";
import { existsSync } from "node:fs";
import { fotoPfad, fotoSlug } from "./rezeptFoto";

describe("Rezeptfotos", () => {
  // Die Fotoliste fuers Designteam (design-handoff/gerichte-fotoliste.csv) nennt
  // die Dateinamen. Die App muss dieselben bilden, sonst findet sie kein Foto.
  const csv = readFileSync(join(__dirname, "../../design-handoff/gerichte-fotoliste.csv"), "utf-8");
  const dateien = new Set(csv.split("\n").slice(1).map((z) => z.split(";")[0].replace(/^﻿/, "")).filter(Boolean));

  it("bildet fuer jedes Gericht in jeder Ernaehrungsform einen Namen aus der Liste", () => {
    const fehlt: string[] = [];
    for (const r of RECIPES) {
      for (const d of ["omnivor", "vegetarisch", "vegan"] as const) {
        const datei = `${fotoSlug(getRecipeTitle(r, d))}.jpg`;
        if (!dateien.has(datei)) fehlt.push(datei);
      }
    }
    expect(fehlt).toEqual([]);
  });

  it("hat fuer jedes Gericht ein Foto, gross und klein, und die Datei liegt da", () => {
    const fehlt: string[] = [];
    for (const r of RECIPES) {
      for (const d of ["omnivor", "vegetarisch", "vegan"] as const) {
        for (const klein of [false, true]) {
          const pfad = fotoPfad(r, d, klein);
          if (!pfad || !existsSync(join(__dirname, "../../public", pfad))) fehlt.push(`${getRecipeTitle(r, d)} (${klein ? "klein" : "gross"})`);
        }
      }
    }
    expect(fehlt).toEqual([]);
  });
});
