// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppStateProvider } from "../context/AppState";
import ImpressumPage from "./ImpressumPage";
import PrivacyPage from "./PrivacyPage";

/**
 * Tests für Impressum und Datenschutzerklärung.
 *
 * Warum ausgerechnet diese beiden Seiten: Sie sind die einzigen in der App mit
 * rechtlicher Bindung, und sie müssen **untereinander und mit den
 * Store-Einträgen übereinstimmen**. Genau daran ist es schon einmal geklemmt —
 * im August 2026 stand im Impressum eine falsche Hausnummer, und aufgefallen
 * ist das niemandem, weil die Seite selten jemand öffnet.
 *
 * Diese Tests behaupten nicht, dass die Angaben *richtig* sind — das kann kein
 * Test wissen. Sie halten fest, dass sie da sind und dass beide Seiten dieselbe
 * Person und dieselbe Anschrift nennen.
 *
 * Am 07.09.2026 auf Diana Sarpen umgestellt, am 24.09.2026 zurück auf
 * Patrick Sarpen. „Alter Name" meint seitdem Diana.
 */

/** Die verantwortliche Person. Ändert sich das, ändert es sich hier bewusst. */
const VERANTWORTLICH = "Patrick Sarpen";
const ANSCHRIFT = ["Sülzhaynerstr. 5-9", "12059 Berlin"];
const KONTAKT = "contact@rhythmus.app";

function zeige(Seite: () => React.ReactElement) {
  return render(
    <MemoryRouter>
      <AppStateProvider>
        <Seite />
      </AppStateProvider>
    </MemoryRouter>,
  );
}

afterEach(cleanup);

describe("Impressum", () => {
  it("nennt die verantwortliche Person", () => {
    zeige(ImpressumPage);
    // Einmal unter § 5 DDG, einmal unter § 18 MStV.
    expect(screen.getAllByText(new RegExp(VERANTWORTLICH)).length).toBeGreaterThanOrEqual(2);
  });

  it("nennt die vollständige Anschrift", () => {
    zeige(ImpressumPage);
    for (const zeile of ANSCHRIFT) {
      expect(screen.getByText(new RegExp(zeile.replace(".", "\\.")))).toBeTruthy();
    }
  });

  it("nennt eine erreichbare Kontaktadresse", () => {
    zeige(ImpressumPage);
    expect(screen.getByText(KONTAKT)).toBeTruthy();
  });

  it("trägt keinen alten Namen mehr", () => {
    const { container } = zeige(ImpressumPage);
    expect(container.textContent).not.toMatch(/Diana/);
  });
});

describe("Datenschutzerklärung", () => {
  it("nennt dieselbe verantwortliche Person wie das Impressum", () => {
    zeige(PrivacyPage);
    expect(screen.getByText(new RegExp(VERANTWORTLICH))).toBeTruthy();
  });

  it("nennt dieselbe Anschrift wie das Impressum", () => {
    const { container } = zeige(PrivacyPage);
    for (const zeile of ANSCHRIFT) {
      expect(container.textContent).toContain(zeile);
    }
  });

  it("trägt keinen alten Namen mehr", () => {
    const { container } = zeige(PrivacyPage);
    expect(container.textContent).not.toMatch(/Diana/);
  });
});
