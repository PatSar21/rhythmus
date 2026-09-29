# Handoff: Rhythmus App – überarbeitete Originalversion (v4)

## Überblick
Rhythmus ist eine Zyklus-App für Frauen: Zyklus-Tracking, Training und Ernährung, abgestimmt auf die aktuelle Zyklusphase, dazu Wissensartikel. Dieses Redesign behält Logo, Farben, Schrift (Poppins) und alle Funktionen des Originals bei. Es verbessert Bedienbarkeit, Lesbarkeit, Kontraste und Informationsarchitektur. Neu dazu kommen: bearbeitbares Training mit eigenen Bezeichnungen, Rezept-Detailansicht mit Portionsrechner, ein Wocheneinkauf und ein Kalorienziel, das live aus den Körperdaten berechnet wird.

## Über die Design-Dateien
Die Dateien in diesem Paket sind **Design-Referenzen in HTML**: Prototypen, die Aussehen und Verhalten zeigen. Sie sind **kein Produktionscode zum Kopieren**. Die Aufgabe ist, diese Designs **in der bestehenden Codebasis der App nachzubauen** (React Native, SwiftUI, Flutter o. ä.) und dabei deren Muster und Bibliotheken zu nutzen. Gibt es noch keine Codebasis, wählt das passende Framework (Empfehlung: React Native / Expo für iOS + Android).

`Rhythmus App v4.dc.html` öffnet sich direkt im Browser (braucht `support.js` und `image-slot.js` im selben Ordner). Neben dem Gerät wechseln drei Buttons zwischen **Onboarding**, **App** und **Zyklusbericht (PDF)**. Rechts neben dem Gerät listet ein Panel pro Screen, was sich gegenüber dem Original geändert hat.

## Fidelity
**High-Fidelity.** Farben, Typografie, Abstände, Radien und Interaktionen sind final. Bitte pixelgenau nachbauen. Referenzgerät: iPhone 390 × 844 pt.

## Globales Layout
- Hintergrund der App: `#FAF3EC`. Inhaltspadding horizontal 16 pt, oben 58 pt (unter der Statusleiste), unten 104 pt (über der Tab-Leiste).
- **Header** (auf allen Haupt-Screens): Logo 40 × 40 · Spalte mit Unterzeile (13/500, `#6A5A7C`) und Titel (27/700, letter-spacing −0,01em, lh 1,15) · Avatar-Button rechts 44 × 44, rund, Verlauf `linear-gradient(135deg,#D25C7E,#9C84B8)`, weiße Initiale 16/700 → öffnet Profil. Padding 8/2/16.
- **Tab-Leiste**: 88 pt hoch, weiß, obere Linie `rgba(61,43,82,.08)`, 6 gleich breite Spalten: Heute, Zyklus, Ernährung, Wissen, Training, Profil. Icon 26 pt als Linie (aktiv stroke 2,1, `#C8405F`; inaktiv 1,8, `#6E5F7A` – 4,5 : 1). Label 10,5/600. Ernährung nutzt ein Schalen-Icon statt des Schilds im Original. SVG-Pfade: siehe `ICON` in der HTML-Datei.
- **Karten**: weiß, Radius 24 (kleine Kacheln 22), Padding 16, keine Schatten. Karten-Abstand 12.
- **Abschnitts-Label** (Eyebrow): 12,5/700, uppercase, letter-spacing .06em, `#5E4D72`.
- **Trennlinien in Listen**: 1 px `rgba(61,43,82,.07–.08)`.
- **Segment-Control**: Container `#EFE5DC`, Radius 16, Padding 4, Gap 2. Segment 40 hoch, Radius 12. Aktiv: weiß, Text `#3D2B52`, Schatten `0 1px 4px rgba(61,43,82,.12)`. Inaktiv: transparent, `#5E4D72`. 13–14/600.
- **Checkbox**: 24 × 24, Radius 8, Rand 2 px `#CDBFD6`. Erledigt: gefüllt mit Akzentfarbe (Training `#1A6FC0`, Einkauf/Supplemente `#2F7A4F`), weißes ✓, Label durchgestrichen in `#8A7A9B`.
- **Chips**: 44 hoch, Radius 99, Rand 1,5 px `rgba(61,43,82,.16)`. Aktiv: `#3D2B52`, weißer Text.
- **Toast**: zentriert, 100 pt über dem unteren Rand, `#3D2B52`, weiß 13/500, Padding 10/16, Pille. Optional ein Button „Rückgängig“ (`#F2B6C4`, 700). Verschwindet nach 3 s.
- **Tippflächen**: mindestens 44 pt. **Eingabefelder**: 16 px Schrift (verhindert Auto-Zoom auf iOS), 44–50 hoch, Radius 12–14, Hintergrund `#FAF3EC`, Rand 1,5 px `rgba(61,43,82,.14)`. Fokus: Rand `#C8405F`, Hintergrund weiß.
- **Stepper-Button**: 44 × 44, Radius 12, Rand 1,5 px `rgba(61,43,82,.14)`, „−“/„+“ 18/700. Kompakte Variante in Pillen-Containern: 40 × 40, Radius 10, weiß auf `#FAF3EC`.
- **iOS-Schalter**: 51 × 31, an `#2F7A4F`, aus `#D9CFE0`, Knopf 27 pt weiß, Übergang .2s.

## Screens

### 1. Heute
Header: „Hallo {Name} 👋“ / „Heute“.
1. **Phasen-Hero**: Radius 24, Padding 20, `linear-gradient(120deg,#C8405F,#DC6784)`, weißer Text, zwei dekorative Kreise oben rechts (170 pt Kreis mit 2 px Rand rgba(255,255,255,.3); 130 pt Fläche rgba(255,255,255,.1)). „Zyklustag 2“ 14/600 · „Menstruation“ 28/700 · Tipp 14, lh 1,5, max. 270 pt. Fußzeile mit Linie `rgba(255,255,255,.28)`: Periodenstatus 12,5/500 + Button „Periode beendet“ (40 hoch, weiß, Text `#C8405F` 13/700, Radius 12). Nach dem Tippen: „Beendet ✓“ und ein Toast mit Rückgängig.
2. **Energie-Check-in**: Eyebrow „Wie ist deine Energie heute?“ und drei Pillen-Buttons (48 hoch): 🌙 Niedrig · ⛅ Geht so · ☀️ Gut. Aktiv: `linear-gradient(120deg,#C8405F,#D9603F)` mit weißem Text.
3. **2 × 2 Kacheln** (Radius 22, Padding 14): Icon-Box 40 × 40 Radius 12 in Tönung · Wert 21/700 · Label 13 `#6A5A7C`. Energielevel (`#FDF1DC`), Eisprung „in 12 Tagen“ (`#F0E6FA`, → Zyklus), Workouts „x / 4“ (`#E1EEF7`, → Training), kcal-Ziel (`#EEE8F3`, → Ernährung).
4. **Heutiges Training**: Eyebrow und Link „Anpassen“ (öffnet Training im Bearbeitungsmodus). Name der Einheit 15/600, Meta „5 Übungen · ~40 Min · n erledigt“. Fortschrittsbalken 6 pt, `linear-gradient(90deg,#1A6FC0,#2582D4)`. Übungsliste zum Abhaken, Zeilen 50 hoch. Wenn alle erledigt sind: Toast „Einheit geschafft 💪“.
5. **Ernährungs-Teaser**: Karte `#FCE4E8`, Badge „HEUTE · MENSTRUATION“ (`#C8405F`, 11/700, Radius 8), Satz 15,5/700, Link „3 Rezeptideen für heute →“ `#A8324F` → Ernährung.

### 2. Zyklus (4 Unter-Tabs als Segment: Übersicht · Kalender · Symptome · Verlauf)
- **Übersicht**: Ring 180 pt (SVG r=40, stroke 8) mit vier Phasensegmenten und einer Tagesmarkierung (weißer Punkt, Rand `#3D2B52`). Mitte: Tag 44/700, Phase 14/700 `#C8405F`, „von 28 Tagen“. Darunter eine Legende. Infokarte: Errechneter Eisprung (`#8646D2`), Nächste Periode (`#C8405F`), Zykluslänge mit −/+ Stepper (21–40), Button „Periode heute beendet“ und der Hinweis „Eine Rechnung, keine Messung. Nicht zur Verhütung geeignet.“. Phasenkarte mit Erklärtext.
- **Kalender**: Monatsraster 7 Spalten, Zellen 46 hoch, Radius 12, Zahl 14,5/700. Oben links in jeder Zelle der Phasenbuchstabe (M/F/O/L, 8,5/700). Erfasste Tage: Phasenverlauf. **Prognosetage**: helle Tönung mit gestricheltem Rand (2 px dashed) in Phasenfarbe. Fruchtbares Fenster: Punkt 5 pt unten. Ausgewählter Tag: Ring `0 0 0 2px #FAF3EC, 0 0 0 4px #3D2B52`. Die Detailkarte darunter nutzt die Phasentönung und zeigt Datum, Phasen-Badge, Hinweis und an Trainingstagen den Trainingsplan.
- **Symptome**: Gruppen Körper / Stimmung / Blutung mit Chips, die ein Tipp ein- und ausschaltet. Zähler „n Einträge“ oben rechts. Speichert sofort.
- **Verlauf**: Balkendiagramm der letzten 6 Zykluslängen (aktueller Balken im Verlauf `#DC6784→#C8405F`, ältere `#F2C4D0`, Radius 8/8/3/3). Zwei Kennzahl-Kacheln. Liste „Häufigste Symptome“.

### 3. Ernährung (Segment: Heute · Woche · Einkauf)
- **Heute**: Karte „Rezeptideen für heute“ mit kcal-Ziel oben rechts. Drei Rezeptzeilen (Icon 44 × 44 Radius 12, Name 14,5/600, Mahlzeit, ~kcal, Chevron). Die Rezepte hängen von der Ernährungsform ab (Alles → Lachs; Vegetarisch/Vegan → Tofu; Vegan → Haferdrink statt Milch). Phasen-Tippkarte `#FCE4E8`. **Tagesziele** als Fortschrittsbalken (8 pt): Energie `#FFA43A`, Eiweiß `#1A6FC0` (Ziel = Gewicht × 1,5 g), Eisen `#C8405F` (16 mg). Sie füllen sich mit Rezepten, die als gegessen markiert sind.
- **Rezept-Detail** (ersetzt die Liste, ohne Header): „← Ernährung“ · Bildfläche 170 hoch Radius 24 (Platzhalter für ein echtes Foto) · Eyebrow „Mahlzeit · Zeit“ in `#C8405F` · Titel 24/700 · 3 Nährwert-Kacheln (kcal, Eiweiß, Eisen, skaliert mit den Portionen) · Karte „Passt zu deiner Phase“ · Zutaten mit Portions-Stepper (1–6, Mengen skalieren; ½ und 1½ als Bruch, sonst Dezimalkomma) · „Zutaten auf die Einkaufsliste“ (danach grün `#E4F2E9` „Auf der Einkaufsliste ✓“) · Zubereitung als nummerierte Schritte (Kreis 28 pt `#3D2B52`) · Haupt-CTA „Als gegessen markieren“ 54 hoch Radius 18 `#3D2B52` → „Gegessen ✓“ `#2F7A4F`.
- **Woche** (Aufklapp-Liste): Kopf mit Zeitraum, „21 Gerichte · Ernährungsform“ und Button „Alle aufklappen/zuklappen“. Pro Tag eine Karte (Radius 22). Der zugeklappte Kopf ist 68 hoch: Wochentag 15/700 + Datum, Phase mit Punkt (Follikelphase als Text `#A0600F` für Kontrast), Badge „HEUTE“, Tages-kcal, 3 überlappende Foto-Thumbnails (34 pt, Radius 10, weißer Rand 2 px, −10 px Überlappung) und ein Chevron, der sich beim Öffnen um 180° dreht (.2s). Aufgeklappt: 3 Zeilen Frühstück/Mittag/Abendessen mit Foto 64 × 64 (Radius 14), Mahlzeit-Label in Farbe (`#B8741A` / `#1A6FC0` / `#C8405F`), Name, kcal + Zubereitungszeit. Ein Tippen öffnet das Rezept. Heute ist standardmäßig aufgeklappt und hat einen Ring `inset 0 0 0 2px #F2B6C4`. Das Menü hängt von der Ernährungsform ab. **Regel: 21 verschiedene Gerichte pro Woche, keine Wiederholung, jedes mit eigenem Foto** (je 7 Frühstücke, Mittagessen und Abendessen). Abwechslung bei den Eisenquellen: Fisch, Rind, Hähnchen, Eier, Käse, Tofu, Tempeh, Linsen, Bohnen, Kichererbsen, Buchweizen, Hafer, Quinoa. Vegetarisch und Vegan ersetzen Fleisch/Fisch bzw. Ei/Milch durch eigene Gerichte (nicht nur umbenannt). `WEEKMENU` prüft beim Aufbau, dass kein Name und kein Foto doppelt vorkommt (Konsolen-Warnung). Die Gerichte von Montag sind die Rezepte unter „Heute“.
- **Einkauf**: Kopfkarte mit Zeitraum, „n von m erledigt“, grünem Fortschrittsbalken und den Buttons „Erledigte ausblenden/zeigen“ und „Liste teilen“. Gruppen nach Supermarkt-Bereich (Obst & Gemüse, Getreide & Hülsenfrüchte, Kühlregal, Vorrat & Gewürze, plus „Aus Rezepten“ für hinzugefügte Zutaten). Zeile: Checkbox, Name, Unterzeile („für Mo, So“ / „vorrätig?“), Menge rechts. Das Kühlregal hängt von der Ernährungsform ab.

### 4. Wissen
Suchfeld (46 hoch, weiß, Radius 16) · horizontal scrollende Themen-Chips (Alle, Zyklus, Training, Ernährung, Körper & Gesundheit; 38 hoch) · Karte „Deine Supplemente“ → Unterseite · Artikelliste (Titel 15/700, Teaser 13 lh 1,5, Lesezeit 11,5/600 `#8A7A9B`, ganze Zeile tippbar).
- **Artikel**: „← Wissen“, Eyebrow Thema · Min, Titel 25/700, Karte „Kurz gesagt“ mit Badge „belegt“ (`#E3EEF6` / `#1E4E7A`), Fließtext 15,5 lh 1,7 (max. ~70 Zeichen pro Zeile), Quellen als Links.
- **Supplemente**: eigene Liste zum Abhaken (Zeilen 62 hoch), Button „+ Supplement hinzufügen“ mit gestricheltem Rand.

### 5. Training
Header-Unterzeile „Diese Woche · x / 4“.
1. Phasen-Hinweis `#FCE4E8`: Der Wochenplan bleibt unabhängig von der Phase.
2. **Deine Woche**: 7 Tages-Buttons (64 hoch, Radius 14). Heute `#FCE4E8`, andere Tage `#FAF3EC`, ausgewählt `#3D2B52` mit weißem Text. Darunter: Name der Einheit und Meta des gewählten Tags.
3. Nur für heute: Zeile „n Übungen · m Sätze“ + Button **Anpassen** (`#FCE4E8`/`#A8324F`) ↔ **Fertig** (`#3D2B52`/weiß, Toast „Training gespeichert“).
4. **Bearbeitungsmodus**:
   - Eingabefeld „Name der Einheit“ (eigene Bezeichnung; erscheint auch auf Heute).
   - Pro Übung: Namensfeld (umbenennbar) · „⇄ Tauschen“ (Alternative aus der Map `ALT`) · ✕ entfernen (`#FCE4E8`/`#A8324F`) · zwei Pillen-Stepper: Sätze (1–8) und Wiederholungen (1–30, Einheit „Wdh.“ oder „/ Seite“).
   - Eigene Übung: Eingabefeld + „Hinzufügen“ (deaktiviert grau `#B3A6BF`, bis Text eingegeben ist).
   - „+ Vorschlag aus der Übungsliste“ (nächste unbenutzte Übung aus `POOL`) · „Auf Vorschlag zurücksetzen“.
   - Jede Änderung setzt das Abhaken des Tages zurück. Die Dauer wird geschätzt: Summe der Sätze × 2,2 Min (min. 10).
5. Ansichtsmodus: Übungsliste zum Abhaken (wie auf Heute, gemeinsamer Zustand).
6. Karte „Was bekannt ist“ mit Badge „kleiner Effekt“ (`#FDF0DC`/`#7A4A0A`). Kurztext, aufklappbar über „Ganze Studienlage lesen“ ↔ „Weniger anzeigen“. Quellen und ein Hinweis zur Pille.
7. Karte zur Lebensphase mit Badge „belegt“.

### 6. Profil
- Kopfkarte: Avatar 72 pt mit Verlauf, Name 20/700, „Dabei seit … · ohne Konto“, Chips (Lebensphase, Ernährungsform, „n× Training“) mit Verlauf `#C8405F→#D9603F`.
- Sicherungszeile: rot getönt `#FCE4E8` („Letzte Sicherung vor 23 Tagen“ + „Sichern“) bzw. grün `#E4F2E9` („Heute gesichert ✓“ + „Teilen“).
- Karten **Zyklus-Daten** (Zykluslänge, Letzte Periode, Periodendauer) und **Körperdaten** (Gewicht mit Zielgewicht, Größe, BMI mit Kategorie, Kalorienziel mit Aktivitätsfaktor). „Anpassen“ springt in die Einstellungen direkt zum passenden Abschnitt.
- Links: Alle Einstellungen, Wochenübersicht, Hilfe & FAQ, Datenschutzerklärung.
- Fußnote: „Rhythmus ist kein Medizinprodukt und stellt keine Diagnosen.“

### 7. Einstellungen (Unterseite von Profil, ohne Header)
„← Profil“, Titel 27/700, grüne Statuszeile „Änderungen werden automatisch gespeichert“ (kein Speichern-Button). **Sticky-Sprungleiste** (top 50, Hintergrund `rgba(250,243,236,.96)`) mit Chips, die weich zum Abschnitt scrollen (Offset −104).
Abschnitte in dieser Reihenfolge:
1. **Dein Profil**: Name, Lebensphase als Radio-Liste (Aufbaujahre ca. 15–29 · Kernjahre ca. 28–40 · Perimenopause ca. 38–50 · Menopause & danach 50+). Aktiv: Hintergrund `#FDF1F3`, Radio `#C8405F`.
2. **Zyklus**: Letzter Periodenbeginn (Datum), Zykluslänge 21–40 und Periodendauer 2–10, jeweils Stepper + Slider (accent `#C8405F`).
3. **Körperdaten**: Gewicht, Größe, Alter, Zielgewicht (optional) im 2-spaltigen Raster. BMI-Zeile automatisch (`#F6F0F8`).
4. **Training**: Trainingstage/Woche 1–7 (Stepper + Slider), Intensität Leicht/Moderat/Intensiv (Segment). Live-Kacheln: Aktivitätsfaktor (`#F0E6FA`) und Kalorienziel (`#FDF1DC`).
5. **Ernährungsform**: Alles / Vegetarisch / Vegan (Radio).
6. **Erinnerungen**: 3 iOS-Schalter (Energie-Check-in, Trainingstag, Supplemente).
7. **Sprache & Darstellung**: Segmente Deutsch/Englisch/Spanisch und Automatisch/Hell/Dunkel mit Hinweistext.
8. **Daten sichern**: Status, „⤓ Sicherung herunterladen“ (primär), „Sicherung einspielen“ (sekundär), Warnhinweis.
9. **Deine Daten**: „Alle Daten löschen“ (Rand `rgba(179,38,30,.25)`, Text `#B3261E`) → Inline-Bestätigung (`#FCE4E8`) mit „Abbrechen“ und „Endgültig löschen“ (`#B3261E`).
10. **Über Rhythmus**: Weiterempfehlen, Bewerten, Rundgang erneut ansehen, Hilfe & FAQ, Datenschutz, Impressum. Darunter „Version 1.6.0“.

### 8. Onboarding (neu in v4, ersetzt das dunkle Original-Formular)
Vollflächiges Overlay unter der Statusleiste, Hintergrund `#FAF3EC`, Padding 20. Es startet bei jedem Erstaufruf, ohne Tab-Leiste.
- **Kopf (Schritt 1–5)**: „← Zurück“ (15/600 `#5E4D72`) links, „Schritt n von 5“ (12,5/600) rechts. Darunter ein Fortschritt aus 5 Segmenten (4 pt hoch, Gap 6, Radius 99): erledigt/aktuell im Verlauf `#C8405F→#D9603F`, offen `#E6DCE6`, Übergang .3s.
- **Schritt-Titel** 28/700 (lh 1,2, −.01em), darunter ein Satz, wofür die Angabe gebraucht wird (14,5, `#6A5A7C`). 22 pt Abstand zum Inhalt.
- **Fußbereich** fest unten (Padding 10/20/34, obere Linie): Haupt-CTA 56 hoch, Radius 18, Verlauf `#C8405F→#D9603F`. **Deaktiviert**: `#E6DCE6` mit Text `#8A7A9B`. Ein Tippen auf den deaktivierten Button zeigt einen Toast mit dem Grund. Darunter optional ein Text-Button (44 hoch).
- **0 · Willkommen**: Logo + Wortmarke „rhythmus“ 20/700 · Headline 40/700 (lh 1,08, −.025em) „Dein Zyklus.“ + „Dein Rhythmus.“ als Textverlauf `#C8405F→#E0703F` · Intro 15,5 · 3 Nutzenzeilen (Icon-Box 46 × 46 Radius 14 in Tönung: Zyklus `#FCE4E8`/`#C8405F`, Training `#E1EEF7`/`#1A6FC0`, Essen `#FDF1DC`/`#B8741A`) · Datenschutz-Hinweis mit Schloss-Icon auf Weiß. Fuß: **Einwilligungs-Checkbox** (Pflicht, DSGVO Art. 9) mit Link zur Datenschutzerklärung → „Jetzt starten“ bleibt gesperrt, bis sie gesetzt ist · „Ich habe eine Sicherung“ (öffnet die Dateiauswahl zum Einspielen).
- **1 · Name**: „Wie dürfen wir dich nennen?“ · Feld 58 hoch, Radius 16, 18/600, Fokus-Ring `0 0 0 4px rgba(200,64,95,.12)`. Pflichtfeld.
- **2 · Lebensphase**: 4 Karten (Padding 16, Radius 18, Rand 1,5 `rgba(61,43,82,.1)`). Gewählt: Rand `#C8405F`, Hintergrund `#FDF1F3`, Radio gefüllt. Standard: Aufbaujahre.
- **3 · Zyklus**: Datum des letzten Periodenbeginns, Zykluslänge (21–40) und Periodendauer (2–10) mit Stepper + Slider. **Live-Vorschau** darunter: Karte im Phasenverlauf mit „Damit bist du heute an Zyklustag n“ und Phasen-Pille. Hinweis „Unsicher? Schätze einfach.“
- **4 · Körperdaten & Training**: Gewicht, Größe, Alter, Zielgewicht (optional) · Trainingstage 1–7 · Intensität. **Live**: dunkle Karte `#3D2B52` mit Kalorienziel 24/700 und Aktivitätsfaktor. Text-Button „Später eintragen“ überspringt den Schritt.
- **5 · Ernährung**: 3 Karten (Alles / Vegetarisch / Vegan).
- **6 · Fertig**: Häkchen-Kreis 76 pt im Verlauf mit Schatten `0 14px 30px -12px rgba(200,64,95,.6)` · „Alles bereit, {Name}.“ 28/700 · Zusammenfassung (Lebensphase, heutiger Zyklustag + Phase, Kalorienziel, Training, Ernährung) · CTA „Zu meinem Heute“ → schließt das Onboarding und öffnet Heute.
- Alle Werte schreiben direkt in `cfg` (dieselben Felder wie in den Einstellungen).

### 9. Zyklusbericht – Export-Screen (neu in v4)
Einstieg: dunkle Karte `#3D2B52` unter Zyklus → Verlauf („Zyklusbericht für deinen Termin“ + weißer Button „Als PDF exportieren“) sowie ein Sekundär-Button unter Zyklus → Symptome. Der Screen hat keinen Header, dafür „← Zyklus“.
- Titel „Zyklusbericht“ 27/700 + Satz zum Zweck.
- **Vorschau-Karte** `#EFE5DC`: Seiten-Miniatur 92 × 130 (weiß, Radius 6, Schatten). Ihre Blöcke erscheinen oder verschwinden mit den Schaltern. Daneben „1 Seite · A4“, Zusammenfassung „n Zyklen · Zeitraum“ und der Hinweis „Wird auf deinem Gerät erstellt. Nichts wird hochgeladen.“
- **Zeitraum**: Segment Letzte 3 · Letzte 6 · Alle.
- **Inhalt**: 4 iOS-Schalter: Zykluslängen und Periode · Symptome nach Zyklustag · Blutungsstärke · Name auf dem Bericht.
- **CTA** 54 hoch Radius 18, in drei Zuständen: „PDF erstellen“ (Verlauf) → „Wird erstellt …“ (`#8A7A9B`, ca. 1 s) → „Teilen oder speichern“ (`#3D2B52`, öffnet das native Teilen-Menü). Nach dem Erstellen erscheint eine grüne Dateizeile (`#E4F2E9`) mit Dateiname `Zyklusbericht_{Name_}2026-09.pdf`. Jede Änderung an den Optionen setzt den Zustand zurück. Ist kein Inhalt gewählt, erscheint ein Toast.
- Fußnote: „Selbst erfasste Angaben, keine Diagnose.“

### 10. Zyklusbericht – PDF-Layout (A4, 794 × 1123 px bei 96 dpi)
Weiß, Padding 44/56/32, vertikaler Gap 16, Textfarbe `#2A1F38`. Das PDF wird auf dem Gerät erzeugt (z. B. expo-print / PDFKit / UIGraphicsPDFRenderer). Poppins muss eingebettet sein.
1. **Kopf**: Logo 36 + „rhythmus“ 18/700 + „Selbst erfasste Zyklusdaten“ · rechts „Zyklusbericht“ 26/700 + Erstellungsdatum. Untere Linie 2 px `#3D2B52`.
2. **Meta** (4 Spalten, Label 10,5/700 uppercase .08em `#6A5A7C`, Wert 14/600): Name (oder „nicht angegeben“), Alter, Zeitraum, erfasste Zyklen.
3. **Kennzahlen** (4 Kacheln, Rand 1 px `#E6DCE6`, Radius 10): Ø Zykluslänge + Spanne, Ø Periodendauer + Spanne, häufigstes Symptom mit Zyklustagen und Häufigkeit, aktueller Zyklus.
4. **Zyklen im Überblick** (optional): Tabelle mit Spalten 40 / 110 / flexibel / 90 / 120 / 80: Nr., Beginn, Zykluslänge (Balken `#9C84B8` auf `#F3EDF4` + Wert, nowrap), Periode, stärkste Blutung, Anzahl Symptome. Zeilen 26 hoch, Linien `#EEE6EE`.
5. **Symptome nach Zyklustag** (optional): Heatmap mit 30 Spalten (Zyklustag) × Symptomzeilen. Darüber ein Phasenband (6 pt, errechnet) und Tageszahlen 1/5/10/…/30. Zellen 14 hoch Radius 3. Stufen nach Anteil der Zyklen, in denen das Symptom an diesem Tag eingetragen wurde: nie `#F5EFF3` · selten <⅓ `#F4CBD5` · manchmal ≤⅔ `#E28CA3` · häufig >⅔ `#C8405F`. Legende rechts, Erklärsatz mit n darunter.
6. **Blutungsstärke Tag 1–7** (optional): Säulen (Chart-Höhe 64) mit Durchschnitt pro Tag und Label Stark (≥2,5, `#C8405F`) / Mittel (≥1,5, `#E28CA3`) / Leicht / Schmier (`#F4CBD5`). Skala: Schmier = 0,5, Leicht = 1, Mittel = 2, Stark = 3.
7. **Fuß** (am Seitenende): Disclaimer „Selbst erfasste Angaben … ersetzt keine ärztliche Untersuchung.“ + „Seite 1 von 1“. Bei mehr als 6 Zyklen oder mehr als 7 Symptomen: Tabelle/Heatmap auf Seite 2 umbrechen, dort den Kopf verkleinert wiederholen.

### Icon-Set (neu in v4)
Alle Emojis sind ersetzt. Die Icons sind Linien-Icons im 24er-Raster, Strich 1,8 (klein 2,0), runde Enden und Ecken, `fill: none`, eingefärbt über `currentColor` in der Farbe des Bereichs. Die Pfade stehen im Objekt `IC` der HTML-Datei (moon, cloud, sun, bolt, ovu, dumbbell, bowl, sunrise, leaf, wheat, snow, jar, receipt, run, rest, gear, calendar, chat, lock, share, star, compass, doc). Ihr könnt sie 1 : 1 übernehmen oder gleichwertig aus Lucide/Phosphor (Linienstil) ersetzen.
- Energie: moon / cloud / sun. Kacheln: bolt (`#B8741A`), ovu (`#8646D2`), dumbbell (`#1A6FC0`), bowl (`#5E4D72`).
- Mahlzeiten: sunrise (Frühstück, `#B8741A`) · sun (Mittag, `#1A6FC0`) · moon (Abend, `#C8405F`).
- Einkaufsbereiche: leaf · wheat · snow · jar · receipt. Wochentage: dumbbell · run · rest.
- Tagesziele: farbiger Punkt 8 pt statt Emoji. Symptom-Chips: nur Text.
- **Rezeptbild**: echter Foto-Platz 200 hoch, Radius 24 (im Prototyp per Drag-and-drop befüllbar). Echte Fotos werden benötigt.

## Berechnungen
- **Grundumsatz (Mifflin-St Jeor, Frau)**: `10·Gewicht + 6,25·Größe − 5·Alter − 161`. Ist ein Zielgewicht gesetzt, wird es statt des Gewichts verwendet.
- **Aktivitätsfaktor**: Basis Leicht 1,09 / Moderat 1,19 / Intensiv 1,29, plus 0,08 pro Trainingstag.
- **Kalorienziel**: `max(1200, round(Grundumsatz × Faktor / 10) × 10)`.
- **BMI**: Gewicht / (Größe m)². Kategorien <18,5 / <25 / <30 / ≥30.
- **Heutiger Zyklustag (Onboarding)**: `((heute − letzter Beginn) mod Zykluslänge) + 1`. Phase: ≤ Periodendauer → M, < Eisprung−1 → F, Eisprung ±1 → O (Eisprung = Länge − 14), sonst L.
- **Phasen (28-Tage-Modell im Mock)**: Tag 1–3 M, 4–10 F, 11–13 O, 14–26 L. In Produktion müssen die Phasen aus Periodenbeginn, Zykluslänge und Historie berechnet werden.

## Zustand
- **Persistiert (lokal, kein Konto)** `cfg`: name, since, phase, last (ISO-Datum), cycleLen, periodLen, weight, height, age, goal, days, intensity, diet, lang, theme, rem {energy, training, supp}. Jede Änderung wird sofort gespeichert. Die Werte kommen aus dem Onboarding.
- **Sollte ebenfalls persistiert werden** (im Mock nur Sitzung): Trainingsplan pro Tag (`titles`, `ex[] {n, sets, reps, u}`), erledigte Übungen, Symptome pro Tag, Energie pro Tag, gegessene Rezepte, Einkaufsliste (abgehakt + hinzugefügte Zutaten), Supplemente, Periodenende.
- Onboarding: `ob` (Schritt 0–6 oder null = abgeschlossen; in Produktion als Flag persistieren), `consent` (persistieren, mit Datum und Version der Datenschutzerklärung).
- Export: `exp`, `expRange` (3/6/alle), `expOpt {cycles, sym, bleed, name}`, `expGen`, `expDone`.
- UI-Zustand: tab, Unter-Segmente (zSeg, eSeg), pView (main/settings), wView (list/article/supp), recipe + portions, editEx, delConfirm, toast.
- Gemeinsam genutzte Daten: Name der Einheit und Übungen erscheinen auf Heute und Training. Das Kalorienziel steht auf Heute, im Ernährungs-Header, in den Tageszielen, im Profil und in den Einstellungen. Die Ernährungsform steuert Rezepte und Einkaufsliste.
- Beim Wechsel des Tabs: Unteransichten zurücksetzen und nach oben scrollen.

## Design-Tokens
**Marke / Text**
- Aubergine (Text, Primär-Buttons) `#3D2B52` · Sekundärtext `#5E4D72` · Tertiärtext `#6A5A7C` · deaktiviert/durchgestrichen `#8A7A9B` · Chevron `#B3A6BF` · Checkbox-Rand `#CDBFD6`
- Rosa-Akzent `#C8405F` · dunkles Rosa (Links auf Rosa) `#A8324F` · Hero-Verlauf `#C8405F → #DC6784` · CTA-Verlauf `#C8405F → #D9603F` · Avatar `#D25C7E → #9C84B8`
- App-Hintergrund `#FAF3EC` · Canvas `#EFE6DD` · Segment-Hintergrund `#EFE5DC` · Karten `#FFFFFF`
- Erfolg `#2F7A4F` / `#E4F2E9` · Gefahr `#B3261E` · Rosa-Tönung `#FCE4E8`

**Phasen** (Farbe · Verlauf · Text auf Farbe · Tönung)
- Menstruation `#C8405F` · `#C23F63→#CF4D71` · weiß · `#FCE4E8`
- Follikelphase `#FFA43A` · `#FFA43A→#FFBE5C` · **`#3D2B52`** (dunkler Text auf Orange) · `#FFF1DC`
- Ovulation `#8646D2` · `#8646D2→#9559DD` · weiß · `#F0E6FA`
- Lutealphase `#1A6FC0` · `#1A6FC0→#2582D4` · weiß · `#E1EEF7`

**Badges**: belegt `#E3EEF6`/`#1E4E7A` · kleiner Effekt `#FDF0DC`/`#7A4A0A` · Phase `#C8405F`/weiß.

**Typografie**: Poppins 400/500/600/700. Screen-Titel 27/700 · Hero 28/700 · Rezepttitel 24/700 · Kennzahl 21/700 · Kartentitel 15–17/700 · Body 14–15,5 (lh 1,5–1,7) · Meta 12–13 · Eyebrow 12,5/700 uppercase .06em · Badge 11/700 .06em · Tab-Label 10,5/600.

**Radien**: 8 (Checkbox, Badge) · 10–12 (kleine Buttons, Icon-Boxen) · 14–16 (Felder, Buttons, Segmente) · 18 (Haupt-CTA) · 22 (Kacheln) · 24 (Karten) · 99 (Pillen, Chips).

**Abstände**: 4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 24. Kartenabstand 12, Abschnittsabstand in den Einstellungen 24.

**Schatten**: nur beim aktiven Segment `0 1px 4px rgba(61,43,82,.12–.14)` und beim Schalterknopf `0 1px 3px rgba(0,0,0,.25)`.

## Assets
- `assets/logo-mark.png`: Rhythmus-Logo, freigestellt (transparent).
- Icons: siehe „Icon-Set“ (Pfade in `ICON` für die Tabs und in `IC` für alle übrigen).
- Rezeptfotos: Die Prototyp-Fotos sind frei nutzbare Pexels-Bilder (Pexels-Lizenz, IDs im Objekt `IMG_ID`, eine ID pro Gericht). Sie sind **Platzhalter mit echter Anmutung**. Für die Produktion eigene Fotos der tatsächlichen Rezepte erstellen (3 : 2, mind. 1080 px breit, Tageslicht, Draufsicht oder 45°).
- Schrift: Poppins (Google Fonts).

## Noch offen / nicht enthalten
- Dunkelmodus ist nur als Einstellung vorhanden, nicht gestaltet.
- Die Artikeltexte sind Platzhalter.

## Screenshots
Im Ordner `screenshots/` liegen 30 Aufnahmen der App (v3-Stand) sowie in `screenshots/v4/` das Onboarding (Schritt 0–6), der Export-Screen und der PDF-Bericht. Die App-Aufnahmen zeigen die Screens und ihre wichtigsten Zustände, nummeriert in der Reihenfolge der Tabs: Heute (01–02), Zyklus (03–07), Ernährung inkl. Rezept-Detail (08–14), Wissen (15–17), Training inkl. Bearbeitungsmodus (18–22), Profil (23–24) und Einstellungen (25–30). „-unten“ zeigt denselben Screen weiter gescrollt. Die Icons sind dort noch Emojis, maßgeblich ist v4. Die Screenshots dienen nur der Orientierung. Maßgeblich für exakte Werte sind diese README und die HTML-Datei.

## Dateien
- `Rhythmus App v4.dc.html`: **Hauptreferenz** mit Onboarding, Icon-Set und PDF-Export.
- `image-slot.js`: Foto-Platzhalter für den Prototyp.
- `Rhythmus App v3.dc.html`: Vorgängerstand, voll interaktiv. Sämtliche Daten (Rezepte, Übungen, Einkaufsliste, Texte) stehen als Konstanten im `<script>`-Block.
- `support.js`: Laufzeit, damit die HTML-Datei im Browser läuft.
- `assets/logo-mark.png`: Logo.
- `Rhythmus Redesign v2.dc.html`: frühere Explorationsstufe, nur zum Vergleich.
