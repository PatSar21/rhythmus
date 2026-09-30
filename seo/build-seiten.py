#!/usr/bin/env python3
"""Baut die zwei Landeseiten ausserhalb des Wissensbereichs.

Aufruf:  python3 seo/build-seiten.py
Ergebnis: public/zyklus-app-ohne-konto/index.html
          public/eisprung-berechnen/index.html

Warum diese beiden und warum nicht unter /wissen: Sie bedienen eine andere
Absicht als ein Artikel.

  * `/zyklus-app-ohne-konto/` beantwortet die Produktsuche mit Bedingung.
    Googles Autovervollstaendigung zu "zyklus app ohne" liefert: ohne Abo, ohne
    Registrierung, ohne Datenweitergabe, ohne Werbung, ohne Tracking. Das ist
    woertlich die Beschreibung dieser App -- hier gewinnen wir nicht ueber
    Autoritaet, sondern weil wir die Antwort sind.

  * `/eisprung-berechnen/` bedient Werkzeugabsicht. Haeufigste
    Vervollstaendigung zu "eisprung" ist "eisprungrechner": Die Leute wollen
    rechnen, nicht lesen. Die Rechnung steckt ohnehin in der App.

Gestaltung, Huelle und Hilfsfunktionen kommen aus `build-wissen.py` -- bewusst
importiert statt kopiert, damit ein Umbau am Design beide Seiten mitnimmt.

Damit beide erreichbar bleiben, muessen ihre Pfade in `vite.config.ts` in
`navigateFallbackDenylist` und `globIgnores` stehen (beides gesetzt) und in
`public/_redirects` vor der SPA-Regel. Sonst liefert die App-Huelle sie aus.
"""
import importlib.util
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
PUBLIC = HERE.parent / "public"
SITE = "https://rhythmus.app"

_spec = importlib.util.spec_from_file_location("build_wissen", HERE / "build-wissen.py")
W = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(W)


# ------------------------------------------------- Seite 1: ohne Konto ------
# Jede Aussage hier ist gegen den Code und die Datenschutzerklaerung geprueft.
# Bei einer Seite, deren ganzer Zweck "wir haben nichts davon" ist, waere eine
# einzige unsaubere Behauptung teurer als der gesamte Zugewinn.

OHNE_KONTO_BODY = [
    ("h2", "Ohne Registrierung"),
    ("p", "Du tippst auf „Los geht’s“ und bist drin. Keine E-Mail, kein Passwort, keine "
          "Bestätigungsmail, kein „Weiter mit Google“. Es gibt schlicht kein Konto – und damit "
          "auch keine Kennung, unter der sich deine Einträge irgendwo mit deinem Namen "
          "zusammenführen ließen."),
    ("h2", "Ohne Abo, ohne Bezahlschranke"),
    ("p", "Alles ist freigeschaltet. Es gibt keine Premium-Stufe, keine Testphase, die in ein "
          "Jahresabo läuft, und keine Funktion, die wir für eine spätere Bezahlfassung "
          "zurückhalten. Auch nicht die Auswertungen, die Datensicherung oder das "
          "Symptomtagebuch – genau das, was anderswo hinter dem Schloss liegt."),
    ("h2", "Ohne Werbung, ohne Tracking"),
    ("p", "Keine Anzeigen, keine Analyse-Software, keine Zählpixel. Die App lädt zur Laufzeit "
          "nichts von fremden Servern nach – selbst die Schriften liefern wir mit, statt sie "
          "von Google Fonts zu holen. Das ist nachprüfbar: Schalte das Gerät in den Flugmodus. "
          "Rhythmus läuft weiter."),
    ("p", 'Unabhängig bestätigt: Exodus Privacy hat die Android-App untersucht und '
          '<a href="https://reports.exodus-privacy.eu.org/de/reports/de.arhythmus.app/latest/" '
          'rel="noopener">0 Tracker</a> gefunden.'),
    ("h2", "Ohne Datenweitergabe"),
    ("p", "Deine Einträge liegen im lokalen Speicher deines Browsers beziehungsweise deines "
          "Geräts. Sie werden nicht an einen Server übertragen, weil es keinen gibt: Wir "
          "betreiben keine Datenbank für Nutzerinnendaten. Was wir nicht haben, können wir "
          "weder verlieren noch weitergeben – und auf Anfrage auch nicht herausgeben."),
    ("warn", "<strong>Eine Ausnahme, die dazugehört:</strong> Wer aus der alten Fassung von "
             "Rhythmus Daten übernehmen will, kann sich auf der Seite „Daten übernehmen“ "
             "einmalig beim alten Konto anmelden. Das ist ein freiwilliger, einmaliger "
             "Vorgang, den du selbst auslöst; danach meldet die App sich sofort wieder ab. "
             "Ohne diesen Schritt gibt es keine Verbindung nach außen."),
    ("h2", "Was dich das kostet"),
    ("p", "Ehrlichkeit gehört in beide Richtungen. Ohne Server bekommst du auch nicht, was "
          "Server können:"),
    ("ul", [
        "<strong>Keine Synchronisation.</strong> Deine Daten stehen auf dem Gerät, auf dem du "
        "sie eingegeben hast – nicht auf dem Tablet daneben.",
        "<strong>Browserdaten gelöscht heißt Daten weg.</strong> Wir können nichts "
        "wiederherstellen, weil wir nie etwas hatten.",
        "<strong>Die Sicherung machst du selbst.</strong> Unter Einstellungen → Sicherung "
        "herunterladen bekommst du eine Datei mit allem darin. Leg sie irgendwo ab, wo du sie "
        "wiederfindest.",
    ]),
    ("h2", "Wie du das bei jeder App selbst prüfst"),
    ("p", "Du musst uns nicht glauben. Diese Punkte kannst du überall nachsehen – bei uns "
          "wie bei allen anderen:"),
    ("ul", [
        "<strong>Store-Eintrag lesen.</strong> Apple vermerkt „In-App-Käufe“, Google "
        "zusätzlich „Enthält Werbung“. Fehlt beides, gibt es weder Abo noch Anzeigen.",
        "<strong>Datenschutz-Label aufklappen.</strong> Apples „App-Datenschutz“ und Googles "
        "„Datensicherheit“ listen auf, was erhoben und ob es geteilt wird.",
        "<strong>Flugmodus einschalten.</strong> Läuft die App weiter, liegen die Daten auf "
        "dem Gerät. Bleibt sie leer, liegen sie woanders.",
        "<strong>Den Ausgang prüfen.</strong> Kommst du wieder heraus – Daten exportieren und "
        "vollständig löschen, ohne eine Mail schreiben zu müssen?",
    ]),
    ("p", "Warum eine kostenlose App trotzdem selten wirklich kostenlos ist, steht "
          "ausführlich in <a href=\"/wissen/kostenlose-zyklus-app-ohne-werbung/\">Was eine "
          "„kostenlose“ Zyklus-App wirklich kostet</a>."),
    ("h2", "Was drin ist"),
    ("p", "Zykluskalender und Periodentracking, tägliches Energie-Check-in, phasenangepasster "
          "Trainingsplan zum Abhaken, Mahlzeiten mit Einkaufsliste, Supplemente, "
          "Symptomtagebuch und Datensicherung. Auf Deutsch, Englisch und Spanisch, hell und "
          "dunkel."),
    ("warn", "Rhythmus ist kein Medizinprodukt und stellt keine Diagnosen. Die Empfehlungen "
             "sind allgemeine Hinweise und ersetzen keine ärztliche Beratung."),
]

OHNE_KONTO = {
    "slug": "zyklus-app-ohne-konto",
    "kicker": "Rhythmus",
    "title": "Eine Zyklus-App ohne Konto, ohne Abo, ohne Werbung",
    "meta_title": "Zyklus-App ohne Konto, ohne Abo, ohne Werbung – Rhythmus",
    "description": "Zyklus-App ohne Registrierung, ohne Abo, ohne Werbung und ohne "
    "Datenweitergabe: Alles bleibt lokal auf deinem Gerät. Kostenlos, und so gemeint.",
    "lead": "Kein Konto, kein Passwort, kein Abo, keine Anzeigen – und deine Einträge "
    "verlassen dein Gerät nicht. Auf dieser Seite steht, was das genau heißt, wo die "
    "Grenzen liegen und wie du beides selbst nachprüfst.",
    "body": OHNE_KONTO_BODY,
}


# ------------------------------------------- Seite 2: Eisprung berechnen ----
# Rechnet bewusst RUECKWAERTS von der naechsten Periode, nicht vorwaerts vom
# letzten Periodenbeginn: Die Lutealphase ist ueber Zyklen hinweg deutlich
# konstanter als die Follikelphase. Dieselbe Logik wie in der App.

RECHNER_JS = """
(function () {
  var f = document.getElementById('rechner');
  if (!f) return;
  var start = document.getElementById('start');
  var laenge = document.getElementById('laenge');
  var out = document.getElementById('ergebnis');

  var TAG = 86400000;
  var fmt = function (d) {
    return d.toLocaleDateString('de-DE', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  function rechne(e) {
    e.preventDefault();
    var s = start.value;
    var n = parseInt(laenge.value, 10);
    if (!s || !n || n < 21 || n > 45) {
      out.innerHTML = '<p class="hinweis">Bitte ein Datum und eine Zykluslänge ' +
        'zwischen 21 und 45 Tagen angeben.</p>';
      out.hidden = false;
      return;
    }
    // Mittag als Bezugspunkt: verhindert Verschiebungen durch Sommerzeit.
    var t = s.split('-');
    var beginn = new Date(+t[0], +t[1] - 1, +t[2], 12, 0, 0);

    // Zyklustag des Eisprungs = Zykluslaenge minus 14. Bei 28 Tagen ergibt das
    // den bekannten Tag 14, bei 32 Tagen Tag 18. Dieselbe Regel wie in
    // src/lib/cycle.ts. ACHTUNG beim Umrechnen in ein Datum: Zyklustag 1 IST
    // der Periodenbeginn, also start + (tag - 1) Tage - sonst verschiebt sich
    // alles um einen Tag.
    var zyklustag = n - 14;
    var naechste = new Date(beginn.getTime() + n * TAG);
    var eisprung = new Date(beginn.getTime() + (zyklustag - 1) * TAG);
    // Fuenf Tage vor dem Eisprung plus der Eisprungtag selbst. Spermien
    // ueberleben bis zu fuenf Tage, die Eizelle nur etwa einen -- das Fenster
    // liegt also VOR dem Eisprung, nicht symmetrisch darum. Gleiche Definition
    // wie isInFertileWindow() in src/lib/cycle.ts.
    var fensterVon = new Date(eisprung.getTime() - 5 * TAG);
    var fensterBis = eisprung;

    out.innerHTML =
      '<div class="erg"><span class="lbl">Eisprung, geschätzt</span>' +
      '<span class="val">' + fmt(eisprung) + '</span>' +
      '<span class="sub">Zyklustag ' + zyklustag +
        (zyklustag === 14 ? '' : ' – nicht Tag 14') + '</span></div>' +
      '<div class="erg"><span class="lbl">Fruchtbares Fenster</span>' +
      '<span class="val">' + fmt(fensterVon) + ' bis ' + fmt(fensterBis) + '</span>' +
      '<span class="sub">Die fünf Tage davor und der Eisprungtag selbst</span></div>' +
      '<div class="erg"><span class="lbl">Nächste Periode</span>' +
      '<span class="val">' + fmt(naechste) + '</span></div>';
    out.hidden = false;
  }

  f.addEventListener('submit', rechne);
})();
"""

RECHNER_FORM = """
<form id="rechner" class="rechner" novalidate>
  <div class="feld">
    <label for="start">Erster Tag deiner letzten Periode</label>
    <input type="date" id="start" name="start" required>
  </div>
  <div class="feld">
    <label for="laenge">Deine durchschnittliche Zykluslänge (Tage)</label>
    <input type="number" id="laenge" name="laenge" value="28" min="21" max="45" required>
  </div>
  <button type="submit">Berechnen</button>
  <p class="fine">Die Eingaben bleiben in deinem Browser. Sie werden nirgendwohin
     gesendet und nirgends gespeichert.</p>
</form>
<div id="ergebnis" hidden></div>
"""

RECHNER_CSS = """
.rechner{margin-top:30px;background:var(--card);border:1px solid var(--line);
         border-radius:18px;padding:24px}
.feld{margin-bottom:18px}
.feld label{display:block;font-size:14.5px;font-weight:500;margin-bottom:8px}
.feld input{width:100%;font:inherit;font-size:16px;padding:11px 13px;border-radius:11px;
            border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.rechner button{width:100%;font:inherit;font-size:16px;font-weight:500;padding:13px;
                border:0;border-radius:99px;background:var(--coral);color:#fff;cursor:pointer}
.rechner .fine{margin-top:14px;font-size:13px;color:var(--soft);line-height:1.5}
#ergebnis{margin-top:22px;display:flex;flex-direction:column;gap:14px}
.erg{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;
     display:flex;flex-direction:column;gap:4px}
.erg .lbl{font-size:12px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;
          color:var(--coral)}
.erg .val{font-size:19px;font-weight:600}
.erg .sub{font-size:13.5px;color:var(--soft)}
.hinweis{font-size:15px;color:var(--soft)}
"""

RECHNER_BODY = [
    ("h2", "Warum nicht Tag 14"),
    ("p", "Die verbreitete Faustregel zählt vom Periodenbeginn 14 Tage vorwärts. Sie setzt "
          "einen festen 28-Tage-Zyklus voraus – und rechnet die Schwankung an der falschen "
          "Stelle ein."),
    ("p", "Denn die beiden Zyklushälften sind unterschiedlich stabil. Die <strong>Follikelphase</strong> "
          "von der Periode bis zum Eisprung ist die variable; sie wird länger oder kürzer. Die "
          "<strong>Lutealphase</strong> danach ist über Zyklen hinweg deutlich konstanter und "
          "dauert meist zwölf bis vierzehn Tage. Deshalb rechnet dieser Rechner vom Beginn der "
          "<em>nächsten</em> Periode rückwärts."),
    ("p", "Der Unterschied ist keine Feinheit: Bei einem 32-Tage-Zyklus liegt der Eisprung "
          "eher um Tag 18. Die Vorwärtsrechnung läge vier Tage daneben."),
    ("warn", "<strong>Nicht zur Verhütung geeignet.</strong> Das gilt für diesen Rechner und "
             "für jede andere Kalenderrechnung. Den tatsächlichen Zeitpunkt zeigen nur "
             "Messungen – etwa Ovulationstests oder Basaltemperatur. Wer sicher verhüten will, "
             "bespricht das ärztlich."),
    ("h2", "Wenn dein Zyklus schwankt"),
    ("p", "Das ist der Normalfall. Zyklen zwischen etwa 21 und 35 Tagen gelten als "
          "unauffällig, und auch bei derselben Person schwankt die Länge von Monat zu Monat. "
          "Nimm für die Rechnung deinen Durchschnitt aus mehreren Zyklen – ein einzelner sagt "
          "wenig."),
    ("p", "Mehr dazu, was als normal gilt und wann eine Abklärung sinnvoll ist, steht in "
          "<a href=\"/wissen/wie-lang-ist-ein-normaler-zyklus/\">Wie lang ist ein normaler "
          "Zyklus?</a>"),
]

RECHNER = {
    "slug": "eisprung-berechnen",
    "kicker": "Rechner",
    "title": "Eisprung berechnen",
    "meta_title": "Eisprung berechnen: Rückwärtsrechnung statt Tag 14 – Rhythmus",
    "description": "Eisprung und fruchtbares Fenster berechnen – vom Beginn der nächsten "
    "Periode rückwärts statt starr ab Tag 14. Kostenlos, ohne Konto, Eingaben bleiben im Browser.",
    "lead": "Trag deinen letzten Periodenbeginn und deine durchschnittliche Zykluslänge ein. "
    "Der Rechner schätzt daraus Eisprung, fruchtbares Fenster und die nächste Periode – mit "
    "der Rechnung, die bei längeren Zyklen näher dranliegt als die Tag-14-Regel.",
    "body": RECHNER_BODY,
    "extra_css": RECHNER_CSS,
    "vor_body": RECHNER_FORM,
    "js": RECHNER_JS,
}


def baue(seite: dict) -> pathlib.Path:
    canonical = f"{SITE}/{seite['slug']}/"
    inhalt = (
        f'<div class="kicker">{seite["kicker"]}</div>'
        f'<h1>{seite["title"]}</h1>'
        f'<p class="lead">{seite["lead"]}</p>'
        f'{seite.get("vor_body", "")}'
        f'<article>{W.render_body(seite["body"])}</article>'
        '<div class="box"><h2>Rhythmus öffnen</h2>'
        "<p>Zyklus, Training und Ernährung in einer App. Kostenlos, werbefrei, ohne Konto – "
        "deine Daten bleiben auf deinem Gerät.</p>"
        '<a class="cta" href="/">Jetzt starten</a></div>'
        '<a class="back" href="/wissen/">← Zum Wissensbereich</a>'
    )
    seiten_html = W.SHELL.format(
        meta_title=W.esc(seite["meta_title"]),
        description=W.esc(seite["description"]),
        canonical=canonical,
        og_title=W.esc(seite["title"]),
        og_type="website",
        site=SITE,
        css=W.CSS + seite.get("extra_css", ""),
        jsonld="",
        content=inhalt,
    )
    if seite.get("js"):
        seiten_html = seiten_html.replace(
            "</body>", f"<script>{seite['js']}</script>\n</body>", 1)

    ordner = PUBLIC / seite["slug"]
    ordner.mkdir(parents=True, exist_ok=True)
    ziel = ordner / "index.html"
    ziel.write_text(seiten_html, encoding="utf-8")
    return ziel


def main() -> None:
    for seite in (OHNE_KONTO, RECHNER):
        print(baue(seite))


if __name__ == "__main__":
    main()
