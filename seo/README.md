# Auffindbarkeit von rhythmus.app

Umgesetzt am 02.09.2026. Vier Bausteine, alle im Repo — beim nächsten Deploy
(`dist` hochladen) gehen sie automatisch mit live.

| Was | Wo |
|---|---|
| Titel, Beschreibung, Canonical, Open Graph, Twitter Card | `index.html` (`<head>`) |
| Crawler-Regeln + Verweis auf die Sitemap | `public/robots.txt` |
| Seitenverzeichnis für Google | `public/sitemap.xml` (/, /hilfe, /impressum, /datenschutz) |
| Vorschaubild für Link-Previews (1200×630) | `public/og-image.png`, gebaut von `seo/build-og.py` |
| Favicon im Google-Treffer (144×144) | `public/favicon.png`, gebaut von `seo/build-favicon.py` |

## Warum das nötig war

Vor der Änderung hieß der Seitentitel schlicht „Rhythmus" — ohne die Wörter, nach
denen jemand sucht (Zyklus-App, Zyklustracking, Training). `robots.txt`,
`sitemap.xml` und `og-image.png` gab es gar nicht: Netlifys SPA-Regel
(`/* → /index.html`) beantwortete diese drei Adressen mit **HTTP 200 und HTML**.
Google bekam also statt einer robots.txt eine Webseite, und WhatsApp fand beim
Teilen des Links kein Bild. Am 02.09.2026 per curl bestätigt.

Sobald die Dateien real existieren, liefert Netlify sie aus — statische Dateien
gewinnen dort immer gegen Redirect-Regeln.

## Vorschaubild neu bauen

```bash
cd "/Users/patricksarpen/Desktop/Claude Cowork/rhythmus-v2" && python3 seo/build-og.py
```

Braucht nur Google Chrome (headless) und Python 3 — dasselbe Verfahren wie
`instagram/build.py`. Texte stehen direkt im Skript im `HTML`-Block. Die Größe
1200×630 muss zu `og:image:width`/`height` in `index.html` passen.
Die Bildmarke (`instagram/src/mark.png`) ist im Original nur ~605 px breit und
wird über ~640 px unscharf — im Skript steht sie bei 96 px.

## Titel je Seite

`src/lib/pageMeta.ts`, eingehängt per `useEffect` in `Shell` (`src/App.tsx`).
Setzt bei jedem Routenwechsel `document.title` und die Meta-Beschreibung.

- **Öffentliche Seiten** (`/hilfe`, `/datenschutz`, `/impressum`) haben von Hand
  getextete deutsche Titel und Beschreibungen — sie stehen in der Sitemap und
  sind das, was in der Trefferliste erscheint.
- **App-Seiten** bekommen nur einen Tab-Titel, dafür übersetzt über `t()`.
- `/uebernehmen` setzt zusätzlich `<meta name="robots" content="noindex">`; beim
  Verlassen der Seite wird das Tag wieder entfernt.

Die Startseite behält den Titel aus `index.html`. Wichtig: **Die beiden
Standardwerte stehen doppelt** — in `index.html` und in `pageMeta.ts`. Wer einen
ändert, muss den anderen mitziehen; der Rohabruf ohne JavaScript (Link-Vorschau,
einfache Crawler) sieht ausschließlich die Fassung aus der HTML-Datei.

## Noch offen

- **Nur Deutsch.** Titel und Beschreibung sind deutsch, die App kann DE/EN/ES.
  Für die anderen Sprachen bräuchte es eigene URLs (`/en`, `/es`) plus
  `hreflang` — größere Sache, bewusst nicht gemacht.
- **Search Console.** Die Sitemap sollte einmal unter
  <https://search.google.com/search-console> eingereicht werden, sonst dauert das
  Indexieren länger.

## Impressum (02.09.2026)

`src/pages/ImpressumPage.tsx`, Route `/impressum`. Angaben nach § 5 DDG, plus
§ 18 Abs. 2 MStV, Art des Angebots, Verbraucherstreitbeilegung, Haftung/Links,
Urheberrecht und der Hinweis, dass die App kein Medizinprodukt ist.

Verlinkt an drei Stellen — alle drei sind nötig, weil sie unterschiedliche
Nutzergruppen erreichen: Fußzeile der Landing Page (Besucherinnen der Website),
Einstellungen (Nutzerinnen der installierten App, die die Landing Page nie
sehen) und Datenschutzerklärung, Abschnitt 1 (Querverweis auf die vollständigen
Anbieterangaben). Die Route ist wie `/datenschutz` **auch vor dem Onboarding**
erreichbar — sonst käme man nach einer Neuinstallation nicht heran.

Nur auf Deutsch, wie die Datenschutzerklärung: rechtlich verbindliche Angaben
sollen eine maßgebliche Sprachfassung haben. Übersetzt ist lediglich das Wort
im Menü („Legal notice" / „Aviso legal").

Zwei Dinge, die beim Ändern mitmüssen:

- Die **Anschrift steht doppelt** — hier und in `PrivacyPage.tsx`, Abschnitt 1.
  Sie muss identisch bleiben.
- Kein Verweis auf die **OS-Plattform der EU-Kommission**. Die wurde zum
  20.07.2025 eingestellt; der früher übliche Link ginge ins Leere.

⚠️ Der Text ist nach bestem Wissen zusammengestellt, aber keine Rechtsberatung.
Vor allem die Einordnung „nicht gewerblich" solltest du einmal gegenprüfen
lassen, sobald die App in den Stores Geld oder Reichweite bewegt.

## Wissensbereich (02.09.2026)

`seo/build-wissen.py` erzeugt `public/wissen/index.html` und sechs Artikel unter
`public/wissen/<slug>/index.html`. Neu bauen:

```bash
cd "/Users/patricksarpen/Desktop/Claude Cowork/rhythmus-v2" && python3 seo/build-wissen.py
```

Echte statische Seiten, keine React-Routen — der Crawler soll fertiges HTML
bekommen und nicht erst JavaScript ausführen müssen. Texte, Quellen und CSS
stehen alle im Skript.

**Quellen nur aus `src/lib/sources.ts`.** Die Liste dort ist geprüft; das Skript
hält eine Kopie, damit es ohne TypeScript-Werkzeug läuft. Wer einen Beleg
braucht, der dort fehlt, trägt ihn erst dort ein — nichts hinzuerfinden.

### Die Schrägstrich-Falle

Am 02.09.2026 lokal gemessen und behoben: `/wissen/<slug>` **ohne**
abschließenden Schrägstrich lieferte die App-Hülle (3608 B) statt des Artikels
(11 kB), weil die SPA-Regel `/* → /index.html` greift, sobald keine Datei passt.

Zwei Vorkehrungen, absichtlich beide:

1. **Alle kanonischen Adressen tragen den Schrägstrich** — `canonical`, Sitemap,
   interne Links, Schema.org. Diese Form löst als echte Datei auf und braucht
   überhaupt keine Regel.
2. **Weiterleitungen für die Form ohne Schrägstrich**, in `netlify.toml` und
   `public/_redirects`, jeweils *vor* der SPA-Regel.

Live zeigte sich danach: Netlify beantwortet die Form ohne Schrägstrich mit
einem eigenen **301** auf die Schrägstrich-Fassung — die eigene Regel kommt gar
nicht zum Zug. Das Ergebnis stimmt, und die Regeln bleiben als Absicherung
stehen, falls Netlify dieses Verhalten einmal ändert.

### Service Worker

Zwei Einträge in `vite.config.ts` sind Bedingung:
`navigateFallbackDenylist: [/^\/wissen/]` — sonst legt der Service Worker
zurückkehrenden Besucherinnen die App-Hülle über den Artikel — und
`globIgnores: [… 'wissen/**']`, damit die Seiten nicht in den Offline-Cache
wandern. Prüfen lässt sich das an `dist/sw.js`: „wissen" darf dort **genau
einmal** vorkommen, als Ausschlussregel, und in keinem Precache-Eintrag.

### Bestand (Stand 02.09.2026)

| Slug | Thema | Belege |
|---|---|---|
| `zyklusbasiertes-training-evidenz` | Studienlage zum zyklusgesteuerten Training | McNulty 2020, Hackney 2025, ISSN 2023 |
| `wassereinlagerungen-vor-der-periode` | Gewicht in der Lutealphase | Cleveland Clinic, ACOG |
| `periode-bleibt-aus-sport` | RED-S | ISSN 2023, Hackney 2025 |
| `wie-lang-ist-ein-normaler-zyklus` | Zykluslänge, Eisprung schätzen | Sohda 2017, ACOG, Cleveland Clinic |
| `eisen-periode-sport` | Eisenbedarf, Ferritin zuerst | NIH ODS Iron, ISSN 2023 |
| `kalorienbedarf-frauen-berechnen` | Mifflin-St-Jeor und ihre Grenzen | Mifflin 1990, ISSN 2023, Jäger 2017 |

Beim Anlegen weiterer Artikel: Slug in `ARTICLES`, Sitemap-Eintrag **mit**
abschließendem Schrägstrich ergänzen, `build-wissen.py` laufen lassen, dann
`npm run build`. Die Übersichtsseite zieht die Karten automatisch aus `ARTICLES`.

Zwei inhaltliche Leitplanken, die sich bewährt haben: Wo die App selbst rechnet
(Eisprung, Kalorien), sagt der Artikel offen, wie unsicher die Zahl ist — das
kostet nichts und ist glaubwürdiger als eine Genauigkeitsbehauptung. Und wo eine
Empfehlung schaden könnte (Eisen), rät der Text zur Messung statt zur Einnahme.

## Favicon (02.09.2026)

`seo/build-favicon.py` baut `public/favicon.png` — 144×144, weiße Bildmarke auf
Coral. Neu bauen:

```bash
cd "/Users/patricksarpen/Desktop/Claude Cowork/rhythmus-v2" && python3 seo/build-favicon.py
```

Vorher lag dort das **volle Logo samt Schriftzug in 48×48**. Google zeigt das
Favicon mit rund 16 px an — der Schriftzug war dort ein blasser Fleck. In ein
Favicon gehört nur die Bildmarke.

Warum die kräftige Coral-Fläche und nicht der Creme-Grund der Marke: Die
Bildmarke ist feine Linienzeichnung. Bei 16 px auf hellem Untergrund bleibt
davon fast nichts übrig; auf farbigem Grund trägt wenigstens die Silhouette.
Das Skript kann beides (`--variante mark`), die Vergleichstafel im Scratchpad
zeigt den Unterschied in echter Größe.

Drei Dinge, die man dabei nicht ändern sollte:

- **Die URL bleibt `/favicon.png`.** Google wertet den Wechsel dann als
  Aktualisierung desselben Symbols statt als neues.
- **Kantenlänge als Vielfaches von 48 px.** Googles Anforderung.
- **Nicht per robots.txt sperren** — sonst wird das Symbol nie abgeholt.

Google übernimmt Favicons auf eigenen Fahrplan, getrennt vom normalen Crawling.
Wenige Tage bis mehrere Wochen; erzwingen lässt es sich nicht.

⚠️ **Netlify-Eigenheit:** Die gelöschte `favicon.svg` (lila Blitz aus der
Vite-Vorlage) wird trotz Löschung weiter ausgeliefert — sie steckt nicht mehr im
Deploy, kommt aber weiter aus Netlifys Edge. Dagegen hilft nur eine
Weiterleitung mit `force = true` in `netlify.toml`; ohne das Flag gewinnt eine
vorhandene Datei gegen jede Regel. Die Regel steht dort, ist aber erst mit dem
nächsten Deploy wirksam.

## Landeseiten (02.09.2026)

`seo/build-seiten.py` erzeugt zwei Seiten ausserhalb des Wissensbereichs. Sie
importieren Huelle, CSS und Hilfsfunktionen aus `build-wissen.py` — bewusst
importiert statt kopiert, damit ein Umbau am Design beide mitnimmt.

| Seite | Bedient | Warum |
|---|---|---|
| `/zyklus-app-ohne-konto/` | Produktsuche mit Bedingung | Googles Autovervollständigung zu „zyklus app ohne" liefert: ohne Abo, ohne Registrierung, ohne Datenweitergabe, ohne Werbung, ohne Tracking — wörtlich die Beschreibung dieser App |
| `/eisprung-berechnen/` | Werkzeugabsicht | Häufigste Vervollständigung zu „eisprung" ist „eisprungrechner": Die Leute wollen rechnen, nicht lesen |

Beide brauchen ihren Pfad in drei Dateien, sonst liefert die App-Hülle sie aus:
`navigateFallbackDenylist` und `globIgnores` in `vite.config.ts`, plus eine
Regel in `public/_redirects` vor der SPA-Regel.

### Der Rechner und die Zählweise

Zyklustag des Eisprungs = **Zykluslänge minus 14**. Bei 28 Tagen ergibt das den
bekannten Tag 14, bei 32 Tagen Tag 18. Beim Umrechnen in ein Datum ist die
Fallgrube: **Zyklustag 1 IST der Periodenbeginn**, das Datum also
`Start + (Tag − 1)`. Der erste Entwurf verschob stattdessen das Datum um 14 Tage
und lag dadurch systematisch einen Tag daneben.

✅ **Abweichung zur App behoben (02.09.2026).** `src/lib/cycle.ts` rechnete
`Math.max(cycleLength - 14, 15)` — dieselbe Formel stand dort **viermal**, zwei
Kopien davon ohne Zugriff auf `menstruationLength`. Die feste Untergrenze von 15
verschob den Eisprung bei einem 28-Tage-Zyklus um einen Tag und ließ bei 21
Tagen nur noch sechs Tage Lutealphase statt vierzehn. Jetzt gibt es eine
einzige exportierte Funktion `getOvulationDay(cycleLength, menstruationLength)`;
die Untergrenze leitet sich aus der Periodendauer ab und ist nur noch eine
Formgrenze für den Ring-Chart. Über den Bereich L=21..45 und m=2..9 geprüft:
Phasensummen stimmen, keine negativen Längen, Lutealphase durchgehend 14 Tage.
App und Rechner stimmen überein — auch beim fruchtbaren Fenster (fünf Tage vor
dem Eisprung plus der Eisprungtag).

## ⚠️ Neue Seiten immer verlinken

Am 02.09.2026 waren `/zyklus-app-ohne-konto/` und `/eisprung-berechnen/` nach
dem ersten Deploy **verwaist**: gebaut, in der Sitemap, per Weiterleitung
erreichbar — aber von keiner Seite aus verlinkt. Nur über die Adresszeile
auffindbar. Für Google zählt interne Verlinkung als Wichtigkeitssignal; ein
Sitemap-Eintrag ersetzt sie nicht.

Checkliste für jede neue Seite ausserhalb der App:

1. `navigateFallbackDenylist` und `globIgnores` in `vite.config.ts`
2. Regel in `public/_redirects` **vor** der SPA-Regel
3. Eintrag in `public/sitemap.xml` (mit abschließendem Schrägstrich)
4. **Verlinkung** — mindestens: gemeinsame Fußzeile im `SHELL` von
   `build-wissen.py`, Übersichtsseite `/wissen/`, und ein Querverweis aus dem
   thematisch nächsten Artikel
5. Bei produktnahen Seiten zusätzlich die Landing-Fußzeile in
   `src/pages/Landing.tsx` — dort über `wissenLinkProps(...)`, nicht als rohes
   `<a>`: In der nativen App öffnet der Helfer das System-Browserfenster, sonst
   verlässt die Nutzerin die App.

Prüfen lässt sich das nach dem Deploy so:

```bash
curl -s https://rhythmus.app/wissen/ | grep -c 'href="/eisprung-berechnen/"'
```

## Wissensbereich: eine Quelle für Website und App (seit 28.09.2026)

Artikel, Quellen und Übersicht liegen in **`src/content/wissen.json`**.
`seo/build-wissen.py` erzeugt daraus die statischen Seiten unter `public/wissen/`,
die App liest dieselbe Datei für den Reiter „Wissen" (`/themen`, offline, per
Lazy Loading nachgeladen). Ein Artikel wird also nur dort gepflegt.

Neuer Artikel: Eintrag in `wissen.json` (Felder `slug`, `thema`, `title`,
`meta_title`, `description`, `lead`, `sources`, `body`, `updated`), fehlende
Quellen unter `sources` ergänzen, dann `python3 seo/build-wissen.py`, Sitemap-
Eintrag mit Schrägstrich. `src/lib/wissen.test.ts` prüft Quellen, Themen und
dass Verweise zwischen Artikeln auf existierende Artikel zeigen.
`thema` ist eines von `koerper`, `zyklus`, `lebensphasen`, `training`, `rhythmus`.

## Echte 404 statt SPA-Fallback (22.10.2026)

`public/_redirects` schickt nicht mehr jede Adresse auf `/index.html`, sondern
nur die App-Routen aus `src/App.tsx`, einzeln aufgezählt. Alles andere bekommt
`/404.html` mit Status 404 (gebaut von `baue_404()` in `build-seiten.py`).
Vorher war jede erfundene Adresse ein 200 mit App-Hülle, also ein Soft-404.
**Neue Route in `App.tsx` ⇒ auch in `_redirects` eintragen**, sonst liefert
Netlify für einen direkten Aufruf (Lesezeichen, geteilter Link) die
Fehlerseite. Innerhalb der App merkt man davon nichts, weil der Router ohne
Serveranfrage navigiert. Live geprüft: App-Routen mit und ohne Schrägstrich
200, Dateien (robots, sitemap, sw.js, Verifizierung) 200, `/gibtsnicht` 404.

## KI-Suche / AEO (04.11.2026)

Ziel: Antwortmaschinen (ChatGPT-Suche, Perplexity, Google AI Overviews, Copilot,
Claude) sollen Rhythmus verstehen und die Wissensartikel als Quelle zitieren.
Grundlage ist der Skill `seo-aeo` im Repo `PatSar21/cleandriver`
(`.claude/skills/seo-aeo/`).

| Was | Wo |
|---|---|
| `llms.txt`: Kurzbeschreibung und alle wichtigen Adressen | `public/llms.txt`, gebaut von `build_llms()` in `seo/build-wissen.py` |
| Startseite: `WebSite`, `Organization` (mit App-Store- und Play-Link in `sameAs`), `SoftwareApplication` | `index.html` (`<head>`, von Hand gepflegt) |
| Artikel: zusätzlich `citation` (die Quellenliste), `isPartOf`, `author`, `isAccessibleForFree`, `url` | `article_jsonld()` in `seo/build-wissen.py` |

- `llms.txt` ist ein Community-Vorschlag (llmstxt.org), kein Standard. **Google
  nutzt sie laut eigener Aussage nicht** (Leitfaden zu generativen KI-Funktionen,
  Mai/Juni 2026: weder Vor- noch Nachteil). Für andere Dienste bleibt sie, weil sie
  automatisch aus `wissen.json` entsteht und nichts kostet.
- Das Artikel-JSON-LD entsteht jetzt per `json.dumps`. Vorher wurde es per
  String gebaut und enthielt HTML-Entities (`&amp;`) statt Text.
- `reviewedBy`/`lastReviewed` werden **nicht** gesetzt, solange keine Fachperson
  einen Artikel geprüft hat und genannt werden möchte.
- `robots.txt` erlaubt allen Crawlern alles. Damit sind auch die KI-Such-Crawler
  (z. B. `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`) zugelassen. Es ist
  keine Änderung nötig.

### Noch offen (Vorschläge, nicht umgesetzt)

1. **„Kurz gesagt“ am Artikelanfang.** Die Leads sind erzählend („Es ist selten
   der Wunsch nach Brokkoli …“). Antwortmaschinen zitieren am liebsten eine
   direkte Antwort in den ersten 40–60 Wörtern. Vorschlag: ein optionales Feld
   `kurz` je Artikel in `wissen.json`, das als Kasten über dem Lead erscheint.
   Die Texte sind Gesundheitsaussagen und sollten deshalb wie die Artikel
   selbst gegengelesen werden.
2. ~~Hilfe/FAQ als statische Seite~~ – erledigt am 04.11.2026, siehe unten.
3. **Bing Webmaster Tools** zusätzlich zur Search Console einrichten. Copilot
   stützt sich auf den Bing-Index.
4. **Messen:** monatlich dieselben Fragen in ChatGPT, Perplexity, Google und
   Copilot stellen und notieren, ob Rhythmus genannt oder zitiert wird
   (Vorlage: `rhythmus.md` im Skill).

## Statische FAQ-Seiten (04.11.2026)

`/hilfe` ist eine React-Route. Crawler ohne JavaScript sahen dort keine Frage.
`seo/build-faq.py` baut daraus drei statische Seiten mit `FAQPage`-Auszeichnung:
`/haeufige-fragen/`, `/en/faq/`, `/es/preguntas-frecuentes/`.

- **Einzige Quelle ist `src/lib/helpContent.ts`.** Das Skript liest die Datei
  per Node (ab 22.6, `--experimental-strip-types`). Nach jeder Änderung an der
  Hilfe: `python3 seo/build-faq.py`, dann `npm run build`.
- `src/lib/faqSeiten.test.ts` schlägt fehl, wenn eine Frage aus der App auf der
  statischen Seite fehlt oder abweicht.
- Eingetragen in Sitemap, `public/_redirects`, `llms.txt`, im Crawler-Ersatz von
  `index.html` und in beiden Service-Worker-Ausnahmen (`vite.config.ts`).
- Google zeigt FAQ-Rich-Results seit 2023 nur noch für wenige autoritative
  Seiten (bitte in der aktuellen Google-Doku prüfen). Die Auszeichnung lohnt sich
  trotzdem, weil Antwortmaschinen Frage und Antwort direkt zuordnen können.

## „Kurz gesagt“ (04.11.2026)

Jeder deutsche Artikel hat in `src/content/wissen.json` ein Feld `kurz`: eine
direkte Antwort mit 40–70 Wörtern. Sie steht auf der Website als Kasten unter
der Überschrift, in der App in der Karte „Kurz gesagt“ (statt des Leads) und als
`abstract` im JSON-LD. Entwürfe und Begründung je Artikel stehen in
`seo/kurz-gesagt-entwuerfe.md`. `src/lib/wissen.test.ts` prüft Länge und Markup.

- Neue Artikel brauchen ein `kurz`, sonst schlägt der Test fehl. Regel: nur
  Aussagen, die im Artikel mit Quelle stehen.
- Englisch/Spanisch: Seit 04.11.2026 hat jede Übersetzung ein eigenes `kurz`
  (Entwürfe: `seo/kurz-gesagt-entwuerfe-en-es.md`). Der Test verlangt es für jede
  Übersetzung, ebenfalls mit 40–70 Wörtern. Bei der Lutealphase ist der frühere
  Absatz „In short“ / „En pocas palabras“ um den Satz zu den Beschwerden ergänzt,
  passend zur deutschen Fassung.

## Querverweise und Themen-Übersicht (04.11.2026)

Anlass: In der Search Console standen 19 Seiten auf „Gecrawlt – zurzeit nicht
indexiert“, fast alle aus dem Thema „Lebensphasen“ (Wechseljahre), in DE/EN/ES.
Viele davon waren intern kaum verlinkt.

- Jeder Artikel endet jetzt mit „Mehr zum Thema …“ (alle anderen Artikel des
  Themas) und einem Link auf „Wie wir Studien bewerten“ (`verwandte()` in
  `seo/build-wissen.py`).
- `/wissen/`, `/en/knowledge/` und `/es/conocimiento/` sind nach Thema gegliedert,
  mit Ankern (`/wissen/#lebensphasen`). Die Themennamen stehen doppelt: in
  `src/lib/wissen.ts` und in `seo/build-wissen.py`.
- `python3 seo/check-indexierung.py` prüft offline Sitemap, Canonical, hreflang
  (gegenseitig, x-default) und interne Links ohne „/“ am Ende. Nach jedem
  `build-wissen.py` laufen lassen.
- Keine eigene Weiterleitung „ohne /“ → „mit /“: Netlify macht das selbst
  (live geprüft: genau ein 301, dann 200).

Was Technik nicht löst: Die Artikel haben keine benannte fachliche Prüfung
(`reviewedBy` bewusst nicht gesetzt). Bei Wechseljahre/Hormontherapie ist das
vermutlich der größere Hebel für die Indexierung, belegt ist das nicht.

## Hub-Seite „Wechseljahre“ (04.11.2026)

`/wissen/wechseljahre/`, `/en/knowledge/menopause/`, `/es/conocimiento/menopausia/`
(`build_wechseljahre()` in `seo/build-wissen.py`). Bündelt alle Artikel mit
`thema: "lebensphasen"` in drei Gruppen (`HUB_GRUPPEN`). Kommt ein neuer
Lebensphasen-Artikel dazu, bricht der Build ab, bis er dort einsortiert ist.
Die Seite macht keine eigenen Fachaussagen, Titel und Beschreibungen kommen aus
`wissen.json`. Verlinkt aus `/wissen/#lebensphasen` und aus „Mehr zum Thema“
jedes Lebensphasen-Artikels; JSON-LD `CollectionPage`; in Sitemap und `llms.txt`.

## GEO: als Quelle in KI-Antworten (06.11.2026)

Ausführlich im Skill `seo-aeo` im Repo `PatSar21/cleandriver`
(`.claude/skills/seo-aeo/geo.md` und `rhythmus.md`, Abschnitt „GEO-Plan“).
Kurzfassung für dieses Repo:

- **Google** (Leitfaden „Optimizing your website for generative AI features“,
  Mai 2026): AEO/GEO ist „immer noch SEO“. Stärkster Hebel sind eigenständige,
  hilfreiche Inhalte. Spezielles KI-Markup, `llms.txt` und Zerhacken in Häppchen
  sind für Googles KI-Funktionen nicht nötig. Die „Kurz gesagt“-Kästen bleiben,
  weil sie Menschen und anderen Antwortmaschinen helfen.
- **Studienlage:** Belegte Aussagen mit Quellen und Zahlen erhöhten im GEO-Paper
  (Aggarwal et al., KDD 2024) die Sichtbarkeit in generierten Antworten, allerdings
  in kontrollierten Experimenten. Die Wissensartikel erfüllen das bereits.
- **Nächster großer Hebel, eigene Daten:** Die anonymen Ergebnisse der
  Monats-Experimente (`src/lib/monatsExperiment.ts`, ab `MINDESTZAHL` Abgaben)
  ließen sich als statische Seite je Experiment veröffentlichen, mit Methode und
  dem Hinweis, dass es keine Studie ist. Vorher Datenschutzerklärung Abschnitt 4a
  prüfen. **Noch nicht umgesetzt, Entscheidung offen.**
- **Entität:** Eine Kurzbeschreibung festlegen und auf Website, in den Stores, auf
  AlternativeTo, der Presseseite und der Visitenkarte gleich verwenden.
- **Messung:** `seo/aeo-messung.md`, dazu die Berichte von Search Console
  (generative KI) und Bing Webmaster Tools („AI Performance“).
