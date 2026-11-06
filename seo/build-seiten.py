#!/usr/bin/env python3
"""Baut die zwei Landeseiten ausserhalb des Wissensbereichs.

Aufruf:  python3 seo/build-seiten.py
Ergebnis: public/zyklus-app-ohne-konto/index.html
          public/eisprung-berechnen/index.html
          public/periode-berechnen/index.html
          public/404.html (Fehlerseite, siehe baue_404)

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
import json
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
                border:0;border-radius:99px;background:var(--grad);color:#fff;cursor:pointer}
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
          "einen festen 28-Tage-Zyklus voraus und rechnet die Schwankung an der falschen "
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
             "Messungen, etwa Ovulationstests oder Basaltemperatur. Wer sicher verhüten will, "
             "bespricht das ärztlich."),
    ("h2", "So liest du das Ergebnis"),
    ("ul", ["<strong>Eisprung, geschätzt:</strong> der Zyklustag „Zykluslänge minus 14“, also "
            "14 Tage vor der nächsten Periode. Bei 28 Tagen ist das Tag 14, bei 32 Tagen Tag 18, "
            "bei 25 Tagen Tag 11. Zyklustag 1 ist der erste Tag der Periode.",
            "<strong>Fruchtbares Fenster:</strong> Der Rechner markiert die fünf Tage vor dem "
            "geschätzten Eisprung und den Eisprungtag selbst. Das Fenster ist genauso unsicher wie "
            "der Eisprung, aus dem es gerechnet wird.",
            "<strong>Nächste Periode:</strong> der letzte Periodenbeginn plus deine "
            "durchschnittliche Zykluslänge."]),
    ("h2", "Wie genau ist die Schätzung?"),
    ("p", "Genauer als die Tag-14-Regel, aber es bleibt eine Schätzung. In einer Langzeitstudie "
          "verschob sich der Eisprung bei mehr als der Hälfte der Frauen innerhalb eines Jahres um "
          "eine Woche oder mehr. Auch die Auswertung von über 30.000 Zyklen aus einer Tracking-App "
          "zeigte, wie stark der Zeitpunkt streut, zwischen Frauen und bei derselben Frau."),
    ("p", "Der Rechner kann diese Schwankung nicht kennen. Er rechnet mit der Zykluslänge, die du "
          "einträgst, und tut so, als käme der nächste Zyklus genau so. Kommt die Periode früher "
          "oder später, lag auch der Eisprung früher oder später."),
    ("h2", "Wenn dein Zyklus schwankt"),
    ("p", "Das ist der Normalfall. Zyklen zwischen etwa 21 und 35 Tagen gelten als "
          "unauffällig, und auch bei derselben Person schwankt die Länge von Monat zu Monat. "
          "Nimm für die Rechnung deinen Durchschnitt aus mehreren Zyklen. Ein einzelner sagt "
          "wenig."),
    ("p", "Je stärker deine Zyklen schwanken, desto weniger trägt ein Durchschnitt. Dann hilft "
          "der <a href=\"/periode-berechnen/\">Perioden-Rechner</a>: Er zeigt aus deinen letzten "
          "Zyklen eine Spanne für die nächste Periode, und der Eisprung liegt entsprechend etwa "
          "zwei Wochen vor dem Beginn, der dann tatsächlich kommt."),
    ("p", "Mehr dazu, was als normal gilt und wann eine Abklärung sinnvoll ist, steht in "
          "<a href=\"/wissen/wie-lang-ist-ein-normaler-zyklus/\">Wie lang ist ein normaler "
          "Zyklus?</a>"),
]

RECHNER = {
    "slug": "eisprung-berechnen",
    "kicker": "Rechner",
    "title": "Eisprungrechner: Eisprung berechnen",
    "meta_title": "Eisprungrechner: Eisprung berechnen, rückwärts statt Tag 14",
    "description": "Eisprung und fruchtbares Fenster berechnen – vom Beginn der nächsten "
    "Periode rückwärts statt starr ab Tag 14. Kostenlos, ohne Konto, Eingaben bleiben im Browser.",
    "lead": "Trag deinen letzten Periodenbeginn und deine durchschnittliche Zykluslänge ein. "
    "Der Rechner schätzt daraus Eisprung, fruchtbares Fenster und die nächste Periode – mit "
    "der Rechnung, die bei längeren Zyklen näher dranliegt als die Tag-14-Regel.",
    "body": RECHNER_BODY,
    "quellen": ["clevelandLuteal", "mallioubecher2026", "sohda2017", "acogCycle"],
    "extra_css": RECHNER_CSS,
    "vor_body": RECHNER_FORM,
    "js": RECHNER_JS,
}


# ------------------------------------------ Seite 3: Periode berechnen ----
# Seit 30.09.2026. Dieselbe Logik wie "Prognose mit Spanne" in der App
# (src/lib/prognose.ts): Aus mehreren eigenen Periodenbeginnen ergibt sich eine
# Spanne vom kuerzesten bis zum laengsten Zyklus, "am ehesten" ist der Median.
# Mit nur einem Datum bleibt es eine grobe Rechnung aus der angegebenen Laenge,
# und das sagt die Seite auch.

PERIODE_JS = """
(function () {
  var f = document.getElementById('periodenrechner');
  if (!f) return;
  var out = document.getElementById('ergebnis');
  var TAG = 86400000;
  var fmt = function (d) {
    return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };
  var kurz = function (d) { return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }); };
  var datum = function (v) { var t = v.split('-'); return new Date(+t[0], +t[1] - 1, +t[2], 12, 0, 0); };
  var plus = function (d, n) { return new Date(d.getTime() + n * TAG); };
  // "17. bis 22. Oktober 2026" oder "28. Oktober bis 3. November 2026"
  var spanne = function (a, b) {
    var jahr = ' ' + b.getFullYear();
    if (a.getMonth() === b.getMonth()) return a.getDate() + '. bis ' + kurz(b) + jahr;
    return kurz(a) + ' bis ' + kurz(b) + jahr;
  };
  var median = function (xs) {
    var s = xs.slice().sort(function (a, b) { return a - b; }); var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
  };

  function rechne(e) {
    e.preventDefault();
    var werte = [];
    for (var i = 1; i <= 4; i++) { var v = document.getElementById('p' + i).value; if (v) werte.push(datum(v)); }
    werte.sort(function (a, b) { return a - b; });
    var heute = new Date(); heute.setHours(12, 0, 0, 0);
    if (!werte.length) {
      out.innerHTML = '<p class="hinweis">Bitte mindestens den Beginn deiner letzten Periode eintragen.</p>';
      out.hidden = false; return;
    }
    var letzte = werte[werte.length - 1];
    if (letzte > heute) {
      out.innerHTML = '<p class="hinweis">Der letzte Periodenbeginn liegt in der Zukunft. Bitte das Datum prüfen.</p>';
      out.hidden = false; return;
    }
    var laengen = [];
    for (var j = 1; j < werte.length; j++) {
      var l = Math.round((werte[j] - werte[j - 1]) / TAG);
      if (l >= 15 && l <= 60) laengen.push(l);
    }
    var html = '';
    if (laengen.length >= 2) {
      var k = Math.min.apply(null, laengen), g = Math.max.apply(null, laengen), m = median(laengen);
      var frueh = plus(letzte, k), spaet = plus(letzte, g), eher = plus(letzte, m);
      html += '<div class="erg"><span class="lbl">Nächste Periode</span>' +
        '<span class="val">' + spanne(frueh, spaet) + '</span>' +
        '<span class="sub">Am ehesten um den ' + kurz(eher) + '</span></div>' +
        '<div class="erg"><span class="lbl">So ist gerechnet</span>' +
        '<span class="sub">Deine letzten ' + laengen.length + ' Zyklen dauerten ' + (laengen.length > 1 ? laengen.slice(0, -1).join(', ') + ' und ' + laengen[laengen.length - 1] : laengen[0]) +
        ' Tage. Kürzester Zyklus: ' + k + ' Tage, längster: ' + g + ' Tage, Mitte: ' + m + ' Tage. ' +
        'Die Spanne reicht vom kürzesten bis zum längsten.</span></div>';
      if (heute > spaet) html += spaeter();
    } else {
      var n = laengen.length === 1 ? laengen[0] : parseInt(document.getElementById('laenge').value, 10);
      if (!n || n < 21 || n > 45) {
        out.innerHTML = '<p class="hinweis">Bitte eine übliche Zykluslänge zwischen 21 und 45 Tagen angeben, ' +
          'oder zwei, drei weitere Periodenbeginne eintragen.</p>';
        out.hidden = false; return;
      }
      var naechste = plus(letzte, n);
      while (naechste < heute && laengen.length === 0) naechste = plus(naechste, n);
      html += '<div class="erg"><span class="lbl">Nächste Periode, grob gerechnet</span>' +
        '<span class="val">' + fmt(naechste) + '</span>' +
        '<span class="sub">' + (laengen.length === 1 ? 'Aus einem einzigen Zyklus von ' + n + ' Tagen.' : 'Aus der angegebenen Zykluslänge von ' + n + ' Tagen.') +
        ' Trag drei Periodenbeginne ein, dann zeigt der Rechner eine Spanne aus deinen eigenen Zyklen.</span></div>';
      if (laengen.length === 1 && heute > plus(naechste, 7)) html += spaeter();
    }
    out.innerHTML = html; out.hidden = false;
  }

  function spaeter() {
    return '<div class="erg"><span class="lbl">Später als sonst</span><span class="sub">Heute liegt schon nach dem ' +
      'spätesten erwarteten Beginn. Das kommt vor, etwa bei Stress oder Krankheit. Bleibt die Periode drei ' +
      'Monate oder länger aus, gehört das in die gynäkologische Praxis. Mehr dazu in ' +
      '<a href="/wissen/periode-bleibt-aus-sport/">Wenn die Periode ausbleibt</a>.</span></div>';
  }

  f.addEventListener('submit', rechne);
})();
"""

PERIODE_FORM = """
<form id="periodenrechner" class="rechner" novalidate>
  <div class="feld">
    <label for="p1">Beginn deiner letzten Periode</label>
    <input type="date" id="p1" name="p1" required>
  </div>
  <div class="feld">
    <label for="p2">Beginn der Periode davor <span class="opt">(empfohlen)</span></label>
    <input type="date" id="p2" name="p2">
  </div>
  <div class="feld">
    <label for="p3">Und die davor <span class="opt">(empfohlen)</span></label>
    <input type="date" id="p3" name="p3">
  </div>
  <div class="feld">
    <label for="p4">Noch eine <span class="opt">(optional)</span></label>
    <input type="date" id="p4" name="p4">
  </div>
  <div class="feld">
    <label for="laenge">Übliche Zykluslänge in Tagen <span class="opt">(nur nötig, wenn du ein einziges Datum einträgst)</span></label>
    <input type="number" id="laenge" name="laenge" value="28" min="21" max="45">
  </div>
  <button type="submit">Berechnen</button>
  <p class="fine">Die Eingaben bleiben in deinem Browser. Sie werden nirgendwohin
     gesendet und nirgends gespeichert.</p>
</form>
<div id="ergebnis" hidden></div>
"""

PERIODE_BODY = [
    ("h2", "Warum eine Spanne statt eines Datums"),
    ("p", "Die meisten Rechner zählen vom letzten Periodenbeginn 28 Tage weiter und nennen einen "
          "Tag. Nur ist kaum ein Zyklus genau 28 Tage lang, und auch bei derselben Person schwankt "
          "die Länge von Monat zu Monat. In einer Langzeitstudie verschob sich der Eisprung bei mehr "
          "als der Hälfte der Frauen innerhalb eines Jahres um eine Woche oder mehr "
          "(<a href=\"https://pubmed.ncbi.nlm.nih.gov/41968388/\" rel=\"noopener\">Malliou-Becher "
          "et al. 2026</a>)."),
    ("p", "Dieser Rechner nimmt deshalb deine eigenen letzten Zyklen. Die nächste Periode beginnt "
          "wahrscheinlich zwischen deinem kürzesten und deinem längsten Zyklus, am ehesten um die "
          "Mitte. Je mehr Periodenbeginne du einträgst, desto besser passt die Spanne zu dir."),
    ("h2", "Ein Rechenbeispiel"),
    ("p", "Angenommen, deine letzten Perioden begannen am 1. Juli, am 30. Juli, am 31. August und "
          "am 28. September. Dann dauerten die Zyklen 29, 32 und 28 Tage. Der kürzeste hatte 28 "
          "Tage, der längste 32, die Mitte liegt bei 29. Die nächste Periode beginnt also "
          "wahrscheinlich zwischen dem 26. und dem 30. Oktober, am ehesten um den 27. Oktober."),
    ("p", "Mit nur einem Datum geht das nicht. Dann rechnet der Rechner den Periodenbeginn plus "
          "die Zykluslänge, die du angibst, und sagt dazu, dass es eine grobe Rechnung ist."),
    ("h2", "Wie zuverlässig ist die Spanne?"),
    ("p", "Sie beschreibt, wie deine Zyklen bisher geschwankt haben. Wird der nächste Zyklus kürzer "
          "oder länger als alle bisherigen, liegt der Beginn außerhalb der Spanne. Drei oder vier "
          "Zyklen sind dafür wenig: In der Langzeitstudie oben kamen auch über ein Jahr hinweg "
          "deutliche Verschiebungen vor. Trag deshalb lieber vier Daten ein als zwei, und rechne "
          "neu, sobald eine weitere Periode dazukommt."),
    ("h2", "Was als normal gilt"),
    ("p", "Zyklen zwischen etwa 21 und 35 Tagen gelten als unauffällig. Wenn dein Zyklus mal 26 "
          "und mal 31 Tage dauert, ist das kein Befund. Mehr dazu in "
          "<a href=\"/wissen/wie-lang-ist-ein-normaler-zyklus/\">Wie lang ist ein normaler Zyklus?</a>"),
    ("h2", "Wann du nachfragen solltest"),
    ("ul", ["Deine Zyklen sind über mehrere Monate kürzer als 21 oder länger als 35 Tage.",
            "Die Periode bleibt drei Monate oder länger aus.",
            "Du hast Blutungen zwischen den Perioden oder ungewöhnlich starke Blutungen."]),
    ("warn", "<strong>Nicht zur Verhütung und nicht als Schwangerschaftstest geeignet.</strong> "
             "Das gilt für diesen Rechner und für jede Kalenderrechnung. Wer schwanger sein könnte, "
             "macht einen Test."),
    ("p", "Den Eisprung dazu rechnet der <a href=\"/eisprung-berechnen/\">Eisprung-Rechner</a>. "
          "In der App Rhythmus läuft dieselbe Rechnung automatisch mit, sobald du deine Perioden "
          "einträgst."),
]

PERIODE = {
    "slug": "periode-berechnen",
    "kicker": "Rechner",
    "title": "Periodenrechner & Zyklusrechner: nächste Periode berechnen",
    "meta_title": "Periodenrechner & Zyklusrechner: Wann kommt meine Periode?",
    "description": "Periodenrechner und Zyklusrechner für die nächste Periode, aus deinen eigenen Zyklen: mit Spanne statt "
    "Stichtag, die Rechnung offen erklärt. Kostenlos, ohne Konto, Eingaben bleiben im Browser.",
    "lead": "Trag die Beginne deiner letzten Perioden ein. Der Rechner zeigt dir, in welchem "
    "Zeitraum die nächste wahrscheinlich beginnt, gerechnet aus deinen eigenen Zyklen statt "
    "aus einem Durchschnitt von 28 Tagen.",
    "body": PERIODE_BODY,
    "quellen": ["mallioubecher2026", "sohda2017", "acogCycle"],
    "extra_css": RECHNER_CSS + ".opt{font-weight:400;color:var(--soft);font-size:13px}",
    "vor_body": PERIODE_FORM,
    "js": PERIODE_JS,
}


# ------------------------------------------------- Seite 4: Presse --------
# Seit 30.09.2026. Nur Aussagen, die sich belegen lassen: Zahlen aus dem Code,
# Exodus-Bericht vom Team bestätigt, App Store seit 05.09.2026. Keine Namen,
# kein Foto – wie auf der Startseite.

PRESSE_BILDER = [
    ("rhythmus-logo.png", "Logo"),
    ("rhythmus-app-symbol-512.png", "App-Symbol"),
    ("rhythmus-heute.png", "Startbildschirm „Heute“"),
    ("screenshot-zyklus.png", "Zyklus mit Prognose"),
    ("screenshot-wissen.png", "Wissen und Mythen-Check"),
    ("screenshot-arzttermin.png", "Themen für den Arzttermin"),
    ("screenshot-datenseite.png", "Was die App über dich weiß"),
]

PRESSE_VOR = """
<div class="fakten">
  <div><b>kostenlos</b><span>keine Werbung, kein Abo, keine In-App-Käufe</span></div>
  <div><b>0 Tracker</b><span>laut <a href="https://reports.exodus-privacy.eu.org/de/reports/de.arhythmus.app/latest/" rel="noopener">Exodus Privacy</a></span></div>
  <div><b>kein Konto</b><span>alle Einträge bleiben auf dem Gerät</span></div>
  <div><b>20 Artikel, 31 Mythen</b><span>jede Aussage mit Quelle, DE / EN / ES</span></div>
</div>
"""

PRESSE_BODY = [
    # Kurzbeschreibung wie in seo/entitaet.md: überall derselbe Wortlaut
    ("h2", "Rhythmus in Kürze"),
    ("p", "Rhythmus ist eine kostenlose Zyklus-App mit Periodenkalender, Ernährungs- und Trainingsplan. "
          "Zu jeder Zyklusphase steht, was die Forschung weiß, mit Quelle. Ohne Konto und ohne Werbung, "
          "die Einträge bleiben auf dem eigenen Gerät."),
    ("h2", "Was Rhythmus anders macht"),
    ("ul", ["<strong>Daten bleiben auf dem Gerät.</strong> Es gibt keinen Server für Nutzerdaten. "
            "Eine Seite in der App zeigt alles, was gespeichert ist, und jeden Netzwerkzugriff. "
            "Exodus Privacy hat in der Android-App 0 Tracker gefunden.",
            "<strong>Belege statt Versprechen.</strong> 20 Artikel und ein "
            "<a href=\"/wissen/mythen-check/\">Mythen-Check</a> mit 31 verbreiteten Behauptungen, jede "
            "mit Urteil und Quelle, in Deutsch, Englisch und Spanisch.",
            "<strong>Fehler werden öffentlich.</strong> Unter <a href=\"/wissen/aenderungen/\">Was wir "
            "geändert haben</a> steht jede inhaltliche Änderung mit Begründung, auch Funktionen, die "
            "nach eigener Prüfung wieder entfernt wurden.",
            "<strong>Ehrliche Vorhersagen.</strong> Die nächste Periode erscheint als Spanne aus den "
            "eigenen Zyklen statt als Stichtag. In der Perimenopause nennt die App keinen Eisprung "
            "mehr, wenn die Zyklen stark schwanken.",
            "<strong>Eigene Experimente.</strong> Nutzerinnen können an sich selbst prüfen, ob etwa "
            "weniger Koffein ihren Schlaf verändert, mit zufälliger Zuteilung der Tage und einem "
            "statistischen Test am Ende.",
            "<strong>Vorbereitung auf den Arzttermin.</strong> Ein Zyklusbericht als PDF, erstellt auf "
            "dem Gerät, mit Themen und Fragen für das Gespräch. Eine Diagnose stellt die App nicht."]),
    ("h2", "Fakten"),
    ("ul", ["Web-App unter <a href=\"/\">rhythmus.app</a>, dazu im App Store (seit 5. September 2026) "
            "und bei Google Play",
            "Sprachen: Deutsch, Englisch, Spanisch",
            "Finanzierung: keine. Rhythmus ist ein unentgeltliches Projekt ohne Werbung, Abo oder "
            "Datenverkauf.",
            "Kein Medizinprodukt, keine Verhütungsmethode, ersetzt keine ärztliche Beratung"]),
    ("h2", "Mögliche Themen"),
    ("ul", ["Was Zyklus-Apps mit den Daten ihrer Nutzerinnen machen, und wie man es selbst prüft",
            "Training nach Zyklusphase: was eine randomisierte Studie von 2026 dazu zeigt",
            "Perimenopause: was eine Zyklus-App ehrlicherweise noch vorhersagen kann",
            "Verbreitete Zyklus-Mythen im Faktencheck"]),
    ("h2", "Kontakt"),
    ("p", "Anfragen an <strong>contact@rhythmus.app</strong>. Angaben zum Anbieter stehen im "
          "<a href=\"/impressum\">Impressum</a>."),
]

PRESSE_CSS = """
.fakten{margin-top:28px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.fakten div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;
            display:flex;flex-direction:column;gap:4px}
.fakten b{font-size:19px;font-weight:600}
.fakten span{font-size:14px;color:var(--soft);line-height:1.45}
.bilder{margin-top:18px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.bilder a{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:var(--ink);font-size:13.5px}
.bilder img{width:100%;aspect-ratio:1/1;object-fit:contain;background:var(--card);border:1px solid var(--line);
            border-radius:12px;padding:8px}
.zip{display:inline-block;margin-top:18px;font-weight:500}
@media (max-width:520px){.fakten{grid-template-columns:1fr}}
"""


def presse_bilder() -> str:
    kacheln = "".join(
        f'<a href="/presse/{d}" download><img src="/presse/{d}" alt="{t}" loading="lazy">{t}</a>'
        for d, t in PRESSE_BILDER
    )
    return (
        '<h2 style="margin-top:38px;font-size:21px;font-weight:600">Bildmaterial</h2>'
        '<p style="margin-top:12px;font-size:15.5px">Frei verwendbar für Berichte über Rhythmus. '
        'Die Screenshots zeigen Beispieldaten.</p>'
        f'<div class="bilder">{kacheln}</div>'
        '<a class="zip" href="/presse/rhythmus-pressematerial.zip" download>Alles als ZIP herunterladen →</a>'
    )


PRESSE = {
    "slug": "presse",
    "kicker": "Presse",
    "title": "Rhythmus für die Presse",
    "meta_title": "Presse: Rhythmus, die Zyklus-App mit Belegen und 0 Trackern",
    "description": "Pressemappe zu Rhythmus: kostenlose Zyklus-App ohne Konto und ohne Tracker, "
    "jede Aussage mit Quelle. Fakten, Themen, Bildmaterial und Kontakt.",
    "lead": "Hier steht alles, was ihr für einen Bericht über Rhythmus braucht: was die App anders "
    "macht, die wichtigsten Fakten, Bildmaterial zum Herunterladen und wie ihr uns erreicht.",
    "body": PRESSE_BODY,
    "extra_css": PRESSE_CSS,
    "vor_body": PRESSE_VOR,
}


def rechner_jsonld(seite: dict, canonical: str) -> str:
    """Schema.org fuer die Rechner: eine kostenlose Web-Anwendung plus Brotkrumen.
    Ein Rich Result ist damit nicht garantiert (dafuer verlangt Google Bewertungen),
    aber Google muss nicht raten, dass hier ein Werkzeug und kein Artikel steht.
    json.dumps statt W.esc: In JSON sind HTML-Entitaeten falsch."""
    data = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebApplication",
                "name": seite["title"],
                "description": seite["description"],
                "url": canonical,
                "inLanguage": "de-DE",
                "applicationCategory": "HealthApplication",
                "operatingSystem": "Alle (läuft im Browser)",
                "isAccessibleForFree": True,
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"},
                "publisher": {"@type": "Organization", "name": "Rhythmus", "url": SITE},
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Rhythmus", "item": f"{SITE}/"},
                    {"@type": "ListItem", "position": 2, "name": "Wissen", "item": f"{SITE}/wissen/"},
                    {"@type": "ListItem", "position": 3, "name": seite["title"], "item": canonical},
                ],
            },
        ],
    }
    roh = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    return f'<script type="application/ld+json">{roh}</script>'


def quellen_block(ids) -> str:
    """Quellenliste wie unter den Wissensartikeln (seit 22.10.2026 auch unter den
    Rechnern). W.quelle_any findet auch Belege, die nur in src/lib/sources.ts stehen."""
    if not ids:
        return ""
    rows = []
    for sid in ids:
        authors, title, publisher, url = W.quelle_any(sid)
        rows.append(f'<li>{authors}: <em>{title}</em>. {publisher}. '
                    f'<a href="{url}" rel="noopener nofollow" target="_blank">Zur Quelle</a></li>')
    return '<div class="sources"><h2>Quellen</h2><ol>' + "".join(rows) + "</ol></div>"


def baue(seite: dict) -> pathlib.Path:
    canonical = f"{SITE}/{seite['slug']}/"
    inhalt = (
        f'<div class="kicker">{seite["kicker"]}</div>'
        f'<h1>{seite["title"]}</h1>'
        f'<p class="lead">{seite["lead"]}</p>'
        f'{seite.get("vor_body", "")}'
        f'<article>{W.render_body(seite["body"])}</article>'
        + quellen_block(seite.get("quellen"))
        + (presse_bilder() if seite["slug"] == "presse" else "")
        +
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
        jsonld=rechner_jsonld(seite, canonical) if seite["kicker"] == "Rechner" else "",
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


def baue_404() -> pathlib.Path:
    """Fehlerseite fuer Adressen, die es nicht gibt (seit 22.10.2026).
    Vorher beantwortete die SPA-Regel JEDEN Pfad mit 200 und der App-Huelle.
    Google wertet das als Soft-404. Jetzt kennt _redirects die App-Routen
    einzeln und schickt den Rest mit Status 404 hierher. Keine Canonical-Angabe:
    Diese Seite hat keine eigene Adresse."""
    inhalt = (
        '<div class="kicker">Fehler 404</div>'
        "<h1>Diese Seite gibt es nicht</h1>"
        '<p class="lead">Vielleicht hat sich ein Tippfehler eingeschlichen, oder die Seite ist '
        "umgezogen. Hier geht es weiter:</p>"
        '<div class="box"><h2>Rhythmus öffnen</h2>'
        "<p>Zyklus, Training und Ernährung in einer App. Kostenlos, werbefrei, ohne Konto.</p>"
        '<a class="cta" href="/">Zur Startseite</a></div>'
        '<a class="back" href="/wissen/">← Zum Wissensbereich</a>'
    )
    html = W.SHELL.format(
        meta_title="Seite nicht gefunden – Rhythmus",
        description="Diese Adresse gibt es bei Rhythmus nicht.",
        canonical=f"{SITE}/",
        og_title="Seite nicht gefunden",
        og_type="website",
        site=SITE,
        css=W.CSS,
        jsonld="",
        content=inhalt,
    )
    html = html.replace(f'<link rel="canonical" href="{SITE}/">\n',
                        '<meta name="robots" content="noindex">\n', 1)
    ziel = PUBLIC / "404.html"
    ziel.write_text(html, encoding="utf-8")
    return ziel


def main() -> None:
    for seite in (OHNE_KONTO, RECHNER, PERIODE, PRESSE):
        print(baue(seite))
    print(baue_404())


if __name__ == "__main__":
    main()
