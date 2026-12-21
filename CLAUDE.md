# Daily – Kopie der Tages-App für Freunde

## Herkunft
Dies ist eine **Kopie** von Lars' eigener Tages-App (Ordner `tages-app`, Repo `vctwkb2zb8-debug/tages-app`), Stand v41, mit frischem Git-Verlauf. **Die Original-App bleibt unangetastet: nichts darin ändern, nichts dorthin pushen.** Dieser Ordner hat ein eigenes Repo (`daily`).

## Ziel
Eine Version für Freunde. Später wird sie „massentauglich“ gemacht:
- Start-Rundgang beim ersten Öffnen
- nur noch Funktionen, die für alle passen
- Persönliches von Lars raus (siehe „Stand v2“)

## Stand v2: was schon raus ist
- Affirmationen-Text (lag nie im Code, startet leer), Gym-Plan (Start: nur „Dehnen“ in Training A/B), `GYMPLAN1`-Import
- Mail-Code (`TAGESAPP1`) und „Automatisch laden“ aus dem privaten Repo `garmin-sync` samt GitHub-Schlüssel-Feld
- Habit-Vorlage ohne „Schiene“ und „Medikamente“; `PLAN.md`, `APP-CODE.md`, `familie/`
- **Farben:** Akzent ist weiß (dunkel) bzw. schwarz (hell), kein Beige mehr; alles hängt an `--akzent` in `style.css`.
- **v16 (aus der Tages-App v59 bis v61 übernommen):** **Splash-Aufstieg (v59):** Nach dem Blinzeln wandert der Kreis (als kleines Zeichen) zur Überschrift des sichtbaren Bereichs (`section:not(.versteckt):not(#einstellungen) h2`), bleibt kurz, federt nach unten und fährt nach oben hinaus, danach blendet die Überschrift langsam ein; ohne Überschrift blendet der Splash einfach aus (~4,2 s Kaltstart, Tippen überspringt). `#splash` hat den Hintergrund als eigene Ebene `#splash::before` (`--splash-hg`). **Untere Leiste als Glas-Kapsel (v60):** `nav` schwebt als abgerundete Kapsel (max. 420 px): `--glas`, `--glas-kante`, `--glas-licht`, `--glas-schatten`, `--glas-pille` (Markierung `.nav-pille`), Unschärfe `blur(24px) saturate(180%)`. Höhe und Abstand in `--nav-hoehe`/`--nav-unten`; alles darüber (Pausen-Timer, Meldeleiste, Scroll-Anzeige, Seiten-Abstand unten, Einstellungen) misst von `--nav-oben`. Bei „Transparenz reduzieren“ wieder deckend. `platziereMenue` (bewegung.js) nimmt die Oberkante der Leiste. **Runde Abhak-Felder (v61):** `.kaestchen` und `.gym-haken` sind Kreise, das Habits-Symbol (Reiter und `symbole.js`) ist ein Kreis mit Haken.
- **v15 (Startanimation, `splash.js`):** Logo „daily“ (Kreis → „d“ → „daily“ → Kreis → Blinzeln), aus der Tages-App (dort v55 bis v58) übernommen. Das Bild steht im HTML (`#splash` direkt nach `<body>`, kleines Skript darunter versteckt es, wenn `splash-gezeigt` in `sessionStorage` steht), `splash.js` (lädt als erstes Skript) bewegt es; Farben über `currentColor`, `--hintergrund` und `--text`. Läuft nur beim Kaltstart (nicht nach „App aktualisieren“), ~1,9 s, Tippen überspringt, läuft absichtlich auch bei „Bewegung reduzieren“. Ist die App dann noch nicht bereit, dreht sich der Kreis als Ladeanzeige; „bereit“ meldet `beendeSplash()` am Ende von `app.js`. Neue Datei steht in `service-worker.js`, in der Liste des Aktualisieren-Knopfs und in `index.html`. Zum Ausprobieren: `sessionStorage.clear()` und neu laden, oder `starteSplash(true)`.
- **v14 (Bewegung einheitlich):** Ein gemeinsamer Satz Zeiten und Kurven: CSS-Variablen `--kurve` (weiche Feder ohne Überschwingen, = `WECHSEL_KURVE`), `--kurve-raus` (Verschwinden), `--kurve-blatt` (nur die Einstellungs-Blätter, unverändert), `--zeit-druck/-kurz/` `--zeit/-lang` oben in `style.css`; in JS `ZEIT_KURZ/ZEIT/ZEIT_LANG/KURVE_RAUS` in `bewegung.js` (gleiche Werte, beide ändern). Antippen: sofort runter (0,05 s), beim Loslassen weich zurück. Abhaken (Habits, To-dos): Zeile wird an Ort und Stelle umgeschaltet (Füllung, Haken zeichnet sich, ½ blendet ein, Linie zieht sich durch den Text), erst ~0,4 s später wird neu aufgebaut/sortiert. Rundes **Plus** statt „Hinzufügen“ (`.plus-knopf`, `richtePlusKnoepfeEin` in `bewegung.js`): blass bei leerem Feld, gefüllt mit Text, dreht sich beim Hinzufügen; leeres Feld = Cursor ins Feld statt Fehlermeldung. Neue To-dos gleiten herein, gelöschte blenden weich aus (`weichAusblenden`). Habit-Doppelungen (auch Dehnen = Mobility) werden abgefangen; **überall heißt es Mobility** (id bleibt `dehnen`).
- **v13:** Reiter **To-dos** (`todos.js`, lädt vor `app.js`, nur Funktionen und Listener, keine Aufrufe von app.js beim Laden). Schlüssel `todo-liste` (nicht `todos`, den kennt die Tages-App auf derselben Adresse). Einfach gehalten: abhaken (Erledigte rutschen nach unten), ▲▼, umbenennen, Löschen per Halten mit Rückgängig, „Erledigte aufräumen“. Auf Heute eine Zeile „To-dos x von y“ über `todoZeile()`. **Offen (Lernaufgabe für Lars):** `todoStand()` in `todos.js` ist noch ein Platzhalter (0/0), solange zeigt Heute keine To-do-Zeile.
- **v12 (Rückmeldungen aus dem ersten Test):** Body-Reiter und Kalender-/Mail-Knöpfe sind standardmäßig aus (`standardAus` in `REITER`/`KAESTEN`), Kalender und Mail wählbar (Apple oder Google, `KALENDER_APPS`/`MAIL_APPS`). Sportziele: Felder werden aus `alleSportarten()` gebaut (Laufen, Schwimmen, Radfahren, Mobility plus eigene „Sportart hinzufügen“, Schlüssel `einstellungen.sportarten`); leeres Feld = Ziel entfernt, ein Ziel legt das gleichnamige Habit an (`sorgeFuerSportHabit`). „Verlauf importieren“ entfernt. Rundgang und Einstellungstexte gekürzt (Rundgang ohne Body-Seite). Beispielpläne: mindestens 3 Kernübungen je Einheit. `MINDEST_STANDARD` muss VOR dem ersten `zeigeHabits()`-Aufruf stehen (sonst Fehler beim Laden ohne gespeicherte Einstellungen, war in v11 kaputt).
- **v11:** Gym „Plan bearbeiten“ hat unten den Kasten „Plan neu starten“ (neuer Beispielplan über den Fragebogen oder Plan leeren per Halten; beides mit „Rückgängig“, Trainings bleiben gespeichert). Mindest-Habits haben im Habits-Reiter ein Herz (gefüllt, wenn erledigt); Text in Einstellungen → Startseite neu gefasst.
- **Habits starten leer (v9):** `HABIT_VORLAGE` ist leer, Startkarte im Habits-Reiter, auf Heute „Habits einrichten“. Habits mit Namen wie Laufen, Dehnen/Mobility, Krafttraining, Schwimmen, Affirmationen bekommen feste ids (`HABIT_FESTE_IDS`), damit Sportziele und Gym sie zählen. Offen: „Verlauf importieren“ stammt aus Lars’ Notizen-App.
- **Sportziele und Weckzeit (v8):** keine Standardwerte mehr (Laufen, Mobility, Kraft-Ziel, Wecker 08:00). Ohne eigenen Wert zeigt „Heute“ einen Hinweis, die Felder in den Einstellungen sind leer, die Karte „Einrichten“ hat zwei Schritte mehr. `ladeEinstellungen` darf ein ungesetztes Ziel nicht mit Standardwerten speichern.
- **Wochenziel (v7):** Fortschritt und Verlauf im Gym erst mit Plan; ohne selbst gesetztes Wochenziel (`gymZielGesetzt`) statt Ring ein Hinweis mit Weg in die Einstellungen; vierter Schritt „Wochenziel festlegen“ in der Karte „Einrichten“.
- **Bewegung (v6):** Rundgang mit Feder und Finger-Wisch (`rundgang.js`, höchstens eine Seite pro Wisch), Gym-Fragebogen über `weicherWechsel`, „Später“ auf Heute fährt weich zusammen (`einrichtungSchliessen`). Alles läuft auch bei „Bewegung reduzieren“, dann nur kurz einblenden.
- **Neu in v3:** Rundgang beim ersten Öffnen (`rundgang.js`, Vermerk `rundgang-gesehen`, wiederholbar in Einstellungen → App) und Karte „Einrichten“ auf „Heute“ (`einrichtungKarte` in `app.js`).
- Was bleibt: Reiter, Spotify-/Google-Tasten (öffnen nur die Apps), und die **Anzeige-Seite** für Kalender, Wetter, Körperdaten und Strava (liest `mail-daten`, ist ohne Quelle leer). Dort sollen später die Verbindungen mit den eigenen Konten der Freunde andocken (Spotify und Google zuerst, weil ohne Server möglich).

## Offen (Reihenfolge)
1. Gym: leerer Start, Startkarte und Fragebogen mit Beispielplänen sind fertig (v5, `gymvorlagen.js`). **Lernaufgabe für Lars:** die Vorlage `ganzkoerper` dort selbst ausfüllen; solange sie leer ist, wird „Ganzkörper“ im Fragebogen nicht angeboten. Danach prüfen.
2. Verbindungen mit eigenen Konten (Spotify und Google zuerst)
3. Feedback-Formular: **hinten angestellt**. Lars legt ein Formular an (z. B. Google Forms) und gibt den Link, die App bekommt nur einen Knopf „Feedback geben“, der es öffnet. Die App selbst schickt nichts.

## Unterschiede zum Original
- Name **Daily**: `manifest.json`, `<title>` in `index.html`
- Cache-Name **`daily-vN`** in `service-worker.js` (`LAGER`), bewusst **nicht** `tages-app-…`: Auf derselben Adresse (`vctwkb2zb8-debug.github.io`) räumt der Service Worker sonst die Lager der anderen App weg
- `APP_VERSION` in `app.js` muss mit `LAGER` übereinstimmen (beide bei jeder Änderung erhöhen), Zählung beginnt neu bei **v1**
- Backup-Dateien heißen `daily-backup-….json`, Kennung `app: "daily"`, sie passen nicht zu Backups der Tages-App
- Achtung: Der Handy-Speicher (localStorage) gilt pro Adresse. Auf Lars' eigenem Handy dieselben Schlüssel wie die Tages-App, also dort **nicht** öffnen (Daten würden sich mischen). Zum Testen nur `http://localhost:8001` (nicht 8000, das nutzt die Tages-App).

## Regeln (wie im Original)
- Reines HTML, CSS, JavaScript. Kein Framework, kein Build-Schritt, keine Pakete, keine CDNs.
- Alle Daten nur lokal auf dem Gerät, keine Analytics, kein Tracking.
- Der Code ist **öffentlich**: niemals persönliche Inhalte, Testdaten aus echten Daten, Schlüssel oder Import-Codes ins Repo.
- Datum als lokales `JJJJ-MM-TT`. Kommentare und Commit-Nachrichten auf Deutsch, kurz und klar.
- Commits als `343493141+vctwkb2zb8-debug@users.noreply.github.com` (private Mailadresse nicht veröffentlichen).
- Testen: `.claude/launch.json` startet `python -m http.server 8001`, Tab immer auf `http://localhost:8001`.
- Neue Programm-Datei: in `service-worker.js` (`DATEIEN`) und in die Liste im „App aktualisieren“-Knopf eintragen.

## Lernmodus
Lars lernt programmieren. Jeden Schritt kurz und einfach erklären (Deutsch), Antworten kurz halten, jede Antwort mit einem kurzen Kasten „💡 Worum geht's?“ beginnen. Kleine Teile darf Lars selbst schreiben, danach prüfen und erst loben. Kleine Commits.

Die ausführliche Beschreibung aller Funktionen steht im Original (`tages-app/CLAUDE.md`); `PLAN.md` und `APP-CODE.md` stammen von dort.
