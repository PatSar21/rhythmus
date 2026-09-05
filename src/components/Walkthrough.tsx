import { useState } from "react";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";

const STORAGE_KEY = "rhythmus:walkthroughSeen";

/** Wurde der Rundgang schon gezeigt? */
export function walkthroughSeen(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return true; // Kein Speicher — dann lieber nicht bei jedem Start aufpoppen.
  }
}

export function markWalkthroughSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* Speicher blockiert — der Rundgang erscheint dann erneut, das ist verkraftbar. */
  }
}

export function resetWalkthrough() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* siehe oben */
  }
}

/** Die Schritte spiegeln die Tabbar — deshalb dieselbe Reihenfolge wie unten in der Leiste. */
const STEPS: { emoji: string; title: string; text: string }[] = [
  {
    emoji: "👋",
    title: "Willkommen bei Rhythmus",
    text: "Ein kurzer Rundgang durch die App — 30 Sekunden, dann kennst du dich aus. Du kannst jederzeit abbrechen.",
  },
  {
    emoji: "📅",
    title: "Heute und Zyklus",
    text: "„Heute“ zeigt deine aktuelle Phase, dein Energielevel und das Training des Tages. Unter „Zyklus“ findest du das Zyklusrad, den Kalender und deine Symptome — dort trägst du auch deine Periode ein.",
  },
  {
    emoji: "🥗",
    title: "Ernährung und Supplemente",
    text: "„Ernährung“ schlägt drei Mahlzeiten passend zu deiner Phase vor, skaliert auf dein Kalorienziel — mit Einkaufsliste. Unter „Supps“ siehst du, welche Nährstoffe in dieser Phase eine Rolle spielen.",
  },
  {
    emoji: "💪",
    title: "Training und Profil",
    text: "„Training“ hält deinen Wochenplan bereit, den du Tag für Tag abhaken kannst. Unter „Profil“ liegen deine Daten, die Einstellungen und die Datensicherung.",
  },
  {
    emoji: "🔒",
    title: "Deine Daten bleiben hier",
    text: "Alles wird nur auf diesem Gerät gespeichert — kein Konto, kein Server. Lade dir in den Einstellungen ab und zu eine Sicherung herunter, sonst sind die Daten weg, wenn du die App entfernst.",
  },
];

export function Walkthrough({ onClose }: { onClose: () => void }) {
  const { profile } = useAppState();
  const lang = profile.language;
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;
  const s = STEPS[step];

  function finish() {
    markWalkthroughSeen();
    onClose();
  }

  return (
    <div className="wt-backdrop" role="dialog" aria-modal="true">
      <div className="wt-card">
        <div className="wt-emoji">{s.emoji}</div>
        <h2 className="wt-title">{t(s.title, lang)}</h2>
        <p className="wt-text">{t(s.text, lang)}</p>

        <div className="wt-dots">
          {STEPS.map((_, i) => (
            <span key={i} className={`wt-dot ${i === step ? "on" : ""}`} />
          ))}
        </div>

        <button className="wt-next" onClick={() => (isLast ? finish() : setStep(step + 1))}>
          {isLast ? t("Los geht's", lang) : t("Weiter", lang)}
        </button>
        {!isLast && (
          <button className="wt-skip" onClick={finish}>
            {t("Überspringen", lang)}
          </button>
        )}
      </div>
    </div>
  );
}
