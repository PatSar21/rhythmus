# Einreichung: App Store & Play Store

Stand: 08.09.2026 · App-ID `de.arhythmus.app` · iOS 1.4.2 (Build 19) · Android 1.4.2 (18)

**Im App Store veröffentlicht am 05.09.2026** – App-ID `6804829452`,
<https://apps.apple.com/de/app/rhythmus-zyklus-training/id6804829452>.
Die Store-Suche zeigt neue Apps erst nach einigen Tagen; der Link funktioniert sofort.

Alles, was ohne deine Konten und ohne Passwörter gebaut werden kann, ist gebaut.
Dieses Dokument enthält (a) den fertigen Text für beide Store-Einträge und
(b) die Schritte, die nur du ausführen kannst.

---

## 1. Was fertig ist

| Artefakt | Pfad | Zustand |
| --- | --- | --- |
| Website | <https://rhythmus.app> | **live**, eigene Domain |
| iOS-IPA | `~/Desktop/Rhythmus-1.4.2-build19.ipa` | **signiert**, Build 19 |
| iOS-Archiv | Xcode → Window → Organizer | bereitgelegt, direkt verteilbar |
| Android-Bundle | `~/Desktop/Rhythmus-1.4.2-code18.aab` | **signiert**, versionCode 18 |
| Store-Screenshots | `store-screenshots/` | 6 Stück, 1320 × 2868 px |
| App-Icon | Rhythmus-Signet, alle Auflösungen | fertig |
| Deep Link | – | entfällt seit 24.09.2026 mit der Datenübernahme |

### Zum Namen: Impressum und Signatur sind zweierlei

Vom 07.09. bis 24.09.2026 nannten Impressum und Datenschutzerklärung Diana
Sarpen, seit dem 24.09.2026 wieder **Patrick Sarpen** als verantwortliche Person. Die **Signaturen tragen weiterhin Patrick Sarpen** –
und das ist richtig so, nicht vergessen:

- Der Android-Upload-Schlüssel (`CN=Patrick Sarpen`) ist **unersetzlich**. Wird
  er ausgetauscht, lässt sich die App im Play Store nie wieder aktualisieren.
  Er bleibt, wie er ist.
- Das Apple-Distribution-Zertifikat gehört zum Entwicklerkonto, nicht zum
  Impressum. Ein Zertifikatsname ist keine rechtliche Angabe.
- **Der Anbietername in den Stores ist davon getrennt** und steht weder im Code
  noch im Repository: Bei Apple der Inhaber des Developer-Programms, bei Google
  der Entwicklername in der Play Console. Beides lässt sich nur in den
  jeweiligen Konten ändern, bei Apple über einen formalen Wechsel der Entität.
  Solange das nicht geschehen ist, steht in den Stores weiterhin der alte Name –
  unabhängig davon, was in der App steht.

Die iOS-Signatur steht: `Apple Distribution: Patrick Sarpen (QGN239VM76)`, Profil
`iOS Team Store Provisioning Profile: de.arhythmus.app`, keine Geräte eingetragen –
also ein echtes Store-Profil, kein Entwicklungsprofil.

Android ist mit deinem Upload-Schlüssel signiert
(`CN=Patrick Sarpen, OU=CleanDriver, Berlin`), gültig bis 2054.
`jarsigner -verify` meldet „JAR-Datei verifiziert“.

**Der Schlüssel ist unersetzlich.** Sichere `android/rhythmus-upload.jks` und das
Passwort an einem Ort, der einen Rechnerverlust übersteht – ohne beides lässt
sich die App nie wieder aktualisieren.

### Warum die App-ID `de.arhythmus.app` heißt

`de.rhythmus.app` ist bei Apple bereits von einem anderen Team registriert und
ließ sich nicht anmelden. Die neue ID gilt für iOS **und** Android. Das
URL-Schema für die Datenübernahme ist absichtlich `de.rhythmus.app` geblieben,
damit die bei Supabase hinterlegte Redirect-URL weiter funktioniert – Schema und
App-ID müssen nicht übereinstimmen.

### Stand der Korrekturen vom 24.08.2026 abends

Drei Fehler wurden nach der ersten Einreichung behoben: der wirkungslose
Doppeltipp-Fix (`touch-action` wird nicht vererbt), acht unübersetzte
Zeichenketten im Englischen und deutsche Datumsmuster in der englischen Ansicht.
Alle drei stecken in **iOS Build 3** und **Android 1.0.1 (versionCode 2)**, in
beiden Paketen verifiziert. Build 2 wurde bei Apple aus der Prüfung genommen.

---

## 2. Store-Texte zum Kopieren

Hier stehen die Dauertexte: Name, Untertitel, Schlüsselwörter, Beschreibung.
Sie gelten versionsübergreifend. Was je Version im Feld „Neuerungen" steht,
liegt getrennt davon in [store-texte/](store-texte/LIESMICH.md).

### Name (Apple, max. 30 Zeichen)
`Rhythmus – Zyklus & Training`

`Rhythmus` allein ist im App Store bereits vergeben. Unter dem Icon steht
weiterhin `Rhythmus` – das kommt aus `CFBundleDisplayName` und ist vom
Store-Namen unabhängig.

Für Google Play kann der Name kurz bleiben: dort ist `Rhythmus` gegebenenfalls
noch frei, und Play prüft die Eindeutigkeit ohnehin weniger streng.

### Untertitel (Apple, max. 30 Zeichen)
`Periodenkalender & Ernährung`

**Geändert am 05.09.2026.** Vorher stand dort `Ohne Konto. Alles bleibt lokal` –
eine Haltung, aber niemand sucht nach „Konto" oder „lokal". Damit ging das
zweitstärkste Suchfeld des Store für null Sichtbarkeit drauf. Die Haltung steht
weiter im Werbetext, in der Beschreibung und auf den Screenshots; dort liest sie,
wer schon auf der Seite ist – und dort entscheidet sie über den Download.

`Periodenkalender` muss ausgeschrieben stehen: Apple setzt keine deutschen
Komposita zusammen. Wer danach sucht, findet die App **nicht** über „Periode"
plus „Kalender".

Vollständige Metadaten für alle drei Sprachen samt Begründung:
`~/Desktop/Rhythmus-AppStoreConnect-Metadaten.txt`

### Schlüsselwörter (Apple, max. 100 Zeichen)

```
Periode,Menstruation,Periodenkalender,Zyklustracker,Eisprung,PMS,Lutealphase,Frauen,Krafttraining
```

97 von 100 Zeichen. Einzutragen in App Store Connect unter *Produktseite →
Deutsch → Schlüsselwörter*. Das Feld ist unsichtbar für Nutzerinnen und
entscheidet mit darüber, für welche Suchen die App überhaupt auftaucht.

Vier Regeln, nach denen die Liste gebaut ist:

1. **Keine Wörter aus Name und Untertitel.** „Rhythmus", „Zyklus", „Training",
   „Konto" und „lokal" sind über diese Felder bereits indexiert – sie hier zu
   wiederholen verschenkt Zeichen.
2. **Komma ohne Leerzeichen.** Ein Leerzeichen nach dem Komma kostet je ein
   Zeichen und bringt nichts.
3. **Deutsche Komposita ausschreiben.** Apple kombiniert einzelne Schlüsselwörter
   zu Wortgruppen, aber nicht zu zusammengesetzten Substantiven: Wer
   „Periodenkalender" sucht, findet dich nicht über „Periode" + „Kalender".
   Deshalb stehen die Komposita einzeln drin.
4. **Keine fremden Markennamen.** „Clue", „Flo" und Ähnliches sind ein
   Ablehnungsgrund bei der Prüfung.

Bewusst nicht drin: „kostenlos" und „gratis" (Apple wertet Preisbegriffe kaum),
„App" (steht in jeder Suche ohnehin), „Follikelphase" (deutlich seltener gesucht
als „Eisprung", und die Zeichen fehlen dann woanders).

Ausweichvariante, falls du den Sport-Aspekt stärker gewichten willst – dann
fällt „Frauen" heraus (98 Zeichen):

```
Periode,Menstruation,Periodenkalender,Zyklustracker,Eisprung,PMS,Lutealphase,Krafttraining,Fitness
```

Für Google Play gibt es kein solches Feld – dort zieht Play die Suchbegriffe aus
Titel, Kurz- und Vollbeschreibung. Die sind in Abschnitt 2 bereits darauf
überarbeitet.

### Kurzbeschreibung (Google, max. 80 Zeichen)

Deutsch (69) · Englisch (69) · Spanisch (68)

```
Zyklustracker mit Periodenkalender, Ernährungsplan und Trainingsplan.
```
```
Cycle tracker with period calendar, nutrition plan and training plan.
```
```
Rastreador de ciclo con calendario menstrual, dieta y entrenamiento.
```

### Beschreibung (deutsch, 1984 / 4000)

Stand 1.6.0 (28.09.2026): „beschreiben statt anweisen". Die frühere Fassung
versprach „ein Trainingsplan, der sich mit deinem Zyklus verändert" und
„Menstruation … brauchen Unterschiedliches – Rhythmus rechnet das mit"; das
trägt die Studienlage nicht (siehe `docs/sachtexte-1.6.0-entwurf.md`). Die
Suchbegriffe Zyklustracker, Periodenkalender, Zykluskalender, Ernährungsplan,
Trainingsplan, Menstruation, Follikelphase, Ovulation, Lutealphase, Eisprung
stehen weiter drin.

```
Rhythmus ist dein Zyklustracker mit Periodenkalender, dazu Ernährungs- und Trainingsplan. Zu jeder Zyklusphase steht in der App, was die Forschung weiß, mit Quelle und ehrlicher Einstufung.

WAS RHYTHMUS KANN

• Zykluskalender & Periodenkalender: Periode eintragen, Zyklustag und Phase immer im Blick, Eisprung und fruchtbares Fenster berechnet
• Was bekannt ist: Menstruation, Follikelphase, Ovulation und Lutealphase mit Studienlage bis 2026, jede Aussage mit Quelle – auch dort, wo verbreitete Regeln nicht belegt sind
• Dein Muster: Nach einigen Zyklen zeigt Rhythmus, ob deine Energie oder ein Symptom an derselben Stelle im Zyklus wiederkehrt. Wochentage werden herausgerechnet, gemeldet wird nur, was sich wiederholt bestätigt
• Ernährungsplan: Rezeptideen mit Einkaufsliste, auf dein Kalorienziel skaliert – omnivor, vegetarisch, vegan
• Trainingsplan: dein Wochenplan, Satz für Satz protokollierbar, zum Abhaken. Fühlst du dich schwach, schlägt die App eine sanftere Einheit vor
• Wissen: 20 Artikel rund um die Frau, auch zu Themen, über die wenig gesprochen wird – Endometriose, PMDS, Perimenopause, Beckenboden, Herzinfarkt bei Frauen und mehr. Jede Aussage mit Quelle
• Supplemente: deine eigene Liste, ohne Marken und ohne Vorbelegung
• Symptomtagebuch, Zyklusstatistik aus deiner eigenen Historie

FÜR WEN

Für Frauen, die Sport machen und wissen wollen, was über ihren Zyklus tatsächlich bekannt ist – und was ihre eigenen Einträge zeigen. Rhythmus schreibt dir nicht vor, wie du in welcher Phase trainieren sollst: Eine randomisierte Studie von 2026 fand dafür keinen Vorteil.

OHNE KONTO, OHNE TRACKING

Keine Anmeldung, keine Registrierung, keine Werbung, keine Abos, keine In-App-Käufe. Alle Eingaben bleiben lokal auf deinem Gerät und werden nirgendwohin übertragen. Die App funktioniert vollständig offline. Über die Einstellungen exportierst du jederzeit eine Sicherung und liest sie auf einem anderen Gerät wieder ein.

Deutsch, Englisch und Spanisch.

Rhythmus ist ein kostenfreies Liebhaberprojekt.

Hinweis: Rhythmus ist kein Medizinprodukt, keine Verhütungsmethode und ersetzt keine ärztliche Beratung. Der Eisprung ist eine Rechnung, keine Messung.
```

### Annotierte Store-Screenshots

Der Tester-Bericht bemängelte, die bisherigen Screenshots seien reine
Handy-Abzüge ohne Aussage. Ersatz liegt in:

- `play-assets/screenshots-annotated/` (deutsch)
- `play-assets/screenshots-annotated-en/` (englisch)
- `play-assets/screenshots-annotated-es/` (spanisch)

Je sechs Stück, 1320 × 2640, mit Überschrift und Unterzeile über dem gerahmten
Bildschirmfoto. Reihenfolge ist bereits im Dateinamen (01–06): Tagesübersicht,
Zyklusrad, Kalender, Ernährung, Training, Supplemente – die beiden farbigsten
zuerst.

Die unbeschrifteten Fassungen bleiben in `screenshots/` und `screenshots-en/`
liegen, falls du sie doch schlichter willst.

### Kategorie
Apple: *Health & Fitness* · Google: *Gesundheit und Fitness*

### Altersfreigabe
Apple 12+ (Gesundheits-/Körperthemen) · Google USK 12 / PEGI 12

### Nur iPhone, kein iPad
`TARGETED_DEVICE_FAMILY = "1"` seit Build 2. Vorher war die App für iPhone und
iPad gebaut; Apple verlangt dann iPad-Screenshots, und die App wäre auf dem iPad
eine schmale Telefonspalte mit leeren Rändern gewesen – ein Ablehnungsgrund nach
Richtlinie 2.4.1. Prüfbar im Paket: `UIDeviceFamily = [1]`.

### Export Compliance
Verschlüsselung: **„Keinen der oben genannten Algorithmen“**. Die App bringt
keine eigene Krypto-Bibliothek mit; genutzt werden ausschließlich `crypto.subtle`,
`getRandomValues` und `crypto.randomUUID` aus der Web-Crypto-API von iOS, dazu
HTTPS über die System-Frameworks. Ab dem nächsten Build entfällt die Frage –
`ITSAppUsesNonExemptEncryption = false` steht in der Info.plist.

### Support-URL
`https://rhythmus.app/hilfe`

### Datenschutz-URL (Pflichtfeld in beiden Stores)
`https://rhythmus.app/datenschutz`

### Support-E-Mail
`contact@rhythmus.app`

---

## 3. Datenschutzangaben

Beide Stores fragen ab, welche Daten die App erhebt. Für Rhythmus ist die
Antwort in beiden Fällen dieselbe und angenehm kurz.

**Apple – App Privacy:** „Data Not Collected“ auswählen. Die App hat keinen
Server, kein Konto, kein Analyse-SDK und keine Werbe-IDs. Nichts verlässt das
Gerät.

**Google – Data safety:**
- Werden Daten erhoben oder geteilt? → **Nein**
- Werden Daten verschlüsselt übertragen? → entfällt, es findet keine Übertragung statt
- Können Nutzerinnen Löschung verlangen? → **Ja**, über Einstellungen → alle Daten löschen

Beides ist überprüfbar: der einzige Netzwerkzugriff der App ist das Ausliefern
der eigenen Programmdateien.

**Google – zusätzliche Erklärungen:** Für Gesundheits-Apps verlangt Google eine
Health-Apps-Deklaration. Dort angeben, dass es sich um eine Zyklus-/Wellness-App
ohne medizinische Funktion handelt.

---

## 4. Was nur du machen kannst

### Android – der verbleibende Weg

Schlüssel, Signatur und Bundle sind fertig, das Entwicklerkonto steht. Offen ist
nur noch die Play Console. Reihenfolge zählt hier, siehe Punkt 3.

1. **App anlegen.** play.google.com/console → *Alle Apps* → *App erstellen*.
   Name `Rhythmus`, Sprache Deutsch (de-DE), Typ App, **Kostenlos** (nicht mehr
   änderbar), beide Erklärungs-Häkchen. Paketname: `de.arhythmus.app`.

2. **Play App Signing annehmen**, wenn es beim ersten Upload angeboten wird.
   Google verwahrt dann den eigentlichen Signaturschlüssel, deiner bleibt der
   Upload-Schlüssel – und kann im Notfall zurückgesetzt werden.

3. **Zuerst geschlossener Test, nicht Produktion.** *Testen und veröffentlichen →
   Geschlossener Test → Neuen Release erstellen* → `Rhythmus-1.0-signiert.aab`.
   Bei neuen privaten Konten verlangt Google **14 Tage Test mit mindestens 12
   Testerinnen**, die dem Test tatsächlich beitreten. Diese Frist beginnt erst
   mit dem ersten Test-Release; alles Weitere lässt sich währenddessen nachziehen.
   Lädst du direkt in die Produktion, wartest du zwei Wochen länger als nötig.

4. **Tester eintragen.** E-Mail-Adressen der Google-Konten als Liste in der
   Testspur. Einladen allein zählt nicht – sie müssen beitreten und installieren.

5. **Store-Eintrag füllen**: Kurzbeschreibung, Beschreibung (Abschnitt 2),
   `play-assets/app-icon-512.png`, `play-assets/feature-graphic-1024x500.png`,
   mindestens zwei Screenshots aus `play-assets/screenshots/`. Kontakt-E-Mail
   `contact@rhythmus.app`, Datenschutz-URL siehe Abschnitt 2.

6. **Formulare**: Datensicherheit (Abschnitt 3), Inhaltseinstufung,
   Health-Apps-Deklaration, Zielgruppe (nicht für Kinder), Werbung: keine.

7. **Nach Ablauf der 14 Tage**: *Produktion → Neuen Release erstellen*, dasselbe
   Bundle, dann zur Prüfung einreichen.

Bei jedem weiteren Upload muss `versionCode` in `android/app/build.gradle`
hochgezählt werden – Play lehnt eine bereits benutzte Nummer ab.

### iOS

Zertifikat, App-ID und Profil sind angelegt, das signierte IPA liegt bereit.
Offen ist nur noch:

1. **App-Eintrag anlegen** in App Store Connect: *Apps → +* , Plattform iOS,
   Name `Rhythmus – Zyklus & Training`, Sprache Deutsch, Bundle-ID
   `de.arhythmus.app`, SKU `rhythmus-001`.
2. **Build hochladen:** In Xcode *Window → Organizer*, das Archiv „Rhythmus“ ist
   dort schon eingetragen → *Distribute App → App Store Connect → Upload*.
   Alternativ die Apple-App *Transporter* mit `~/Desktop/Rhythmus-1.0.ipa`.
3. **Eintrag füllen** mit den Texten aus Abschnitt 2, App-Privacy auf
   „Data Not Collected“, Screenshots aus `store-screenshots/` hochladen.
4. **Einreichen.** In den Reviewer-Hinweis die beiden Punkte unten aufnehmen.

Zwei Punkte, an denen Apple bei dieser Art App gern nachfragt:
- **Richtlinie 4.2 (Minimum Functionality):** Reine Website-Hüllen werden
  abgelehnt. Rhythmus funktioniert vollständig offline – das im Reviewer-Hinweis
  ausdrücklich erwähnen.
- **Gesundheitsangaben:** Im Reviewer-Hinweis klarstellen, dass die App keine
  Verhütungs- oder Diagnosefunktion hat.

---

## 5. Play-Assets

Google verlangt andere Bildformate als Apple. Alles fertig in `play-assets/`:

| Datei | Format | Verwendung |
| --- | --- | --- |
| `app-icon-512.png` | 512 × 512 | beide Sprachen – trägt keinen Text |
| `feature-graphic-1024x500-de.png` | 1024 × 500 | deutscher Eintrag, Pflichtfeld |
| `feature-graphic-1024x500-en.png` | 1024 × 500 | englischer Eintrag, Pflichtfeld |
| `feature-graphic-1024x500-es.png` | 1024 × 500 | spanischer Eintrag, Pflichtfeld |
| `screenshots/*.png` | 1320 × 2640, 6 Stück | deutscher Eintrag |
| `screenshots-en/*.png` | 1320 × 2640, 6 Stück | englischer Eintrag |
| `screenshots-es/*.png` | 1320 × 2640, 6 Stück | spanischer Eintrag |

Die Feature-Grafiken entstehen seit 28.09.2026 aus `store-screenshots/feature-grafik.py`.
Die alte Unterzeile („passend zu deiner Zyklusphase“) widersprach 1.6.0 und ist ersetzt.
Der vollständige spanische Eintrag (es-ES) steht in `store-texte/play-eintrag-es-ES.txt`.

Die Play-Screenshots sind dieselben Bildschirme wie bei Apple, oben um die
Statusleiste beschnitten. Grund: Play lässt höchstens 2:1 zu, die
Apple-Fassung liegt mit 1 : 2,173 darüber und würde abgelehnt. Die 1320 × 2640
treffen 2:1 exakt.

### Technische Prüfung des Bundles (24.08.2026)

| Anforderung | Stand |
| --- | --- |
| Ziel-API | `targetSdkVersion 36` – Play verlangt für neue Apps mindestens 35 |
| Mindest-API | `minSdkVersion 24`, also ab Android 7.0 |
| Berechtigungen | nur `INTERNET` (dazu eine interne AndroidX-Signaturberechtigung) |
| 16-KB-Speicherseiten | gegenstandslos, das Bundle enthält keine `.so`-Bibliotheken |
| versionCode | `1` – bei jedem weiteren Upload hochzählen |
| Doppeltipp-Fix | im Bundle enthalten (`touch-action:manipulation` im CSS) |

### Textfelder (Play)

| Feld | Wert | Länge |
| --- | --- | --- |
| App-Name | `Rhythmus` | 8 / 30 |
| Kurzbeschreibung | siehe Abschnitt 2 | 69 / 80 |
| Vollständige Beschreibung | siehe Abschnitt 2 | 925 / 4000 |

Bei Play kann der Name kurz `Rhythmus` bleiben – der Apple-Zusatz war nur nötig,
weil dort der Name belegt war.

---

## 6. Screenshots (Apple)

Zwei Sätze, weil App Store Connect je nach Gerätebereich unterschiedliche Maße
verlangt:

| Ordner | Maße | Für welchen Bereich |
| --- | --- | --- |
| `store-screenshots/6.9-zoll/` | 1320 × 2868 | iPhone 6,9 Zoll |
| `store-screenshots/6.5-zoll/` | 1284 × 2778 | iPhone 6,5 Zoll |

Alle Dateien sind RGB **ohne Alphakanal**. Direkt aus dem Simulator kommen PNGs
mit Alphakanal – Apple lehnt die ab und meldet dabei irreführend „falsche Maße“.
Deshalb laufen alle Bilder über einen Rendering-Schritt auf undurchsichtigem
Grund.

| Datei | Inhalt |
| --- | --- |
| `01-heute.png` | Tagesübersicht mit Zyklusphase, Energielevel und Kalorienziel |
| `02-zyklus.png` | Zyklusrad mit Phasen, Eisprung und nächster Periode |
| `03-ernaehrung.png` | Rezeptideen des Tages und was zur Ernährung der Phase belegt ist |
| `04-training.png` | „Was bekannt ist“ zur Phase und zur Lebensphase, mit Einstufung und Quelle |
| `05-wissen.png` | Reiter „Wissen“: Supplement-Liste und 20 Artikel mit Quellen |
| `06-kalender.png` | Zykluskalender mit Phasenfarben und Energieverlauf |

**Neu aufnehmen (seit 1.6.0):** `node store-screenshots/aufnahme.mjs` bei laufendem
Dev-Server nimmt alle Sprachen mit Demo-Profil „Lena" auf (Web-Oberfläche mit
nachgebildeter iPhone-Statusleiste), danach `python3 store-screenshots/build.py`
für die Apple-Größen und `python3 store-screenshots/play-beschriften.py` für die
beschrifteten Play-Bilder. Die Beschriftungen stehen im Skript.

Reihenfolge für den Store: 01, 02, 06, 03, 04, 05 – die beiden farbigsten
Bildschirme nach vorn, weil im Store nur die ersten zwei bis drei sichtbar sind,
bevor gescrollt werden muss.

---

## 8. Sprachen im App Store – falsch gesetzt, am 05.09.2026 gefunden

Über Apples eigene Schnittstelle geprüft:

```
https://itunes.apple.com/lookup?id=6804829452&country=de
→ languageCodesISO2A = ["EN"]
```

Die Produktseite meldet **Englisch als einzige Sprache**, obwohl die App
Deutsch, Englisch und Spanisch beherrscht. Es gibt nur eine einzige
Lokalisierung, und in der steht der deutsche Text im englischen Sprachslot.
Nachgemessen im US- und im spanischen Store: dort erscheint der **deutsche**
Name und die **deutsche** Beschreibung.

Drei Folgen:

1. Wer in den USA oder Spanien auf die Seite kommt, liest Deutsch und lädt nicht.
2. Unter „Sprachen" steht „Englisch" – schlicht falsch.
3. Die deutschen Suchbegriffe liegen im englischen Slot. Apple indexiert je
   Sprache getrennt; im deutschen Store wirken sie damit nicht so, wie sie
   sollen.

Zu tun: Primärsprache auf **Deutsch**, dann die Lokalisierungen **Deutsch**,
**Englisch (USA)** und **Spanisch (Spanien)** anlegen – jede mit eigenem Namen,
Untertitel und eigenen Schlüsselwörtern. Alles fertig in
`~/Desktop/Rhythmus-AppStoreConnect-Metadaten.txt`.

Änderungen an Primärsprache und Lokalisierungen greifen mit der nächsten
Version; Build 14 (1.0.1) liegt bereit.

### Was die App-Store-Suche liest

Nur Name (30), Untertitel (30) und Schlüsselwörter (100), in dieser Gewichtung.
**Die Beschreibung wird nicht indexiert** – anders als bei Google Play. Sie ist
reine Überzeugungsarbeit für die, die schon auf der Seite sind. Der Werbetext
(170 Zeichen) ebenfalls nicht, dafür ist er ohne neue Version änderbar.

### Wettbewerbslage, am 05.09.2026 im echten Store gemessen

| Suchbegriff | Wer dort steht |
| --- | --- |
| `zyklus`, `periodenkalender`, `zyklustracker` | Flo, Clue, Perioden Kalender + – Millionen Installationen, auf Jahre chancenlos |
| `zyklus training` | Drop It, Rasa, Lunaletics, OvulaRing – eine Handvoll |
| `zyklusbasiertes training` | **zwei Treffer im ganzen deutschen Store** |
| `ernährung zyklus`, `lutealphase`, `hormone fitness frauen` | je etwa sechs, keiner davon ein Trainings- und Ernährungsplan |

Daraus folgt die Strategie: nicht gegen Flo antreten, sondern die Schnittmenge
Zyklus + Training + Ernährung besetzen.

**Falle für Englisch und Spanisch:** `cycle` und `ciclo` allein holen
Fahrrad-Apps herein – bei `cycle based training` stehen TrainerRoad und Wahoo
oben. Deshalb im Englischen `cycle syncing` (dort stehen Harmony, Phases, MyFlo)
und im Spanischen immer `ciclo menstrual`.

---

## 9. Store-Screenshots in drei Sprachen (05.09.2026)

| Ordner | Größe | Sprache |
| --- | --- | --- |
| `store-screenshots/6.9-zoll/` · `6.5-zoll/` | 1320 × 2868 · 1284 × 2778 | Deutsch |
| `store-screenshots/6.9-zoll-en/` · `6.5-zoll-en/` | dieselben Größen | Englisch |
| `store-screenshots/6.9-zoll-es/` · `6.5-zoll-es/` | dieselben Größen | Spanisch |

Je sechs Bildschirme in derselben Reihenfolge wie im deutschen Satz: Heute,
Zyklus, Ernährung, Training, Supplemente, Kalender.

### Wie sie entstehen

1. iPhone 17 Pro Max im Simulator starten, Debug-Build installieren.
2. Statusleiste vereinheitlichen – sonst steht dort die echte Uhrzeit und ein
   halbleerer Akku:

   ```
   xcrun simctl status_bar <UDID> override --time "9:41" \
     --batteryState charged --batteryLevel 100 \
     --cellularMode active --cellularBars 4 --wifiMode active --wifiBars 3
   ```

3. Onboarding einmal durchlaufen, dann je Sprache die sechs Tabs abfotografieren:
   `xcrun simctl io <UDID> screenshot --type=png store-screenshots/<sprache>-raw/…`
4. `python3 store-screenshots/build.py`

### Warum Schritt 4 nötig ist

Der Simulator schreibt PNGs **mit Alphakanal** (Farbtyp 6). App Store Connect
lehnt die ab – und die Fehlermeldung spricht irreführend von falschen Maßen,
obwohl die Pixelzahl stimmt. Genau daran ist die erste Einreichung gescheitert.
`build.py` zeichnet jedes Bild in Chrome auf undurchsichtigem Grund neu, schreibt
Farbtyp 2 und prüft das Ergebnis; jede Zeile der Ausgabe endet mit `ok` oder
einer Warnung.

Die 6,5-Zoll-Größe hat ein minimal anderes Seitenverhältnis (0,4622 statt
0,4603). Das Skript skaliert deshalb auf die Breite und schneidet unten zwölf
Zeilen ab – den leeren Streifen um den Home-Indikator – statt das Bild zu
stauchen.
