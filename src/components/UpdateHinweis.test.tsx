// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

/**
 * Tests fuer das Update-Band.
 *
 * Die native Seite ist ersetzt: Was `@capawesome/capacitor-app-update`
 * zurueckgibt, laesst sich ausserhalb eines echten Geraets nicht erzeugen, und
 * getestet werden soll ohnehin etwas anderes — was die Nutzerin liest und
 * welcher Knopf welchen Weg nimmt. Genau dort liegt der Unterschied zwischen
 * den Plattformen: Android aktualisiert in der App, iOS kann nur in den Store
 * verweisen.
 */
const pruefeAufUpdate = vi.fn();
const starteAndroidUpdate = vi.fn();
const schliesseAndroidUpdateAb = vi.fn();
const oeffneStore = vi.fn();
const wischeHinweisWeg = vi.fn();

vi.mock("../lib/appUpdate", () => ({
  pruefeAufUpdate: () => pruefeAufUpdate(),
  starteAndroidUpdate: (melde: (s: string) => void) => starteAndroidUpdate(melde),
  schliesseAndroidUpdateAb: () => schliesseAndroidUpdateAb(),
  oeffneStore: () => oeffneStore(),
  wischeHinweisWeg: (k: string) => wischeHinweisWeg(k),
}));

import { UpdateHinweis } from "./UpdateHinweis";

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("UpdateHinweis", () => {
  it("bleibt still, wenn kein Update anliegt", async () => {
    pruefeAufUpdate.mockResolvedValue(null);
    render(<UpdateHinweis lang="de" />);
    await waitFor(() => expect(pruefeAufUpdate).toHaveBeenCalled());
    expect(screen.queryByText("Neue Fassung")).toBeNull();
  });

  it("fuehrt auf iOS in den App Store, nicht in ein Update in der App", async () => {
    pruefeAufUpdate.mockResolvedValue({ kennung: "1.5.3", weg: "ios-store" });
    render(<UpdateHinweis lang="de" />);
    const knopf = await screen.findByText("Im App Store öffnen");
    fireEvent.click(knopf);
    expect(oeffneStore).toHaveBeenCalled();
    expect(starteAndroidUpdate).not.toHaveBeenCalled();
  });

  it("laedt auf Android in der App und bietet danach den Neustart an", async () => {
    pruefeAufUpdate.mockResolvedValue({ kennung: "24", weg: "android-inapp" });
    starteAndroidUpdate.mockImplementation((melde: (s: string) => void) => {
      melde("laedt");
      melde("fertig");
      return Promise.resolve();
    });
    render(<UpdateHinweis lang="de" />);

    fireEvent.click(await screen.findByText("Jetzt laden"));
    const neustart = await screen.findByText("Neu starten");

    fireEvent.click(neustart);
    expect(schliesseAndroidUpdateAb).toHaveBeenCalled();
    expect(oeffneStore).not.toHaveBeenCalled();
  });

  it("verschwindet beim Wegwischen und merkt sich die Fassung", async () => {
    pruefeAufUpdate.mockResolvedValue({ kennung: "1.5.3", weg: "ios-store" });
    render(<UpdateHinweis lang="de" />);
    await screen.findByText("Neue Fassung");

    fireEvent.click(screen.getByLabelText("Hinweis ausblenden"));

    expect(wischeHinweisWeg).toHaveBeenCalledWith("1.5.3");
    expect(screen.queryByText("Neue Fassung")).toBeNull();
  });

  it("uebersetzt sich", async () => {
    pruefeAufUpdate.mockResolvedValue({ kennung: "1.5.3", weg: "ios-store" });
    render(<UpdateHinweis lang="es" />);
    expect(await screen.findByText("Abrir en la App Store")).toBeTruthy();
  });
});
