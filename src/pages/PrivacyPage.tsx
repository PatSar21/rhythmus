import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SubPage } from "../components/AppScreen";

const LINK = { color: "var(--purple-text)", textDecoration: "underline" };

function Abschnitt({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <section className="card">
      <h2 className="sec" style={{ fontSize: "0.9375rem" }}>{titel}</h2>
      {children}
    </section>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-sm text-ink-soft">{children}</p>;
}

export default function PrivacyPage() {
  return (
    <SubPage backTo="/" backLabel="← Zurück" title="Datenschutzerklärung" subtitle="Stand: 22.10.2026">
      <Abschnitt titel="1. Verantwortlicher">
        <P>
          Patrick Sarpen
          <br />
          Sülzhaynerstr. 5-9
          <br />
          12059 Berlin
          <br />
          E-Mail:{" "}
          <a href="mailto:contact@rhythmus.app" style={LINK}>
            contact@rhythmus.app
          </a>
        </P>
        <P>
          Vollständige Anbieterangaben stehen im{" "}
          <Link to="/impressum" style={LINK}>
            Impressum
          </Link>
          .
        </P>
      </Abschnitt>

      <Abschnitt titel="2. Überblick">
        <P>
          Rhythmus ist ein kostenloses, privates Angebot zur Zyklus-, Ernährungs- und Trainingsbegleitung. Diese
          Erklärung gilt für die Web-App unter rhythmus.app sowie für die Apps für iOS und Android. Rhythmus
          funktioniert ohne Registrierung und ohne Nutzerkonto. Alles, was du in der App eingibst, bleibt auf deinem
          Gerät, solange du es nicht selbst über einen Link teilst (Abschnitt 3) oder ein Experiment-Ergebnis
          beiträgst (Abschnitt 4a). Diese Erklärung beschreibt, welche personenbezogenen Daten trotzdem anfallen und wie damit umgegangen
          wird.
        </P>
      </Abschnitt>

      <Abschnitt titel="3. Daten, die nur auf deinem Gerät gespeichert werden">
        <P>Folgende Daten werden ausschließlich lokal auf deinem Gerät gespeichert:</P>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>
            <strong className="text-ink">Profildaten</strong>: Name, Lebensphase, letzter Periodenbeginn, Zykluslänge,
            Ernährungsform, Gewicht, Zielgewicht, Größe, Alter, Sprache, Trainingstage und -intensität
          </li>
          <li>
            <strong className="text-ink">Zyklusdaten</strong>: geloggte Periodenzeiträume (Start- und Enddatum)
          </li>
          <li>
            <strong className="text-ink">Gesundheits- und Trainingsdaten</strong>: Symptome, tägliche
            Energie-Check-ins, geloggte Trainingssätze, Supplement-Einnahmen
          </li>
          <li>
            <strong className="text-ink">Selbst angelegte Inhalte</strong>: eigene Rezepte, eigene Supplemente,
            Einkaufslisten-Einträge
          </li>
          <li>
            <strong className="text-ink">Einstellungen</strong>: z. B. Farbschema, Erinnerungen und ob die Einführung
            bereits angezeigt wurde
          </li>
        </ul>
        <P>
          Diese Daten entstehen nur durch deine eigene Eingabe. Sie werden nicht an den Anbieter oder an Dritte
          übertragen; der Anbieter hat keinen Zugriff darauf. Es gibt kein Nutzerkonto, keine Anmeldung, keine
          Datenbank mit Nutzerdaten, kein Tracking, keine Analyse-Software und keine Werbung.
        </P>
        <P>
          In der Web-App liegen die Daten im lokalen Speicher deines Browsers. Damit die Web-App auch offline
          funktioniert, speichert dein Browser zusätzlich die Programmdateien; darin sind keine persönlichen Eingaben
          enthalten.
        </P>
        <P>
          In den Apps für iOS und Android liegen die Daten im Speicher der App. Zusätzlich legt die App regelmäßig
          eine Sicherungsdatei im eigenen App-Ordner auf deinem Gerät an. Dieser Ordner ist Teil der Gerätesicherung
          von iOS bzw. Android. Wenn du die Gerätesicherung (z. B. iCloud-Backup oder Google-Sicherung) nutzt, wird
          die Sicherungsdatei darin von Apple bzw. Google gespeichert – auf Grundlage deiner Vereinbarung mit diesen
          Anbietern, ohne Beteiligung des Anbieters von Rhythmus. Erinnerungen werden als lokale Benachrichtigungen
          auf deinem Gerät geplant, ohne Server.
        </P>
        <P>
          <strong className="text-ink">Teilen mit einer anderen Person:</strong> Unter „Zyklus“ kannst du einen Link
          erstellen, der ausgewählte Angaben enthält (Zyklustag, Phase und erwartete Periode, auf Wunsch Energie,
          Symptome und Vorname eines Tages). Die Angaben stehen im Link selbst, im Teil hinter dem Zeichen „#“. Dieser
          Teil wird beim Aufruf nicht an einen Server übertragen und taucht deshalb auch in den Server-Logdaten
          (Abschnitt 4) nicht auf; dort erscheint nur der Aufruf der Seite „/partner“. Der Anbieter speichert die
          geteilten Angaben nicht. Wem du den Link schickst und über welchen Dienst, entscheidest du; der Dienst und
          die Empfängerin bzw. der Empfänger können die Angaben im Link sehen. Ein verschickter Link lässt sich nicht
          zurückholen. Nach dem gewählten Ablaufdatum zeigt die Seite die Angaben nicht mehr an.
        </P>
        <P>
          <strong className="text-ink">Rechtsgrundlage:</strong> Das Speichern auf deinem Gerät ist technisch
          erforderlich, damit die App die von dir gewünschte Funktion erbringen kann (§ 25 Abs. 2 Nr. 2 TDDDG).
          Zyklus-, Symptom- und andere Gesundheitsangaben gehören zu den besonderen Kategorien personenbezogener Daten
          nach Art. 9 DSGVO. Soweit hierin eine Verarbeitung durch den Anbieter liegt, erfolgt sie auf Grundlage
          deiner ausdrücklichen Einwilligung (Art. 6 Abs. 1 lit. a, Art. 9 Abs. 2 lit. a DSGVO), die du vor der
          ersten Nutzung bestätigst. Du kannst sie jederzeit widerrufen, indem du deine Daten löschst (siehe
          Abschnitt 7).
        </P>
      </Abschnitt>

      <Abschnitt titel="4. Hosting der Web-App und Server-Logdaten">
        <P>
          Die Web-App und die Website rhythmus.app werden bei Netlify, Inc. (USA) gehostet. Beim Aufruf liefert
          Netlify nur die Programmdateien aus. Dabei verarbeitet Netlify technisch bedingt Zugriffsdaten, insbesondere
          IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Datei, Browsertyp, Betriebssystem und
          Referrer-URL. Diese Daten werden nicht mit deinen Eingaben in der App zusammengeführt, denn diese liegen nur
          auf deinem Gerät.
        </P>
        <P>
          <strong className="text-ink">Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte
          Interesse liegt in der sicheren und fehlerfreien Bereitstellung der App.
        </P>
        <P>
          Mit Netlify besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO. Er ist Teil von Netlifys
          Nutzungsbedingungen (Netlify Data Processing Agreement). Da Netlify seinen Sitz in den USA hat, können
          Zugriffsdaten in die USA übermittelt werden. Netlify ist nach dem EU-US Data Privacy Framework
          zertifiziert. Die Übermittlung stützt sich deshalb auf den Angemessenheitsbeschluss der EU-Kommission
          (Art. 45 DSGVO). Fällt dieser weg, gelten laut Vertrag die EU-Standardvertragsklauseln (Art. 46 Abs. 2
          lit. c DSGVO). Wie lange Netlify die Logdaten aufbewahrt, legt Netlify nicht als feste Frist offen. Der
          Anbieter von Rhythmus wertet sie nicht aus und speichert sie nicht gesondert.
        </P>
        <P>
          <strong className="text-ink">Kurz gesagt, was unter diesen Abschnitt fällt:</strong> Jeder Abruf von
          rhythmus.app, also die Web-App, die Website und die Wissensartikel, auch wenn du sie aus der iOS- oder
          Android-App heraus im Browser öffnest. Netlify sieht dabei technisch bedingt deine IP-Adresse, Zeitpunkt,
          aufgerufene Datei, Browser, Betriebssystem und Referrer. Das gilt nicht für Eingaben in der App, die
          bleiben auf deinem Gerät. Nicht darunter fällt die native App im normalen Gebrauch ohne Aufruf eines
          Wissensartikels; dort gibt es keinen Abruf bei Netlify.
        </P>
      </Abschnitt>

      <Abschnitt titel="4a. Experiment des Monats (freiwillig)">
        <P>
          Unter „Eigene Experimente“ kannst du beim Experiment des Monats mitmachen. Die Auswertung läuft wie bei
          jedem Experiment nur auf deinem Gerät. Erst wenn du am Ende ausdrücklich „Anonym beitragen“ antippst,
          schickt die App eine einzige Angabe an rhythmus.app: welches Experiment es war und ob sich bei dir ein
          Unterschied gezeigt hat („ja“, „nein“ oder „zu wenige Einträge“). Es werden keine Einträge, keine
          Datumsangaben, keine Kennung und keine Profildaten übertragen.
        </P>
        <P>
          Gespeichert wird je Abgabe nur dieser eine Wert, ohne Zeitpunkt und ohne IP-Adresse, bei Netlify (Netlify
          Blobs, Speicherort Frankfurt am Main). Beim Abruf selbst verarbeitet Netlify technisch bedingt die
          Zugriffsdaten aus Abschnitt 4; zum Schutz vor massenhaften Abgaben zählt Netlify Abrufe kurzzeitig je
          IP-Adresse, ohne dass der Anbieter diese erhält. Die gespeicherte Angabe lässt sich keiner Person zuordnen,
          auch nicht vom Anbieter, und kann deshalb nachträglich weder herausgegeben noch einzeln gelöscht werden.
          „Gesamtbild ansehen“ ruft nur die Summe ab, angezeigt erst ab 30 Abgaben. Dieselbe Summe veröffentlicht der
          Anbieter nach Ende eines Experiments auf rhythmus.app unter „Monats-Experimente“, ebenfalls erst ab 30 Abgaben. Der Anbieter
          kann über einen geschützten Zugang dieselbe Zählung auch darunter einsehen, etwa um zu sehen, ob ein
          Experiment überhaupt angenommen wird; weitere Daten liegen auch dort nicht vor. Die Einträge werden spätestens
          zwei Jahre nach Ende des jeweiligen Experiments gelöscht.
        </P>
        <P>
          <strong className="text-ink">Rechtsgrundlage:</strong> deine Einwilligung durch das Antippen von „Anonym
          beitragen“ (Art. 6 Abs. 1 lit. a DSGVO). Ohne diesen Schritt findet keine Übertragung statt.
        </P>
      </Abschnitt>

      <Abschnitt titel="5. Apps für iOS und Android">
        <P>
          Die Apps werden über den Apple App Store und Google Play bereitgestellt. Für Download, Installation,
          Updates und Bewertungen gelten die Datenschutzbestimmungen von Apple bzw. Google; der Anbieter von Rhythmus
          hat darauf keinen Einfluss und erhält von dort keine personenbezogenen Daten über dich. Die App fragt beim
          Store ab, ob eine neue Version verfügbar ist, und kann dich um eine Bewertung bitten. Beides läuft über die
          Schnittstellen von Apple bzw. Google.
        </P>
        <P>
          Die Programmdateien sind in der App enthalten; beim normalen Gebrauch baut die App keine Verbindung zu
          Servern des Anbieters auf. Ausnahmen sind nur die beiden Knöpfe beim Experiment des Monats (Abschnitt 4a)
          und Wissensartikel, die du im Browser öffnest. Links auf externe Seiten öffnen sich erst, wenn du sie antippst.
        </P>
        <P>
          Ausnahme: Die Wissensartikel öffnen sich aus der App heraus im Browser auf rhythmus.app. Damit ruft dein
          Gerät die Seite bei Netlify ab, und es gilt Abschnitt 4. Die Artikel werden dort immer in der aktuellen
          Fassung gelesen.
        </P>
      </Abschnitt>

      <Abschnitt titel="6. Kontakt per E-Mail">
        <P>
          Wenn du an contact@rhythmus.app schreibst, werden deine E-Mail-Adresse und der Inhalt deiner Nachricht
          verarbeitet, um deine Anfrage zu beantworten. Das Postfach wird bei der IONOS SE, Montabaur, betrieben.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; das berechtigte Interesse liegt in der Beantwortung deiner
          Anfrage. Nachrichten werden gelöscht, sobald die Anfrage erledigt ist, sofern keine gesetzlichen
          Aufbewahrungspflichten entgegenstehen. Bitte schicke keine Gesundheitsdaten, die für deine Anfrage nicht
          nötig sind.
        </P>
      </Abschnitt>

      <Abschnitt titel="7. Speicherdauer und Löschung deiner App-Daten">
        <P>
          Deine Eingaben bleiben auf deinem Gerät, bis du sie löschst. Du kannst jederzeit alle Daten über
          Einstellungen → Alle Daten löschen entfernen. In der Web-App werden sie auch gelöscht, wenn du die
          Websitedaten von rhythmus.app in deinem Browser löschst; in den Apps, wenn du die App deinstallierst.
          Sicherungen, die du selbst heruntergeladen hast oder die in deiner Gerätesicherung enthalten sind, löschst
          du dort.
        </P>
        <P>
          Da deine Daten nur auf deinem Gerät liegen, sind sie auf einem anderen Gerät nur über eine Sicherung
          verfügbar. Eine Löschung durch den Anbieter ist weder nötig noch möglich, weil ihm diese Daten nicht
          vorliegen.
        </P>
      </Abschnitt>

      <Abschnitt titel="8. Deine Rechte">
        <P>Soweit personenbezogene Daten von dir verarbeitet werden, etwa bei einer E-Mail-Anfrage, hast du das Recht auf:</P>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft">
          <li>Auskunft (Art. 15 DSGVO)</li>
          <li>Berichtigung (Art. 16 DSGVO)</li>
          <li>Löschung (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerspruch gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Art. 21 DSGVO)</li>
          <li>Widerruf erteilter Einwilligungen mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
        </ul>
        <P>
          Deine App-Daten kannst du jederzeit selbst einsehen, ändern, als Datei sichern (Einstellungen → Sicherung
          herunterladen) und löschen.
        </P>
        <P>
          Du hast außerdem das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren, z. B. bei der
          Berliner Beauftragten für Datenschutz und Informationsfreiheit.
        </P>
      </Abschnitt>

      <Abschnitt titel="9. Keine automatisierte Entscheidungsfindung">
        <P>
          Es findet keine automatisierte Entscheidungsfindung und kein Profiling im Sinne von Art. 22 DSGVO statt.
          Angaben zu Ernährung, Training und Supplementen entstehen auf deinem Gerät aus deinen eigenen Eingaben
          und festen Regeln.
        </P>
      </Abschnitt>

      <Abschnitt titel="10. Änderungen dieser Erklärung">
        <P>
          Diese Datenschutzerklärung wird angepasst, wenn sich die App oder die Rechtslage ändert. Die jeweils
          aktuelle Fassung ist in der App abrufbar.
        </P>
      </Abschnitt>
    </SubPage>
  );
}
