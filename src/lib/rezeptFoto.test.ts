import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RECIPES } from "./recipes";
import { getRecipeTitle } from "./nutrition";
import { fotoSlug } from "./rezeptFoto";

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
});
