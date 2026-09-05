import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Link } from "react-router-dom";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { t } from "../lib/i18n";
import { openExternal } from "../lib/openExternal";
import {
  hasSession,
  importFromAccount,
  listenForNativeReturn,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  type MigrationSummary,
} from "../lib/migrate";

type Phase = "anmelden" | "laedt" | "fertig" | "fehler";

export default function MigratePage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const [phase, setPhase] = useState<Phase>("anmelden");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<MigrationSummary | null>(null);

  // Zwei Rückkehrwege nach der Google-Anmeldung:
  // im Browser über die neu geladene Seite, in der App über das URL-Schema.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (await hasSession()) {
        if (!cancelled) void runImport();
      }
    })();
    const stopListening = listenForNativeReturn(() => {
      if (!cancelled) void runImport();
    });
    return () => {
      cancelled = true;
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runImport() {
    setPhase("laedt");
    const result = await importFromAccount();
    await signOut();
    if ("error" in result) {
      setMessage(result.error);
      setPhase("fehler");
      return;
    }
    setSummary(result.summary);
    setPhase("fertig");
  }

  async function handleEmailLogin() {
    setBusy(true);
    setMessage("");
    const { error } = await signInWithEmail(email.trim(), password);
    setBusy(false);
    if (error) {
      setMessage(t("Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.", lang));
      return;
    }
    void runImport();
  }

  const rows: { label: string; value: number }[] = summary
    ? [
        { label: "Perioden-Einträge", value: summary.perioden },
        { label: "Energie-Check-ins", value: summary.checkins },
        { label: "Trainingseinträge", value: summary.trainings },
        { label: "Symptom-Tage", value: summary.symptome },
        { label: "Eigene Rezepte", value: summary.rezepte },
        { label: "Einkaufsliste", value: summary.einkauf },
        { label: "Eigene Supplemente", value: summary.supplemente },
      ]
    : [];

  return (
    <SubPage
      backTo="/"
      backLabel={t("← Zurück", lang)}
      title={t("Daten übernehmen", lang)}
      subtitle={t(
        Capacitor.isNativePlatform()
          ? "Hattest du Rhythmus schon mit einem Konto auf der Website? Dann holst du deine Daten als Sicherung hierher."
          : "Hattest du Rhythmus schon mit einem Konto? Melde dich einmalig an, dann holen wir deine Daten auf dieses Gerät.",
        lang,
      )}
    >
      {/* In der App gibt es hier keine Anmeldung.
          Rhythmus kennt sonst nirgends ein Konto; ein einzelnes Anmeldefeld fuer
          die Datenuebernahme aus der alten Web-Fassung liesse die App fuer einen
          Pruefer wie eine App mit Zugangssperre aussehen (Apple 2.1(a)) und
          verlangte nach Richtlinie 4.8 zusaetzlich "Sign in with Apple".
          Wer noch ein altes Konto hat, holt die Daten auf rhythmus.app als
          Sicherung und spielt sie hier ein — das kommt ohne Anmeldung aus. */}
      {phase === "anmelden" && Capacitor.isNativePlatform() && (
        <>
          <div className="card">
            <div className="card-h">{t("So holst du deine alten Daten", lang)}</div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--muted)", margin: "0 0 12px" }}>
              {t(
                "Diese App kennt keine Konten und keine Anmeldung. Deine Daten aus der früheren Web-Fassung holst du in drei Schritten hierher:",
                lang,
              )}
            </p>
            <ol style={{ listStyle: "decimal", paddingLeft: 20, fontSize: 13, lineHeight: 1.8, color: "var(--muted)", margin: 0 }}>
              <li>{t("Auf rhythmus.app im Browser anmelden.", lang)}</li>
              <li>{t("Dort unter „Einstellungen“ eine Sicherung herunterladen.", lang)}</li>
              <li>{t("Hier auf dem Startbildschirm „Daten wiederherstellen“ wählen und die Datei auswählen.", lang)}</li>
            </ol>
            <button className="savebig" onClick={() => openExternal("https://rhythmus.app")}>
              {t("rhythmus.app öffnen ↗", lang)}
            </button>
          </div>

          <div className="infobox">
            {t(
              "Die Sicherung ist eine einfache Datei. Sie wird beim Einspielen nur auf diesem Gerät gespeichert.",
              lang,
            )}
          </div>
        </>
      )}

      {phase === "anmelden" && !Capacitor.isNativePlatform() && (
        <>
          <div className="card">
            <div className="card-h">{t("Einmalig anmelden", lang)}</div>
            <button
              className="savebig"
              style={{ marginTop: 0 }}
              onClick={() =>
                void signInWithGoogle().catch(() => setMessage(t("Anmeldefenster konnte nicht geöffnet werden.", lang)))
              }
            >
              {t("Mit Google anmelden", lang)}
            </button>

            <div className="hr" />

            <div className="field" style={{ marginBottom: 10 }}>
              <label>{t("E-Mail-Adresse", lang)}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="field">
              <label>{t("Passwort", lang)}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {message && (
              <div className="infobox" style={{ background: "var(--tint-coral)" }}>
                <b style={{ color: "var(--coral)" }}>{message}</b>
              </div>
            )}
            <button
              className="savebig"
              disabled={!email.trim() || !password || busy}
              style={{ opacity: !email.trim() || !password || busy ? 0.5 : 1 }}
              onClick={() => void handleEmailLogin()}
            >
              {busy ? t("Wird geprüft …", lang) : t("Mit E-Mail anmelden", lang)}
            </button>
          </div>

          <div className="infobox">
            {t(
              "Die Anmeldung dient ausschließlich diesem einen Abruf. Danach werden deine Daten nur noch lokal auf diesem Gerät gespeichert.",
              lang,
            )}
          </div>
        </>
      )}

      {phase === "laedt" && (
        <div className="card" style={{ textAlign: "center", padding: 32 }}>
          <div
            className="mx-auto h-8 w-8 animate-spin rounded-full border-2"
            style={{ borderColor: "var(--coral)", borderTopColor: "transparent" }}
          />
          <p style={{ marginTop: 14, fontSize: 13, color: "var(--muted)" }}>{t("Daten werden geholt …", lang)}</p>
        </div>
      )}

      {phase === "fertig" && summary && (
        <>
          <div className="card">
            <div className="card-h">{t("Übernommen", lang)}</div>
            <h2 className="sec">
              {summary.name ? `${t("Willkommen zurück", lang)}, ${summary.name}.` : t("Willkommen zurück", lang)}
            </h2>
            {rows.map((r) => (
              <div key={r.label} className="row">
                <div className="t">
                  <b style={{ fontWeight: 500 }}>{t(r.label, lang)}</b>
                </div>
                <div className="meta">{r.value}</div>
              </div>
            ))}
          </div>
          <Link to="/" className="savebig" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            {t("Zur App", lang)}
          </Link>
          <div className="infobox">
            {t(
              "Lade dir am besten gleich in den Einstellungen eine Sicherung herunter — deine Daten liegen ab jetzt nur noch auf diesem Gerät.",
              lang,
            )}
          </div>
        </>
      )}

      {phase === "fehler" && (
        <div className="card">
          <div className="card-h" style={{ color: "var(--coral)" }}>{t("Das hat nicht geklappt", lang)}</div>
          <p style={{ fontSize: 12.5, color: "var(--ink)", lineHeight: 1.6 }}>{message}</p>
          <button className="savebig" onClick={() => setPhase("anmelden")}>
            {t("Erneut versuchen", lang)}
          </button>
        </div>
      )}
    </SubPage>
  );
}
