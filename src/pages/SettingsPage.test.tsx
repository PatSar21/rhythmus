// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

/**
 * Test für die Berechtigungsanzeige in den Einstellungen.
 *
 * Der Fehler, den dieser Test festhält, ist am 05.09.2026 im iOS-Simulator
 * aufgefallen: Beim ersten Öffnen stand dort in Rot „Benachrichtigungen sind
 * für Rhythmus ausgeschaltet. Erlaube sie in den Einstellungen deines Geräts."
 * — bevor jemals gefragt worden war. In den Geräteeinstellungen taucht eine App
 * zu diesem Zeitpunkt gar nicht auf; die Nutzerin hätte gesucht und nichts
 * gefunden.
 *
 * Die Zuordnung „prompt ≠ denied" ist in `reminderPlan` getestet. Was hier
 * geprüft wird, ist die Stelle danach: dass die Oberfläche diese Unterscheidung
 * auch tatsächlich trifft.
 */

const berechtigung = vi.hoisted(() => ({ wert: "prompt" as string }));

vi.mock("../lib/notifications", () => ({
  remindersSupported: () => true,
  checkReminderPermission: async () => berechtigung.wert,
  ensureReminderPermission: async () => berechtigung.wert,
}));

// Native Plugins und Store-Verweise spielen hier keine Rolle.
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => false } }));
vi.mock("@capacitor/share", () => ({ Share: { share: async () => {} } }));
vi.mock("../lib/rate", () => ({ openStoreForRating: () => {}, SHARE_URL: "https://rhythmus.app" }));

import SettingsPage from "./SettingsPage";
import { AppStateProvider } from "../context/AppState";

function zeigeEinstellungen() {
  return render(
    <MemoryRouter>
      <AppStateProvider>
        <SettingsPage />
      </AppStateProvider>
    </MemoryRouter>,
  );
}

const WARNUNG = /Benachrichtigungen sind für Rhythmus ausgeschaltet/;

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("Einstellungen — Berechtigung für Benachrichtigungen", () => {
  it("warnt NICHT, solange noch nie gefragt wurde", async () => {
    berechtigung.wert = "prompt";
    zeigeEinstellungen();
    // Erst abwarten, bis der Zustand aus dem Effekt angekommen ist …
    await waitFor(() => expect(screen.getAllByText("Erinnerungen").length).toBeGreaterThan(0));
    // … dann darf die Warnung trotzdem nicht dastehen.
    expect(screen.queryByText(WARNUNG)).toBeNull();
  });

  it("warnt, wenn die Erlaubnis tatsächlich verweigert wurde", async () => {
    berechtigung.wert = "denied";
    zeigeEinstellungen();
    await waitFor(() => expect(screen.getByText(WARNUNG)).toBeTruthy());
  });

  it("warnt nicht, wenn die Erlaubnis erteilt ist", async () => {
    berechtigung.wert = "granted";
    zeigeEinstellungen();
    await waitFor(() => expect(screen.getAllByText("Erinnerungen").length).toBeGreaterThan(0));
    expect(screen.queryByText(WARNUNG)).toBeNull();
  });

  it("verspricht in der nativen App Benachrichtigungen aufs Gerät", async () => {
    berechtigung.wert = "granted";
    zeigeEinstellungen();
    await waitFor(() =>
      expect(screen.getByText(/kommen als Benachrichtigung auf dein Gerät/)).toBeTruthy(),
    );
    // Und verweist dort nicht auf den Store, als liefe man im Browser.
    expect(screen.queryByText(/aus dem App Store oder Play Store/)).toBeNull();
  });
});
