# Rhythmus als Entität: überall dieselben Angaben

**Seit 06.11.2026.** Antwortmaschinen setzen aus vielen Quellen zusammen, was eine Marke ist. Widersprechen sich Website, Stores und Verzeichnisse, wird das Bild unscharf. Deshalb gelten diese Angaben überall gleich. Wer sie ändert, ändert sie an allen Stellen der Tabelle unten.

## Festgelegte Angaben

| Feld | Text |
|---|---|
| Name | **Rhythmus** |
| Name in den Stores und im Seitentitel | **Rhythmus – Zyklus & Training** |
| Slogan | **Dein Zyklus. Dein Rhythmus.** |
| Einzeiler (≤ 80 Zeichen, = Google-Play-Kurzbeschreibung) | **Zyklustracker mit Periodenkalender, Ernährungsplan und Trainingsplan.** |
| Kurzbeschreibung (für Verzeichnisse, Presse, Profile, `llms.txt`, JSON-LD) | **Rhythmus ist eine kostenlose Zyklus-App mit Periodenkalender, Ernährungs- und Trainingsplan. Zu jeder Zyklusphase steht, was die Forschung weiß, mit Quelle. Ohne Konto und ohne Werbung, die Einträge bleiben auf dem eigenen Gerät.** |
| Hauptadresse | **https://rhythmus.app** (nie `a-rhythmus.netlify.app`) |
| Anbieter | Patrick Bedri Sarpen (siehe Impressum), unverkäufliches Liebhaberprojekt |
| Plattformen | iOS, Android, Web; Deutsch, Englisch, Spanisch |
| Kontakt | contact@rhythmus.app |

**Englisch:** Rhythmus is a free cycle app with a period calendar, nutrition plan and training plan. For each cycle phase it shows what research knows, with sources. No account and no ads; your entries stay on your device.

**Spanisch:** Rhythmus es una app de ciclo gratuita con calendario menstrual, plan de alimentación y plan de entrenamiento. Para cada fase del ciclo muestra lo que sabe la investigación, con fuentes. Sin cuenta y sin anuncios; tus datos se quedan en tu dispositivo.

**Was nie in Beschreibungen gehört**, passend zur Produktlinie: „Training/Ernährung abgestimmt auf deinen Zyklus“, „passt sich deinem Körper an“, Verhütung, Fruchtbarkeit als Entscheidungshilfe, Heilversprechen.

## Inventar

| Ort | Wo gepflegt | Name | Beschreibung | Link auf rhythmus.app | Stand |
|---|---|---|---|---|---|
| Website `<title>` | `index.html` | Rhythmus – Zyklus & Training … | Meta-Description (für Google formuliert, inhaltlich gleich) | – | ok |
| JSON-LD `Organization` / `SoftwareApplication` | `index.html` | Rhythmus / Rhythmus – Zyklus & Training | Kurzbeschreibung + Einzeiler | ja | **06.11.2026 angeglichen** |
| `llms.txt` | `seo/build-wissen.py` | Rhythmus | Kurzbeschreibung | ja | **06.11.2026 angeglichen** |
| App Store | App Store Connect | Rhythmus – Zyklus & Training | `STORE-LISTING.md`, Abschnitt 2 | Support-URL prüfen | Patrick prüft |
| Google Play | Play Console | prüfen (laut `STORE-LISTING.md` evtl. nur „Rhythmus“) | Kurzbeschreibung = Einzeiler | Website-Feld prüfen | Patrick prüft |
| Visitenkarte | Repo `PatSar21/cleandriver`, `card/src/content.js` | Rhythmus | sollte den Einzeiler bzw. die Kurzbeschreibung nutzen | ja (seit 04.11.) | Anpassung in PR vorgeschlagen |
| Presseseite | `seo/build-seiten.py` (PRESSE) | Rhythmus | Kurzbeschreibung im Abschnitt „Rhythmus in Kürze“ | ja | **06.11.2026 angeglichen** |
| AlternativeTo | Website von AlternativeTo | Rhythmus | Kurzbeschreibung, Entwurf in `reichweite/geo-offsite.md` | ja | Patrick trägt ein |
| LinkedIn (Patrick, Projekte) | LinkedIn | Rhythmus | Einzeiler | ja | Patrick prüft |
| Instagram-Profil | Instagram | Rhythmus | Einzeiler | ja | Patrick prüft |

`sameAs` in `Organization` enthält bisher die Store-Links. Sobald ein Social-Profil oder ein Verzeichniseintrag dauerhaft existiert, kommt dessen URL dazu.
