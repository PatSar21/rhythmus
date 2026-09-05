# 12 Tester für den geschlossenen Play-Test

Stand 02.09.2026: **1 von 12** angemeldet. Google verlangt 12 Tester, die
**14 Tage ununterbrochen** angemeldet bleiben. Erst danach lässt sich
„Produktionszugriff beantragen" überhaupt anklicken.

Rechne rückwärts: Der 14-Tage-Zähler startet erst, wenn der zwölfte Mensch
beigetreten ist. Jeder Tag ohne vollständige Liste verschiebt den Android-Start
um genau diesen Tag. Das ist derzeit der teuerste offene Punkt am ganzen
Projekt — die Website ist live, aber im Play Store existiert die App für
niemanden.

## Der richtige Link

```
https://play.google.com/apps/testing/de.arhythmus.app
```

Am 02.09.2026 geprüft: Der Link antwortet mit 302 auf den Google-Login, danach
erscheint „Tester werden". **Nur dieser Link funktioniert.**

Der zweite Link, den die Play Console anbietet — `play.google.com/store/apps/details?id=de.arhythmus.app`
— liefert für jede noch nicht beigetretene Person **404**. Ebenfalls geprüft.
Trotz der Beschriftung „Auf Android teilnehmen" ist er nicht der Einladungslink.
Wer ihn verschickt, bekommt „Der Link funktioniert nicht" zurück und hält es für
einen Fehler in der App.

## Drei Hürden, an denen es scheitert

1. **Die E-Mail-Liste ist nur die Berechtigung, nicht die Anmeldung.** Alle 12
   Adressen stehen schon in „Test Rhythmus" — trotzdem ist nur 1 Tester
   angemeldet. Jede Person muss den Opt-in-Link selbst öffnen und auf „Tester
   werden" tippen.
2. **Die Adresse muss ein Google-Konto sein, das auf dem Handy im Play Store
   angemeldet ist.** 5 der 12 Adressen sind gmx.de, web.de, hotmail.de,
   t-online.de und wundertax.com. Die zählen nur, wenn genau diese Adresse ein
   Google-Konto ist. Frag im Zweifel nach der Gmail-Adresse des Handys.
3. **iPhone-Nutzerinnen können nicht helfen.** Für den Play-Test braucht es ein
   Android-Gerät. Nimm sie stattdessen für die iOS-Version auf die Merkliste.

## Nachricht zum Weiterleiten (WhatsApp, Signal, DM)

> Kurze Bitte: Wir haben eine kostenlose Zyklus-App gebaut (Training, Ernährung
> und Zyklus in einem, ohne Konto, ohne Werbung). Google lässt sie erst in den
> Play Store, wenn 12 Leute sie zwei Wochen lang getestet haben.
>
> Wenn du ein **Android-Handy** hast, wären das zwei Minuten:
> 1. Diesen Link auf dem Handy öffnen: https://play.google.com/apps/testing/de.arhythmus.app
> 2. Mit dem Google-Konto anmelden, das auf dem Handy im Play Store läuft
> 3. Auf „Tester werden" tippen — danach kannst du sie ganz normal installieren
>
> Wichtig: einfach angemeldet bleiben, auch wenn du sie nicht benutzt. Nach zwei
> Wochen ist es durch. Danke dir!
>
> Falls du ein iPhone hast: Sag mir kurz Bescheid, dann melde ich mich, sobald
> die iOS-Version draußen ist.

## Kürzere Fassung (Instagram-Story mit Link-Sticker)

> Wir brauchen 12 Android-Testerinnen. 🙏
>
> Google gibt Rhythmus erst frei, wenn 12 Leute die App zwei Wochen lang
> installiert haben. Zwei Minuten Aufwand, danach nichts mehr zu tun.
>
> Link antippen → „Tester werden" → fertig.
>
> (Nur Android. iPhone geht leider nicht.)

## Wo suchen, wenn der Bekanntenkreis nicht reicht

Für genau dieses Google-Problem gibt es eingespielte Gegenseitigkeits-Gruppen —
du testest fremde Apps, andere testen deine. Die Testers Community habt ihr
schon genutzt, von dort kam der Bericht mit den fünf Vorschlägen.

Beim Posten dort drei Dinge angeben, sonst kommt keine Rückmeldung:
den Opt-in-Link, dass die App **kostenlos, werbefrei und ohne Konto** ist, und
dass sie **offline** läuft. Genau das hebt sie in solchen Listen ab — die
meisten Einträge dort sind Spiele mit Werbung.

⚠️ Solche Gruppen verlangen fast immer Gegenleistung: Du installierst und
behältst ebenfalls fremde Apps 14 Tage lang. Plan das ein, sonst fliegst du
raus und die Tester springen wieder ab.

## Was danach passiert

Sobald 12 Tester 14 Tage durchgehalten haben:

1. Play Console → *Produktion* → **Produktionszugriff beantragen** (ist bis
   dahin ausgegraut)
2. Google prüft; erfahrungsgemäß einige Tage
3. Erst dann ist die App öffentlich auffindbar

Offen bleibt danach noch: Der Play-Eintrag hat nur **de-DE und en-US**. Die App
kann Spanisch, im spanischsprachigen Store findet sie aber niemand, solange kein
**es-ES-Listing** existiert (Kurz- und Vollbeschreibung liegen in
`STORE-LISTING.md` bereits auf Spanisch vor, es fehlen nur die Screenshots und
das Eintragen).
