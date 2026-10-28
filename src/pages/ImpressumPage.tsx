import { Link } from "react-router-dom";
import { SubPage } from "../components/AppScreen";

/**
 * Impressum nach § 5 DDG. Bewusst nur auf Deutsch – rechtlich verbindliche
 * Angaben sollen eine maßgebliche Sprachfassung haben; dieselbe Entscheidung
 * gilt für die Datenschutzerklärung.
 *
 * Die Anschrift muss mit der in der Datenschutzerklärung (Abschnitt 1) und den
 * Store-Einträgen übereinstimmen – wer hier etwas ändert, muss dort nachziehen.
 */
export default function ImpressumPage() {
  const link = { color: "var(--purple-text)", textDecoration: "underline" };

  return (
    <SubPage backTo="/" backLabel="← Zurück" title="Impressum" subtitle="Stand: 24.09.2026">

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Angaben gemäß § 5 DDG</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Patrick Sarpen
          <br />
          Sülzhaynerstr. 5-9
          <br />
          12059 Berlin
          <br />
          Deutschland
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Kontakt</h2>
        <p className="mt-2 text-sm text-ink-soft">
          E-Mail:{" "}
          <a href="mailto:contact@rhythmus.app" style={link}>
            contact@rhythmus.app
          </a>
          <br />
          Web:{" "}
          <a href="https://rhythmus.app" style={link}>
            rhythmus.app
          </a>
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          Wir beantworten Anfragen ausschließlich per E-Mail. Eine Telefonnummer halten wir nicht vor.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p className="mt-2 text-sm text-ink-soft">Patrick Sarpen, Anschrift wie oben.</p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Art des Angebots</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Rhythmus ist ein kostenloses, werbefreies Projekt. Es gibt keine Bezahlfunktion, kein Abonnement und keine
          In-App-Käufe. Ein Handelsregistereintrag und eine Umsatzsteuer-Identifikationsnummer bestehen nicht.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Verbraucherstreitbeilegung</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
          Verbraucherschlichtungsstelle teilzunehmen. Die Online-Streitbeilegungsplattform der Europäischen Kommission
          wurde zum 20. Juli 2025 eingestellt; ein Verweis darauf entfällt deshalb.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Haftung für Inhalte und Links</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Die Inhalte dieser App erstellen wir mit Sorgfalt, können aber keine Gewähr für Richtigkeit, Vollständigkeit
          und Aktualität übernehmen. Für Inhalte externer Seiten, auf die wir verlinken – etwa die in der Hilfe
          genannten Studien und Leitlinien –, ist ausschließlich deren jeweiliger Anbieter verantwortlich. Zum
          Zeitpunkt der Verlinkung waren dort keine Rechtsverstöße erkennbar; werden uns welche bekannt, entfernen wir
          den Link.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Urheberrecht</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Texte, Grafiken und Logo dieser App sind urheberrechtlich geschützt. Für den privaten Gebrauch darfst du sie
          selbstverständlich nutzen; eine Weiterverbreitung oder Bearbeitung braucht unsere Zustimmung.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Kein Ersatz für ärztlichen Rat</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Rhythmus ist kein Medizinprodukt und stellt keine Diagnosen. Alle Angaben zu Training, Ernährung und
          Supplementen sind allgemeine Informationen und ersetzen keine ärztliche oder therapeutische Beratung. Bei
          Beschwerden, ausbleibender Periode, in der Schwangerschaft oder bei bestehenden Erkrankungen wende dich
          bitte an eine Ärztin oder einen Arzt.
        </p>
      </section>

      <section className="card">
        <h2 className="sec" style={{ fontSize: "0.9375rem" }}>Datenschutz</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Wie wir mit deinen Daten umgehen – kurz gesagt: Sie bleiben auf deinem Gerät – steht in der{" "}
          <Link to="/datenschutz" style={link}>
            Datenschutzerklärung
          </Link>
          .
        </p>
      </section>
    </SubPage>
  );
}
