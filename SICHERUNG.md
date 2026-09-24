# Sicherung

Rhythmus hat keinen Server. Alles, was das Projekt ausmacht, liegt auf einem
Rechner — und zwei Dinge davon sind **unersetzlich**, nicht bloß mühsam
wiederherstellbar.

## Der Anlass

Am 05.09.2026 sollte eine neue iOS-Version gebaut werden. Dabei stellte sich
heraus: Das **Apple-Distribution-Zertifikat**, mit dem Build 15 signiert worden
war, ist vom Rechner verschwunden. Ordner für Provisioning-Profile: nicht mehr
vorhanden. Niemand hatte es bemerkt — es fällt erst auf, wenn man baut.

Das Apple-Zertifikat war ersetzbar: in Xcode drei Klicks. Der Android-Schlüssel
wäre es nicht gewesen.

## Was unersetzlich ist

| Datei | Warum |
| --- | --- |
| `android/rhythmus-upload.jks` | Ohne ihn lässt sich die App im Play Store **nie wieder** aktualisieren. Google kann ihn nicht ersetzen. |
| `android/keystore.properties` | Enthält das Passwort zum Schlüssel. Ohne das ist der Schlüssel wertlos. |

Beide stehen in `.gitignore` und liegen damit bewusst **nicht** im Repository —
richtig so, aber es heißt auch: Kein Commit sichert sie. Sie existieren genau
einmal, auf dieser Platte.

**Sie gehören an einen Ort, der einen Rechnerverlust übersteht.** Ein
Passwortmanager mit Dateianhang ist der beste Platz: verschlüsselt, synchron,
und Datei und Passwort liegen zusammen. Zweitbester Platz: ein verschlüsselter
Datenträger, getrennt vom Rechner aufbewahrt.

Was **nicht** genügt: derselbe Rechner, ein zweiter Ordner darauf, oder eine
unverschlüsselte Kopie in einem Cloud-Ordner — Letzteres tauscht ein Risiko
gegen ein anderes.

## Was ersetzbar, aber teuer ist

**Das Repository.** 62 MB, acht Commits, kein Remote. Darin steckt die gesamte
Arbeit an App, Website, Store-Einreichungen und Marketingmaterial.

Es gibt einen vollständigen Verlaufs-Schnappschuss als Git-Bundle:

```bash
cd "$HOME/Desktop/Claude Cowork/rhythmus-v2"
git bundle create "$HOME/Desktop/Rhythmus-Sicherung/rhythmus-repo-$(date +%F).bundle" --all
git bundle verify "$HOME/Desktop/Rhythmus-Sicherung/rhythmus-repo-$(date +%F).bundle"
```

Eine einzelne Datei, die die komplette Historie enthält. Wiederherstellen:

```bash
git clone rhythmus-repo-JJJJ-MM-TT.bundle rhythmus-v2
```

Ein Bundle ist eine Momentaufnahme und ersetzt kein Remote. Die dauerhafte
Lösung ist ein privates Remote (GitHub, GitLab, oder ein Bare-Repository auf
einem NAS), in das nach jedem Release gepusht wird.

## Was ersetzbar ist

- **Apple-Distribution-Zertifikat** — Xcode → Einstellungen → Accounts → Team →
  Manage Certificates → „+" → Apple Distribution.
- **Provisioning-Profile** — legt Xcode beim Archivieren selbst an.
- **`.env`** — seit 24.09.2026 ungenutzt (Datenübernahme ausgebaut); enthielt nur die öffentlichen Supabase-Schlüssel des Projekts,
  jederzeit im Supabase-Dashboard ablesbar.
- **Erzeugtes Marketingmaterial** — `instagram/src/*.html`, die Reels und die
  gerenderten PNGs entstehen aus `build.py` neu.
