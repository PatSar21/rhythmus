# Store-Texte je Version

Was in den Stores im Feld „Neuerungen" beziehungsweise „Was ist neu" steht,
eine Datei je Version und Store.

| Datei | Store | Sprachen |
| --- | --- | --- |
| `neuerungen-<version>.txt` | App Store Connect | Deutsch, Englisch, Spanisch |
| `play-<version>.txt` | Google Play Console | de-DE, en-US, ab 1.6.0 es-ES |

**Warum sie hier liegen und nicht auf dem Schreibtisch:** Ein Versionstext
beschreibt einen bestimmten Stand des Codes. Liegt er daneben statt darin,
lässt sich hinterher nicht mehr sagen, welcher Text zu welchem Build gehörte.
Gilt dieselbe Begründung wie für die Buildnummern in `RELEASE.md`.

Die Dauertexte des Store-Eintrags, also Name, Untertitel, Schlüsselwörter und
Beschreibung, ändern sich nicht je Version. Sie stehen in
[STORE-LISTING.md](../STORE-LISTING.md).

## Grenzen, die beide Stores hart prüfen

- Play, Feld „Was ist neu": **500 Zeichen je Sprache**, Zeilenumbrüche zählen mit
- Play, Releasename: 50 Zeichen, nur in der Console sichtbar
- Apple, Neuerungen: 4000 Zeichen, in der Praxis nie das Problem

Die Zeichenzahl steht im Kopf jeder Play-Datei, mit Datum. Wer den Text ändert,
zählt neu.

## Stand

`1.5.3` wurde nie eingereicht und durch `1.5.4` ersetzt; die 1.5.4-Texte tragen ihren Inhalt mit.

`1.5.1` liegt bei Apple in Prüfung (Build 23) und wurde bei Play nie
hochgeladen. Deshalb sind die beiden 1.5.2-Texte unterschiedlich lang: Der
Apple-Text beschreibt nur, was nach 1.5.1 dazukam, der Play-Text trägt den
Inhalt von 1.5.1 mit, weil dort 1.5.0 mit dem Stand von 1.4.3 live ist.

**Die Regel dahinter:** Ein Versionstext richtet sich danach, was die
Nutzerinnen dieses Stores schon haben. Das kann sich zwischen Apple und Play
unterscheiden, und dann unterscheiden sich auch die Texte.
