# Instagram-Startkacheln für rhythmus.app

Neun fertige Posts (1080×1350 PNG, 4:5) für den Einstieg des Accounts, plus Profilbild.
Alles aus dem echten Logo (`Logo/rythmus2 - Kopie.png`) und den Design-Tokens der App
gebaut – Poppins, coral/orange/blue/purple, Cremehintergrund.

## Warum 4:5 und nicht quadratisch

Instagram zeigt das Profilraster seit 2025 in **3:4 hochkant**. Am echten Profil
gemessen: Zelle 315×420 px mit `object-fit: cover`. Ein quadratischer Post verliert
darin **25 % der Breite** – bei einer Textkachel fehlt dann der erste Buchstabe jeder
Zeile. Bei 4:5 sind es nur 6,25 % (je 34 px), und die liegen im Rand.

Faustregel für eigene Kacheln: **alles Wichtige mindestens 96 px vom linken und
rechten Bildrand entfernt halten.** `grid-vorschau.png` zeigt die Kacheln genau so
beschnitten, wie das Profil sie darstellt.

## Dateien

| Datei | Inhalt |
|---|---|
| `posts/01-logo-links.png` | „Dein Zyklus." (linkes Drittel des Logo-Banners) |
| `posts/02-logo-mitte.png` | Logo + Wortmarke (Mitte des Banners) |
| `posts/03-logo-rechts.png` | „Dein Rhythmus." (rechtes Drittel) |
| `posts/04-was-ist-rhythmus.png` | Was die App macht |
| `posts/05-vier-phasen.png` | Die vier Zyklusphasen in den Markenfarben |
| `posts/06-ohne-konto.png` | Datenschutz – kein Konto, kein Server |
| `posts/07-funktionen.png` | Funktionsüberblick |
| `posts/08-ehrlich.png` | Haltung: keine Wirkversprechen |
| `posts/09-los-gehts.png` | Call to Action |
| `posts/profilbild.png` | 320×320 Profilbild (nur die Bildmarke) |
| `grid-vorschau.png` | So sieht das Profil danach aus (mit echtem 3:4-Beschnitt) |

Die ersten drei Kacheln sind ein durchgehendes Banner (3240×1350), zerschnitten in drei
Teile. Im Profilraster ergeben sie zusammen eine Zeile; einzeln im Feed funktioniert
jede für sich als ruhige Markenkachel.

## Wichtig: Reihenfolge beim Hochladen

Instagram sortiert **neueste Kachel oben links**. Damit das Raster wie in
`grid-vorschau.png` aussieht, musst du **rückwärts posten**:

```
09 → 08 → 07 → 06 → 05 → 04 → 03 → 02 → 01
```

Also zuerst `09-los-gehts.png`, ganz zum Schluss `01-logo-links.png`.
Die drei Banner-Kacheln (03 → 02 → 01) am besten direkt hintereinander, sonst steht
die Zeile eine Weile halb da.

## Bildtexte

**01 – Dein Zyklus.**
> Dein Zyklus ist kein Störfaktor. Er ist Information.
> Wir bauen daraus eine App. 🌙

**02 – Logo**
> Hallo. Wir sind Rhythmus.
> Eine kostenlose App, die Training, Ernährung und Erholung an deinen Zyklus anpasst.
> Kein Konto, keine Werbung, keine Daten auf fremden Servern.
> Link in Bio.

**03 – Dein Rhythmus.**
> Nicht härter. Passender.

**04 – Was ist Rhythmus?**
> Die meisten Trainingspläne behandeln jede Woche gleich. Dein Körper nicht.
> Rhythmus plant Sport, Mahlzeiten und Erholung entlang deiner Zyklusphase – und passt
> sich an, wenn dein Energie-Check-in etwas anderes sagt als der Plan.

**05 – Vier Phasen**
> Menstruation, Follikelphase, Eisprung, Lutealphase.
> Vier Phasen, vier Belastungsempfehlungen – jeweils als Vorschlag, nie als Vorschrift.
> Wie fühlt sich deine Woche gerade an?

**06 – Kein Konto**
> Du tippst auf „Los geht's" und bist drin. Keine E-Mail, kein Passwort.
> Alle Einträge bleiben lokal auf deinem Gerät. Sichern und löschen kannst du sie
> jederzeit selbst – in den Einstellungen.

**07 – Funktionen**
> Zykluskalender, Energie-Check-in, Trainingsplan, Symptomtagebuch, Mahlzeiten,
> Einkaufsliste, Supplemente, Datensicherung. Auf Deutsch, Englisch und Spanisch.

**08 – Ehrlich statt Hype**
> Kurz und ehrlich: Die Studienlage zu zyklusgesteuertem Training ist dünn und
> uneinheitlich. Wir versprechen dir deshalb keine Hormonwunder.
> Was Rhythmus kann: Belastung nach deinem tatsächlichen Befinden steuern, sauber
> periodisieren und dir helfen dranzubleiben. Das reicht schon weit.
> Kein Ersatz für ärztlichen Rat.

**09 – Fang heute an**
> Kostenlos, werbefrei, ohne Konto. Im Browser öffnen und loslegen.
> → rhythmus.app

**Hashtags** (unter jeden Post, 8–12 reichen)
`#zyklus #zyklustracking #zyklusbasiertestraining #frauengesundheit #menstruation
#krafttraining #frauenimsport #fitnessapp #periodentracker #selfcare #zyklusphasen
#trainingsplan`

## Anpassen

Texte und Farben stehen alle in `build.py` (Block `TILES`, Panorama darunter).
Ändern, dann neu bauen:

```bash
cd "/Users/patricksarpen/Desktop/Claude Cowork/rhythmus-v2/instagram" && python3 build.py && python3 src/grid.py
```

Braucht nur Google Chrome (headless) und Python 3 – keine Bibliotheken, kein Node.

`src/` enthält die freigestellten Logoteile (`mark.png`, `mark-white.png`,
`wordmark.png`, `tagline.png` – transparent, aus dem Original extrahiert) sowie
das erzeugte HTML zur Kontrolle.

## Hinweis zum CTA

Kachel 09 verweist auf **rhythmus.app** (die eigene Domain, liegt auf Netlify und
antwortet mit 200). Sobald der App-Store-Eintrag öffentlich ist bzw. der Play-Test
offen läuft, den Text in `build.py` austauschen (Suchbegriff `rhythmus.app`) und
neu bauen.

---

# Karussells (Redaktionsplan Woche 1–3)

Drei mehrteilige Beiträge, gebaut vom selben Skript. Texte stehen in `build.py` im
Block `CAROUSELS`, Ausgabe landet in `posts/karussells/<ordner>/`.

| Ordner | Slides | Thema | Woche |
|---|---|---|---|
| `k1-evidenz` | 6 | Was zyklusgesteuertes Training wirklich belegt | 1 |
| `k2-wasser` | 5 | Vor der Periode schwerer, ohne zugenommen zu haben | 2 |
| `k3-reds` | 6 | Ausbleibende Periode als Warnsignal (RED-S) | 3 |
| `k4-zykluslaenge` | 6 | Zykluslänge und warum Tag 14 danebenliegt | 4 |
| `k5-eisen` | 5 | Eisenbedarf – erst Ferritin messen | 5 |

Alle drei folgen demselben Aufbau: **Slide 1 Hook** (das, was im Raster zu sehen ist),
**Mitte Beleg**, **letzte Slide Abbinder** im Farbverlauf mit `rhythmus.app`.
Hochgeladen wird in Slide-Reihenfolge – bei Karussells sortiert Instagram *nicht* rückwärts.

## Bildunterschriften

Alle drei verweisen auf den passenden Artikel unter `rhythmus.app/wissen`. Das ist
Absicht und der eigentliche Zweck des Umbaus: Die Bildunterschrift trägt die
Aussage, der Artikel trägt die Belege – und die stehen dort dauerhaft, auch wenn
hier später gekürzt wird. Nebenbei bringt jeder Beitrag damit Leute auf die
Website statt nur ins Profil.

**Kein anklickbarer Link in Beiträgen.** Instagram macht URLs in der
Bildunterschrift nicht klickbar. Die Adresse trotzdem ausschreiben (sie lässt
sich markieren und kopieren) und zusätzlich für die Dauer des Beitrags in die Bio
legen. In Stories geht der Link-Sticker.

---

**K1 – Evidenz** → `rhythmus.app/wissen/zyklusbasiertes-training-evidenz/`

> „In der Follikelphase baust du mehr Muskeln auf." Hast du das auch schon zehnmal gelesen?
>
> Wir haben nachgeschaut, was davon belegt ist. Kurzfassung: weniger, als der Ton der Beiträge vermuten lässt.
>
> 1. Die Übersichtsarbeiten finden keine einheitliche Wirkung der Zyklusphase auf Kraft und Leistung.
> 2. Die gefundenen Effekte sind klein, die Stichproben meist auch.
> 3. Die Phase wird in vielen Studien geschätzt statt gemessen – damit steht und fällt das Ergebnis.
>
> Was dagegen gut belegt ist: Dein Befinden schwankt über den Zyklus. Schlaf, Ruhepuls, Motivation, Schmerz.
>
> Deshalb steuert Rhythmus über Autoregulation statt über Hormontheorie. Die Phase ist Kontext, kein Kommando.
>
> 📄 Die Langfassung mit allen Studien, verlinkt und nachlesbar:
> rhythmus.app/wissen/zyklusbasiertes-training-evidenz
>
> ⚠️ Das ist keine medizinische Beratung.
>
> Speicher dir das für die nächste Diskussion darüber. Und schick es der Person, die dir den Hormon-Trainingsplan geschickt hat.

---

**K2 – Wasser** → `rhythmus.app/wissen/wassereinlagerungen-vor-der-periode/`

> Du trainierst seit Wochen sauber. Und dann zeigt die Waage plötzlich mehr.
>
> In der zweiten Zyklushälfte bindet dein Körper mehr Wasser. Dein Körperfett hat sich in dieser Woche nicht verändert – dafür wäre ein Energieüberschuss nötig, den ein paar Tage gar nicht hergeben.
>
> Das Problem ist nicht das Wasser. Das Problem ist, dass genau in dieser Woche die meisten aufhören – weil sie die Zahl für ein Urteil über ihr Training halten.
>
> Was stattdessen hilft:
> → Zyklus für Zyklus vergleichen, immer an derselben Stelle
> → In der Woche vor der Periode die Waage stehen lassen
> → Kraftwerte, Umfänge und Schlaf sagen mehr als das Gewicht
>
> 📄 Ausführlich, mit Quellen und einer Anleitung zum sinnvollen Messen:
> rhythmus.app/wissen/wassereinlagerungen-vor-der-periode
>
> ⚠️ Wie stark das ausfällt, ist sehr individuell – eine feste Zahl dafür gibt es nicht.
>
> Speicher dir das für die Woche vor deiner Periode. Und schick es der Freundin, die gerade kurz davor ist hinzuschmeißen.

---

**K3 – RED-S** → `rhythmus.app/wissen/periode-bleibt-aus-sport/`

> Wenn die Periode ausbleibt, hört man erschreckend oft: „Dann läuft das Training ja."
>
> Das Gegenteil ist der Fall. Es hat einen Namen: RED-S, relativer Energiemangel im Sport.
>
> Wenn dein Körper über längere Zeit weniger Energie bekommt, als Training und Grundumsatz zusammen brauchen, fährt er herunter, was gerade nicht überlebenswichtig ist. Der Zyklus verschwindet oft zuerst. Knochendichte, Immunsystem und Leistung folgen.
>
> Warnzeichen:
> → Periode bleibt aus oder wird unregelmäßig
> → Dauermüdigkeit, Leistung fällt trotz mehr Training
> → Infekte häufen sich, Verletzungen heilen langsamer
> → Schienbein- oder Knochenschmerzen ohne klaren Auslöser
>
> 📄 Der ganze Text, mit Quellen und den Zeichen im Detail:
> rhythmus.app/wissen/periode-bleibt-aus-sport
>
> ⚠️ Das ist keine Diagnose und Rhythmus stellt keine. Bleibt deine Periode drei Monate oder länger aus, gehört das in die gynäkologische Praxis – auch wenn du dich gut fühlst.
>
> Schick das jemandem, die das gerade als Erfolg verbucht.

## Erledigt: die Quellenfrage bei K1

Slide 3 sagte ursprünglich „quellen in der bildunterschrift". Bei einem Beitrag,
dessen ganze Aussage „prüf die Belege" ist, wäre eine fehlende oder falsche
Quellenangabe der teuerste denkbare Fehler gewesen.

Seit dem 02.09.2026 steht auf der Slide **„quellen: rhythmus.app/wissen"**, und
dort liegt der Artikel mit der vollständigen, verlinkten Belegliste. Die Zusage
ist damit dauerhaft eingelöst – unabhängig davon, was in der Bildunterschrift
steht oder ob sie später gekürzt wird.

---

**K4 – Zykluslänge** → `rhythmus.app/wissen/wie-lang-ist-ein-normaler-zyklus/`

> „Eisprung an Tag 14." Diese Regel steht in fast jeder Erklärung – und trifft auf die wenigsten zu.
>
> Sie geht von einem festen 28-Tage-Zyklus aus. Zyklen zwischen 21 und 35 Tagen sind aber unauffällig, und auch bei derselben Person schwankt die Länge von Monat zu Monat.
>
> Der eigentliche Denkfehler steckt woanders: Die beiden Zyklushälften sind unterschiedlich stabil.
>
> → Die Follikelphase (Periode bis Eisprung) ist die variable. Sie wird länger oder kürzer.
> → Die Lutealphase danach ist über Zyklen hinweg deutlich konstanter, meist 12 bis 14 Tage.
>
> Deshalb rechnet man besser vom Beginn der nächsten Periode rückwärts statt von der letzten vorwärts. Bei einem 32-Tage-Zyklus liegt der Eisprung dann eher um Tag 18 – die Vorwärtsrechnung läge vier Tage daneben.
>
> Genau so rechnet Rhythmus.
>
> 📄 Ganzer Text mit Quellen:
> rhythmus.app/wissen/wie-lang-ist-ein-normaler-zyklus
>
> ⚠️ Es bleibt eine Schätzung. Den tatsächlichen Zeitpunkt zeigen nur Messungen. Zur Verhütung ist keine dieser Rechnungen geeignet – auch unsere nicht.
>
> Speicher dir das, wenn du deinen Zyklus für unregelmäßig hältst. Vielleicht ist er es gar nicht.

---

**K5 – Eisen** → `rhythmus.app/wissen/eisen-periode-sport/`

> Müde, blass, Leistung im Keller – und im Regal steht das Eisenpräparat. Bitte nicht.
>
> Der erhöhte Bedarf ist real: Über die Menstruation geht regelmäßig Eisen verloren, und mit intensivem Ausdauertraining steigt das Risiko weiter. Sportlerinnen gelten ausdrücklich als Risikogruppe.
>
> Trotzdem ist die Dose auf Verdacht die falsche Reihenfolge. Müdigkeit ist unspezifisch – sie kann von zu wenig Schlaf kommen, von zu wenig Energie insgesamt, von der Schilddrüse. Wer rät, behandelt womöglich das Falsche und übersieht die eigentliche Ursache.
>
> Die richtige Reihenfolge:
> → Ferritin bestimmen lassen. Das ist der Speicherwert; Hämoglobin allein fällt erst, wenn die Speicher schon leer sind.
> → Dosis ärztlich festlegen lassen, nicht selbst.
> → Unabhängig davon: Vitamin C zur Mahlzeit verbessert die Aufnahme, Kaffee und Tee besser eine Stunde davon trennen.
>
> 📄 Ausführlich, mit Quellen:
> rhythmus.app/wissen/eisen-periode-sport
>
> ⚠️ Zu viel Eisen ist nicht harmlos – der Körper hat keinen wirksamen Weg, einen Überschuss loszuwerden.
>
> Wir empfehlen dir kein Eisen. Wir empfehlen dir einen Blutwert. Schick das jemandem, die gerade zur Drogerie will.

---

# Reels

`reels/reels.py` baut fertige MP4s (1080×1920, 30 fps) ohne Kamera und ohne Aufnahme.
Aufruf: `python3 reels.py`, Ergebnis in `reels/out/`.

## Warum diese Kette

Auf dem Mac ist kein ffmpeg installiert, und `simctl` kann in dieser Xcode-Version
kein Video aufnehmen. Beides wird auch nicht gebraucht:

1. **`reels.py`** schreibt eine Einzelseite mit einer `seek(frame)`-Funktion. Jede
   Bewegung ist eine reine Funktion der Framenummer – keine CSS-Keyframes, keine Uhr.
   Nur so ist jeder Frame reproduzierbar.
2. **`capture.mjs`** fährt Chrome über das DevTools-Protokoll und schießt Frame für
   Frame. Ein Browserstart für alle Frames; ein Start pro Frame würde Stunden dauern.
   Node 22 bringt `WebSocket` global mit, deshalb ohne npm-Abhängigkeit.
3. **`encode.swift`** macht daraus per AVFoundation ein H.264-MP4 mit stiller Tonspur.

Neu kompilieren nach Änderungen am Encoder:
`xcrun swiftc -O encode.swift -o encode`

## Fallstrick beim Encoder

`AVAssetWriter` will **nicht abgefragt, sondern bedient werden**. Eine Schleife auf
`isReadyForMoreMediaData` läuft die ersten ~30 Bilder durch und blockiert dann für
immer, ohne Fehlermeldung – der Writer bleibt dabei im Status `.writing`, es sieht
also nicht nach einem Fehler aus. Richtig ist `requestMediaDataWhenReady(on:)`.
Damit sind 480 Frames in etwa fünf Sekunden kodiert.

Die Tonspur ist absichtlich stumm. Musik legst du in Instagram drüber – das ist auch
für die Reichweite besser, weil du dort auf laufende Audios zugreifen kannst. Ganz
ohne Audiospur zickt der Upload aber gelegentlich, deshalb die Stille.

## Bildaufbau: die Instagram-Bedienelemente

Instagram legt seine eigene Oberfläche über das Video. Alles Wichtige liegt deshalb
zwischen **y = 250 und y = 1470** und innerhalb **x = 80 bis 1000**. Das Telefon ist
mit 500 × 1000 px bewusst nicht größer – mehr würde unten in die Bildunterschrift und
rechts in die Aktionsknöpfe laufen.

Folge davon: Die Texte *in* der App sind bei dieser Größe nicht lesbar. Das ist so
gewollt und bei Bildschirm-Reels normal – die App liefert die Wiedererkennung, die
Aussage trägt die eingeblendete Zeile darunter.

## Texte und Timing ändern

Alles im Block `REEL` in `reels.py`: `hook`, `szenen` (Startzeit, Screenshot,
Bildunterzeile), `ende`, `endtext`. Die Screens sind echte App-Screenshots aus
`play-assets/screenshots/`.

Zum Timing: Der Hook steht 1,8 s, danach je 2,7 s pro Screen, 2,9 s Abbinder. Länger
als zwei Sekunden statischer Hook ist riskant – das ist die Stelle, an der die meisten
wegwischen.

## Bildunterschrift für Reel 01

> Wir haben eine Zyklus-App gebaut, die kein Konto von dir will.
>
> Kein Login, keine Registrierung, keine Daten auf fremden Servern. Du öffnest die Seite, tippst auf „Los geht's" und bist drin. Alles bleibt lokal auf deinem Gerät – und geht mit einem Tipp wieder raus, als Sicherungsdatei.
>
> Drin ist: Zykluskalender, täglicher Energie-Check-in, Trainingsplan, phasenpassende Mahlzeiten samt Einkaufsliste, Supplemente und Symptomtagebuch. In Deutsch, Englisch und Spanisch.
>
> Kostenlos. Werbefrei. Bleibt auch so.
>
> 👉 rhythmus.app – Link ist auch im Profil.
>
> Speicher dir das, wenn du gerade eine Zyklus-App suchst und keine Lust auf noch ein Konto hast.

**Beim Hochladen:** Ton in Instagram hinzufügen (ein leise gestelltes, laufendes Audio),
Titelbild auf Frame 0 setzen, und „Auch im Feed teilen" anlassen – das Reel ist
gleichzeitig Pin 1 des Profils.

## Reel 02 – „Der halbe Tag"

`reels/reel02.py` · 1080×1920 · 17,8 s. Eigene Datei, weil dieses Reel keine
Screenshots zeigt, sondern eine gebaute Erklärgrafik – Schriften, Logo und Wellenform
importiert es aus `reels.py`. So unterscheiden sich die beiden Beiträge im Raster.

**Der Hook weicht bewusst vom Redaktionsplan ab.** Dort stand „Der Rechenfehler, den
fast jede Zyklus-App macht". Das ist eine Behauptung über fremde Software, die sich
nicht belegen lässt und als vergleichende Werbung angreifbar wäre. Der gebaute Hook
lautet deshalb **„Unsere App zeigte den falschen Tag. Jeden Nachmittag."** – überprüfbar,
teilbarer, und er passt zur Haltung des Kanals.

Faktenlage, im Code nachgeprüft:

| | Datei | Formel |
|---|---|---|
| alt | `PC Dateien/rhythmus-app/src/pages/Today.tsx:54` | `Math.round((Date.now() - start) / 86_400_000) + 1` |
| neu | `rhythmus-v2/src/pages/Today.tsx:67` | `differenceInCalendarDays(new Date(), start) + 1` |

Der Zyklustag daneben rechnete immer schon in Kalendertagen (`cycle.ts:48`). Ab 12:00
rundet die alte Formel auf – und dann zeigten zwei Zahlen auf demselben Bildschirm
verschiedene Tage.

### Bildunterschrift

> Unsere eigene App hat den falschen Zyklustag angezeigt. Jeden Tag ab mittags.
>
> Der Grund: Auf dem Bildschirm standen zwei Zahlen nebeneinander – Zyklustag und Periodentag – und die eine zählte Kalendertage, die andere rundete Millisekunden. Ab 12:00 Uhr rundete sie auf. Ergebnis: ein Tag zu viel, jeden Nachmittag.
>
> Warum das nicht egal ist: Der Zyklustag steuert die Phase, und die Phase steuert Trainingsvorschlag, Erholung und Kalorienziel. Ein Tag daneben heißt an den Phasenübergängen: falscher Plan.
>
> Prüf deine App in 10 Sekunden:
> 1. Morgens auf den Zyklustag schauen.
> 2. Nachmittags noch einmal – ohne dass ein Tag vergangen ist.
>
> Springt die Zahl, rechnet sie falsch.
>
> Wir schreiben das nicht, um irgendjemanden schlechtzumachen. Wir schreiben es, weil der Fehler aus unserem eigenen Code kam und uns erst beim Neuaufbau aufgefallen ist. Behoben ist er seit der aktuellen Version.
>
> Schick das jemandem, die ihren Zyklus trackt.

---


## Reel 04 – „Was sammelt deine App?"

`reels/reel04.py` · 1080x1920 · 16,4 s. Eigene Datei wie Reel 02, importiert
Schriften, Logo und Wellenform aus `reels.py`.

**Das Thema weicht vom Plan ab.** Dort stand „Drei Einstellungen, die deine
Perioden-App standardmäßig anhat". Zwei Gründe dagegen: Es wäre eine Behauptung über
fremde Software, die sich nicht belegen lässt, und Rhythmus hat diese Einstellungen
gar nicht, es gäbe also nichts aufzunehmen. Das Reel zeigt stattdessen, wie man
selbst nachsieht. Das gilt für jede App, auch für unsere.

Aufbau: Hook, drei Schritte zum Nachschauen, die drei möglichen Angaben und was sie
bedeuten, dann Rhythmus, dann Abbinder.

### Vor dem Bau im Code geprüft (08.09.2026)

Bevor „Rhythmus sendet nichts" auf eine Kachel kommt:

- Kein `fetch`, kein `XMLHttpRequest`, kein WebSocket in `src/`, ausser in
  `migrate.ts` — das ist die einmalige Datenübernahme, die nur auf Knopfdruck läuft
- Supabase wird ausschliesslich dort importiert
- Die externen Adressen im gebauten Bundle sind Quellen-Links zum Antippen,
  keine Abrufe

**Nicht behaupten:** dass der Quellcode einsehbar ist. Im Bundle stehen zwar
github.com-Adressen, die gehören aber zu date-fns und supabase-js. Das Projekt ist
nicht öffentlich.

### Bildunterschrift

> Was deine Zyklus-App über dich sammelt, steht öffentlich. Du musst nur wissen, wo.
>
> So gehst du vor:
> 1. App Store öffnen, deine App suchen.
> 2. Runterscrollen bis zum Abschnitt „App-Datenschutz".
> 3. Dort steht, was die App erhebt.
>
> Drei Angaben können dort stehen, und sie bedeuten Unterschiedliches:
>
> „Mit dir verknüpfte Daten" hängen an deinem Konto oder Gerät. Bei Zyklusdaten heisst das: jemand kann sie dir zuordnen.
>
> „Nicht mit dir verknüpfte Daten" werden erhoben, aber ohne Zuordnung.
>
> „Keine Daten erhoben" heisst, es geht gar nichts raus.
>
> Bei Rhythmus steht nichts, weil nichts gesendet wird. Kein Konto, kein Server, keine Auswertung. Deine Einträge liegen auf deinem Gerät, und sie gehen nur dann irgendwohin, wenn du selbst eine Sicherung exportierst.
>
> Schau nach, bevor du einträgst. Bei uns und überall sonst.
>
> Speicher dir das und schick es der Freundin, die gerade eine Zyklus-App installiert.
>
> #zyklustracking #periodentracker #zyklusapp #frauengesundheit #datenschutz

### Stories dazu

`10-was-weiss-deine-app` (Teaser, kein Highlight) und `11-app-datenschutz`
(Selbsttest, gehört ins Highlight WISSEN).


---

# Stories

`stories/stories.py` baut Story-Hintergründe (1080×1920). Aufruf: `python3 stories.py`,
Ergebnis in `stories/out/`. Texte ändern: im Block `STORIES`.

Es sind bewusst **Hintergründe, keine fertigen Stories**. Alles Interaktive – der
Reel-Sticker, Umfragen, Frage- und Link-Sticker – muss in Instagram selbst gesetzt
werden. Die Bilder lassen dafür Platz: Aussage oben, Hinweis unten, Mitte frei.

**Sichere Fläche in Stories:** y 300 bis 1650. Oben sitzt die Profilzeile, unten die
Antwortleiste und das „Mehr ansehen". Anders als bei Reels gibt es rechts keine
Knopfspalte, die Breite ist also voll nutzbar.

| Datei | Zweck |
|---|---|
| `out/01-reel-kontext.png` | Hintergrund für den Reel-Sticker |
| `out/02-was-ist-rhythmus.png` | Steht für sich, wandert danach ins Highlight |

## Story 1 – Kontext zum Reel

Den Reel-Sticker in die große Freifläche setzen (Sticker → „Beitrag" → das Reel).

Der Satz oben ist der eigentliche Zweck: Ein eigenes Reel ohne Kontext in die Story zu
stellen kostet Reichweite, weil die meisten nach zwei Sekunden weitertippen. Es braucht
einen Grund zum Antippen, keine bloße Wiederholung.

## Story 2 – Was ist Rhythmus

Steht ohne Sticker. Optional ein **Link-Sticker** auf `rhythmus.app` in die untere
Freifläche.

**Wichtiger als die Story selbst: danach als Highlight sichern**, Name `START`. Ein
Highlight sieht jede Person, die neu aufs Profil kommt – bei einem jungen Kanal ist das
deutlich mehr wert als die 24 Stunden Sichtbarkeit der Story.

## Erwartungshaltung

Stories werden fast nur Followern ausgespielt. Bei einem Kanal, der gerade erst
anfängt, sehen sie also kaum Menschen – sie sind ein Bindungs-, kein
Wachstumswerkzeug. Der Aufwand lohnt trotzdem: als Gewohnheit, und weil Story 2 als
Highlight dauerhaft weiterarbeitet.

## Highlight-Titelbilder

`stories/out/cover-*.png` – drei einfarbige Flächen mit dem Signet, gebaut von
`stories.py` aus der Liste `HIGHLIGHTS`.

| Datei | Highlight | Farbe | Inhalt |
|---|---|---|---|
| `cover-start.png` | **START** | coral `#e8768c` | Was Rhythmus ist, wie man anfängt |
| `cover-wissen.png` | **WISSEN** | blau `#5b93b0` | Selbsttest, Wassereinlagerung, RED-S, Eisen, Phasen |
| `cover-ehrlich.png` | **EHRLICH** | violett `#8b7ba8` | Evidenzlage, keine Wirkversprechen, eigene Fehler |

Warum einfarbig und randlos: Instagram schneidet aus dem Bild einen **Kreis aus der
Mitte** und lässt den Ausschnitt beim Anlegen verschieben. Bei einer durchgehenden
Fläche mit mittigem Signet sitzt jeder Beschnitt richtig – bei einem Textbild wird
daraus Buchstabensalat.

Das Signet ist mit 450 px etwa 44 % des Beschnittkreises. Kleiner geht nicht: Es ist
feine Linienzeichnung, und Instagram zeigt Highlights mit rund 60 px an.

Setzen: Profil → Highlight gedrückt halten → *Highlight bearbeiten* → *Titelbild
bearbeiten* → Galerie → Datei wählen.

### Nur drei Highlights

Mehr sind bei einem jungen Kanal Ablage statt Orientierung. Ankündigungen („neues Reel
im Feed") gehören in **kein** Highlight – sie altern schlecht und verweisen nach ein
paar Wochen ins Leere.

---

## App-Store-Veröffentlichung (05.09.2026)

Rhythmus ist seit dem 05.09.2026 im App Store: **ID 6804829452**,
<https://apps.apple.com/de/app/rhythmus-zyklus-training/id6804829452>

Wichtig für die Texte: **die Store-Suche findet die App in den ersten Tagen
noch nicht.** Ein Beitrag, der zum Suchen auffordert, läuft deshalb ins Leere –
alle Texte unten führen über den Link. Android steckt noch im geschlossenen
Test; eine Play-Erwähnung wäre zum jetzigen Zeitpunkt falsch.

### Karussell `posts/karussells/k6-appstore/` – 4 Slides

| Slide | Inhalt |
|---|---|
| `k6-01-hook.png` | „Rhythmus ist im App Store." (Verlauf, Rasterkachel) |
| `k6-02-was-bleibt.png` | Kostenlos heißt weiterhin kostenlos – vier Punkte |
| `k6-03-drin.png` | Was drin ist, plus Quellen- und Medizinprodukt-Hinweis |
| `k6-04-abbinder.png` | „Suchen bringt noch nichts" – Weg über den Link |

**Bildtext zum Beitrag:**

> Rhythmus ist ab heute im App Store. 🌙
>
> Zyklus, Training und Ernährung an einem Ort – kostenlos, ohne Konto, ohne
> Werbung, und alles bleibt auf deinem Gerät. Genau wie im Browser, nur jetzt
> als richtige App.
>
> Kleiner Haken: der Store braucht ein paar Tage, bis er neue Apps in der Suche
> zeigt. Bis dahin führt der Link im Profil direkt hin – oder rhythmus.app.
>
> Android ist in Vorbereitung. Im Browser läuft Rhythmus schon jetzt auf jedem
> Gerät.
>
> Rhythmus ist kein Medizinprodukt, keine Verhütungsmethode und ersetzt keine
> ärztliche Beratung. Jede Gesundheitsangabe steht mit Quelle in der App.

### Stories `stories/out/`

| Datei | Aufgabe | Sticker |
|---|---|---|
| `07-im-app-store.png` | Die Nachricht | **Link-Sticker** auf die Store-Seite, mittig |
| `08-noch-nicht-findbar.png` | Warum die Suche nichts findet | keiner nötig |
| `09-was-bleibt.png` | Was sich nicht ändert | optional Umfrage „Schon geladen?" |

Reihenfolge: 07 → 08 → 09, am selben Tag. `07` danach ins Highlight **START** –
sie ist die erste Antwort auf „Gibt es das als App?".

---

# Hashtags und Auffindbarkeit

Stand 08.09.2026: Nach acht Tagen und 14 Beiträgen hatte der Kanal **12 Aufrufe
insgesamt**, davon einen von außerhalb der Follower. Kontostatus ohne Einschränkung,
professionelles Konto. Es liegt also keine Sperre vor, es fehlt an Signalen.

Meine Reel- und Karussell-Bildunterschriften hatten bis dahin keinen einzigen
Hashtag. Nur die neun Startkacheln hatten welche.

## Wie viele

Fünf pro Beitrag, nicht dreißig. Instagram gewichtet Hashtags längst schwächer als
früher und liest stattdessen die Wörter in der Bildunterschrift. Ein Wall aus dreißig
Schlagwörtern bringt heute eher weniger als fünf passende.

Wichtiger als die Hashtags: **Die erste Zeile der Bildunterschrift muss die Wörter
enthalten, nach denen jemand suchen würde.** „Zyklus", „Periode", „Training",
„Zyklusapp". Die Suche in Instagram durchsucht inzwischen den Text, nicht nur die
Schlagwörter.

## Die vier Sätze

**Nutzen** (Datenschutz, Tracking, Selbsttests)
```
#zyklustracking #periodentracker #zyklusapp #frauengesundheit #datenschutz
```

**Einordnung** (Wissen, Physiologie)
```
#zykluswissen #menstruationszyklus #zyklusphasen #frauengesundheit #periode
```

**Produkt** (was die App kann)
```
#zyklusapp #periodentracker #femtech #frauengesundheit #kostenlos
```

**Haltung** (Evidenz, keine Versprechen)
```
#zyklusbasiertestraining #frauenimsport #zykluswissen #femtech #frauengesundheit
```

Bei Trainingsthemen zusätzlich passend: `#krafttrainingfrauen`, `#frauenimsport`.

## Zuordnung der bisherigen Beiträge

| Beitrag | Satz |
|---|---|
| Reel 01 „Kein Konto" | Produkt |
| Reel 02 „Der halbe Tag" | Nutzen |
| K1 Evidenz | Haltung |
| K2 Wasser | Einordnung |
| K3 RED-S | Einordnung |
| K4 Zykluslänge | Einordnung |
| K5 Eisen | Einordnung |
| K6 App Store | Produkt |
| Reel 04 „Was sammelt sie" | Nutzen |

## Was Hashtags nicht können

Sie ersetzen kein Konto-Verhalten. Ein Profil mit zwei Abonnements und null
Kommentaren sieht für Instagram aus wie ein Automat, egal was unter den Beiträgen
steht. Fünfzehn Minuten täglich in der Nische unterwegs sein wiegt schwerer als jeder
Schlagwortsatz.

Und: **Reels brauchen Ton.** Beim Hochladen ein laufendes Audio auswählen und leise
stellen. Nachträglich lässt es sich nicht mehr ändern.

---

# Redaktionsplan, Stand 08.09.2026

Der Zwölfer-Plan aus dem Strategiepapier stimmt nicht mehr. K4, K5 und K6 sind
dazugekommen, K6 ging wegen der App-Store-Veröffentlichung ausser der Reihe raus,
und Beitrag 04 hat ein anderes Thema bekommen. Das hier ist der aktuelle Stand.

## Draussen

| Datum | Beitrag |
|---|---|
| 31.08. | Neun Startkacheln (Banner + 6 Textkacheln) |
| 01.09. | Reel 01 „Kein Konto" |
| 03.09. | Reel 02 „Der halbe Tag" |
| 05.09. | K1 Evidenz, 6 Slides |
| 05.09. | K6 App Store, 4 Slides |
| 08.09. | Reel 04 „Was sammelt deine App?" |

## Fertig gebaut, noch nicht gepostet

`k2-wasser` (5), `k3-reds` (6), `k4-zykluslaenge` (6), `k5-eisen` (5).

Vier Karussells auf Halde. **Deshalb wird bis auf Weiteres nichts Neues
produziert** — das Problem ist die Verteilung, nicht der Materialmangel.

## Termine

| Wann | Was | Stand |
|---|---|---|
| Do 10.09. | K2 Wasser | gebaut |
| Sa 12.09. | **Reel 01 neu hochladen**, mit Ton und Hashtags | Datei da |
| Di 15.09. | K3 RED-S | gebaut |
| Do 17.09. | K4 Zykluslänge | gebaut |
| Sa 19.09. | K5 Eisen | gebaut |
| Di 22.09. | Reel „Datensicherung" | zu bauen |
| Do 24.09. | Reel „Kein Versprechen" | zu bauen |
| Sa 26.09. | nach Zahlen entscheiden | offen |

Der 12.09. ist kein neuer Beitrag, sondern ein Test. Dieselbe Datei wie am 01.09.,
diesmal mit laufendem Audio, mit Hashtags und mit einer Einstiegszeile, die
Suchwörter enthält. Bekommt sie deutlich mehr Aufrufe als die 0 vom ersten Mal,
lag es an Ton und Auffindbarkeit. Bleibt sie unten, liegt es am Konto.

## Warum der Plan gebremst wurde

Zahlen vom 08.09., acht Tage nach dem Start: **12 Aufrufe insgesamt**, davon einer
von ausserhalb der Follower. 2 Betrachter, 1 Profilaufruf, 1 Follower. In der Liste
„Top-Content nach Aufrufen" steht bei jedem Beitrag eine 0.

Kontostatus ohne Einschränkung, professionelles Konto. Es liegt also keine Sperre
vor. Die Ursachen sind unspektakulär und alle behebbar:

1. **Die Reels wurden ohne Ton hochgeladen.** Nachträglich lässt sich das nicht
   ändern, ab jetzt beim Hochladen ein Audio auswählen.
2. **Keine Hashtags** in den Reel- und Karussell-Texten. Siehe Abschnitt oben.
3. **Kein Konto-Verhalten.** Zwei Abonnements, null Kommentare in acht Tagen. Für
   Instagram sieht das aus wie ein Automat. 15 Minuten täglich in der Nische ist
   der grösste Hebel und der einzige, der sofort wirkt.
4. **Neun Beiträge in einer Sitzung** auf ein brandneues Konto war ein schwacher
   Start. Nicht mehr zu ändern.

Nicht die Ursache, entgegen einer verbreiteten Behauptung: die Funktion
„Beitragsvorschläge im Feed pausieren". Die steuert, was **du** siehst, nicht wie du
ausgespielt wirst.
