// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render as renderPlain, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactElement } from "react";

// CycleHistory verlinkt seit dem Handoff v4 auf den Zyklusbericht und braucht einen Router.
const render = (ui: ReactElement) => renderPlain(<MemoryRouter>{ui}</MemoryRouter>);

// Die Quellenangabe haengt am App-Zustand und hat mit dem Verlauf nichts zu
// tun. Sie wird ersetzt, statt fuer jeden Test den halben Kontext aufzubauen —
// getestet wird hier, was in den Verlaufskarten steht.
vi.mock("./Sources", () => ({ SourceNote: () => null }));

import { CycleHistory } from "./CycleHistory";
import type { EnergyCheckIn, PeriodLog, SymptomLog } from "../lib/types";

/**
 * Tests für die gerenderte Verlaufsseite.
 *
 * Warum als Komponententest und nicht als weiterer Test auf `lib/history`:
 * Der Fehler, um den es hier geht, war in der Logik gar nicht vorhanden. Sie
 * lieferte korrekt "Durchschnitt 3,0 bei 1 Tag" — erst die Darstellung machte
 * daraus die Aussage "Menstruation ☀️ Gut", die über einem einzigen Tag stand.
 * Aufgefallen ist das nur beim Anschauen der fertigen Seite.
 *
 * Genau diese Lücke schließen die folgenden Tests: Sie prüfen, was die Nutzerin
 * liest, nicht was die Funktion zurückgibt.
 */

afterEach(cleanup);

/** Vier saubere 28-Tage-Zyklen ab dem 01.01.2026. */
const PERIODEN: PeriodLog[] = [
  { id: "1", startDate: "2026-01-01", endDate: "2026-01-05" },
  { id: "2", startDate: "2026-01-29", endDate: "2026-02-02" },
  { id: "3", startDate: "2026-02-26", endDate: "2026-03-02" },
  { id: "4", startDate: "2026-03-26", endDate: "2026-03-30" },
  { id: "5", startDate: "2026-04-23", endDate: "2026-04-27" },
];

function tag(nummer: number): string {
  return `2026-01-${String(nummer).padStart(2, "0")}`;
}

describe("CycleHistory — kleine Stichproben", () => {
  it("faellt aus einem einzigen guten Tag kein Urteil", () => {
    // Ein Check-in an Zyklustag 2, also in der Menstruation.
    const checkIns: EnergyCheckIn[] = [{ date: tag(2), level: "gut" }];
    render(<CycleHistory periodLogs={PERIODEN} symptomLogs={[]} checkIns={checkIns} lang="de" />);

    // Die Zeile zeigt die Anzahl …
    expect(screen.getByText("1 Tag")).toBeTruthy();
    // … aber nirgends eine Bewertung.
    expect(screen.queryByText(/Gut \(/)).toBeNull();
    expect(screen.queryByText(/☀️/)).toBeNull();
  });

  it("bewertet erst ab genuegend Tagen", () => {
    // Sechs Tage in der Follikelphase (Zyklustag 6–11).
    const checkIns: EnergyCheckIn[] = Array.from({ length: 6 }, (_, i) => ({
      date: tag(6 + i),
      level: "gut" as const,
    }));
    render(<CycleHistory periodLogs={PERIODEN} symptomLogs={[]} checkIns={checkIns} lang="de" />);
    expect(screen.getByText(/Gut \(6\)/)).toBeTruthy();
  });

  it("schreibt den Singular richtig", () => {
    // "1 Tage" stand da, bis es jemand las.
    const checkIns: EnergyCheckIn[] = [{ date: tag(2), level: "ok" }];
    render(<CycleHistory periodLogs={PERIODEN} symptomLogs={[]} checkIns={checkIns} lang="de" />);
    expect(screen.getByText("1 Tag")).toBeTruthy();
    expect(screen.queryByText("1 Tage")).toBeNull();
  });
});

describe("CycleHistory — Zurueckhaltung im Text", () => {
  it("nennt sich beim leeren Stand nicht Auswertung, sondern erklaert den Weg dahin", () => {
    render(<CycleHistory periodLogs={[]} symptomLogs={[]} checkIns={[]} lang="de" />);
    expect(screen.getByText("Noch kein Verlauf")).toBeTruthy();
    expect(screen.getByText(/Trage deine Periode/)).toBeTruthy();
  });

  it("laesst den Leerzustand keine Sackgasse sein", () => {
    // Vorher stand dort nur, man solle die Periode eintragen — ohne einen Weg
    // dorthin. Jetzt fuehrt ein Knopf zum Kalender, wo sich Zyklen auch
    // nachtragen lassen.
    const gehZumKalender = vi.fn();
    render(
      <CycleHistory periodLogs={[]} symptomLogs={[]} checkIns={[]} lang="de" onLogPeriod={gehZumKalender} />,
    );
    const knopf = screen.getByText(/Zum Kalender/);
    fireEvent.click(knopf);
    expect(gehZumKalender).toHaveBeenCalledOnce();
  });

  it("zeigt keinen Knopf, wenn es keinen Weg gibt", () => {
    render(<CycleHistory periodLogs={[]} symptomLogs={[]} checkIns={[]} lang="de" />);
    expect(screen.queryByText(/Zum Kalender/)).toBeNull();
  });

  it("weist bei jeder Statistik darauf hin, dass es keine Diagnose ist", () => {
    render(<CycleHistory periodLogs={PERIODEN} symptomLogs={[]} checkIns={[]} lang="de" />);
    expect(screen.getAllByText(/keine Diagnose/).length).toBeGreaterThan(0);
    expect(screen.getByText(/aerztlichen Termin|ärztlichen Termin/)).toBeTruthy();
  });

  it("behauptet kein Symptommuster aus zu wenigen Tagen", () => {
    // Zwei Tage mit Kraempfen — 100 % der erfassten Tage, aber nur zwei.
    const symptome: SymptomLog[] = [
      { date: tag(2), symptoms: ["kraempfe"] },
      { date: tag(3), symptoms: ["kraempfe"] },
    ];
    render(<CycleHistory periodLogs={PERIODEN} symptomLogs={symptome} checkIns={[]} lang="de" />);
    // Die Rohzahl steht in der Tabelle …
    expect(screen.getByText(/Krämpfe 2×/)).toBeTruthy();
    // … aber oben wird daraus kein Muster.
    expect(screen.queryByText(/Aus deinen Einträgen von/)).toBeNull();
  });

  it("sagt bei vier Zyklen ehrlich, dass sich nichts wiederholt", () => {
    // Fünf Tage Krämpfe am Anfang EINES Zyklus: Das alte "Was auffällt" machte
    // daraus eine Häufung. "Dein Muster" verlangt Wiederkehr über mehrere Zyklen.
    const symptome: SymptomLog[] = Array.from({ length: 5 }, (_, i) => ({
      date: tag(i + 1),
      symptoms: ["kraempfe" as const],
    }));
    render(<CycleHistory periodLogs={PERIODEN} symptomLogs={symptome} checkIns={[]} lang="de" />);
    expect(screen.getByText("Dein Muster")).toBeTruthy();
    expect(screen.getByText(/kehrt nichts erkennbar an derselben Stelle/)).toBeTruthy();
  });

  it("nennt vor dem vierten Zyklus, wie viele noch fehlen", () => {
    render(<CycleHistory periodLogs={PERIODEN.slice(0, 3)} symptomLogs={[]} checkIns={[]} lang="de" />);
    expect(screen.getByText(/Noch 2 abgeschlossene Zyklen/)).toBeTruthy();
  });
});
