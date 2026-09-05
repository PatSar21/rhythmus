#!/usr/bin/env bash
#
# Ein Release vorbereiten: pruefen, Versionen setzen, in die nativen Projekte
# uebertragen.
#
#   scripts/release.sh              nur pruefen und uebertragen
#   scripts/release.sh 1.1.0        zusaetzlich die Version setzen
#   scripts/release.sh 1.1.0 --allow-dirty
#
# Warum es das gibt: Am 05.09.2026 lag Build 15 fertig gebaut auf der Platte,
# ohne je eingereicht worden zu sein — bei einem Ablauf, der nur als Fliesstext
# in NATIVE-APP.md stand. Was hier steht, laeuft entweder durch oder bricht ab.
# Das Skript baut und signiert NICHT selbst: Beides braucht Xcode bzw. Android
# Studio und deine Schluessel. Es bringt den Stand in den Zustand, in dem du dort
# nur noch archivieren und hochladen musst — und sagt am Ende, was zu tun ist.

set -euo pipefail

cd "$(dirname "$0")/.."
WURZEL="$(pwd)"

# Node liegt auf diesem Rechner nicht im System-PATH, sondern neben dem Projekt.
LOKALES_NODE="$HOME/Desktop/Claude Cowork/tools/node-v22.21.1-darwin-arm64/bin"
[ -d "$LOKALES_NODE" ] && export PATH="$LOKALES_NODE:$PATH"

command -v node >/dev/null || { echo "FEHLER: node nicht gefunden."; exit 1; }

VERSION=""
ALLOW_DIRTY=0
for arg in "$@"; do
  case "$arg" in
    --allow-dirty) ALLOW_DIRTY=1 ;;
    -*) echo "FEHLER: unbekannte Option $arg"; exit 1 ;;
    *) VERSION="$arg" ;;
  esac
done

GRADLE="android/app/build.gradle"
PBXPROJ="ios/App/App.xcodeproj/project.pbxproj"

aktuelle_werte() {
  echo "  Android  $(grep -o 'versionName "[^"]*"' "$GRADLE" | head -1 | cut -d'"' -f2)" \
       "(versionCode $(grep -o 'versionCode [0-9]*' "$GRADLE" | head -1 | awk '{print $2}'))"
  echo "  iOS      $(grep -o 'MARKETING_VERSION = [^;]*' "$PBXPROJ" | head -1 | cut -d' ' -f3)" \
       "(Build $(grep -o 'CURRENT_PROJECT_VERSION = [0-9]*' "$PBXPROJ" | head -1 | awk '{print $3}'))"
}

echo "=============================================="
echo " Rhythmus — Release vorbereiten"
echo "=============================================="
echo
echo "Aktueller Stand:"
aktuelle_werte
echo

# ---------- 1. Arbeitsverzeichnis ----------
if [ -d .git ] && [ -n "$(git status --porcelain)" ]; then
  if [ "$ALLOW_DIRTY" -eq 0 ]; then
    echo "ABBRUCH: Es liegen nicht eingecheckte Aenderungen vor."
    echo
    git status --short | head -20
    echo
    echo "Committe sie zuerst — sonst laesst sich spaeter nicht mehr feststellen,"
    echo "welcher Code in diesem Build steckt. Mit --allow-dirty trotzdem weiter."
    exit 1
  fi
  echo "WARNUNG: nicht eingecheckte Aenderungen, weiter wegen --allow-dirty."
  echo
fi

# ---------- 2. Pruefungen ----------
echo "--- Pruefungen ------------------------------"
npm run lint
npm test
npm run build
echo "Pruefungen bestanden."
echo

# ---------- 3. Versionen setzen ----------
if [ -n "$VERSION" ]; then
  echo "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || {
    echo "FEHLER: '$VERSION' ist keine Version der Form 1.2.3."; exit 1; }

  # Keine Version darf rueckwaerts laufen. Anlass: Am 05.09.2026 standen iOS auf
  # 1.0.1 und Android auf 1.3.3 — dieselbe Zahl fuer beide zu setzen haette
  # Android um zwei Minorversionen zurueckgeworfen. Der Play Store nimmt das
  # klaglos an (nur der versionCode muss steigen) und zeigt Nutzerinnen dann
  # eine aeltere Nummer fuer eine neuere App.
  kleiner_als() {
    [ "$1" = "$2" ] && return 1
    [ "$(printf '%s\n%s\n' "$1" "$2" | sort -t. -k1,1n -k2,2n -k3,3n | head -1)" = "$1" ]
  }
  ANDROID_ALT=$(grep -o 'versionName "[^"]*"' "$GRADLE" | head -1 | cut -d'"' -f2)
  IOS_ALT=$(grep -o 'MARKETING_VERSION = [^;]*' "$PBXPROJ" | head -1 | cut -d' ' -f3)
  for paar in "Android:$ANDROID_ALT" "iOS:$IOS_ALT"; do
    plattform=${paar%%:*}
    alt=${paar#*:}
    if kleiner_als "$VERSION" "$alt"; then
      echo "ABBRUCH: $VERSION liegt unter der aktuellen $plattform-Version $alt."
      echo "Eine veroeffentlichte Versionsnummer darf nicht zurueckgehen."
      exit 1
    fi
  done

  echo "--- Versionen setzen ------------------------"
  ANDROID_CODE=$(( $(grep -o 'versionCode [0-9]*' "$GRADLE" | head -1 | awk '{print $2}') + 1 ))
  IOS_BUILD=$(( $(grep -o 'CURRENT_PROJECT_VERSION = [0-9]*' "$PBXPROJ" | head -1 | awk '{print $3}') + 1 ))

  # Die Buildnummer zaehlt IMMER hoch, auch bei gleicher Version: Beide Stores
  # nehmen eine Buildnummer kein zweites Mal an.
  /usr/bin/sed -i '' \
    -e "s/versionCode [0-9]*/versionCode $ANDROID_CODE/" \
    -e "s/versionName \"[^\"]*\"/versionName \"$VERSION\"/" "$GRADLE"
  /usr/bin/sed -i '' \
    -e "s/CURRENT_PROJECT_VERSION = [0-9]*;/CURRENT_PROJECT_VERSION = $IOS_BUILD;/g" \
    -e "s/MARKETING_VERSION = [^;]*;/MARKETING_VERSION = $VERSION;/g" "$PBXPROJ"

  echo "Neuer Stand:"
  aktuelle_werte
  echo
fi

# ---------- 4. In die nativen Projekte uebertragen ----------
echo "--- Uebertragen (cap sync) ------------------"
npx cap sync
echo

# ---------- 5. Was jetzt noch von Hand kommt ----------
cat <<HINWEIS
==============================================
 Vorbereitet. Der Rest braucht deine Schluessel
==============================================

iOS
  npx cap open ios
  Xcode → Product → Archive → Distribute App → App Store Connect
  Danach in App Store Connect den Build der Version zuweisen
  UND auf "Zur Pruefung einreichen" — ein hochgeladener Build ist
  noch kein eingereichter Build.

Android
  export JAVA_HOME="\$HOME/Desktop/Claude Cowork/tools/jdk-21.0.12.1+1/Contents/Home"
  npx cap open android
  Android Studio → Build → Generate Signed Bundle (AAB)
  Signatur: android/rhythmus-upload.jks

Sichern
  android/rhythmus-upload.jks und das zugehoerige Passwort liegen
  bewusst NICHT im Repository. Ohne beides laesst sich die Android-App
  nie wieder aktualisieren — gehoeren an einen Ort, der einen
  Rechnerverlust uebersteht.

Nach dem Einreichen
  git commit -am "Release $(grep -o 'MARKETING_VERSION = [^;]*' "$PBXPROJ" | head -1 | cut -d' ' -f3)"
  git tag "v$(grep -o 'MARKETING_VERSION = [^;]*' "$PBXPROJ" | head -1 | cut -d' ' -f3)"
HINWEIS
