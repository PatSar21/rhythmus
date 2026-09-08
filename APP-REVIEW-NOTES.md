# App Review Information – Rhythmus

Für das Feld *App Review Information → Notes* in App Store Connect, und als
Antwort auf die Guideline-2.1-Anfrage. Auf Englisch, weil das Review-Team
englisch liest. Punkt 1 (Bildschirmaufnahme) musst du beisteuern – siehe unten.

---

## Text zum Kopieren

```
Thank you for the review. Below is the information requested.

--- 2. DEVICES AND OPERATING SYSTEMS TESTED ---

iPhone 17 Pro Max — iOS 26.5
iPhone 17 — iOS 26.5

The app is iPhone-only (UIDeviceFamily = [1]). It contains no device-specific
code paths: the entire interface is a single responsive layout, so behaviour is
identical across iPhone models.

--- 3. FUNCTION AND TARGET AUDIENCE ---

Rhythmus is a free menstrual cycle companion for women who train and want their
nutrition and workouts to fit the phase of their cycle.

The problem it solves: nutritional needs, energy levels and training capacity
change measurably across the menstrual cycle, but most fitness and nutrition
apps ignore this and apply one static plan all month. Users are left guessing
why the same workout feels easy one week and impossible the next.

What the app does: the user enters her last period start date, cycle length,
life stage, body metrics and diet preference once. From that, the app
calculates the current cycle day and phase, and derives:

- a cycle calendar with phase colours, fertile window and predicted ovulation
- meal suggestions and nutrient priorities matched to the current phase,
  available for omnivore, vegetarian and vegan diets
- a weekly training plan scaled to the phase, with a done checkbox per day
- supplement information relevant to the current phase
- a daily energy check-in that adjusts the day's training suggestion
- a weekly overview

The app is a wellness and orientation tool. It is not a medical device, offers
no diagnosis, and is explicitly not a contraception method. This is stated in
the app description and inside the app itself.

--- 4. SETUP AND ACCESS ---

No account, no login, no credentials are required. There is nothing to unlock
and no paid content. All features are reachable immediately.

On first launch the app shows a welcome screen. Tap "Jetzt kostenlos starten"
(or "Start for free" in English), tick the consent checkbox for processing
health and cycle data, then complete a six-step onboarding: name, life stage,
last period start date and cycle length, body metrics and training preferences,
diet type. Every step has sensible defaults and can be confirmed with "Weiter" /
"Next". After the final step, the full app opens.

Language can be switched between German and English at any time via the DE/EN
toggle on the welcome screen, during onboarding, and later in Settings.

To reach the individual areas, use the tab bar at the bottom: Today, Cycle,
Nutrition, Supplements, Training, Profile.

--- 5. EXTERNAL SERVICES AND PLATFORMS ---

The app uses no external services to deliver its core functionality. It makes
no network requests during normal use and works fully offline, including on
first launch. All content — cycle logic, meal suggestions, training plans,
supplement information — is bundled inside the app. Fonts are bundled locally
as well.

There is no account system, no analytics SDK, no advertising SDK, no
attribution or tracking framework, no AI service, no payment processing and no
third-party content provider.

All user data is stored exclusively in local storage on the device. Nothing is
transmitted anywhere. The app can therefore be reviewed entirely in airplane
mode.

Two things involve the network, both optional and neither required for the core
experience:

1. "Daten übernehmen" / "Import your data" (reachable from the welcome screen
   and from Settings): a one-time migration feature for users of a previous web
   version of this app. It signs in to a Supabase database owned by the
   developer, copies that user's own historical data into local storage, and
   signs out immediately. Reviewers do not need this — it has no effect without
   credentials from the previous version, and no app content is behind it.

2. The Supplements screen contains outbound product links to sunday.de, a
   German supplement retailer. These open in the system browser. There is no
   affiliate relationship, no commission and no advertising partnership; this is
   stated openly in the app. They can be ignored during review.

--- 6. REGIONAL DIFFERENCES ---

There are none. The app behaves identically in every region and country. There
is no geolocation, no region gating, no regionally varying content and no
regional pricing — the app is free everywhere.

The only variation is the interface language, which the user chooses manually
(German or English). It does not depend on region.

--- 7. REGULATED INDUSTRY / THIRD-PARTY MATERIAL ---

The app does not operate in a regulated industry and contains no protected
third-party material.

It is not a medical device under EU MDR or FDA rules: it provides no diagnosis,
no treatment, no contraception function and makes no medical claims. Cycle phase
is calculated by simple arithmetic from the user's own entries (last period
start plus average cycle length); it is presented as an estimate for
orientation. The app states in its description and in-app that it is not a
medical device, not a contraception method and does not replace medical advice.

All text, imagery and the app icon were created by the developer. Nutrition and
training content is general educational information, not licensed material.

--- ADDITIONAL NOTES ---

Privacy: the app collects no data. There is no server, no account and no
tracking. This is verifiable — the app makes no outbound network requests.

Demo account: not applicable, the app has no login.
```

---

## Punkt 1: Die Bildschirmaufnahme

Apple verlangt ausdrücklich eine Aufnahme **von einem physischen Gerät** mit
aktuellem Betriebssystem. Eine Simulator-Aufnahme kann eine weitere
Ablehnungsrunde auslösen. Diesen Punkt musst du beisteuern:

1. In App Store Connect unter **TestFlight** dich selbst als internen Tester
   hinzufügen (deine Apple ID).
2. TestFlight-App auf dem iPhone installieren, Rhythmus darüber installieren.
3. Auf dem iPhone die **Bildschirmaufnahme** starten:
   Einstellungen → Kontrollzentrum → Bildschirmaufnahme hinzufügen, dann im
   Kontrollzentrum starten.
4. Aufnehmen, was unten steht. Zwei bis drei Minuten genügen.
5. Video in App Store Connect an die Antwort anhängen.

### Was die Aufnahme zeigen muss

Apple will den typischen Ablauf sehen, beginnend mit dem App-Start:

1. **App vom Homescreen starten** – nicht aus dem Hintergrund holen
2. Willkommensbildschirm, auf „Jetzt kostenlos starten"
3. Zustimmungshaken setzen, starten
4. Onboarding komplett: Name, Lebensphase, Zyklusdaten, Körperdaten,
   Ernährungsform – jeweils kurz zeigen, dass die Eingaben ankommen
5. „Los geht's" → Heute-Seite
6. Energie-Check-in antippen und zeigen, dass sich der Trainingsvorschlag ändert
7. Durch alle sechs Tabs: Heute, Zyklus, Ernährung, Supps, Training, Profil
8. Im Zyklus-Tab auf **Kalender** wechseln – das ist der visuell stärkste Teil
9. Im Training-Tab ein Training **abhaken**
10. Auf **DE/EN** umschalten und zeigen, dass die Oberfläche die Sprache wechselt

**Nicht nötig**, weil die App das nicht hat: Registrierung, Anmeldung,
Kontolöschung, Käufe, Abos, nutzergenerierte Inhalte, Meldefunktionen,
Berechtigungsabfragen. Genau das solltest du in der Antwort auch erwähnen –
Apple fragt es generisch ab.

Wenn du **kein iPhone** hast: Sag es Apple in der Antwort offen und biete eine
Simulator-Aufnahme an. Das ist die schlechtere Option, aber ehrlicher als eine
Simulator-Aufnahme kommentarlos als Geräteaufnahme einzureichen.

---

## Zweite Prüfrunde (27.08.2026) – Guideline 4.8 und 2.1

Apple prüfte Build 7 auf einem iPad Air 11″ und beanstandete zwei Dinge:

**4.8 Login Services.** Die Übernahme-Seite bot „Mit Google anmelden“ an, ohne
gleichwertig „Sign in with Apple“ danebenzustellen. Behoben in **Build 8**: die
Google-Anmeldung ist in der nativen App vollständig entfernt
(`!Capacitor.isNativePlatform()` in `MigratePage.tsx`), im Web bleibt sie. Übrig
bleibt nur E-Mail/Passwort – eine Erstanbieter-Anmeldung an der eigenen
Datenbank, kein Drittanbieterdienst, und es liegen keine App-Inhalte dahinter.
Wer sich damals mit Google registriert hat, holt die Daten über die Website und
spielt sie als Sicherung ein; die App weist auf diesem Bildschirm darauf hin.

**2.1 Demo-Konto.** In App Store Connect standen Zugangsdaten, die nicht
funktionieren konnten – die App hat gar kein Konto. Die Felder müssen geleert und
„Anmeldung erforderlich“ auf **Nein** gesetzt werden.

Antworttext für App Store Connect: `~/Desktop/Rhythmus-Antwort-Apple-2.txt`.

---

## Dritte Prüfrunde (02.09.2026) – Guideline 1.4.1 und 2.1(a)

Apple prüfte **Build 11** auf einem iPad Air 11″ (M3) und beanstandete zwei
Dinge. Beides ist in **Build 12** behoben.

### 1.4.1 – Belege fehlten am Inhalt

Die App führte Quellen, aber nur als Fließtext auf der Hilfe-Seite und **ohne
einen einzigen Link**. Apple verlangt Belege, „such as links to those sources“,
und zwar „easy for the user to find“.

Behoben:

- `src/lib/sources.ts` hält alle zwölf Belege zentral, jeder mit geprüfter URL.
- `src/components/Sources.tsx` rendert sie. `SourceNote` steht als aufklappbarer
  Block **unter jeder Seite mit Gesundheitsinhalten** – Heute, Zyklus, Ernährung,
  Supplemente, Training und die Phasen-Detailseite – und zeigt genau die Quellen,
  die die Aussagen dieser Seite tragen (drei bis fünf je Seite).
- Die Hilfe-Seite zeigt weiterhin die vollständige Liste, jetzt verlinkt.
- Jeder Block wiederholt den Hinweis, dass Rhythmus kein Medizinprodukt ist.
- Links öffnen über `@capacitor/browser` das System-Browserfenster mit
  Schließen-Knopf, statt die App zu verlassen (`src/lib/openExternal.ts`).

Zwei Angaben waren zudem **falsch** und wurden korrigiert: die Ovulationsstudie
von Sohda et al. erschien im *Journal of Medical Internet Research*, nicht in
*npj Digital Medicine*; erste Autorin des ISSN-Positionspapiers zur Ernährung
von Sportlerinnen ist Sims, nicht Kerksick. Die vage „Systematische
Übersichtsarbeit (2025)“ und der ACE-Fitness-Blogeintrag sind durch die
Metaanalyse von McNulty et al. (2020) ersetzt.

### 2.1(a) – „unable to access all or part of the app“

Die App hat kein Konto. Ursache war mit hoher Wahrscheinlichkeit, dass in
App Store Connect immer noch Demo-Zugangsdaten standen (siehe zweite Prüfrunde),
die nirgends funktionieren können – der Prüfer probiert sie, kommt nicht weiter
und meldet fehlenden Zugang.

Zwei Schritte:

1. **In App Store Connect** unter *App Review Information* die Felder
   *User name* und *Password* leeren und *Sign-in required* auf **Nein** setzen.
   Ohne diesen Schritt wiederholt sich die Ablehnung.
2. **In der App** ist der letzte Bildschirm verschwunden, der nach einer
   Anmeldung aussah: „Daten übernehmen“ enthält in der nativen Fassung keine
   E-Mail- und Passwortfelder mehr, sondern nur noch die Anleitung, auf
   rhythmus.app eine Sicherung zu laden und sie hier einzuspielen. Im Web bleibt
   die Anmeldung, weil die Datenübernahme dort tatsächlich stattfindet.

Auf dem iPad Air 13″ (M4, iPadOS 26.5) im iPhone-Kompatibilitätsmodus
durchgeklickt: Willkommen → Zustimmung → sechs Onboarding-Schritte → Rundgang
(überspringbar) → alle sechs Tabs. Der Quellenblock ist auf „Heute“ sichtbar,
und ein Antippen der Hackney-Quelle öffnet den PubMed-Eintrag im
System-Browserfenster.

Antworttext für App Store Connect: `~/Desktop/Rhythmus-Antwort-Apple-3.txt`.

---

## Version 1.4.0 (Build 16) – was seit 1.0 dazugekommen ist

Zwei Dinge, die ein Prüfer sehen wird und die in den Notizen stehen sollten:
die **Berechtigungsabfrage für Benachrichtigungen** und der neue Reiter
**Verlauf**. Beides ist neu gegenüber der veröffentlichten 1.0.

### Die Berechtigungsabfrage – wann sie kommt und wann nicht

Sie erscheint an genau einer Stelle: **Profil → Alle Einstellungen →
Erinnerungen**, beim Einschalten des ersten der drei Schalter. Nicht beim
Programmstart, nicht beim Öffnen der Einstellungen, nicht im Onboarding.

Das ist Absicht und steht so im Quelltext (`toggleReminder` in
`SettingsPage.tsx`): Wer keine Erinnerung will, soll auch nicht danach gefragt
werden. Schaltet man alle drei wieder aus, wird nichts geplant und nichts
erfragt.

**Die App ist ohne diese Erlaubnis vollständig nutzbar.** Kein Bildschirm, kein
Inhalt und keine Funktion hängt daran; ohne Erlaubnis entfallen ausschließlich
die Erinnerungen selbst. Wird sie verweigert, zeigt die Einstellungsseite einen
Hinweis auf die Systemeinstellungen – die App fragt nicht erneut, weil iOS das
nur einmal zulässt.

Es sind **lokale** Benachrichtigungen über `@capacitor/local-notifications`,
höchstens neun geplante Einträge, alle auf dem Gerät erzeugt. Kein Push-Dienst,
kein Server, kein Gerätetoken – die App bleibt ohne Netz vollständig
funktionsfähig.

### Der Reiter „Verlauf"

Vierter Reiter unter *Zyklus*, neben Übersicht, Kalender und Symptome. Er wertet
ausschließlich die eigenen Einträge aus: Zykluslängen, Regelmäßigkeit sowie die
Verteilung von Energie und Symptomen über die Phasen. Für eine Aussage verlangt
er mindestens fünf eingetragene Tage (`MIN_DAYS_FOR_INSIGHT`), und über den
eingetragenen Zeitraum hinaus wird nichts fortgeschrieben.

Bei einem frisch angelegten Profil ist der Reiter deshalb weitgehend leer und
sagt das auch – **das ist kein Fehler**, sondern die Weigerung, aus zwei
Kreuzchen ein Muster zu machen. Wer den Reiter gefüllt sehen will, trägt über
den Kalender ein paar zurückliegende Perioden ein.

### Textbaustein für das Feld „Notes"

```
WHAT IS NEW IN THIS VERSION

1. Reminders (local notifications). The permission prompt appears in exactly
   one place: Profile > All settings > Reminders, when the first of the three
   switches is turned on. It does not appear at launch, during onboarding, or
   when opening Settings.

   The app is fully usable without this permission. No screen, no content and
   no feature depends on it — declining only means the reminders themselves do
   not fire. These are local notifications only: no push service, no server, no
   device token. The app still works entirely offline.

2. A fourth tab under "Cycle" called "History". It summarises the user's own
   entries — cycle lengths, regularity, and how energy and symptoms are
   distributed across phases. It requires at least five logged days before
   stating anything, so on a fresh profile it is intentionally near-empty and
   says so. That is expected behaviour, not a defect. To see it populated,
   log a few past periods via the calendar.

Everything else from the previous review notes still applies: no account, no
login, no purchases, no tracking, all data stored locally on the device.
```
