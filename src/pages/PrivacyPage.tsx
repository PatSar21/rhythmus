import { Link } from "react-router-dom";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-md px-5 pb-16 pt-12 text-ink">
      <Link to="/" className="text-sm text-ink-soft">
        ← Zurück
      </Link>
      <h1 className="mt-4 font-serif text-3xl">Datenschutzerklärung — Rhythmus</h1>
      <p className="mt-1 text-xs text-ink-soft">Stand: 17.07.2026</p>

      <section className="mt-8">
        <h2 className="font-serif text-xl">1. Verantwortlicher</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Patrick Sarpen
          <br />
          Sülzhaynerstr. 9-10
          <br />
          12059 Berlin
          <br />
          E-Mail: [wird ergänzt]
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">2. Überblick</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Rhythmus ist eine kostenlose Web-App zur Zyklus-, Ernährungs- und Trainingsbegleitung. Diese Erklärung
          beschreibt, welche personenbezogenen Daten bei der Nutzung verarbeitet werden.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">3. Welche Daten wir verarbeiten</h2>
        <p className="mt-2 text-sm text-ink-soft">Bei der Registrierung und Nutzung werden folgende Daten gespeichert:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>
            <strong className="text-ink">Kontodaten</strong>: E-Mail-Adresse, verschlüsseltes Passwort (bzw. bei
            Google-Anmeldung: Name und E-Mail-Adresse aus deinem Google-Konto)
          </li>
          <li>
            <strong className="text-ink">Profildaten</strong>: Name, Lebensphase, letzter Periodenbeginn,
            Zykluslänge, Ernährungsform, Gewicht, Zielgewicht, Größe, Alter, Sprache, Trainingstage/-intensität
          </li>
          <li>
            <strong className="text-ink">Zyklusdaten</strong>: geloggte Periodenzeiträume (Start-/Enddatum)
          </li>
          <li>
            <strong className="text-ink">Gesundheits- und Trainingsdaten</strong>: tägliche Energie-Check-ins,
            geloggte Trainingssätze
          </li>
          <li>
            <strong className="text-ink">Selbst angelegte Inhalte</strong>: eigene Rezepte, Einkaufslisten-Einträge
          </li>
        </ul>
        <p className="mt-2 text-sm text-ink-soft">
          Diese Daten werden ausschließlich durch deine aktive Eingabe in der App erzeugt. Es findet kein Tracking,
          keine Analyse-Software und kein Werbe-Cookie-Einsatz statt.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">4. Rechtsgrundlage</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Die Verarbeitung erfolgt auf Grundlage deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) sowie zur Erfüllung
          des Nutzungsvertrags (Art. 6 Abs. 1 lit. b DSGVO). Zyklus- und Gesundheitsdaten sind besondere Kategorien
          personenbezogener Daten nach Art. 9 DSGVO; ihre Verarbeitung stützt sich auf deine ausdrückliche Einwilligung
          (Art. 9 Abs. 2 lit. a DSGVO), die du durch Anlage eines Kontos und Eingabe dieser Daten erteilst. Du kannst
          diese Einwilligung jederzeit durch Löschung deines Kontos widerrufen.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">5. Hosting und Auftragsverarbeitung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Alle Daten werden bei Supabase (Datenbank- und Authentifizierungsdienst) in der EU-Region Paris (eu-west-3)
          gespeichert und verarbeitet. Mit dem Anbieter besteht ein Auftragsverarbeitungsvertrag nach Art. 28 DSGVO. Es
          findet keine Datenübermittlung in Drittländer außerhalb der EU statt, soweit nicht in Abschnitt 6
          beschrieben.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">6. Anmeldung mit Google</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Wenn du dich mit deinem Google-Konto anmeldest, übermittelt Google Inc./Google Ireland Ltd. Name und
          E-Mail-Adresse an unsere Anwendung. Es gelten zusätzlich die Datenschutzbestimmungen von Google
          (policies.google.com/privacy). Die Nutzung der Google-Anmeldung ist optional — du kannst dich alternativ mit
          E-Mail und Passwort registrieren.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">7. Speicherdauer und Löschung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Deine Daten werden gespeichert, solange dein Konto besteht. Du kannst dein Konto und alle zugehörigen Daten
          jederzeit selbst über Einstellungen → Konto löschen entfernen, oder uns kontaktieren (siehe Abschnitt 1).
          Nach Löschung werden die Daten unverzüglich aus der Datenbank entfernt.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">8. Deine Rechte</h2>
        <p className="mt-2 text-sm text-ink-soft">Du hast das Recht auf:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft">
          <li>Auskunft über die zu deiner Person gespeicherten Daten (Art. 15 DSGVO)</li>
          <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
          <li>Löschung deiner Daten (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerruf erteilter Einwilligungen mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
          <li>
            Beschwerde bei einer Datenschutzaufsichtsbehörde, z. B. der Berliner Beauftragten für Datenschutz und
            Informationsfreiheit
          </li>
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">9. Keine automatisierte Entscheidungsfindung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Es findet keine automatisierte Entscheidungsfindung oder Profilbildung im Sinne von Art. 22 DSGVO statt.
          Empfehlungen zu Ernährung, Training und Supplements innerhalb der App basieren auf von dir eingegebenen
          Werten und festen Regeln, nicht auf einer automatisierten Bewertung deiner Person mit Rechtswirkung.
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-xl">10. Änderungen dieser Erklärung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Diese Datenschutzerklärung kann bei Weiterentwicklung der App angepasst werden. Die jeweils aktuelle Fassung
          ist in der App abrufbar.
        </p>
      </section>
    </div>
  );
}
