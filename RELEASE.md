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
