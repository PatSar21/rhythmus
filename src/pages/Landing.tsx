import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { applyBackup } from "../lib/backup";
import { useAppState } from "../context/AppState";
import { t } from "../lib/i18n";
import { externalLinkProps, wissenLinkProps } from "../lib/openExternal";
import { exodusUrl } from "../lib/exodus";
import { APP_STORE_URL, PLAY_URL } from "../lib/rate";
import type { Language } from "../lib/types";
import { Icon, type IconName } from "../components/icons";
import "./landing-redesign.css";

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

  // Linien-Icons wie in der App (Handoff v4) statt Emojis.
  const features: { cls: string; icon: IconName; title: string; text: string }[] = [
    { cls: "f-cycle", icon: "calendar", title: "Zyklus-Tracking", text: "Erkenne Muster, Phasen und Symptome auf einen Blick." },
    { cls: "f-nutrition", icon: "bowl", title: "Ernährung", text: "21 Rezeptideen pro Woche mit Foto und Einkaufsliste, auf dein Kalorienziel skaliert." },
    { cls: "f-sport", icon: "dumbbell", title: "Sport & Training", text: "Dein Wochenplan zum Abhaken, Übungen frei anpassbar." },
    { cls: "f-calendar", icon: "doc", title: "Zyklusbericht", text: "Zykluslängen, Symptome und Blutung als PDF für deinen Arzttermin." },
  ];

  const phases = [
    { cls: "p-mens", label: "Menstruation", text: "Die Schleimhaut wird abgestoßen" },
    { cls: "p-foll", label: "Follikelphase", text: "Östrogen steigt" },
    { cls: "p-ovul", label: "Ovulation", text: "LH löst den Eisprung aus" },
    { cls: "p-lute", label: "Lutealphase", text: "Progesteron steigt" },
  ];

  const steps: { icon: IconName; title: string; text: string }[] = [
    { icon: "sparkle", title: "Profil anlegen", text: "Ein paar Angaben zu deinem Zyklus – fertig in 2 Minuten." },
    { icon: "chart", title: "Muster entdecken", text: "Nach einigen Zyklen zeigt „Dein Muster“, was bei dir wiederkehrt." },
    { icon: "compass", title: "Sehen, was bekannt ist", text: "Zu jeder Zyklusphase, was die Forschung weiß – mit Quelle." },
  ];

  // Seit 1.8.0: die Stellen, an denen man unsere Aussagen selbst nachprüfen kann.
  const WEB = {
    wissen: { de: "/wissen/", en: "/en/knowledge/", es: "/es/conocimiento/" },
    mythen: { de: "/wissen/mythen-check/", en: "/en/knowledge/myth-check/", es: "/es/conocimiento/mitos/" },
    aenderungen: { de: "/wissen/aenderungen/", en: "/en/knowledge/changes/", es: "/es/conocimiento/cambios/" },
  };
  const pruefbar: { icon: IconName; title: string; text: string; href?: string }[] = [
    { icon: "check", title: "Mythen-Check", text: "31 verbreitete Behauptungen zu Zyklus, Training und Frauengesundheit, jede mit Urteil und Quelle.", href: WEB.mythen[lang] },
    { icon: "swap", title: "Was wir geändert haben", text: "Jede Änderung, die neue Studien oder eigene Prüfungen ausgelöst haben, mit Vorher, Jetzt und Begründung.", href: WEB.aenderungen[lang] },
    { icon: "doc", title: "Themen für deinen Arzttermin", text: "Der Zyklusbericht schlägt Themen und Fragen vor, die du ansprechen kannst. Rhythmus bewertet deine Gesundheit nicht und stellt keine Diagnose." },
    { icon: "lock", title: "Was die App über dich weiß", text: "Eine Seite in der App zeigt alles, was gespeichert ist, und jeden Netzwerkzugriff. Auf unseren Servern liegt nichts." },
  ];

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="lp lp-v2">
      <div className="topbar">
        {t("Dies ist ein unverkäufliches Liebhaberprojekt und komplett kostenfrei.", lang)}
      </div>

      <nav className={lang === "es" ? "nav-stacked" : undefined}>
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
              <a {...wissenLinkProps(WEB.wissen[lang])}>{t("Wissen", lang)}</a>
            </li>
            <li>
              <a {...wissenLinkProps("/eisprung-berechnen/")}>{t("Eisprung-Rechner", lang)}</a>
            </li>
            <li>
              <a {...wissenLinkProps("/periode-berechnen/")}>{t("Perioden-Rechner", lang)}</a>
            </li>
            <li>
              <a {...wissenLinkProps("/zyklus-app-ohne-konto/")}>{t("Ohne Konto", lang)}</a>
            </li>
            <li>
              <Link to="/hilfe">{t("Hilfe & FAQ", lang)}</Link>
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
        <div className="hero-badge">
          <img src="/logo-mark.png" alt="" style={{ width: 20, height: 20 }} /> {t("Dein Zyklus. Dein Rhythmus.", lang)}
        </div>
        <h1>
          {t("Dein Zyklus.", lang)}
          <br />
          <span className="grad">{t("Dein Rhythmus.", lang)}</span>
        </h1>
        <p>{t("Kalender, Ernährung, Sport und Zyklus an einem Ort: was über deinen Zyklus bekannt ist, und was deine eigenen Einträge zeigen.", lang)}</p>
        <div className="hero-ctas">
          <button className="btn-primary" onClick={() => scrollTo("cta")}>
            {t("Jetzt kostenlos starten", lang)}
          </button>
          <button className="btn-secondary" onClick={() => scrollTo("how")}>
            {t("So funktioniert's", lang)}
          </button>
        </div>
        {/* Seit dem 05.09.2026 im App Store, seit dem 28.09.2026 auch
            oeffentlich bei Google Play — vorher lief Android im geschlossenen
            Test, deshalb stand hier lange nur Apple.
            Bewusst kein Nachbau der offiziellen Store-Abzeichen: deren
            Gestaltung darf nur im Original verwendet werden, ein aehnlich
            aussehender Eigenbau verstiesse gegen die Markenrichtlinien von
            Apple und Google. */}
        <div className="storebar">
          <div className="store-btns">
            <a className="store-btn" {...externalLinkProps(APP_STORE_URL)}>
              {t("Jetzt im App Store laden", lang)}
              <span aria-hidden="true">→</span>
            </a>
            <a className="store-btn" {...externalLinkProps(PLAY_URL)}>
              <span className="store-new">{t("Neu", lang)}</span>
              {t("Jetzt bei Google Play laden", lang)}
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <p className="store-note">
            {t("Im Browser läuft Rhythmus ohne Installation auf jedem Gerät.", lang)}
          </p>
        </div>

        <div className="hero-visual">
          <div className="hero-visual-inner">
            <img src="/hero-dashboard.png" alt={t("Rhythmus Dashboard", lang)} width={780} height={1560} />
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
              <div className="feature-icon">
                <Icon name={f.icon} size={30} />
              </div>
              <h3>{t(f.title, lang)}</h3>
              <p>{t(f.text, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pruefbar" id="pruefbar">
        <div className="section-head">
          <div className="tag">{t("Nachprüfbar", lang)}</div>
          <h2>{t("Was wir sagen, kannst du prüfen", lang)}</h2>
          <p>{t("Jede Aussage in Rhythmus hat eine Quelle, jede Änderung eine Begründung. Hier kannst du das selbst nachsehen.", lang)}</p>
        </div>
        <a className="exodus-zeile" {...externalLinkProps(exodusUrl(lang))}>
          <Icon name="check" size={18} />
          <span>{t("Unabhängig geprüft: 0 Tracker laut Exodus Privacy", lang)}</span>
          <span className="free-more">{t("Bericht ansehen", lang)} →</span>
        </a>
        <div className="pruef-grid">
          {pruefbar.map((p) => {
            const inhalt = (
              <>
                <div className="pruef-icon">
                  <Icon name={p.icon} size={22} />
                </div>
                <h3>{t(p.title, lang)}</h3>
                <p>{t(p.text, lang)}</p>
                {p.href && <span className="free-more">{t("Ansehen", lang)} →</span>}
              </>
            );
            return p.href ? (
              <a key={p.title} className="free-card pruef-karte" {...wissenLinkProps(p.href)}>
                {inhalt}
              </a>
            ) : (
              <div key={p.title} className="free-card pruef-karte">
                {inhalt}
              </div>
            );
          })}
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
              <div className="how-visual">
                <Icon name={s.icon} size={56} strokeWidth={1.6} />
              </div>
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
          {/* Vorher: "Jede Phase braucht etwas anderes – Rhythmus passt Training
              und Ernaehrung automatisch an." Das widerspricht der App seit 1.6.0
              (beschreiben statt anweisen). */}
          <h2>{t("Was in jeder Phase passiert", lang)}</h2>
          <p>
            {t(
              "Zu jeder Phase zeigt Rhythmus, was die Forschung weiß, mit Quelle. Deinen Trainingsplan legst du selbst fest.",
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

        <button className="btn-primary" disabled={!consentGiven} onClick={onStart}>
          {t("Jetzt kostenlos starten", lang)}
        </button>
        <p style={{ marginTop: 18, marginBottom: 0, fontSize: "0.8125rem" }}>
          {t("Ohne Konto – deine Daten bleiben lokal auf diesem Gerät.", lang)}
        </p>

        <button
          onClick={() => fileInput.current?.click()}
          style={{
            marginTop: 14,
            background: "none",
            border: "none",
            color: "#fff",
            textDecoration: "underline",
            fontFamily: "inherit",
            fontSize: "0.8125rem",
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
          <p style={{ marginTop: 10, marginBottom: 0, fontSize: "0.8125rem", color: "#fff", fontWeight: 600 }}>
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
              <a {...wissenLinkProps(WEB.wissen[lang])}>{t("Wissen", lang)}</a>
              <a {...wissenLinkProps("/eisprung-berechnen/")}>{t("Eisprung-Rechner", lang)}</a>
              <a {...wissenLinkProps("/periode-berechnen/")}>{t("Perioden-Rechner", lang)}</a>
              <a {...wissenLinkProps("/zyklus-app-ohne-konto/")}>{t("Ohne Konto", lang)}</a>
              <a {...wissenLinkProps("/presse/")}>{t("Presse", lang)}</a>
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
          <br />
          {t("Rhythmus wurde mit Unterstützung von künstlicher Intelligenz entwickelt.", lang)}
        </div>
      </footer>
    </div>
  );
}
