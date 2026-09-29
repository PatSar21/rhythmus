import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { applyBackup } from "../lib/backup";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import type { Language } from "../lib/types";
import { Icon, type IconName } from "../components/icons";
import { useToast } from "../components/Toast";

/**
 * Willkommensbildschirm der installierten App.
 *
 * Bis hierher startete auch die native App auf der Web-Landingpage – mit einem
 * Knopf „Jetzt im App Store laden", einem Hinweis „Für Android in Vorbereitung"
 * und einem vollständigen Website-Footer. Also mit der Aufforderung, eine App
 * zu laden, die man gerade geöffnet hat.
 *
 * Diese Seite trägt nur, was der erste Start wirklich braucht: die Zustimmung,
 * den Start und die beiden Wege zurück an eigene Daten. Letztere sind wichtiger,
 * als sie aussehen – nach einer Neuinstallation sind die Einstellungen nicht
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

  const toast = useToast();

  function starten() {
    if (!consentGiven) {
      toast(t("Bitte bestätige zuerst die Einwilligung.", lang));
      return;
    }
    merkeEinwilligung();
    onStart();
  }

  const nutzen: { icon: IconName; klasse: string; titel: string; text: string }[] = [
    { icon: "calendar", klasse: "ic-coral", titel: "Zyklus verstehen", text: "Phasen, Prognosen und Symptome im Blick." },
    { icon: "dumbbell", klasse: "ic-blue", titel: "Training, das zu dir passt", text: "Dein Wochenplan, jederzeit anpassbar." },
    { icon: "bowl", klasse: "ic-orange", titel: "Essen mit System", text: "Rezepte und Einkaufsliste für jeden Tag." },
  ];

  return (
    <div className="onboarding willkommen">
      <div className="ob-kopf">
        <span className="ob-marke">
          <img src="/logo-mark.png" alt="" /> rhythmus
        </span>
        <div className="ob-sprachen">
          {(["de", "en", "es"] as Language[]).map((l) => (
            <button key={l} type="button" onClick={() => saveProfile({ ...profile, language: l })} className={lang === l ? "an" : ""} aria-pressed={lang === l}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="ob-inhalt">
        <h1 className="ob-hero">
          {t("Dein Zyklus.", lang)}
          <br />
          <span>{t("Dein Rhythmus.", lang)}</span>
        </h1>
        <p className="ob-intro">{t("Zyklus, Training und Ernährung an einem Ort. Auf Basis dessen, was die Forschung weiß, und deiner eigenen Einträge.", lang)}</p>
        <div className="ob-nutzen">
          {nutzen.map((n) => (
            <div key={n.titel}>
              <span className={`ob-nutzen-ic ${n.klasse}`}>
                <Icon name={n.icon} />
              </span>
              <span>
                <b>{t(n.titel, lang)}</b>
                <em>{t(n.text, lang)}</em>
              </span>
            </div>
          ))}
        </div>
        <div className="ob-privat">
          <Icon name="lock" size={18} />
          {t("Ohne Konto. Deine Daten bleiben auf diesem Gerät.", lang)}
        </div>
        {restoreError && (
          <div className="infobox" style={{ background: "var(--tint-coral)" }}>
            <b style={{ color: "var(--coral-deep)" }}>{t("Datei konnte nicht gelesen werden.", lang)}</b>{" "}
            {t("Bitte wähle eine Sicherungsdatei, die du hier exportiert hast.", lang)}
          </div>
        )}
      </div>

      <div className="ob-fuss">
        <label className="ob-einwilligung">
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
        <button type="button" className={`ob-cta ${consentGiven ? "" : "gesperrt"}`} aria-disabled={!consentGiven} onClick={starten}>
          {t("Jetzt starten", lang)}
        </button>
        <button type="button" className="ob-text-knopf" onClick={() => fileInput.current?.click()}>
          {t("Ich habe eine Sicherung", lang)}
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
          if (file) void handleRestore(file);
        }}
      />
    </div>
  );
}

/**
 * Handoff v4: die Einwilligung (DSGVO Art. 9) mit Datum und Stand der
 * Datenschutzerklaerung festhalten, damit sich spaeter belegen laesst, worin
 * eingewilligt wurde. Liegt nur auf dem Geraet, wie alles andere.
 */
export const DATENSCHUTZ_STAND = "2026-09-24";
function merkeEinwilligung() {
  try {
    localStorage.setItem("rhythmus:einwilligung", JSON.stringify({ am: new Date().toISOString(), datenschutz: DATENSCHUTZ_STAND }));
  } catch {
    // Speicher gesperrt – die Einwilligung gilt trotzdem fuer diesen Start.
  }
}
