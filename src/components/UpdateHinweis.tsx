import { useEffect, useState } from "react";
import {
  oeffneStore,
  pruefeAufUpdate,
  schliesseAndroidUpdateAb,
  starteAndroidUpdate,
  wischeHinweisWeg,
  type AndroidUpdateSchritt,
  type UpdateStand,
} from "../lib/appUpdate";
import { t } from "../lib/i18n";
import type { Language } from "../lib/types";

/**
 * Das Band, das auf eine neuere Fassung hinweist.
 *
 * Bewusst ein Band und kein Dialog. Wer die App aufschlaegt, um schnell einen
 * Periodentag einzutragen, soll nicht erst etwas wegklicken muessen. Aus
 * demselben Grund kein erzwungenes Update, obwohl Android das koennte.
 *
 * Auf Android laedt Google Play im Hintergrund und die App bleibt benutzbar;
 * erst der Neustart tauscht sie aus. Auf iOS ist ein Update in der App nicht
 * erlaubt, dort fuehrt der Knopf in den App Store.
 */
export function UpdateHinweis({ lang }: { lang: Language }) {
  const [stand, setStand] = useState<UpdateStand | null>(null);
  const [schritt, setSchritt] = useState<AndroidUpdateSchritt | null>(null);

  useEffect(() => {
    let abgemeldet = false;
    pruefeAufUpdate().then((gefunden) => {
      if (!abgemeldet) setStand(gefunden);
    });
    return () => {
      abgemeldet = true;
    };
  }, []);

  if (!stand) return null;

  function wegwischen() {
    if (stand) wischeHinweisWeg(stand.kennung);
    setStand(null);
  }

  const fertig = schritt === "fertig";

  return (
    <div className="card" style={{ borderColor: "var(--purple)" }}>
      <div className="card-h">
        <span>{t("Neue Fassung", lang)}</span>
        <button
          onClick={wegwischen}
          aria-label={t("Hinweis ausblenden", lang)}
          style={{ background: "none", border: "none", color: "var(--muted)", fontSize: "1rem", cursor: "pointer" }}
        >
          ×
        </button>
      </div>
      <p style={{ fontSize: "0.78125rem", lineHeight: 1.6, color: "var(--ink)", margin: "0 0 10px" }}>
        {fertig
          ? t("Die neue Fassung ist geladen. Ein Neustart schließt sie ab.", lang)
          : schritt === "laedt"
            ? t("Wird im Hintergrund geladen. Du kannst weiterarbeiten.", lang)
            : t("Es gibt eine neuere Fassung von Rhythmus.", lang)}
      </p>
      {schritt !== "laedt" && (
        <button
          className="addset"
          style={{ display: "block", width: "100%", textAlign: "center" }}
          onClick={() => {
            if (fertig) {
              void schliesseAndroidUpdateAb();
            } else if (stand.weg === "android-inapp") {
              void starteAndroidUpdate(setSchritt);
            } else {
              void oeffneStore();
            }
          }}
        >
          {fertig
            ? t("Neu starten", lang)
            : stand.weg === "android-inapp"
              ? t("Jetzt laden", lang)
              : t("Im App Store öffnen", lang)}
        </button>
      )}
    </div>
  );
}
