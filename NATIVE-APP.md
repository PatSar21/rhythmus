# Rhythmus als native App (App Store & Play Store)

Die App ist dieselbe wie im Web — Capacitor packt den Ordner `dist` in eine
native Hülle. Es gibt keinen Server: Alle Daten liegen auf dem Gerät.

- **App-ID:** `de.rhythmus.app` (identisch für iOS und Android)
- **Anzeigename:** Rhythmus
- **Version:** 1.0 (Build 1)
- **Mindestversionen:** iOS 15, Android nach Capacitor-Standard

> Die App-ID lässt sich **jetzt noch frei ändern**. Nach dem ersten Hochladen in
> einen Store ist sie dauerhaft festgelegt. Zum Ändern: `capacitor.config.ts`
> anpassen, dann `ios/` und `android/` löschen und neu anlegen.

## Was noch installiert werden muss

| Werkzeug | Wofür | Woher |
|---|---|---|
| Xcode | iOS bauen und signieren | Mac App Store (~15 GB) |
| Android Studio | Android bauen und signieren | developer.android.com/studio |

CocoaPods wird **nicht** gebraucht — Capacitor 8 nutzt Swift Package Manager.

## Java-Version beachten

Android Studio bringt ein **JDK 25** mit — damit scheitert Gradle 8.14
("Unsupported class file major version 69"). Für Builds deshalb das
mitgelieferte JDK 21 verwenden:

```bash
export JAVA_HOME="$HOME/Desktop/Claude Cowork/tools/jdk-21.0.12.1+1/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
```

In Android Studio: *Settings → Build, Execution, Deployment → Build Tools →
Gradle → Gradle JDK* auf dieses JDK 21 stellen.

## Ablauf bei jeder neuen Version

> Kurzfassung: `bash scripts/release.sh 1.1.0` macht die Schritte unten
> automatisch und bricht ab, wenn Lint, Tests oder Build nicht durchlaufen.
> Siehe [RELEASE.md](RELEASE.md). Der Rest dieses Abschnitts beschreibt, was
> das Skript im Einzelnen tut.

```bash
export PATH="$HOME/Desktop/Claude Cowork/tools/node-v22.21.1-darwin-arm64/bin:$PATH"
cd "$HOME/Desktop/Claude Cowork/rhythmus-v2"
npm run build      # Web-App bauen
npx cap sync       # in die nativen Projekte kopieren
```

Danach:

- **iOS:** `npx cap open ios` → in Xcode das Team unter *Signing & Capabilities*
  wählen → *Product → Archive* → *Distribute App* → App Store Connect
- **Android:** `npx cap open android` → *Build → Generate Signed App Bundle* →
  AAB → in der Play Console hochladen

### Android ohne Android Studio bauen

```bash
cd "$HOME/Desktop/Claude Cowork/rhythmus-v2/android" && ./gradlew assembleDebug
```

Ergebnis: `app/build/outputs/apk/debug/app-debug.apk` — zum Ausprobieren auf
dem eigenen Gerät. Für den Store ist ein **signiertes AAB** nötig.

### Signaturschlüssel

Den Schlüssel bitte selbst in Android Studio anlegen
(*Build → Generate Signed App Bundle → Create new…*). Er ist dauerhaft mit der
App verknüpft: Geht er verloren, lassen sich ohne Googles Play App Signing keine
Updates mehr veröffentlichen. Keystore und Passwort gehören in einen
Passwortmanager, nicht ins Projekt.

Vor jeder Einreichung in `android/app/build.gradle` den `versionCode` erhöhen
und den `versionName` anpassen; in Xcode entsprechend *Version* und *Build*.

## Was in der nativen Hülle anders ist

- **Datei-Export** (Sicherung, Trainingsplan, Wochenplan) läuft nicht über einen
  Browser-Download, sondern schreibt die Datei und öffnet das System-Teilen.
  Umgesetzt in `src/lib/download.ts` über `@capacitor/filesystem` und
  `@capacitor/share`.
- **Sichere Bereiche:** Kopfzeilen berücksichtigen `env(safe-area-inset-top)`,
  damit nichts unter der Notch verschwindet.
- **Google-Anmeldung bei der Datenübernahme** läuft über ein eigenes
  URL-Schema: Die App öffnet ein System-Browserfenster und fängt die Rückkehr
  über `de.rhythmus.app://uebernehmen` wieder ein
  (`listenForNativeReturn` in `src/lib/migrate.ts`).
  Registriert ist das Schema in `android/app/src/main/AndroidManifest.xml`
  und `ios/App/App/Info.plist` — **beide Einträge gehen verloren, wenn die
  nativen Ordner neu angelegt werden.** Dann erneut eintragen.

## Einmalig in Supabase freischalten

> **Entfällt seit 24.09.2026.** Die Datenübernahme aus dem alten Konto ist
> ausgebaut, die App spricht Supabase nicht mehr an.

Damit die Google-Anmeldung in der App zurückkehrt, muss die Adresse als
Redirect-URL erlaubt sein. Ohne das leitet Supabase auf die Website um statt in
die App — geprüft am 20.08.2026, aktuell **nicht** freigeschaltet.

1. Supabase → Projekt `yfygdyeirrkrvczujxdd` → **Authentication → URL Configuration**
2. Unter *Redirect URLs* hinzufügen: `de.rhythmus.app://uebernehmen`
3. Prüfen lässt es sich so — kommt in `location` die App-Adresse zurück, passt es:

```bash
curl -sD - -o /dev/null "https://yfygdyeirrkrvczujxdd.supabase.co/auth/v1/verify?token=x&type=signup&redirect_to=de.rhythmus.app://uebernehmen" -H "apikey: <publishable key>" | grep -i location
```

Bis dahin funktioniert in der App die Anmeldung per **E-Mail und Passwort**.

## Stand der Tests (21.08.2026)

| | |
|---|---|
| Android bauen | ✅ APK 9,2 MB, `de.rhythmus.app` v1.0 |
| Android im Emulator | ✅ Pixel 7 / Android 15, kompletter Ablauf, Datensicherung über Teilen-Dialog |
| iOS bauen | ✅ BUILD SUCCEEDED, Bundle-ID und URL-Schema korrekt |
| iOS im Simulator | ✅ iPhone 17 / iOS 26.5, App startet, sichere Bereiche stimmen |

### Fallstricke, die dabei auftraten

- **JDK:** Android Studio bringt JDK 25 mit, das Gradle 8.14 nicht verträgt
  ("major version 69"). Für Gradle das JDK 21 aus `tools/` nehmen. Dessen
  Krypto-Richtlinien sind allerdings unvollständig — für `sdkmanager`-Downloads
  deshalb umgekehrt Android Studios JDK verwenden.
- **iOS-Laufzeit:** Nach `xcodebuild -downloadPlatform iOS` war das Image
  zunächst nicht eingebunden und der Simulator nicht startbar. Es half, das
  doppelte Disk-Image zu löschen und zu warten, bis
  `/Library/Developer/CoreSimulator/Volumes/iOS_23F77` eingebunden war.
  Doppelte Images belegen je ~8 GB — mit `xcrun simctl runtime list -v`
  prüfen und unbrauchbare mit `xcrun simctl runtime delete <id>` entfernen.
- **Simulator-Panel in Claude Code:** Braucht einmalig
  `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`.
  Ohne das lässt sich der Simulator nur über `xcrun simctl` steuern.

### App im Simulator installieren und starten

```bash
xcrun simctl boot "iPhone 17" && xcrun simctl install booted /tmp/ios-build/Build/Products/Debug-iphonesimulator/App.app && xcrun simctl launch booted de.rhythmus.app
```

### Doppeltipp-Zoom (behoben am 24.08.2026)

In der nativen Huelle liess ein versehentlicher Doppeltipp die WebView dauerhaft
hineinzoomen — der Inhalt war danach rechts abgeschnitten, und die Ansicht blieb
so, bis die App neu gestartet wurde. Sichtbar wurde das erst auf dem grossen
Geraet (iPhone 16/17 Pro Max, 440 x 956 pt), weil dort mehr Rand fehlt.

Behoben mit `touch-action: manipulation` auf `html` in `src/index.css`. Der
Doppeltipp-Zoom ist damit weg, Pinch-Zoom bleibt erhalten. Falls kuenftig
Screenshots automatisiert aufgenommen werden: zwei schnelle Taps auf dieselbe
Stelle nicht mehr als Doppeltipp interpretiert werden — vorher war genau das die
Falle, die eine ganze Screenshot-Serie unbrauchbar gemacht hat.

### Signierung und App-ID (24.08.2026)

- Team `QGN239VM76` steht als `DEVELOPMENT_TEAM` in beiden Ziel-Konfigurationen.
- `CODE_SIGN_IDENTITY` darf bei automatischer Signierung **nicht** manuell auf
  `Apple Distribution` gesetzt werden — Xcode bricht dann mit „conflicting
  provisioning settings“ ab.
- Ein normales `xcodebuild archive` scheitert, solange kein Geraet im Team
  registriert ist („Your team has no devices“), weil es ein Entwicklungsprofil
  ziehen will. Loesung: unsigniert archivieren und beim Export signieren lassen:

  ```
  xcodebuild ... archive CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""
  xcodebuild -exportArchive ... -allowProvisioningUpdates
  ```

  Der Export erzeugt Zertifikat, App-ID und Store-Profil selbst. Ein Store-Profil
  braucht keine registrierten Geraete.
- App-ID ist `de.arhythmus.app`; `de.rhythmus.app` war bei Apple belegt. Das
  URL-Schema blieb bewusst `de.rhythmus.app`, damit die Supabase-Redirect-URL
  weiter passt.
- Android: `namespace` bleibt `de.rhythmus.app` (Java-Paket von MainActivity),
  nur `applicationId` wurde umgestellt. Beides zu aendern wuerde die
  Manifest-Referenz `.MainActivity` brechen.
- `getDefaultProguardFile('proguard-android.txt')` wird von der aktuellen AGP
  abgelehnt; es muss die `-optimize`-Variante sein.

### R8 aktiviert (25.08.2026)

`minifyEnabled true` und `shrinkResources true` im Release-Build. Ergebnis:
`classes.dex` von 7,1 MB auf 1,0 MB, AAB von 7,5 MB auf 6,1 MB.

Capacitor laedt Plugins ueber Reflection, bringt dafuer aber eigene
`consumerProguardFiles` mit (`node_modules/@capacitor/android/capacitor/proguard-rules.pro`),
die `@CapacitorPlugin`-Klassen und `Plugin`-Ableitungen schuetzen. Ergaenzend
stehen in `android/app/proguard-rules.pro` Regeln fuer die Bridge selbst und
`@JavascriptInterface`-Methoden.

Auf dem Emulator gegen den Release-Build geprueft: Onboarding, Datenexport
(Filesystem + Share, Teilen-Fenster mit `rhythmus-sicherung-*.json` erscheint)
und der Deep Link `de.rhythmus.app://uebernehmen`. Keine ClassNotFound- oder
NoSuchMethod-Fehler im Logcat.

**Vor jeder Freigabe den Release-Build auf einem Geraet durchklicken.** Fehler
durch entfernte Klassen zeigen sich erst zur Laufzeit, nicht beim Bauen.

Die Zuordnungsdatei (`mapping.txt`) legt AGP automatisch als
`BUNDLE-METADATA/com.android.tools.build.obfuscation/proguard.map` ins Bundle —
sie muss nicht separat hochgeladen werden.

### Zoom-Sperre und lokale Schriften (26.08.2026)

Zwei Nachbesserungen, beide sicherheitsrelevant fuer die Store-Aussagen:

**Doppeltipp-Zoom.** `touch-action: manipulation` genuegt in WKWebView NICHT —
weder auf `html` noch auf `*`. Beides wurde ausprobiert und zoomte weiterhin.
Zuverlaessig greift nur die Viewport-Grenze. Sie wird in `src/main.tsx` gesetzt,
aber ausschliesslich wenn `Capacitor.isNativePlatform()` — sonst waere auch die
Website nicht mehr zoombar, was ein Accessibility-Rueckschritt waere:

    'width=device-width, initial-scale=1.0, maximum-scale=1.0,
     user-scalable=no, viewport-fit=cover'

**Google Fonts.** Die Schriften kamen bis dahin zur Laufzeit von
`fonts.googleapis.com`. Das widersprach der Datenschutzerklaerung (die IP der
Nutzerin ging an Google), der Zusage an beide Stores, dass keine Daten das Geraet
verlassen, und der Behauptung, die App funktioniere offline — in Deutschland
zudem ein bekanntes DSGVO-Problem. Jetzt liegen 22 woff2-Dateien (latin und
latin-ext, drei Familien) unter `public/fonts` samt eigener `fonts.css`; das
`runtimeCaching` fuer Google Fonts wurde aus der Vite-PWA-Konfiguration
entfernt. Pruefbar: `grep -r fonts.googleapis dist/` liefert nichts.

### Spanisch ergaenzt (26.08.2026)

`Language = "de" | "en" | "es"`. Das Woerterbuch `DE_ES` in `src/lib/i18n.ts`
enthaelt alle 1197 Eintraege, die auch `DE_EN` hat — Deckung geprueft: jedes
Literal aus `t("…")` hat eine spanische Entsprechung.

Mitgezogen werden mussten: die drei Sprachumschalter (Landing, Onboarding,
Einstellungen), die date-fns-Locale in sechs Seiten, die Wochentagskuerzel in
SportPage, `UNIT_ES`, `DATE_PATTERN_ES` (spanisch schreibt "d 'de' MMMM") und
`formatRelativeDays`.

Zwei Fallen dabei:
- `Today.tsx` formatierte das Kopfdatum mit `toLocaleDateString("de-DE")` statt
  ueber date-fns — das blieb deutsch, obwohl alles andere uebersetzt war.
- `BMI` stand als festes Markup in Profil und Ernaehrung, lief also nicht durch
  `t()`. Im Spanischen heisst es `IMC`.

Der Sprachumschalter in den Einstellungen setzt nur den Formularzustand; wirksam
wird die Sprache erst mit "Speichern". Auf der Landing Page und im Onboarding
schaltet er dagegen sofort um.

### Hilfe-Seite uebersetzt (31.08.2026)

Die Seite war komplett deutsch und importierte `t()` gar nicht — bei einer
Support-URL, auf die beide Stores verlinken, eine echte Luecke. Statt jeden
Textbaustein einzeln ins Woerterbuch zu heben, liegt der Inhalt jetzt als Daten
in `src/lib/helpContent.ts` (`HELP_CONTENT: Record<Language, HelpContent>`), und
`HelpPage.tsx` rendert nur noch daraus. Grund: Der Text ist mit Links und
Hervorhebungen verschraenkt; ueber `t()` waere das nur mit vielen
Teilzeichenketten abzubilden gewesen.

Enthalten sind Titel, Phasenbeschreibungen, acht Erklaerkarten, neun
FAQ-Eintraege, die Quellenliste und der Kontaktblock — je Sprache, samt eigenem
`dateLocale` fuer das "Stand:"-Datum.

### Tester-Bericht umgesetzt (01.09.2026)

Der Bericht der Testers Community meldete **keine Abstuerze und keine Fehler** —
nur fuenf Verbesserungsvorschlaege. Drei davon betrafen die App:

**Systemthema.** `Theme` (was angezeigt wird) ist jetzt getrennt von
`ThemePreference` (was gewaehlt wurde: system/light/dark) in `src/lib/theme.ts`.
Bei "system" folgt die App `prefers-color-scheme`. Der `change`-Ereignishandler
allein reicht nicht: Auf dem Handy verlaesst man die App, um das Systemthema
umzustellen, und manche WebViews stellen das Ereignis in dieser Zeit nicht zu —
deshalb zusaetzlich `visibilitychange` und `focus`. Das Vorab-Skript in
`index.html` muss die Wahl ebenfalls kennen, sonst blitzt beim Start das falsche
Theme auf.

**Bewerten-Knopf.** `src/lib/rate.ts`, verlinkt je Plattform auf Play bzw. App
Store. Bewusst ohne die In-App-Review-APIs: die braeuchten ein natives Plugin,
zeigen den Dialog nur nach eigenem Ermessen und griffen im Web gar nicht. Die
Apple-URL enthaelt noch eine Platzhalter-ID — die echte gibt es erst nach der
Veroeffentlichung.

**Rundgang.** `src/components/Walkthrough.tsx`, fuenf Schritte, erscheint einmal
nach dem Onboarding (`rhythmus:walkthroughSeen`) und ist ueber die Einstellungen
erneut aufrufbar. Die Texte laufen ueber `t()`, sind also dreisprachig.

Nicht in der App, sondern im Store: ASO-Texte und annotierte Screenshots — siehe
STORE-LISTING.md.

## Vor der ersten Einreichung zu klären

- Kontaktadresse ist eingetragen: `contact@rhythmus.app` (Datenschutzerklärung,
  Abschnitt 1). Öffentlich abrufbar unter
  <https://rhythmus.app/datenschutz> — diese URL brauchen beide Stores.
- Datenschutzangaben ausfüllen: Apple *App Privacy*, Google *Data safety*.
  Für diese App unkompliziert — es werden keine Daten erhoben oder übertragen.
- Apple prüft Gesundheits-Apps genauer und lehnt reine Website-Hüllen ab
  (Richtlinie 4.2). Die App funktioniert vollständig offline, das spricht dafür.
- Google verlangt bei neuen privaten Entwicklerkonten vor der Veröffentlichung
  eine geschlossene Testphase mit echten Testern — in der Play Console prüfen.

### Wissensbereich in der App (03.09.2026)

Die statischen SEO-Seiten unter `/wissen` liegen als echte Dateien in `public/`
und landen ueber `cap sync` auch im nativen Paket. **Aufrufbar sind sie dort
trotzdem nicht:** der lokale Server von Capacitor liefert fuer einen
Verzeichnispfad wie `/wissen/` nicht dessen `index.html`, sondern die
`index.html` der App — man landet wieder in der SPA. Auf dem iPad Air
nachgestellt, auch nach vollstaendiger Neuinstallation (also kein liegen
gebliebener Service Worker).

Deshalb fuehren die Verweise in der nativen App ueber `wissenLinkProps()` in
`src/lib/openExternal.ts` ins System-Browserfenster auf rhythmus.app. Das hat
zwei Vorteile ueber den reinen Fehlerfix hinaus: der Bereich waechst weiter und
ist aus dem Netz gelesen immer aktuell statt bis zum naechsten Store-Update
eingefroren, und die Nutzerin kommt mit dem Schliessen-Knopf direkt zurueck in
die App.

Betroffene Stellen: die beiden Verweise auf der Startseite (Kostenlos-Abschnitt
und Fusszeile) und der neue Abschnitt „Zum Weiterlesen" auf der Hilfe-Seite —
letzterer, weil die Startseite nach dem Onboarding nie wieder erscheint und der
Bereich sonst fuer bestehende Nutzerinnen unerreichbar waere.

Der Kernumfang der App bleibt vollstaendig offline; nur diese Artikel brauchen
Netz. In den Review-Notizen ist das als solches benannt.


## Stand 03.09.2026 — Zyklusrechnung korrigiert

Beide Plattformen neu gebaut, weil die Eisprungrechnung in `src/lib/cycle.ts`
falsch war (Details in `seo/README.md`, Abschnitt zum Rechner).

| | Version | Datei |
|---|---|---|
| iOS | 1.0 (Build 14) | `~/Desktop/Rhythmus-1.0-Build14.ipa` |
| Android | 1.3.2 (versionCode 13) | `~/Desktop/Rhythmus-1.3.2-Code13.aab` |

Beide signiert und geprüft: das IPA trägt `Apple Distribution: Patrick Sarpen
(QGN239VM76)` und ein eingebettetes Bereitstellungsprofil, das AAB ist mit dem
Upload-Keystore signiert. Beide enthalten dasselbe Web-Bundle wie die Website.

Befehle, die funktioniert haben:

```bash
# Web bauen und in die nativen Projekte kopieren
npm run build && npx cap sync

# Android (JAVA_HOME auf JDK 21 — das gebündelte JDK 25 scheitert an Gradle)
cd android && JAVA_HOME="$HOME/Desktop/Claude Cowork/tools/jdk-21.0.12.1+1/Contents/Home" \
  ANDROID_HOME="$HOME/Library/Android/sdk" ./gradlew bundleRelease

# iOS: unsigniert archivieren, beim Export von Apple signieren lassen
xcodebuild archive -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination "generic/platform=iOS" -archivePath /tmp/ios/Rhythmus.xcarchive \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""
xcodebuild -exportArchive -archivePath /tmp/ios/Rhythmus.xcarchive \
  -exportPath /tmp/ios/export -exportOptionsPlist ios/ExportOptions.plist \
  -allowProvisioningUpdates
```

### Damit der Xcode-Organizer das Archiv anzeigt

`-exportArchive` liefert zwar direkt ein fertiges, signiertes IPA — im
**Organizer taucht das Archiv damit aber nicht auf**. Dafür sind drei Dinge
nötig, und alle drei fehlen bei einem unsigniert gebauten Archiv:

1. Es muss unter `~/Library/Developer/Xcode/Archives/JJJJ-MM-TT/` liegen.
   Ein Archivpfad im Projekt- oder Temp-Ordner wird nicht gefunden.
2. In `Products/Applications/App.app` muss die **signierte** App liegen, also
   die aus `Payload/` des exportierten IPA — nur sie hat
   `embedded.mobileprovision`.
3. In der `Info.plist` des Archivs müssen `ApplicationProperties:Team` und
   `ApplicationProperties:SigningIdentity` gesetzt sein. Beim unsignierten
   Archivieren bleiben sie leer, und dann listet der Organizer es gar nicht.

```bash
ZIEL=~/Library/Developer/Xcode/Archives/2026-09-03/"Rhythmus 03.09.26, 19.41.xcarchive"
cp -R /tmp/ios/Rhythmus.xcarchive "$ZIEL"
rm -rf "$ZIEL/Products/Applications/App.app"
cp -R /tmp/ios/pruef/Payload/App.app "$ZIEL/Products/Applications/App.app"
/usr/libexec/PlistBuddy -c "Set :ApplicationProperties:Team QGN239VM76" "$ZIEL/Info.plist"
/usr/libexec/PlistBuddy -c "Set :ApplicationProperties:SigningIdentity 'Apple Distribution: Patrick Sarpen (QGN239VM76)'" "$ZIEL/Info.plist"
```

**Der einfachere Weg bleibt Transporter:** die App aus dem Mac App Store laden,
mit der Apple-ID anmelden, das fertige IPA hineinziehen, hochladen. Dann braucht
es den Organizer überhaupt nicht.

**Einreichen musst du selbst:** Apple über Transporter oder den Organizer,
Google über die Play Console. Beide Dateien liegen auf dem Schreibtisch.

### In-App-Bewertung (07.09.2026)

`@capacitor-community/in-app-review` zeigt den nativen Bewertungsdialog **in**
der App, statt in den Store zu wechseln. Anlass: An diesem Tag hatte Rhythmus im
App Store eine einzige Bewertung, Clue 98.763 und Flo 214.015 — wer die App in
der Suche findet, sieht diese Zahl daneben.

Die Entscheidung in `rate.ts`, die In-App-Review-APIs zu meiden, galt fuer einen
Knopf in den Einstellungen und wurde hier bewusst revidiert. Der Knopf bleibt
zusaetzlich bestehen: Beide Systeme duerfen den Dialog verweigern, dann braucht
es weiter einen Weg auf die Store-Seite.

Wann gefragt wird, steht als reine Funktion in `src/lib/reviewPrompt.ts` und ist
getestet: fruehestens nach sieben Tagen, erst ab drei abgehakten Trainings oder
zwei eingetragenen Perioden, und hoechstens einmal. Ausgeloest wird es in
`toggleWorkoutDone`, also im Moment eines Erfolgs — beim Abwaehlen nicht.
Der Merker wird VOR dem Dialogaufruf gesetzt: Schlaegt der Aufruf fehl, ist eine
verpasste Bewertung der guenstigere Fehler als eine Frage bei jedem Training.

**Das Plugin bringt einen Fehler mit, der den Android-Release-Build stoppt.**
Sein `android/build.gradle` ruft `getDefaultProguardFile('proguard-android.txt')`
auf — dieselbe Zeile, die AGP schon in unserem eigenen Gradle-File abgelehnt hat.
Der Abbruch passiert beim Auswerten des Projekts, also bevor sich etwas
ueberschreiben liesse; `afterEvaluate` hilft nicht.

Repariert wird das von `scripts/fix-plugin-gradle.mjs`, eingehaengt als
`postinstall`. Es ersetzt genau diese eine Zeichenkette und warnt laut, wenn es
sie nicht findet — dann hat das Plugin seine Datei geaendert und die Reparatur
gehoert angepasst. Von Hand duerfte man es nicht machen: `npm install`
ueberschreibt `node_modules`, und der Fehler kaeme ohne Erklaerung zurueck.

### Stille Sicherung (07.09.2026)

`src/lib/autoBackup.ts` schreibt hoechstens woechentlich eine Sicherung nach
`Directory.Documents`. Der Ordner gehoert zur Geraetesicherung von iOS und
Android — wer ein neues Telefon aus dem Backup einrichtet, bekommt seine Daten
zurueck. Kein Server, kein Konto, keine Uebertragung.

Anlass: "Kein Konto" ist das staerkste Argument der App und zugleich ihr
groesstes Abwanderungsrisiko. Die manuelle Sicherung gab es zwar, aber als
Datei, an die man denken muss.

Warum `Documents` und nicht `Cache` wie beim Herunterladen-Knopf: Cache wird vom
System geleert und ist nicht Teil der Geraetesicherung. Der Knopf teilt die
Datei sofort weiter, da ist das richtig; diese hier soll liegen bleiben.

Immer derselbe Dateiname, damit EINE aktuelle Sicherung existiert statt eines
wachsenden Haufens. Wer mehrere Staende aufheben will, nutzt den Knopf.

**Die Grenze steht in den Einstellungen mit dabei:** ohne eingeschaltete
Geraetesicherung nuetzt die Datei nichts, und auf ein fremdes Geraet kommt man
damit nicht. Etwas, das im Hintergrund passiert und nirgends steht, ist fuer die
Nutzerin dasselbe wie nichts.

Die Faelligkeit steht als reine Funktion daneben und ist getestet, inklusive der
beiden Faelle, in denen ein Merker sonst dauerhaft blockiert haette: unlesbarer
Zeitstempel und eine Uhr, die zurueckgestellt wurde.

### ExportOptions.plist liegt jetzt im Projekt (08.09.2026)

Der Dateiname beginnt gross. Auf diesem Mac ist das Dateisystem unempfindlich
gegen Gross- und Kleinschreibung, ein Aufruf mit `exportOptions.plist` findet
die Datei also trotzdem — auf einem case-sensitiven System nicht.

Die Datei lag bis dahin unter `/tmp` und war beim naechsten Build weg, weil das
System den Ordner leert. Der Export scheitert dann mit „no such file“ — einer
Meldung ueber eine fehlende Datei statt ueber die Signierung, was beim Suchen in
die falsche Richtung fuehrt.

Sie liegt jetzt als `ios/ExportOptions.plist` im Projekt. Der Aufruf lautet
entsprechend:

```
cd ios/App
xcodebuild -exportArchive -archivePath <archiv> -exportPath <ziel> \
  -exportOptionsPlist ../ExportOptions.plist -allowProvisioningUpdates
```

### Updates und Versionsanzeige (22.09.2026)

Die Website und die zum Startbildschirm hinzugefuegte Fassung halten sich selbst
aktuell: `registerType: 'autoUpdate'` in `vite.config.ts`, dazu der
`controllerchange`-Listener in `main.tsx`, der offene Tabs neu laedt. **Die App
aus dem Store tut das nicht** — sie laedt ihr Web-Bundle aus dem installierten
Paket, der Service Worker greift dort nie. Wer automatische Updates abgeschaltet
hat, bleibt auf ihrem Stand, ohne es zu merken.

Dafuer gibt es jetzt `@capawesome/capacitor-app-update` (MIT). Die beiden
Plattformen koennen Unterschiedliches, und das ist keine Laune der Bibliothek:

- **Android**: echtes Update in der App ueber Play Core. "Flexibel" heisst,
  Google Play laedt im Hintergrund und die App bleibt nutzbar; erst
  `completeFlexibleUpdate()` tauscht sie aus.
- **iOS**: Apple erlaubt kein Update innerhalb einer App. Dort bleibt die
  Abfrage ueber Apples Lookup-Schnittstelle und `openAppStore({ appId })` —
  die App-ID ist auf iOS Pflicht.

Der Ablauf steht in `src/lib/appUpdate.ts`, die Entscheidung *wann* in
`src/lib/updatePrompt.ts` (hoechstens alle 24 Stunden fragen; weggewischt gilt
je Fassung, nicht ein fuer alle Mal). Das Band selbst ist
`src/components/UpdateHinweis.tsx` auf der Heute-Seite.

**Bewusst kein erzwungenes Update**, obwohl Android das koennte: Wer die App
aufschlaegt, um schnell einen Periodentag einzutragen, soll keinen
Fortschrittsbalken vorfinden.

**Bewusst kein Live-Update.** Derselbe Anbieter verkauft ein Produkt, das neue
Web-Bundles an der Store-Pruefung vorbei ausliefert. Fuer eine App, die wegen
Richtlinie 1.4.1 schon einmal abgelehnt wurde, waere das das falsche Spiel.

Dazu steht die Versionsnummer jetzt unten in den Einstellungen. Anlass: Am
19.09.2026 meldete eine Nutzerin einen Fehler, und es liess sich nicht
feststellen, ob sie die fehlerhafte oder die korrigierte Fassung hatte — die
Nummer stand nirgends in der App. Nativ kommt sie aus dem Paket
(`App.getInfo()`), im Web aus `package.json` ueber `define: __APP_VERSION__`.
`scripts/release.sh` schreibt jetzt alle drei Stellen, und
`src/lib/appVersion.test.ts` prueft, dass sie uebereinstimmen.
