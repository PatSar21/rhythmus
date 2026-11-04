# Feature-Pause 23.10. – 15.11.2026

Ziel: Rhythmus soll gefunden werden. Neue Funktionen gibt es in dieser Zeit nicht.
Erlaubt sind Fehlerbehebungen, die Store-Prüfung von 1.8.3 und Inhalte.

Ausgangswerte aus der Search Console (23.09.–20.10.): 3 Klicks, 567 Impressionen,
Ø-Position 65,6. 73 Seiten indexiert, 6 nicht.

Aufwand fürs Team: höchstens fünf kurze Aufgaben, jede unter 15 Minuten (mit ☐ markiert).
Alles andere erledigt Claude.

---

## 1. Fachliche Gegenzeichnung

Warum: Bei Gesundheitsthemen bewertet Google, wer geschrieben und wer geprüft hat.
Bisher steht an keinem Artikel eine Fachperson. Das ist der größte einzelne Hebel,
für die Sicherheit genauso wie fürs Ranking.

Stand: Am 30.09. gingen 4 Anfragen raus (2 Ärztinnen, 2 Hebammen), Umfang etwa 45 Minuten.
Eine Antwort ist nicht bekannt.

| Wann | Was | Wer |
|---|---|---|
| bis 25.10. | ☐ Im Postfach nachsehen, ob jemand geantwortet hat, und Antworten an Claude weiterleiten | Team |
| bis 25.10. | Entscheiden: Honorar ja oder nein (Zeile [a]/[b] im Anschreiben). Ohne Honorar ist die Quote erfahrungsgemäß sehr niedrig | Patrick |
| bis 27.10. | Zweites, kleineres Anschreiben: nur die 5 Artikel mit Nachfrage (siehe Teil 3), etwa 20 Minuten. Angebot: Nennung mit Name, Berufsbezeichnung und Link zur eigenen Praxisseite | Claude |
| bis 31.10. | ☐ Das neue Anschreiben an die 4 bisherigen Kontakte schicken, als Antwort auf die eigene Mail, also keine neuen Empfänger | Team |
| ab sofort | Vorlage „Fachlich geprüft von …, Stand …“ in build-wissen.py und `reviewedBy` im JSON-LD anlegen. Sie bleibt **aus**, bis eine echte Zusage vorliegt. Ohne Zusage erscheint nichts davon | Claude |

Regeln: Wir nennen keine Person ohne schriftliche Zustimmung. Der Hinweis gilt nur für die
Artikel, die sie wirklich gelesen hat, und trägt das Datum der Prüfung. Ihre Korrekturen
kommen in die Evidenz-Updates (`/wissen/aenderungen/`).

## 2. Backlinks ohne Eigenaufwand

Warum: Unsere Seiten mit Nachfrage stehen auf Position 60–90. Am Inhalt liegt das nicht,
es fehlen Verweise von anderen Seiten.

| Ziel | Warum es passt | Aufwand | Wer |
|---|---|---|---|
| **netzpolitik.org**, Liste „Datenschutzfreundliche Perioden-Apps“ (2025) | Es gibt sie schon, Rhythmus fehlt darin. Eine Ergänzung ist etwas anderes als die Pressemail vom 30.09. | ☐ 1 Mail, Text von Claude | Team |
| **Fachprüferin** (aus Teil 1) | Wer namentlich prüft, verlinkt oft von der eigenen Seite. Das ist für Gesundheitsthemen der wertvollste Link | entsteht mit Teil 1 | – |
| **AlternativeTo**, Einträge als Alternative zu Flo und Clue | Eintragen kann man selbst. Wer gezielt nach Alternativen sucht, sieht ihn dort | ☐ einmal etwa 10 Min., Texte von Claude | Team |
| **Mozilla „Privacy Not Included“** | Hat Flo, Clue und Euki getestet. Ob man dort Apps vorschlagen kann, prüft Claude vorher | 0–1 Mail | Claude prüft, Team schickt |
| **Privacy Guides** | Empfiehlt Drip, weil die App quelloffen ist. Für Rhythmus ist das ohne offenen Quellcode aussichtslos | – | siehe unten |

Bewusst nicht dabei: gekaufte Links, Linktausch, Massenmails, selbst gesuchte Empfänger
(§ 7 UWG), Forenbeiträge im Namen des Teams.

**Entscheidung für später, keine Aufgabe jetzt:** Ein offener Quellcode (etwa auf GitHub)
würde Wege öffnen, die heute zu sind: F-Droid, Privacy Guides, „awesome“-Listen. Das ist eine
Grundsatzfrage, die nicht in diese Pause gehört.

## 3. Seiten mit Nachfrage ausbauen

Reihenfolge nach Impressionen. Alles in DE, EN und ES (ein Test verlangt das). Neue Aussagen
nur mit Quelle aus `src/lib/sources.ts`, neue Quellen an allen drei Stellen.

| # | Seite | Impressionen | Länge heute | Was dazukommt | Bis |
|---|---|---|---|---|---|
| 1 | Wassereinlagerungen | 36 | 347 Wörter, 2 Quellen | Wie viel Gewicht, wie lange, was hilft belegt und was nicht, wann es kein Wasser ist. Ziel etwa 700 Wörter | 27.10. |
| 2 | Heißhunger / Fressattacken | 51 | 770 Wörter | Fragen-Block in der Sprache der Suchanfragen („Fressattacken vor der Periode“, „Heißhunger nach dem Eisprung“), mehr interne Links | 29.10. |
| 3 | Eisen & Periode | 33 (14 davon „periode bleibt aus eisenmangel“) | 674 Wörter | Eigener Abschnitt genau zu dieser Frage, gegenseitig verlinkt mit „Periode bleibt aus“ | 31.10. |
| 4 | Perioden- und Eisprungrechner | 24 | Rechner + kurzer Text | Erklärtext unter dem Rechner (wie gerechnet wird, wie genau das ist), hreflang nachziehen, falls es noch fehlt | 05.11. |
| 5 | Kalorienbedarf | 19 | 320 Wörter | Rechenweg Schritt für Schritt, Grenzen der Formel. Ziel etwa 600 Wörter | 07.11. |

Bei jeder Seite: das `updated`-Datum setzen (landet als `dateModified` im JSON-LD), einen
Eintrag in den Evidenz-Updates nur bei einer echten inhaltlichen Änderung, Deploy gleich
danach.

Kleinkram dazu:
- ☐ In der Search Console den Tippfehler-Eintrag `/smitemap.xml` löschen (1 Min., Team)
- Die 6 nicht indexierten Seiten durchgehen und beheben, wo es an uns liegt (Claude)

## 4. Was trotz Pause dran ist

- Store-Prüfung 1.8.3 begleiten. Vor der Freigabe die Formulare „Datensicherheit“ (Play) und
  „App-Datenschutz“ (Apple) wegen der anonymen Abgabe im Monats-Experiment prüfen.
- Monats-Experimente für Januar bis März 2027 mit geprüften Belegen nachlegen, bevor das
  nächste Release gebaut wird.

## 5. Messung am 15.11.2026

Vergleich 23.09.–20.10. mit 19.10.–15.11. in der Search Console:

| Kennzahl | Ausgang | Erwartung |
|---|---|---|
| Impressionen | 567 | deutlich über 700 |
| Ø-Position der 5 Seiten oben | 60–90 | unter 45 |
| Klicks außerhalb der Markensuche | ~0 | erste einstellige Zahl |

Ehrlich gesagt: SEO wirkt langsam. Drei Wochen reichen, um eine Richtung zu sehen, nicht für
ein Ergebnis. Danach entscheiden wir, ob die Pause verlängert wird oder wieder gebaut wird.
