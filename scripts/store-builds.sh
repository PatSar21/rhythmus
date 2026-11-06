#!/usr/bin/env bash
#
# Die beiden Store-Dateien bauen und signieren: IPA fuer den App Store,
# AAB fuer Google Play. Laeuft nur auf dem Mac (Xcode, Android-SDK, Schluessel).
#
#   bash scripts/store-builds.sh                 beide bauen
#   bash scripts/store-builds.sh ios             nur iOS
#   bash scripts/store-builds.sh android         nur Android
#   bash scripts/store-builds.sh ios --upload    iOS bauen UND an App Store Connect schicken
#   ... --allow-dirty                            auch mit nicht eingecheckten Aenderungen
#
# Vorher: `bash scripts/release.sh <version>` (setzt Versionen, siehe RELEASE.md).
#
# Ergebnis auf dem Schreibtisch:
#   ~/Desktop/Rhythmus-<version>-build<n>.ipa
#   ~/Desktop/Rhythmus-<version>-code<n>.aab
# Dazu liegt das iOS-Archiv im Xcode-Organizer (Window → Organizer), von dort
# geht „Distribute App“ wie gewohnt.
#
# Die Befehle sind die aus NATIVE-APP.md („Befehle, die funktioniert haben“,
# 03.09.2026), hier nur hintereinander und mit Pruefungen dazwischen:
#   - iOS wird UNSIGNIERT archiviert und erst beim Export signiert. Ein normales
#     `xcodebuild archive` scheitert, weil das Team keine registrierten Geraete hat.
#   - Damit der Organizer das Archiv anzeigt, muss es unter
#     ~/Library/Developer/Xcode/Archives liegen, die signierte App enthalten und
#     Team und Signatur in seiner Info.plist tragen (NATIVE-APP.md, gleicher Abschnitt).
#   - Android braucht JDK 21; das mit Android Studio gelieferte JDK 25 scheitert an Gradle.
#
# Was das Skript NICHT tut: einreichen. Ein hochgeladener Build ist noch kein
# eingereichter Build (RELEASE.md). Das bleibt in App Store Connect und in der
# Play Console.

set -euo pipefail
# Kein stiller Abbruch: Am 06.11.2026 endete der Lauf nach „EXPORT SUCCEEDED“
# ohne jede Meldung (SIGPIPE aus `codesign | grep -m1` unter pipefail).
trap 'echo "ABBRUCH: unerwarteter Fehler in Zeile $LINENO (scripts/store-builds.sh)." >&2' ERR

cd "$(dirname "$0")/.."
WURZEL="$(pwd)"

LOKALES_NODE="$HOME/Desktop/Claude Cowork/tools/node-v22.21.1-darwin-arm64/bin"
[ -d "$LOKALES_NODE" ] && export PATH="$LOKALES_NODE:$PATH"
LOKALES_JDK="$HOME/Desktop/Claude Cowork/tools/jdk-21.0.12.1+1/Contents/Home"

ZIEL_IOS=1
ZIEL_ANDROID=1
UPLOAD=0
ALLOW_DIRTY=0
for arg in "$@"; do
  case "$arg" in
    ios) ZIEL_ANDROID=0 ;;
    android) ZIEL_IOS=0 ;;
    beide) ;;
    --upload) UPLOAD=1 ;;
    --allow-dirty) ALLOW_DIRTY=1 ;;
    *) echo "FEHLER: unbekanntes Argument $arg"; exit 1 ;;
  esac
done
if [ "$UPLOAD" = 1 ] && [ "$ZIEL_IOS" = 0 ]; then
  echo "FEHLER: --upload gibt es nur fuer iOS. Android laedst du in der Play Console hoch."
  exit 1
fi

[ "$(uname)" = "Darwin" ] || { echo "ABBRUCH: Laeuft nur auf dem Mac."; exit 1; }
command -v node >/dev/null || { echo "ABBRUCH: node nicht gefunden."; exit 1; }

GRADLE="android/app/build.gradle"
PBXPROJ="ios/App/App.xcodeproj/project.pbxproj"
VERSION=$(grep -o '"version": "[^"]*"' package.json | head -1 | cut -d'"' -f4)
ANDROID_NAME=$(grep -o 'versionName "[^"]*"' "$GRADLE" | head -1 | cut -d'"' -f2)
ANDROID_CODE=$(grep -o 'versionCode [0-9]*' "$GRADLE" | head -1 | awk '{print $2}')
IOS_NAME=$(grep -o 'MARKETING_VERSION = [^;]*' "$PBXPROJ" | head -1 | cut -d' ' -f3)
IOS_BUILD=$(grep -o 'CURRENT_PROJECT_VERSION = [0-9]*' "$PBXPROJ" | head -1 | awk '{print $3}')

echo "=============================================="
echo " Rhythmus — Store-Builds"
echo "=============================================="
echo "  Web      $VERSION"
echo "  Android  $ANDROID_NAME (versionCode $ANDROID_CODE)"
echo "  iOS      $IOS_NAME (Build $IOS_BUILD)"
echo

# ---------- 1. Vorbedingungen ----------
if [ "$ANDROID_NAME" != "$VERSION" ] || [ "$IOS_NAME" != "$VERSION" ]; then
  echo "ABBRUCH: Die Versionen laufen auseinander. Erst bash scripts/release.sh $VERSION"
  exit 1
fi
if [ "$ALLOW_DIRTY" = 0 ] && [ -n "$(git status --porcelain)" ]; then
  echo "ABBRUCH: Nicht alles eingecheckt. Sonst laesst sich spaeter nicht sagen,"
  echo "welcher Code im Build steckt. (--allow-dirty, wenn du weisst, warum.)"
  git status --short
  exit 1
fi
COMMIT=$(git rev-parse --short HEAD)

if [ "$ZIEL_ANDROID" = 1 ]; then
  if [ ! -f android/keystore.properties ]; then
    echo "ABBRUCH: android/keystore.properties fehlt. Ohne sie baut Gradle ein"
    echo "UNSIGNIERTES Bundle, das Play nicht annimmt."
    exit 1
  fi
  if [ -z "${JAVA_HOME:-}" ] && [ -d "$LOKALES_JDK" ]; then export JAVA_HOME="$LOKALES_JDK"; fi
  [ -n "${JAVA_HOME:-}" ] || { echo "ABBRUCH: JAVA_HOME nicht gesetzt (JDK 21 noetig)."; exit 1; }
  export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
  [ -d "$ANDROID_HOME" ] || { echo "ABBRUCH: Android-SDK nicht unter $ANDROID_HOME."; exit 1; }
fi
if [ "$ZIEL_IOS" = 1 ]; then
  command -v xcodebuild >/dev/null || { echo "ABBRUCH: xcodebuild nicht gefunden (Xcode installiert?)."; exit 1; }
fi

# ---------- 2. Web bauen und in die Huellen uebertragen ----------
# Wie release.sh, damit dieses Skript auch allein den richtigen Stand einpackt.
echo "--- Web bauen und uebertragen --------------"
npm run build
npx cap sync
for ORDNER in ios/App/App/public android/app/src/main/assets/public; do
  rm -rf "$ORDNER/presse"
done
BUNDLE=$(grep -o 'assets/index-[A-Za-z0-9_-]*\.js' dist/index.html | head -1)
for ORDNER in ios/App/App/public android/app/src/main/assets/public; do
  if [ "$(grep -o 'assets/index-[A-Za-z0-9_-]*\.js' "$ORDNER/index.html" | head -1)" != "$BUNDLE" ]; then
    echo "ABBRUCH: $ORDNER traegt nicht $BUNDLE. cap sync ist nicht sauber durchgelaufen."
    exit 1
  fi
done
grep -qlF "$VERSION" dist/assets/*.js || { echo "ABBRUCH: $VERSION steht in keinem Bundle-Teil."; exit 1; }
echo "Web-Bundle $BUNDLE in beiden Huellen, Version $VERSION steckt drin."
echo

ARBEIT=$(mktemp -d "${TMPDIR:-/tmp}/rhythmus-store.XXXXXX")
trap 'rm -rf "$ARBEIT"' EXIT

# ---------- 3. Android ----------
if [ "$ZIEL_ANDROID" = 1 ]; then
  echo "--- Android: signiertes App Bundle ---------"
  (cd android && ./gradlew --quiet clean bundleRelease)
  AAB_QUELLE="android/app/build/outputs/bundle/release/app-release.aab"
  [ -f "$AAB_QUELLE" ] || { echo "ABBRUCH: $AAB_QUELLE wurde nicht erzeugt."; exit 1; }
  # Ohne gueltige Signatur lehnt Play das Bundle ab. Lieber hier merken.
  # Englisch erzwingen: Auf einem deutschen System schreibt jarsigner
  # „jar verifiziert.“ statt „jar verified.“ (am 06.11.2026 so abgebrochen,
  # obwohl das Bundle signiert war).
  # Ausgabe erst einsammeln, dann pruefen: `| grep -q` beendet sich beim ersten
  # Treffer, und unter pipefail zaehlt der SIGPIPE des Schreibers als Fehler.
  JS_AUSGABE=$("$JAVA_HOME/bin/jarsigner" -J-Duser.language=en -J-Duser.country=US -verify "$AAB_QUELLE" 2>&1) || true
  if ! grep -q "jar verified" <<<"$JS_AUSGABE"; then
    echo "ABBRUCH: Das Bundle ist nicht signiert. keystore.properties pruefen."
    exit 1
  fi
  AAB_ZIEL="$HOME/Desktop/Rhythmus-$VERSION-code$ANDROID_CODE.aab"
  cp "$AAB_QUELLE" "$AAB_ZIEL"
  echo "Signiert und kopiert: $AAB_ZIEL"
  "$JAVA_HOME/bin/keytool" -J-Duser.language=en -J-Duser.country=US -printcert -jarfile "$AAB_ZIEL" | grep -m1 "Owner:" || true
  echo
fi

# ---------- 4. iOS ----------
if [ "$ZIEL_IOS" = 1 ]; then
  echo "--- iOS: archivieren (unsigniert) ----------"
  ARCHIV="$ARBEIT/Rhythmus.xcarchive"
  xcodebuild archive -quiet -project ios/App/App.xcodeproj -scheme App -configuration Release \
    -destination "generic/platform=iOS" -archivePath "$ARCHIV" \
    CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""

  echo "--- iOS: exportieren und signieren ---------"
  xcodebuild -exportArchive -archivePath "$ARCHIV" -exportPath "$ARBEIT/export" \
    -exportOptionsPlist "$WURZEL/ios/ExportOptions.plist" -allowProvisioningUpdates
  IPA_QUELLE=$(find "$ARBEIT/export" -maxdepth 1 -name "*.ipa" | head -1)
  [ -n "$IPA_QUELLE" ] && [ -f "$IPA_QUELLE" ] || { echo "ABBRUCH: Kein IPA im Export."; exit 1; }

  # Pruefen, dass wirklich fuer den Store signiert wurde.
  mkdir -p "$ARBEIT/pruef"
  (cd "$ARBEIT/pruef" && unzip -q "$IPA_QUELLE")
  APP="$ARBEIT/pruef/Payload/App.app"
  CS_AUSGABE=$(codesign -dvv "$APP" 2>&1) || true
  SIGNATUR=$(awk '/^Authority=/ { sub(/^Authority=/, ""); print; exit }' <<<"$CS_AUSGABE")
  case "$SIGNATUR" in
    "Apple Distribution:"*) echo "Signatur: $SIGNATUR" ;;
    *) echo "ABBRUCH: Signatur ist \"$SIGNATUR\", erwartet Apple Distribution."; exit 1 ;;
  esac
  [ -f "$APP/embedded.mobileprovision" ] || { echo "ABBRUCH: Kein Bereitstellungsprofil im IPA."; exit 1; }
  if ! grep -qF "$BUNDLE" "$APP/public/index.html"; then
    echo "ABBRUCH: Das IPA traegt nicht das Web-Bundle $BUNDLE."
    exit 1
  fi

  IPA_ZIEL="$HOME/Desktop/Rhythmus-$VERSION-build$IOS_BUILD.ipa"
  cp "$IPA_QUELLE" "$IPA_ZIEL"
  echo "Signiert und kopiert: $IPA_ZIEL"

  # Ins Organizer-Verzeichnis, mit der signierten App und Team/Signatur in der
  # Info.plist. Fehlt eines davon, listet der Organizer das Archiv nicht.
  ORGANIZER="$HOME/Library/Developer/Xcode/Archives/$(date +%Y-%m-%d)/Rhythmus $VERSION ($IOS_BUILD) $(date +%d.%m.%y), $(date +%H.%M).xcarchive"
  mkdir -p "$(dirname "$ORGANIZER")"
  cp -R "$ARCHIV" "$ORGANIZER"
  rm -rf "$ORGANIZER/Products/Applications/App.app"
  cp -R "$APP" "$ORGANIZER/Products/Applications/App.app"
  TEAM=$(/usr/libexec/PlistBuddy -c "Print :teamID" ios/ExportOptions.plist)
  /usr/libexec/PlistBuddy -c "Delete :ApplicationProperties:Team" "$ORGANIZER/Info.plist" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c "Delete :ApplicationProperties:SigningIdentity" "$ORGANIZER/Info.plist" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c "Add :ApplicationProperties:Team string $TEAM" "$ORGANIZER/Info.plist"
  /usr/libexec/PlistBuddy -c "Add :ApplicationProperties:SigningIdentity string '$SIGNATUR'" "$ORGANIZER/Info.plist"
  echo "Im Xcode-Organizer: $(basename "$ORGANIZER")"

  if [ "$UPLOAD" = 1 ]; then
    echo
    echo "--- iOS: an App Store Connect hochladen ----"
    # Dieselben Exporteinstellungen, nur mit destination=upload. Nutzt das
    # Apple-Konto, das in Xcode → Settings → Accounts angemeldet ist.
    cp ios/ExportOptions.plist "$ARBEIT/upload.plist"
    /usr/libexec/PlistBuddy -c "Set :destination upload" "$ARBEIT/upload.plist"
    xcodebuild -exportArchive -archivePath "$ARCHIV" -exportPath "$ARBEIT/upload" \
      -exportOptionsPlist "$ARBEIT/upload.plist" -allowProvisioningUpdates
    echo "Hochgeladen. Die Verarbeitung bei Apple dauert meist einige Minuten."
  fi
  echo
fi

# ---------- 5. Was noch fehlt ----------
echo "=============================================="
echo " Gebaut aus Commit $COMMIT. Jetzt einreichen"
echo "=============================================="
if [ "$ZIEL_IOS" = 1 ]; then
  echo
  echo "iOS"
  if [ "$UPLOAD" = 1 ]; then
    echo "  Bereits hochgeladen."
  else
    echo "  Xcode → Window → Organizer → Rhythmus $VERSION ($IOS_BUILD) → Distribute App"
    echo "  oder das IPA vom Schreibtisch mit Transporter hochladen."
  fi
  echo "  In App Store Connect: Version $VERSION, Build $IOS_BUILD zuweisen,"
  echo "  Text aus store-texte/neuerungen-$VERSION-apple.txt, UND \"Zur Pruefung einreichen\"."
fi
if [ "$ZIEL_ANDROID" = 1 ]; then
  echo
  echo "Android"
  echo "  Play Console → Produktion → Neuen Release erstellen →"
  echo "  Rhythmus-$VERSION-code$ANDROID_CODE.aab hochladen,"
  echo "  Texte aus store-texte/play-$VERSION.txt."
fi
echo
echo "Danach in store-texte/ Dateiname und Groesse eintragen."
