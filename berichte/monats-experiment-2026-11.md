# Experiment des Monats: Auswertung November 2026

Entwurf vom 02.11.2026, automatisch erstellt. Nichts davon ist veröffentlicht, eingetragen oder committet.

Quelle der Zahlen: `node scripts/monats-zahlen.mjs` (Abruf am 02.11.2026, Schlüssel angenommen).
Quelle der Experimente: `src/lib/monatsExperiment.ts`, Fragen aus `src/lib/experimente.ts` (VORLAGEN).

## Überblick

| Experiment | Frage | Einstieg | Annahme bis | Abgaben | ja | nein | unklar | Stand |
|---|---|---|---|---|---|---|---|---|
| 2026-10-koffein | Schlafe ich besser ohne Koffein nach 14 Uhr? | Oktober 2026 | 31.12.2026 | 0 | 0 | 0 | 0 | Annahme offen (Einstiegsmonat vorbei) |
| 2026-11-bildschirm | Schlafe ich besser ohne Bildschirm in der Stunde vor dem Schlafen? | November 2026 | 31.01.2027 | 0 | 0 | 0 | 0 | läuft (Einstieg diesen Monat) |
| 2026-12-spaziergang | Habe ich mehr Energie an Tagen mit einem Spaziergang am Morgen? | Dezember 2026 | 28.02.2027 | 0 | 0 | 0 | 0 | noch nicht gestartet |

Für keins der drei Experimente ist bisher ein `abschluss` eingetragen.

## Einordnung

### 2026-10-koffein

- **Ergebnis:** zu wenige. Bisher 0 Abgaben, gedeutet wird erst ab 30.
- Zum Vergleich, sobald es genug sind: Ohne jeden Effekt meldet die Auswertung bei 3 bis 4 % einen Unterschied, bei einem deutlichen Effekt bei etwa 79 %.
- Wer im Oktober eingestiegen ist, hat die 28 Tage frühestens Ende Oktober hinter sich. Dass noch nichts eingegangen ist, kann also auch am Zeitpunkt liegen.
- Das ist keine Studie: Wer mitmacht, wählt sich selbst aus, Mehrfachabgaben sind möglich, eine Kontrollgruppe gibt es nicht.

**Was die Studien sagen (getrennt davon):** Zwei Meta-Analysen (2023 mit 24 Studien, 2025 mit 22 Studien) fanden nach Koffein im Schnitt 35 bis 45 Minuten weniger Schlaf. Ob die Ergebnisse aus der App dazu passen, lässt sich ohne Abgaben noch nicht sagen.

### 2026-11-bildschirm

- **Ergebnis:** zu wenige. Bisher 0 Abgaben. Das ist erwartbar: Der Einstieg ist erst diesen Monat, die ersten Ergebnisse können frühestens Ende November kommen.
- Zufallswert wie oben: 3 bis 4 % „ja“ ohne Effekt, etwa 79 % bei deutlichem Effekt.
- Keine Studie: selbst ausgewählt, Mehrfachabgaben möglich, keine Kontrollgruppe.

**Was die Studien sagen (getrennt davon):** Für Erwachsene gibt es kaum belastbare Studien; eine Meta-Analyse von 2026 mit 3- bis 25-Jährigen fand nur ein etwas späteres Einschlafen, aber keinen Unterschied bei Schlafdauer oder Schlafqualität. Ein Vergleich mit den App-Ergebnissen ist noch nicht möglich.

### 2026-12-spaziergang

- **Ergebnis:** zu wenige. 0 Abgaben, das Experiment beginnt erst im Dezember.
- Zufallswert wie oben: 3 bis 4 % „ja“ ohne Effekt, etwa 79 % bei deutlichem Effekt.
- Keine Studie: selbst ausgewählt, Mehrfachabgaben möglich, keine Kontrollgruppe.

**Was die Studien sagen (getrennt davon):** Eine Meta-Analyse von 2022 über 81 randomisierte Studien fand bei regelmäßigem Training etwas mehr Energie und etwas weniger Müdigkeit; ob ein einzelner Spaziergang am selben Morgen etwas ändert, wurde dort nicht untersucht. Ein Vergleich mit den App-Ergebnissen ist noch nicht möglich.

## Abschluss-Vorschläge

Keine. Bei keinem Experiment ist `annahmeBis` vorbei (das früheste Ende ist der 31.12.2026 beim Koffein-Experiment), und keins hat 30 Abgaben. Deshalb gibt es diesen Monat weder einen `abschluss`-Eintrag noch einen Kurzbericht „Von euch gefragt“.

## Hinweis: Der Plan läuft bald aus

Der Plan in `monatsExperiment.ts` endet mit dem Einstiegsmonat **Dezember 2026**, also in weniger als zwei Monaten. Für Januar 2027 und danach steht noch kein Experiment drin. Bevor das nächste Release gebaut wird, müssen neue Monate mit geprüften Quellen nachgelegt werden (neue Quellen an allen drei üblichen Stellen eintragen). Ohne das zeigt die App ab Januar, dass der Plan abgelaufen ist.

Zur Beachtung: Das Skript schreibt in jede Zeile „unter 30: nicht veröffentlichen“. Beim Koffein-Experiment bleiben bis zum Annahmeschluss noch knapp zwei Monate.
