import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { applyBackup } from "../lib/backup";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import type { Language } from "../lib/types";

/**
 * Willkommensbildschirm der installierten App.
 *
 * Bis hierher startete auch die native App auf der Web-Landingpage — mit einem
 * Knopf „Jetzt im App Store laden", einem Hinweis „Für Android in Vorbereitung"
 * und einem vollständigen Website-Footer. Also mit der Aufforderung, eine App
 * zu laden, die man gerade geöffnet hat.
 *
 * Diese Seite trägt nur, was der erste Start wirklich braucht: die Zustimmung,
 * den Start und die beiden Wege zurück an eigene Daten. Letztere sind wichtiger,
 * als sie aussehen — nach einer Neuinstallation sind die Einstellungen nicht
 * erreichbar, das hier ist der einzige Zugang zur eigenen Sicherung.
 *
 * Die Landingpage bleibt unverändert, sie ist die Startseite im Web.
 */
export default function NativeWelcome({
  consentGiven,
  onConsentChange,
  onStart,
}: {
  consentGiven: boolean;
  onConsentChange: (value: boolean) => void;
  onStart: () => void;
}) {
  const { profile, saveProfile } = useAppState();
  const lang = profile.language;
  const fileInput = useRef<HTMLInputElement>(null);
  const [restoreError, setRestoreError] = useState(false);

  async function handleRestore(file: File) {
    const result = applyBackup(await file.text());
    if (!result.ok) {
      setRestoreError(true);
      return;
    }
    window.location.reload();
  }

  return (
    <div className="nwelcome">
      <div className="nw-langs">
        {(["de", "en", "es"] as Language[]).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => saveProfile({ ...profile, language: l })}
            className={`chip ${lang === l ? "on" : ""}`}
            style={{ padding: "5px 12px", fontSize: 11 }}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="nw-brand">
        <img src="/logo-mark.png" alt="" />
        <h1>{t("Dein Zyklus. Dein Rhythmus.", lang)}</h1>
        <p>{t("Kalender, Ernährung, Sport und Zyklus – alles an einem Ort, abgestimmt auf deinen Körper.", lang)}</p>
      </div>

      <label className="nw-consent">
        <input type="checkbox" checked={consentGiven} onChange={(e) => onConsentChange(e.target.checked)} />
        <span>
          {lang === "de" ? (
            <>
              Ich habe die{" "}
              <Link to="/datenschutz" onClick={(e) => e.stopPropagation()}>
                Datenschutzerklärung
              </Link>{" "}
              gelesen und willige ausdrücklich in die Verarbeitung meiner Gesundheits- und Zyklusdaten ein.
            </>
          ) : lang === "es" ? (
            <>
              He leído la{" "}
              <Link to="/datenschutz" onClick={(e) => e.stopPropagation()}>
                política de privacidad
              </Link>{" "}
              y consiento expresamente el tratamiento de mis datos de salud y de ciclo.
            </>
          ) : (
            <>
              I have read the{" "}
              <Link to="/datenschutz" onClick={(e) => e.stopPropagation()}>
                privacy policy
              </Link>{" "}
              and expressly consent to the processing of my health and cycle data.
            </>
          )}
        </span>
      </label>

      <button className="savebig" style={{ marginTop: 18 }} disabled={!consentGiven} onClick={onStart}>
        {t("Jetzt kostenlos starten", lang)}
      </button>
      <p className="nw-note">{t("Ohne Konto — deine Daten bleiben lokal auf diesem Gerät.", lang)}</p>

      <div className="nw-recover">
        <Link to="/uebernehmen">{t("Schon ein Konto gehabt? Daten übernehmen", lang)}</Link>
        <button onClick={() => fileInput.current?.click()}>
          {t("Schon eine Sicherung? Daten wiederherstellen", lang)}
        </button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) handleRestore(file);
        }}
      />
      {restoreError && (
        <div className="infobox" style={{ background: "var(--tint-coral)" }}>
          <b style={{ color: "var(--coral)" }}>{t("Datei konnte nicht gelesen werden.", lang)}</b>{" "}
          {t("Bitte wähle eine Sicherungsdatei, die du hier exportiert hast.", lang)}
        </div>
      )}
    </div>
  );
}
