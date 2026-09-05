import { Link } from "react-router-dom";
import { SubPage } from "../components/AppScreen";

export default function PrivacyPage() {
  return (
    <SubPage backTo="/" backLabel="← Zurück" title="Datenschutzerklärung" subtitle="Stand: 17.07.2026">

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>1. Verantwortlicher</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Patrick Sarpen
          <br />
          Sülzhaynerstr. 5-9
          <br />
          12059 Berlin
          <br />
          E-Mail:{" "}
          <a href="mailto:contact@rhythmus.app" style={{ color: "var(--purple)" }}>
            contact@rhythmus.app
          </a>
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          Vollständige Anbieterangaben stehen im{" "}
          <Link to="/impressum" style={{ color: "var(--purple)" }}>
            Impressum
          </Link>
          .
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>2. Überblick</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Rhythmus ist eine kostenlose Web-App zur Zyklus-, Ernährungs- und Trainingsbegleitung. Diese Erklärung
          beschreibt, welche personenbezogenen Daten bei der Nutzung verarbeitet werden.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>3. Welche Daten wir verarbeiten</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Bei der Nutzung werden folgende Daten ausschließlich lokal in deinem Browser gespeichert:
        </p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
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
          Diese Daten werden ausschließlich durch deine aktive Eingabe in der App erzeugt und verlassen dein Gerät
          nicht. Es gibt kein Nutzerkonto, keine Übertragung an einen Server, kein Tracking, keine Analyse-Software
          und keinen Werbe-Cookie-Einsatz.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>4. Rechtsgrundlage</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Die Verarbeitung erfolgt auf Grundlage deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) sowie zur Erfüllung
          des Nutzungsvertrags (Art. 6 Abs. 1 lit. b DSGVO). Zyklus- und Gesundheitsdaten sind besondere Kategorien
          personenbezogener Daten nach Art. 9 DSGVO; ihre Verarbeitung stützt sich auf deine ausdrückliche Einwilligung
          (Art. 9 Abs. 2 lit. a DSGVO), die du vor der ersten Nutzung bestätigst und durch Eingabe dieser Daten
          erteilst. Du kannst diese Einwilligung jederzeit widerrufen, indem du in den Einstellungen alle Daten
          löschst.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>5. Speicherort und Hosting</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Alle deine Eingaben werden ausschließlich im lokalen Speicher (localStorage) deines Browsers abgelegt. Es
          gibt keine Datenbank und keinen Server, an den diese Daten übertragen werden — entsprechend besteht auch
          keine Auftragsverarbeitung und keine Übermittlung in Drittländer. Beim Aufruf der App werden lediglich die
          Programmdateien vom Hosting-Anbieter ausgeliefert; dabei fallen technisch bedingt Server-Logdaten wie deine
          IP-Adresse an, die nicht mit deinen Zyklus- oder Gesundheitsdaten zusammengeführt werden.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>6. Kein Konto, keine Anmeldung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Rhythmus benötigt weder Registrierung noch Anmeldung. Es werden keine Zugangsdaten erhoben und keine Daten
          an Anmeldedienste Dritter übermittelt. Da deine Daten nur auf diesem Gerät liegen, sind sie in einem anderen
          Browser oder auf einem anderen Gerät nicht verfügbar — und gehen verloren, wenn du die Browserdaten dieser
          Seite löschst.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>7. Speicherdauer und Löschung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Deine Daten bleiben so lange auf deinem Gerät gespeichert, bis du sie löschst. Du kannst sämtliche Daten
          jederzeit selbst über Einstellungen → Alle Daten löschen entfernen; ebenso werden sie gelöscht, wenn du die
          Browserdaten dieser Seite leerst. Eine Löschung durch uns ist weder nötig noch möglich, da uns die Daten
          nicht vorliegen.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>8. Deine Rechte</h2>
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

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>9. Keine automatisierte Entscheidungsfindung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Es findet keine automatisierte Entscheidungsfindung oder Profilbildung im Sinne von Art. 22 DSGVO statt.
          Empfehlungen zu Ernährung, Training und Supplements innerhalb der App basieren auf von dir eingegebenen
          Werten und festen Regeln, nicht auf einer automatisierten Bewertung deiner Person mit Rechtswirkung.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: 15 }}>10. Änderungen dieser Erklärung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Diese Datenschutzerklärung kann bei Weiterentwicklung der App angepasst werden. Die jeweils aktuelle Fassung
          ist in der App abrufbar.
        </p>
      </section>
    </SubPage>
  );
}
