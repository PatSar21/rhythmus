#!/usr/bin/env node
/**
 * Repariert eine Zeile in einem fremden Capacitor-Plugin.
 *
 * `@capacitor-community/in-app-review` ruft in seinem android/build.gradle
 * `getDefaultProguardFile('proguard-android.txt')` auf. Die aktuelle Android
 * Gradle Plugin-Fassung lehnt das ab, weil die Datei `-dontoptimize` enthaelt
 * und damit R8 ausbremst — der Build bricht schon beim Auswerten ab, also
 * bevor sich irgendetwas ueberschreiben liesse. Genau derselbe Fehler stand
 * frueher in unserem eigenen build.gradle (siehe NATIVE-APP.md).
 *
 * Warum ein Skript und keine Handarbeit: node_modules wird bei jedem
 * `npm install` neu geschrieben. Ein Handgriff, an den man denken muss, ist
 * beim naechsten Rechnerwechsel weg — und der Fehler kommt zurueck, dann aber
 * ohne Erklaerung. Deshalb laeuft das hier als `postinstall`.
 *
 * Das Skript ist absichtlich stumpf: Es ersetzt genau eine bekannte
 * Zeichenkette in genau einer bekannten Datei und meldet, wenn es sie nicht
 * findet. Es soll nie mehr tun, als es versteht.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const ZIEL = "node_modules/@capacitor-community/in-app-review/android/build.gradle";
const ALT = "getDefaultProguardFile('proguard-android.txt')";
const NEU = "getDefaultProguardFile('proguard-android-optimize.txt')";

if (!existsSync(ZIEL)) {
  // Kein Fehler: Das Plugin kann fehlen, etwa nach `npm ci --omit=optional`.
  console.log(`fix-plugin-gradle: ${ZIEL} nicht vorhanden, nichts zu tun.`);
  process.exit(0);
}

const inhalt = readFileSync(ZIEL, "utf8");

if (inhalt.includes(NEU)) {
  console.log("fix-plugin-gradle: schon repariert.");
} else if (inhalt.includes(ALT)) {
  writeFileSync(ZIEL, inhalt.replace(ALT, NEU));
  console.log("fix-plugin-gradle: proguard-android.txt → proguard-android-optimize.txt");
} else {
  // Die Fassung des Plugins hat sich geaendert. Lieber laut sein als still
  // etwas kaputt lassen — der Android-Build wuerde sonst spaeter scheitern.
  console.warn(
    `fix-plugin-gradle: WARNUNG — weder alte noch neue Zeile in ${ZIEL} gefunden.\n` +
      "  Vermutlich hat das Plugin die Datei geaendert. Bitte pruefen, ob der\n" +
      "  Android-Release-Build noch durchlaeuft, und dieses Skript anpassen.",
  );
}
