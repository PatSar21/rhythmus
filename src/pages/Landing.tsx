import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { applyBackup } from "../lib/backup";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { externalLinkProps, wissenLinkProps } from "../lib/openExternal";
import { APP_STORE_URL } from "../lib/rate";
import type { Language } from "../lib/types";

/**
 * Landing Page – Aufbau und Stil 1:1 aus dem Design-Projekt („Landing Page.html").
 * Die Styles liegen gekapselt unter `.lp` in index.css.
 */
export default function Landing({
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

  // Nach einer Neuinstallation ist dies der einzige Weg zurück an die eigenen
  // Daten – die Einstellungen sind vor dem Onboarding nicht erreichbar.
  async function handleRestore(file: File) {
    const result = applyBackup(await file.text());
    if (!result.ok) {
      setRestoreError(true);
      return;
    }
    window.location.reload();
  }

  const features = [
    { cls: "f-cycle", icon: "🌙", title: "Zyklus-Tracking", text: "Erkenne Muster, Phasen und Symptome auf einen Blick." },
    { cls: "f-nutrition", icon: "🥗", title: "Ernährung", text: "Empfehlungen, die zu deiner aktuellen Phase passen." },
    { cls: "f-sport", icon: "💪", title: "Sport & Training", text: "Trainingspläne, angepasst an dein Energielevel." },
    { cls: "f-calendar", icon: "📅", title: "Kalender", text: "Alles an einem Ort – Termine, Zyklus, Ziele." },
  ];

  const phases = [
    { cls: "p-mens", label: "Menstruation", text: "Ruhe & Regeneration" },
    { cls: "p-foll", label: "Follikelphase", text: "Energie steigt" },
    { cls: "p-ovul", label: "Ovulation", text: "Höchstleistung" },
    { cls: "p-lute", label: "Lutealphase", text: "Rückzug & Fokus" },
  ];

  const steps = [
    { icon: "📝", title: "Profil anlegen", text: "Ein paar Angaben zu deinem Zyklus – fertig in 2 Minuten." },
    { icon: "🔍", title: "Muster entdecken", text: "Rhythmus lernt deinen Körper kennen und erkennt Phasen." },
    { icon: "✨", title: "Passende Tipps erhalten", text: "Ernährung & Training, genau abgestimmt auf heute." },
  ];

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="lp">
      <div className="topbar">
        {t("Dies ist ein unverkäufliches Liebhaberprojekt und komplett kostenfrei.", lang)}
      </div>

      <nav>
        <div className="wrap">
          <div className="logo">
            <img src="/logo-mark.png" alt="" />
            <span>rhythmus</span>
          </div>
          <ul className="nav-links">
            <li>
              <a href="#features" onClick={(e) => { e.preventDefault(); scrollTo("features"); }}>
                {t("Features", lang)}
              </a>
            </li>
            <li>
              <a href="#how" onClick={(e) => { e.preventDefault(); scrollTo("how"); }}>
                {t("So funktioniert's", lang)}
              </a>
            </li>
            <li>
              <a href="#phasen" onClick={(e) => { e.preventDefault(); scrollTo("phasen"); }}>
                {t("Zyklus", lang)}
              </a>
            </li>
          </ul>
          <div className="nav-right">
            <div className="nav-lang">
              {(["de", "en", "es"] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  className={lang === l ? "on" : ""}
                  onClick={() => saveProfile({ ...profile, language: l })}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="nav-cta" onClick={() => scrollTo("cta")}>
              {t("Jetzt starten", lang)}
            </button>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-badge">🌸 {t("Dein Zyklus. Dein Rhythmus.", lang)}</div>
        <h1>
          {t("Dein Zyklus.", lang)}
          <br />
          <span className="grad">{t("Dein Rhythmus.", lang)}</span>
        </h1>
        <p>{t("Kalender, Ernährung, Sport und Zyklus – alles an einem Ort, abgestimmt auf deinen Körper.", lang)}</p>
        <div className="hero-ctas">
          <button className="btn-primary" onClick={() => scrollTo("cta")}>
            {t("Jetzt kostenlos starten", lang)}
          </button>
          <button className="btn-secondary" onClick={() => scrollTo("how")}>
            {t("So funktioniert's", lang)}
          </button>
        </div>
        {/* Seit dem 05.09.2026 im App Store. Android laeuft noch im
            geschlossenen Test, deshalb steht hier bewusst nur Apple – eine
            Play-Schaltflaeche wuerde ins Leere fuehren.
            Bewusst kein Nachbau des offiziellen Apple-Abzeichens: dessen
            Gestaltung darf nur im Original verwendet werden, ein aehnlich
            aussehender Eigenbau verstiesse gegen Apples Markenrichtlinien. */}
        <div className="storebar">
          <a className="store-btn" {...externalLinkProps(APP_STORE_URL)}>
            <span className="store-new">{t("Neu", lang)}</span>
            {t("Jetzt im App Store laden", lang)}
            <span aria-hidden="true">→</span>
          </a>
          <p className="store-note">
            {t("Für Android in Vorbereitung. Im Browser läuft Rhythmus schon jetzt auf jedem Gerät.", lang)}
          </p>
        </div>

        <div className="hero-visual">
          <div className="hero-visual-inner">
            <img src="/hero-dashboard.png" alt={t("Rhythmus Dashboard", lang)} />
          </div>
        </div>
        <div className="phase-strip" id="phasen">
          {phases.map((p) => (
            <div key={p.label} className="phase">
              <div className={`swatch ${p.cls}`} />
              <h4>{t(p.label, lang)}</h4>
              <p>{t(p.text, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="features" id="features">
        <div className="section-head">
          <div className="tag">{t("Alles in einer App", lang)}</div>
          <h2>{t("Vier Themen. Ein Rhythmus.", lang)}</h2>
          <p>
            {t(
              "Keine Zettelwirtschaft, keine fünf Apps nebeneinander – Rhythmus bündelt, was zusammengehört.",
              lang,
            )}
          </p>
        </div>
        <div className="feature-grid">
          {features.map((f) => (
            <div key={f.title} className={`feature ${f.cls}`}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{t(f.title, lang)}</h3>
              <p>{t(f.text, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="how" id="how">
        <div className="section-head">
          <div className="tag">{t("So einfach geht's", lang)}</div>
          <h2>{t("In 3 Schritten loslegen", lang)}</h2>
        </div>
        <div className="how-grid">
          {steps.map((s, i) => (
            <div key={s.title} className="how-step">
              <div className="how-visual">{s.icon}</div>
              <div className="how-num">{i + 1}</div>
              <h3>{t(s.title, lang)}</h3>
              <p>{t(s.text, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Der Kostenlos-Hinweis stand bisher nur in der Topbar - dort liest ihn
          niemand, und von der Startseite fuehrte kein Weg zum Wissensartikel,
          der ihn belegt. Bewusst ein <a> und kein <Link>: /wissen sind
          statische Seiten ausserhalb der App, ein <Link> wuerde den Router
          davorschalten und die App-Huelle statt des Artikels zeigen. */}
      <section className="free">
        <div className="section-head">
          <div className="tag">{t("Kostenlos", lang)}</div>
          <h2>{t("Kostenlos heißt hier kostenlos", lang)}</h2>
          <p>
            {t(
              "Keine Werbung, kein Abo, keine Premium-Stufe – und keine Funktion, die wir für später hinter einer Schranke zurückhalten.",
              lang,
            )}
          </p>
        </div>
        <a className="free-card" {...wissenLinkProps("/wissen/kostenlose-zyklus-app-ohne-werbung/")}>
          <h3>{t("Was eine „kostenlose“ Zyklus-App wirklich kostet", lang)}</h3>
          <p>
            {t(
              "Wie sich Gratis-Apps finanzieren, wie du das in fünf Minuten selbst prüfst – und wie wir es halten.",
              lang,
            )}
          </p>
          <span className="free-more">{t("Weiterlesen", lang)} →</span>
        </a>
      </section>

      {/* Entstehungsgeschichte. Steht bewusst direkt hinter dem
          Kostenlos-Abschnitt: dort fragt sich der Leser, warum die App nichts
          kostet, und hier steht die Antwort. Bewusst im "wir" wie alle
          Aussentexte, und ohne Namen oder Foto - Zyklusdaten sind ein Thema,
          bei dem Naehe zum Entwickler eher stoert. */}
      <section className="origin">
        <div className="section-head">
          <div className="tag">{t("Woher Rhythmus kommt", lang)}</div>
          <h2>{t("Angefangen hat es mit einer einzigen Nutzerin", lang)}</h2>
        </div>
        <div className="origin-text">
          <p>
            {t(
              "F\u00fcnf Apps nebeneinander: eine f\u00fcr den Zyklus, eine f\u00fcrs Training, eine f\u00fcrs Essen, dazu Notizen und ein Kalender. Keine wusste, was die andere anzeigt.",
              lang,
            )}
          </p>
          <p>
            {t(
              "Also haben wir eine gebaut, in der alles zusammenliegt. Benutzt wird sie seitdem jeden Tag, und was sich im Alltag nicht bew\u00e4hrt, fliegt wieder raus.",
              lang,
            )}
          </p>
          <p>
            {t(
              "Die Auswertung \u201eTraining nach Zyklusphase\u201c war zum Beispiel fertig und am selben Tag wieder gel\u00f6scht. Bei einem 28-Tage-Zyklus h\u00e4tte sie ein Muster angezeigt, das nur aus dem Kalender kommt.",
              lang,
            )}
          </p>
          <p>
            {t(
              "Verkaufen war nie der Plan. Deshalb gibt es keine Werbung, kein Abo und kein Konto.",
              lang,
            )}
          </p>
        </div>
      </section>

      <section className="phases">
        <div className="section-head">
          <div className="tag">{t("Die vier Zyklusphasen", lang)}</div>
          <h2>{t("Jede Phase braucht etwas anderes", lang)}</h2>
          <p>
            {t(
              "Jede Phase bringt andere Bedürfnisse mit – Rhythmus passt Training und Ernährung automatisch an.",
              lang,
            )}
          </p>
        </div>
        <div className="phase-grid">
          {phases.map((p) => (
            <div key={p.label} className="phase">
              <div className={`swatch ${p.cls}`} />
              <h4>{t(p.label, lang)}</h4>
              <p>{t(p.text, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta" id="cta">
        <h2>{t("Bereit für deinen Rhythmus?", lang)}</h2>
        <p>{t("Kostenlos starten – in unter 2 Minuten.", lang)}</p>

        <label className="consent">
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

        <button className="btn-primary" disabled={!consentGiven} onClick={onStart}>
          {t("Jetzt kostenlos starten", lang)}
        </button>
        <p style={{ marginTop: 18, marginBottom: 0, fontSize: 13 }}>
          {t("Ohne Konto – deine Daten bleiben lokal auf diesem Gerät.", lang)}
        </p>

        <div style={{ marginTop: 14 }}>
          <Link
            to="/uebernehmen"
            style={{ color: "#fff", textDecoration: "underline", fontSize: 13, fontWeight: 600 }}
          >
            {t("Schon ein Konto gehabt? Daten übernehmen", lang)}
          </Link>
        </div>

        <button
          onClick={() => fileInput.current?.click()}
          style={{
            marginTop: 14,
            background: "none",
            border: "none",
            color: "#fff",
            textDecoration: "underline",
            fontFamily: "inherit",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          {t("Schon eine Sicherung? Daten wiederherstellen", lang)}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            setRestoreError(false);
            if (file) handleRestore(file);
          }}
        />
        {restoreError && (
          <p style={{ marginTop: 10, marginBottom: 0, fontSize: 13, color: "#fff", fontWeight: 600 }}>
            {t("Datei konnte nicht gelesen werden.", lang)}
          </p>
        )}
      </section>

      <footer>
        <div className="footer-grid">
          <div className="footer-logo">
            <img src="/logo-mark.png" alt="" />
            <span>rhythmus</span>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>{t("Produkt", lang)}</h4>
              <button onClick={() => scrollTo("features")}>{t("Features", lang)}</button>
              <button onClick={() => scrollTo("how")}>{t("So funktioniert's", lang)}</button>
              <button onClick={() => scrollTo("phasen")}>{t("Zyklus", lang)}</button>
            </div>
            <div className="footer-col">
              <h4>{t("Hilfe", lang)}</h4>
              {/* Bewusst ein <a>: /wissen sind statische Seiten ausserhalb
                  der App. Ein <Link> wuerde den Router davorschalten. */}
              <a {...wissenLinkProps("/wissen/")}>{t("Wissen", lang)}</a>
              <a {...wissenLinkProps("/eisprung-berechnen/")}>{t("Eisprung-Rechner", lang)}</a>
              <a {...wissenLinkProps("/zyklus-app-ohne-konto/")}>{t("Ohne Konto", lang)}</a>
              <Link to="/hilfe">{t("Hilfe & FAQ", lang)}</Link>
              <a href="mailto:contact@rhythmus.app">{t("Kontakt", lang)}</a>
            </div>
            <div className="footer-col">
              <h4>{t("Rechtliches", lang)}</h4>
              <Link to="/datenschutz">{t("Datenschutzerklärung", lang)}</Link>
              <Link to="/impressum">{t("Impressum", lang)}</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} rhythmus. {t("Dein Zyklus. Dein Rhythmus.", lang)}
        </div>
      </footer>
    </div>
  );
}
