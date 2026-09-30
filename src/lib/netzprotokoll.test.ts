// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { _leere, netzEintraege, vermerke, zusammenfassen } from "./netzprotokoll";

describe("Netzwerkprotokoll", () => {
  beforeEach(() => _leere());

  it("ordnet eigene, lokale und fremde Adressen ein und lässt den Suchteil weg", () => {
    vermerke("/assets/index.js", "GET", false, "datei");
    vermerke("data:font/ttf;base64,AAAA", "GET", false, "fetch");
    vermerke("https://tracker.example/collect?user=lea", "post", true, "beacon");
    const [eigen, daten, fremd] = netzEintraege();
    expect(eigen.art).toBe("lokal"); // happy-dom läuft auf localhost
    expect(daten.art).toBe("lokal");
    expect(fremd).toMatchObject({ art: "fremd", methode: "POST", mitInhalt: true, url: "https://tracker.example/collect" });
  });

  it("fasst zusammen: gesamt, mit Inhalt, fremd, je Adresse", () => {
    vermerke("/a.js", "GET", false, "datei");
    vermerke("/b.css", "GET", false, "datei");
    vermerke("https://x.example/", "GET", false, "fetch");
    const z = zusammenfassen(netzEintraege());
    expect(z).toMatchObject({ gesamt: 3, mitInhalt: 0, fremd: 1 });
    expect(z.hosts[0].anzahl).toBe(2);
  });
});
