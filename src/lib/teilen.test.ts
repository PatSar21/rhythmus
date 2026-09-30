import { describe, expect, it } from "vitest";
import { artikelUrl, mythosUrl } from "./teilen";
import { artikel } from "./wissen";
import { MYTHEN } from "./mythen";

describe("Teilen", () => {
  it("führt auf die Webfassung in der Sprache der Oberfläche", () => {
    const a = artikel("pmds-mehr-als-pms")!;
    expect(artikelUrl(a, "de")).toBe("https://rhythmus.app/wissen/pmds-mehr-als-pms/");
    expect(artikelUrl(a, "en")).toMatch(/^https:\/\/rhythmus\.app\/en\/knowledge\/[a-z0-9-]+\/$/);
    expect(artikelUrl(a, "es")).toMatch(/^https:\/\/rhythmus\.app\/es\/conocimiento\/[a-z0-9-]+\/$/);
  });

  it("verlinkt einzelne Mythen per Anker, ohne Parameter", () => {
    const id = MYTHEN[0].id;
    expect(mythosUrl(id, "de")).toBe(`https://rhythmus.app/wissen/mythen-check/#${id}`);
    expect(mythosUrl(id, "es")).not.toContain("?");
  });
});
