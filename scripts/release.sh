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
  echo "  Web      $(grep -o '"version": "[^"]*"' package.json | head -1 | cut -d'"' -f4)" "(package.json)"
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
  # package.json ist die Quelle fuer die Versionsanzeige im Web (siehe
  # vite.config.ts). Ohne diese Zeile stuende dort dauerhaft eine alte Nummer,
  # waehrend die nativen Huellen weiterlaufen — und genau das faellt niemandem
  # auf, weil nichts kaputtgeht.
  /usr/bin/sed -i '' -e "s/\"version\": \"[^\"]*\"/\"version\": \"$VERSION\"/" package.json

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

# ---------- 3b. Nach dem Versionswechsel neu bauen ----------
# Die Versionsnummer steckt ueber `define: __APP_VERSION__` IM Web-Bundle
# (siehe vite.config.ts). Der Build aus Abschnitt 2 lief davor und trug noch die
# alte Nummer. Ohne diesen zweiten Lauf ginge ein Bundle in die App, das sich
# selbst fuer die Vorgaengerversion haelt — am 24.09.2026 genau so passiert:
# Huellen auf 1.5.3, Bundle auf 1.5.2.
if [ -n "$VERSION" ]; then
  echo "--- Neu bauen mit der neuen Versionsnummer ---"
  npm run build
  echo
fi

# ---------- 4. In die nativen Projekte uebertragen ----------
echo "--- Uebertragen (cap sync) ------------------"
npx cap sync
# Pressematerial (Bilder und ZIP, rund 5 MB) gehoert nur auf die Website. Die
# App oeffnet /presse/ ohnehin im Browser (wissenLinkProps); in den Huellen
# vergroessert es nur den Download. Seit 1.8.1 (05.10.2026).
for ZIEL in ios/App/App/public android/app/src/main/assets/public; do
  rm -rf "$ZIEL/presse"
done
echo

# ---------- 4b. Uebertragung nachpruefen ----------
# `ios/App/App/public` und die Android-Entsprechung liegen NICHT in git (siehe
# ios/.gitignore). Sie entstehen allein durch `cap sync`. Bleibt der Schritt aus
# oder scheitert er still, archiviert Xcode den alten Stand — und das faellt
# erst auf, wenn die Version im Store ist. Am 08.09.2026 aufgeworfen; damals war
# der Stand zwar richtig, aber nachgewiesen hatte ihn niemand.
echo "--- Uebertragung pruefen --------------------"
BUNDLE_DIST=$(grep -o 'assets/index-[A-Za-z0-9_-]*\.js' dist/index.html | head -1)
for ZIEL in ios/App/App/public android/app/src/main/assets/public; do
  if [ ! -f "$ZIEL/index.html" ]; then
    echo "ABBRUCH: $ZIEL/index.html fehlt — cap sync ist nicht durchgelaufen."
    exit 1
  fi
  BUNDLE_ZIEL=$(grep -o 'assets/index-[A-Za-z0-9_-]*\.js' "$ZIEL/index.html" | head -1)
  if [ "$BUNDLE_DIST" != "$BUNDLE_ZIEL" ]; then
    echo "ABBRUCH: $ZIEL traegt $BUNDLE_ZIEL, dist traegt $BUNDLE_DIST."
    echo "Der native Build wuerde einen alten Web-Stand einpacken."
    exit 1
  fi
  echo "  $ZIEL: $BUNDLE_ZIEL"
done
echo "Web-Stand in beiden Huellen identisch mit dist."

# Und traegt dieses Bundle auch die Nummer, die in package.json steht? Der
# Bundle-Name allein sagt darueber nichts.
# Auf die Zeichenkette selbst pruefen, nicht auf eine bestimmte Schreibweise:
# Rolldown minifiziert `"1.5.3"` zu Backticks. Ein Test, der die
# Anfuehrungszeichen mitprueft, schlaegt dann fehl, obwohl alles stimmt.
# Seit 1.5.6 werden selten besuchte Seiten nachgeladen (React.lazy); die
# Nummer steht dann in dem Teil, der die Einstellungen traegt, nicht mehr im
# Einstiegsbundle. Deshalb ueber alle JS-Dateien dieses Laufs suchen – `dist`
# wird bei jedem Build geleert, alte Teile koennen also nicht mitzaehlen.
PKG_VERSION=$(grep -o '"version": "[^"]*"' package.json | head -1 | cut -d'"' -f4)
if ! grep -qlF "$PKG_VERSION" dist/assets/*.js; then
  echo "ABBRUCH: $PKG_VERSION steht in keinem Bundle-Teil unter dist/assets."
  echo "Das Bundle stammt aus einem Lauf vor dem Versionswechsel."
  exit 1
fi
echo "Versionsnummer $PKG_VERSION steckt im Bundle."
echo

# ---------- 5. Sicherung auffrischen ----------
# Der Sinn: Eine Sicherung, an die man denken muss, ist irgendwann alt. Diese
# entsteht bei jedem Release neu. Anlass war der 05.09.2026 — da stellte sich
# heraus, dass das Apple-Distribution-Zertifikat unbemerkt vom Rechner
# verschwunden war. Beim Code darf das nicht passieren.
SICHERUNG="$HOME/Dropbox/Rhythmus-Sicherung"
if [ -d "$HOME/Dropbox" ]; then
  echo "--- Sicherung ------------------------------"
  mkdir -p "$SICHERUNG"
  BUNDLE="$SICHERUNG/rhythmus-repo-$(date +%F).bundle"
  git bundle create "$BUNDLE" --all >/dev/null 2>&1
  if git bundle verify "$BUNDLE" >/dev/null 2>&1; then
    echo "Vollstaendige Historie gesichert: $BUNDLE"
    # Aeltere Bundles aufraeumen, die letzten fuenf bleiben liegen.
    ls -1t "$SICHERUNG"/rhythmus-repo-*.bundle 2>/dev/null | tail -n +6 | while read -r alt; do
      rm -f "$alt"
    done
  else
    echo "WARNUNG: Sicherung liess sich nicht verifizieren."
  fi
  echo
else
  echo "HINWEIS: Kein Dropbox-Ordner gefunden — Sicherung uebersprungen."
  echo
fi

# ---------- 6. Was jetzt noch von Hand kommt ----------
cat <<'PRUEFLISTE'
==============================================
 Vor dem Archivieren: einmal durchklicken
==============================================

Beide Fehler, die am 05.09.2026 gefunden wurden, standen nicht im Code, sondern
auf dem Bildschirm — und keiner der Unittests haette sie gesehen. Diese Liste
dauert drei Minuten und deckt genau die Stellen ab, an denen die App etwas
BEHAUPTET:

  [ ] Einstellungen frisch geoeffnet: Steht dort eine rote Warnung zu
      Benachrichtigungen, OBWOHL noch nie gefragt wurde? (darf nicht)
  [ ] Erinnerung einschalten: Kommt die Systemabfrage? Erscheint die
      Uhrzeit-Zeile? Bleibt sie nach "Speichern" und Neustart erhalten?
  [ ] Zyklus -> Verlauf mit wenigen Daten: Steht irgendwo eine Bewertung
      ("Gut", "Niedrig", ein Symptommuster) ueber weniger als fuenf Tagen?
      (darf nicht)
  [ ] Verlauf mit vielen Daten: Stimmen Zykluslaengen und Phasen mit dem
      Kalender ueberein?
  [ ] Sprache auf EN und ES umschalten: Steht irgendwo noch Deutsch?
  [ ] Einmal ohne Netz starten (Flugmodus): laedt alles?

PRUEFLISTE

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
