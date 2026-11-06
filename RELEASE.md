# Release

Ein Release entsteht in drei Schritten. Zwei davon macht `scripts/release.sh`,
den dritten musst du machen — er braucht deine Schlüssel und deine Apple-ID.

```bash
npm run check                 # Lint, Tests, Build — jederzeit, kostet 30 Sekunden
bash scripts/release.sh       # prüfen und in die nativen Projekte übertragen
bash scripts/release.sh 1.1.0 # dasselbe, zusätzlich Version setzen
```

## Was das Skript tut

1. **Bricht ab, wenn nicht alles eingecheckt ist.** Ohne das lässt sich später
   nicht mehr feststellen, welcher Code in einem Build steckt. Mit
   `--allow-dirty` kommst du trotzdem durch, wenn du weißt, warum.
2. **Lint, Tests, Build.** Schlägt eines fehl, endet der Lauf hier.
3. **Setzt die Version** in `android/app/build.gradle` und
   `ios/App/App.xcodeproj/project.pbxproj` — an beiden Stellen gleichzeitig,
   damit sie nicht auseinanderlaufen. Die Buildnummer zählt dabei immer hoch,
   auch bei gleicher Versionsnummer: Beide Stores nehmen eine Buildnummer kein
   zweites Mal an.
4. **`npx cap sync`** — schiebt `dist` in die nativen Projekte.
5. **Frischt die Sicherung auf** — ein vollständiges Git-Bundle nach
   `~/Dropbox/Rhythmus-Sicherung/`, die letzten fünf bleiben liegen. Eine
   Sicherung, an die man denken muss, ist irgendwann alt; diese entsteht bei
   jedem Release neu. Details in [SICHERUNG.md](SICHERUNG.md).
6. **Druckt die Prüfliste** — drei Minuten Durchklicken vor dem Archivieren.
   Beide Fehler, die am 05.09.2026 gefunden wurden, standen nicht im Code,
   sondern auf dem Bildschirm; kein Unittest hätte sie gesehen.

## Was du selbst machst

**Seit 06.11.2026 gibt es dafür ein Skript**, das beide Store-Dateien baut,
signiert und prüft (nur auf dem Mac):

```bash
bash scripts/store-builds.sh                # IPA und AAB auf den Schreibtisch
bash scripts/store-builds.sh ios --upload   # iOS zusätzlich direkt an App Store Connect
```

Das iOS-Archiv landet außerdem im Xcode-Organizer, von dort geht „Distribute
App“ wie gewohnt. Einreichen bleibt Handarbeit (siehe unten).

Archivieren und hochladen. Das braucht Xcode beziehungsweise Android Studio,
deine Signatur und deine Store-Zugänge; das Skript druckt die Schritte am Ende
noch einmal aus.

**Der wichtigste Punkt bei iOS:** Ein Build, der in App Store Connect liegt, ist
noch nicht eingereicht. Er muss dort der Version zugewiesen *und* zur Prüfung
eingereicht werden. Genau daran ist Build 15 am 05.09.2026 hängen geblieben —
fertig gebaut, signiert, nie abgeschickt.

Nach dem Einreichen:

```bash
git commit -am "Release 1.1.0"
git tag v1.1.0
```

## Was nicht im Repository liegt

`android/rhythmus-upload.jks` und `android/keystore.properties` sind
ausgenommen, ebenso `.env`. Der Android-Schlüssel ist unersetzlich: Ohne ihn
lässt sich die App im Play Store nie wieder aktualisieren. Er gehört an einen
Ort, der einen Rechnerverlust übersteht — ein Passwortmanager mit Dateianhang
oder ein verschlüsselter Datenträger, nicht nur dieser Rechner.

Ebenfalls ausgenommen sind die Zwischenschritte der Instagram-Erzeugung
(`instagram/src/*.html`, die Reels und der kompilierte Encoder). Sie tragen
Schriften und Bilder als base64 in sich und entstehen bei jedem Lauf von
`build.py` neu. Die fertigen PNGs bleiben im Repository.

## Web-Deploy (rhythmus.app)

Seit 04.11.2026 über die Netlify-Kommandozeile. Ein „Deploy“ im Netlify-Dashboard
ohne neuen Upload veröffentlicht nur den zuletzt hochgeladenen Stand noch einmal
(Meldung „All files already uploaded by a previous deploy“).

Der Deploy-Ordner braucht neben `dist/` auch `netlify.toml` (Weiterleitungen),
`netlify/functions/` und die Dateien, die die Functions importieren. Nur `dist/`
hochzuladen würde die Functions verlieren.

Die Sicherheits-Header stehen seit 06.11.2026 in `public/_headers` und kommen per
Vite als `dist/_headers` mit. Vorher standen sie in `netlify.toml`; beim Deploy über
die Netlify-Verbindung von Claude wurden sie dort nicht angewendet.

```bash
npm run check
rm -rf ../rhythmus-v2-dist && mkdir -p ../rhythmus-v2-dist/netlify ../rhythmus-v2-dist/src/lib
cp -r dist netlify.toml ../rhythmus-v2-dist/ && cp -r netlify/functions ../rhythmus-v2-dist/netlify/
cp netlify/package.json ../rhythmus-v2-dist/package.json
cp src/lib/monatsExperiment.ts src/lib/sources.ts src/lib/types.ts ../rhythmus-v2-dist/src/lib/
cd ../rhythmus-v2-dist && npm install
npx -y netlify-cli deploy --prod --dir dist --functions netlify/functions --site 9c93b40d-7e2a-4df5-9ef8-1a8e9355d910
```

Erfolg erkennt man im Netlify-Deploy an „… new files uploaded“, „1 header rule
processed“ und „2 functions deployed“.

Danach die Seiten bei Bing melden (IndexNow, seit 06.11.2026). Bing ist die
Grundlage für Copilot. Im Ordner `rhythmus-v2`:

```bash
node scripts/indexnow.mjs
```

Erwartet: „Antwort 200“ oder „202“. Ein 403 heißt, die Schlüsseldatei ist noch
nicht live, also den Deploy abwarten. Nur geänderte Seiten melden geht auch:
`node scripts/indexnow.mjs /haeufige-fragen/ /wissen/…/`.
