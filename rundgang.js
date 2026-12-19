// ===== Rundgang: kurze Einführung beim ersten Öffnen =====
// Ein paar Karten zum Durchblättern. Ob sie schon gesehen wurden, merkt sich die App
// auf dem Gerät (Schlüssel „rundgang-gesehen“). Nichts davon verlässt das Handy.
// Über Einstellungen → App kann man den Rundgang jederzeit nochmal ansehen.
// Dieses Programm läuft nach app.js und nutzt dessen Helfer (laden, speichern, symbol).

const RUNDGANG_SEITEN = [
  {
    bild: "sonne",
    titel: "Willkommen bei Daily",
    text: "Dein Tag an einem Ort: Habits, Tagebuch, Training und Körperdaten. " +
      "Alles bleibt auf diesem Handy. Es gibt kein Konto und keine Cloud."
  },
  {
    bild: "habits",
    titel: "Heute",
    text: "Die Startseite zeigt, was heute noch offen ist. Ein Ring heißt offen, " +
      "ein Haken heißt erledigt. Tippe eine Zeile an, um direkt dorthin zu springen."
  },
  {
    bild: "buch",
    titel: "Habits und Tagebuch",
    text: "Hake deine täglichen Gewohnheiten ab, tippen wechselt zwischen ✓, ½ und leer. " +
      "Abends schreibst du im Tagebuch auf, wofür du dankbar bist und was du für dich getan hast. " +
      "Deine Affirmationen stehen oben im Tagebuch."
  },
  {
    bild: "hantel",
    titel: "Gym",
    text: "Lege deinen eigenen Trainingsplan an (Plan bearbeiten). Die App merkt sich " +
      "Gewichte und Wiederholungen, zeigt deinen Fortschritt und stoppt die Satzpause."
  },
  {
    bild: "herz",
    titel: "Body",
    text: "Hier erscheinen später Körperdaten wie Schlaf und Puls, sobald du Uhr und Sport-Apps verbindest. " +
      "Dieser Teil ist noch in Arbeit."
  },
  {
    bild: "daten",
    titel: "Zuerst einrichten",
    text: "Auf „Heute“ steht eine Karte „Einrichten“ mit drei Schritten: Affirmationen eintragen, " +
      "Habits anpassen, Gym-Plan anlegen. Sichere deine Daten ab und zu in den Einstellungen unter Daten, " +
      "denn sie liegen nur hier auf dem Handy."
  }
];

let rundgangOffen = null;   // das gerade geöffnete Fenster (oder null)

// Baut das Fenster auf und zeigt die erste Karte
function zeigeRundgang() {
  if (rundgangOffen) return;

  let nr = 0;
  const fenster = document.createElement("div");
  fenster.className = "rundgang";
  fenster.setAttribute("role", "dialog");
  fenster.setAttribute("aria-modal", "true");
  fenster.setAttribute("aria-label", "Rundgang durch die App");

  const karte = document.createElement("div");
  karte.className = "rundgang-karte";
  const punkte = document.createElement("div");
  punkte.className = "rundgang-punkte";
  punkte.setAttribute("aria-hidden", "true");
  for (let i = 0; i < RUNDGANG_SEITEN.length; i++) punkte.append(document.createElement("span"));

  const leiste = document.createElement("div");
  leiste.className = "rundgang-leiste";
  const zurueck = document.createElement("button");
  zurueck.className = "nebenknopf";
  zurueck.textContent = "Zurück";
  const weiter = document.createElement("button");
  weiter.className = "rundgang-weiter";
  const ueberspringen = document.createElement("button");
  ueberspringen.className = "rundgang-skip";
  ueberspringen.textContent = "Überspringen";
  leiste.append(zurueck, weiter);

  fenster.append(ueberspringen, karte, punkte, leiste);

  function schliessen() {
    speichern("rundgang-gesehen", true);
    document.removeEventListener("keydown", taste);
    fenster.classList.add("zu");
    setTimeout(function () { fenster.remove(); }, 200);
    rundgangOffen = null;
    zeigeBereich("heute");
  }

  // Zeigt die Karte Nummer n; richtung = 1 (weiter) oder -1 (zurück) bestimmt, woher sie kommt
  function zeige(n, richtung) {
    nr = n;
    const seite = RUNDGANG_SEITEN[n];
    karte.innerHTML = "";
    const bild = symbol(seite.bild);
    bild.classList.add("rundgang-bild");
    const titel = document.createElement("h2");
    titel.textContent = seite.titel;
    const text = document.createElement("p");
    text.textContent = seite.text;
    karte.append(bild, titel, text);

    // kurz von der Seite hereinschieben (nur transform/opacity, bei „Bewegung reduzieren“ nur einblenden)
    karte.style.setProperty("--von", (richtung * 28) + "px");
    karte.classList.remove("kommt");
    void karte.offsetWidth;          // Browser die Änderung bemerken lassen, damit die Animation neu startet
    karte.classList.add("kommt");

    const punktListe = punkte.children;
    for (let i = 0; i < punktListe.length; i++) punktListe[i].classList.toggle("aktiv", i === n);
    zurueck.classList.toggle("versteckt", n === 0);
    const letzte = n === RUNDGANG_SEITEN.length - 1;
    weiter.textContent = letzte ? "Los geht’s" : "Weiter";
    ueberspringen.classList.toggle("versteckt", letzte);
  }

  function vor() {
    if (nr === RUNDGANG_SEITEN.length - 1) schliessen();
    else zeige(nr + 1, 1);
  }
  function zurueckGehen() {
    if (nr > 0) zeige(nr - 1, -1);
  }
  function taste(ereignis) {
    if (ereignis.key === "ArrowRight") vor();
    else if (ereignis.key === "ArrowLeft") zurueckGehen();
    else if (ereignis.key === "Escape") schliessen();
  }

  weiter.addEventListener("click", vor);
  zurueck.addEventListener("click", zurueckGehen);
  ueberspringen.addEventListener("click", schliessen);
  document.addEventListener("keydown", taste);

  // Wischen: nach links = weiter, nach rechts = zurück
  let startX = null;
  fenster.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  fenster.addEventListener("touchend", function (e) {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (dx < -50) vor();
    else if (dx > 50) zurueckGehen();
  });

  document.body.append(fenster);
  rundgangOffen = fenster;
  zeige(0, 1);
  weiter.focus();
}

// Knopf in den Einstellungen
document.getElementById("rundgang-knopf").addEventListener("click", zeigeRundgang);

// Beim allerersten Öffnen automatisch zeigen
if (!laden("rundgang-gesehen", false)) zeigeRundgang();
