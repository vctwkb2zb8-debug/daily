// ===== Rundgang: kurze Einführung beim ersten Öffnen =====
// Ein paar Seiten zum Durchblättern. Ob sie schon gesehen wurden, merkt sich die App
// auf dem Gerät (Schlüssel „rundgang-gesehen“). Nichts davon verlässt das Handy.
// Über Einstellungen → App kann man den Rundgang jederzeit nochmal ansehen.
// Dieses Programm läuft nach app.js und nutzt dessen Helfer (laden, speichern, symbol)
// und aus bewegung.js die Werte wenigBewegung und WECHSEL_KURVE.
//
// Die Seiten liegen nebeneinander auf einer „Spur“. Die Spur hängt an einer Feder:
// der Finger zieht sie, beim Loslassen setzt sie sich sanft (ohne Nachwippen) auf die
// nächste Seite. Man kann jederzeit unterbrechen, die Feder macht dort weiter, wo man ist.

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
    text: "Lege deine täglichen Gewohnheiten an und hake sie ab, tippen wechselt zwischen ✓, ½ und leer. " +
      "Abends schreibst du im Tagebuch auf, wofür du dankbar bist und was du für dich getan hast. " +
      "Deine Affirmationen stehen oben im Tagebuch."
  },
  {
    bild: "hantel",
    titel: "Gym",
    text: "Lege deinen eigenen Trainingsplan an oder lass dir mit ein paar Fragen einen Beispielplan " +
      "vorschlagen. Die App merkt sich Gewichte und Wiederholungen und stoppt die Satzpause."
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
    text: "Auf „Heute“ steht eine Karte „Einrichten“: Affirmationen eintragen, " +
      "Habits anlegen, Gym-Plan anlegen und deine Ziele und Weckzeit festlegen. Sichere deine Daten ab und zu in den Einstellungen unter Daten, " +
      "denn sie liegen nur hier auf dem Handy."
  }
];

// Die Feder: Steifigkeit und Dämpfung. Dämpfung = 2·√Steifigkeit heißt „kritisch gedämpft“,
// die Spur kommt also ohne Überschwingen zur Ruhe.
const RUNDGANG_STEIFIGKEIT = 300;
const RUNDGANG_DAEMPFUNG = 2 * Math.sqrt(RUNDGANG_STEIFIGKEIT);

let rundgangOffen = null;   // das gerade geöffnete Fenster (oder null)

function zeigeRundgang() {
  if (rundgangOffen) return;
  const anzahl = RUNDGANG_SEITEN.length;

  // ---------- Aufbau ----------
  const fenster = document.createElement("div");
  fenster.className = "rundgang";
  fenster.setAttribute("role", "dialog");
  fenster.setAttribute("aria-modal", "true");
  fenster.setAttribute("aria-label", "Rundgang durch die App");

  const zurueck = document.createElement("button");
  zurueck.className = "rundgang-ecke rundgang-zurueck";
  zurueck.textContent = "Zurück";
  const ueberspringen = document.createElement("button");
  ueberspringen.className = "rundgang-ecke rundgang-skip";
  ueberspringen.textContent = "Überspringen";

  const buehne = document.createElement("div");
  buehne.className = "rundgang-buehne";
  const spur = document.createElement("div");
  spur.className = "rundgang-spur";
  const seiten = RUNDGANG_SEITEN.map(function (inhalt) {
    const seite = document.createElement("div");
    seite.className = "rundgang-seite";
    const bild = symbol(inhalt.bild);
    bild.classList.add("rundgang-bild");
    const titel = document.createElement("h2");
    titel.textContent = inhalt.titel;
    const text = document.createElement("p");
    text.textContent = inhalt.text;
    seite.append(bild, titel, text);
    spur.append(seite);
    return seite;
  });
  buehne.append(spur);

  const punkte = document.createElement("div");
  punkte.className = "rundgang-punkte";
  punkte.setAttribute("aria-hidden", "true");
  for (let i = 0; i < anzahl; i++) punkte.append(document.createElement("span"));

  const weiter = document.createElement("button");
  weiter.className = "rundgang-weiter";

  fenster.append(zurueck, ueberspringen, buehne, punkte, weiter);

  // ---------- Zustand ----------
  let nr = 0;            // gewählte Seite
  let breite = 0;        // Breite der Bühne in Pixeln
  let x = 0;             // wo die Spur gerade steht (Pixel, 0 = erste Seite, negativ = weiter hinten)
  let v = 0;             // Geschwindigkeit der Spur (Pixel pro Sekunde)
  let laeuft = false;    // läuft die Feder gerade?
  let gezogen = false;   // hält jemand die Spur gerade mit dem Finger?
  let letzteZeit = 0;

  function ziel() { return -nr * breite; }

  // Zeichnet die Spur an die Stelle x. Entferntere Seiten sind etwas blasser (Tiefe).
  function zeichne() {
    spur.style.transform = "translateX(" + x + "px)";
    seiten.forEach(function (seite, i) {
      const abstand = breite ? Math.min(1, Math.abs(x + i * breite) / breite) : 0;
      seite.style.opacity = 1 - 0.7 * abstand;
    });
    const naechste = Math.min(anzahl - 1, Math.max(0, Math.round(-x / (breite || 1))));
    const punktListe = punkte.children;
    for (let i = 0; i < anzahl; i++) punktListe[i].classList.toggle("aktiv", i === naechste);
  }

  // Ränder, Knopf-Text und Bedienhilfen passend zur gewählten Seite
  function aktualisiereLeiste() {
    const letzte = nr === anzahl - 1;
    weiter.textContent = letzte ? "Los geht’s" : "Weiter";
    zurueck.classList.toggle("weg", nr === 0);
    ueberspringen.classList.toggle("weg", letzte);
    seiten.forEach(function (seite, i) {
      seite.setAttribute("aria-hidden", i === nr ? "false" : "true");
      seite.inert = i !== nr;
    });
  }

  // Ein Schritt der Feder (dt = Sekunden seit dem letzten Bild)
  function schritt(jetzt) {
    if (gezogen) { laeuft = false; return; }
    const dt = Math.min(0.032, (jetzt - letzteZeit) / 1000);
    letzteZeit = jetzt;
    const beschleunigung = -RUNDGANG_STEIFIGKEIT * (x - ziel()) - RUNDGANG_DAEMPFUNG * v;
    v += beschleunigung * dt;
    x += v * dt;
    if (Math.abs(x - ziel()) < 0.3 && Math.abs(v) < 4) {
      x = ziel();
      v = 0;
      laeuft = false;
      zeichne();
      return;
    }
    zeichne();
    requestAnimationFrame(schritt);
  }

  function starteFeder() {
    if (laeuft) return;
    laeuft = true;
    letzteZeit = performance.now();
    requestAnimationFrame(schritt);
  }

  // Zu einer Seite gehen. Bei „Bewegung reduzieren“ kein Gleiten, nur kurz einblenden.
  function geheZu(neu) {
    neu = Math.min(anzahl - 1, Math.max(0, neu));
    if (neu === nr) { starteFeder(); return; }
    nr = neu;
    aktualisiereLeiste();
    if (wenigBewegung.matches) {
      x = ziel();
      v = 0;
      zeichne();
      spur.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: WECHSEL_KURVE });
    } else {
      starteFeder();
    }
  }

  function schliessen() {
    if (rundgangOffen !== fenster) return;
    rundgangOffen = null;
    speichern("rundgang-gesehen", true);
    document.removeEventListener("keydown", taste);
    window.removeEventListener("resize", neuMessen);
    fenster.inert = true;
    zeigeBereich("heute");
    const weg = wenigBewegung.matches
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }];
    fenster.animate(weg, { duration: wenigBewegung.matches ? 160 : 300, easing: WECHSEL_KURVE, fill: "forwards" })
      .onfinish = function () { fenster.remove(); };
  }

  function vor() {
    if (nr === anzahl - 1) schliessen();
    else geheZu(nr + 1);
  }

  function taste(ereignis) {
    if (ereignis.key === "ArrowRight") vor();
    else if (ereignis.key === "ArrowLeft") geheZu(nr - 1);
    else if (ereignis.key === "Escape") schliessen();
  }

  function neuMessen() {
    breite = buehne.clientWidth;
    x = ziel();
    v = 0;
    zeichne();
  }

  // ---------- Bedienen ----------
  weiter.addEventListener("click", vor);
  zurueck.addEventListener("click", function () { geheZu(nr - 1); });
  ueberspringen.addEventListener("click", schliessen);
  document.addEventListener("keydown", taste);
  window.addEventListener("resize", neuMessen);

  // Mit dem Finger (oder der Maus) ziehen. Am Anfang und Ende gibt die Spur nur zäh nach.
  let startX = 0, startPos = 0, letzteX = 0, letzteT = 0, fingerId = null, schiebt = false;
  buehne.addEventListener("pointerdown", function (e) {
    if (fingerId !== null) return;
    fingerId = e.pointerId;
    startX = letzteX = e.clientX;
    letzteT = e.timeStamp;
    startPos = x;
    schiebt = false;
  });
  buehne.addEventListener("pointermove", function (e) {
    if (e.pointerId !== fingerId) return;
    const dx = e.clientX - startX;
    if (!schiebt) {
      if (Math.abs(dx) < 8) return;     // erst ab ein paar Pixeln gilt es als Ziehen
      schiebt = true;
      gezogen = true;
      buehne.setPointerCapture(fingerId);
    }
    let neu = startPos + dx;
    const links = -(anzahl - 1) * breite;
    if (neu > 0) neu = neu * 0.35;                       // zäh am Anfang
    else if (neu < links) neu = links + (neu - links) * 0.35; // zäh am Ende
    const dt = Math.max(1, e.timeStamp - letzteT) / 1000;
    v = 0.6 * v + 0.4 * ((e.clientX - letzteX) / dt);    // geglättete Fingergeschwindigkeit
    letzteX = e.clientX;
    letzteT = e.timeStamp;
    x = neu;
    zeichne();
  });
  function loslassen(e) {
    if (e.pointerId !== fingerId) return;
    fingerId = null;
    if (!schiebt) return;
    schiebt = false;
    gezogen = false;
    // Wohin würde die Spur mit dem Schwung laufen? Dort liegt die nächste Seite.
    const geworfen = x + v * 0.18;
    // Ein Wisch bringt höchstens eine Seite weiter (wie bei iOS-Seiten), egal wie schnell
    const nah = Math.round(-geworfen / breite);
    const neu = Math.min(anzahl - 1, Math.max(0, Math.min(nr + 1, Math.max(nr - 1, nah))));
    if (neu !== nr) {
      nr = neu;
      aktualisiereLeiste();
    }
    if (wenigBewegung.matches) {
      x = ziel();
      v = 0;
      zeichne();
    } else {
      starteFeder();
    }
  }
  buehne.addEventListener("pointerup", loslassen);
  buehne.addEventListener("pointercancel", loslassen);

  // ---------- Öffnen: das Fenster setzt sich von leicht größer auf seine Größe ----------
  document.body.append(fenster);
  rundgangOffen = fenster;
  neuMessen();
  aktualisiereLeiste();
  fenster.animate(
    wenigBewegung.matches
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "none" }],
    { duration: wenigBewegung.matches ? 160 : 420, easing: WECHSEL_KURVE });
  weiter.focus({ preventScroll: true });
}

// Knopf in den Einstellungen
document.getElementById("rundgang-knopf").addEventListener("click", zeigeRundgang);

// Beim allerersten Öffnen automatisch zeigen
if (!laden("rundgang-gesehen", false)) zeigeRundgang();
