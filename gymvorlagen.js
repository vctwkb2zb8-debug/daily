// ===== Gym: Beispielpläne und Fragebogen =====
// Hinter „Beispielplan wählen“ im leeren Gym-Reiter stehen vier Fragen:
// Ziel, Tage pro Woche, Split, Schwerpunkt. Daraus baut die App einen Plan aus den
// Vorlagen unten. Alles läuft auf dem Gerät, ohne Internet.
//
// Diese Datei lädt VOR app.js. Sie nutzt Funktionen aus app.js (zeigeGym, gymUebung, …)
// erst, wenn jemand etwas antippt, dann sind sie längst da.
//
// Die Beispielpläne sind allgemeine Vorschläge für ein Fitnessstudio (Geräte und Hanteln),
// keine persönliche Trainingsberatung.

// ---------- 1. Die Vorlagen ----------

// Eine Übung in einer Vorlage:  ue(id, Name, Gewichtsart, Stufe)
//   id          = kurzer Name ohne Leerzeichen, nur Kleinbuchstaben und Bindestriche. Er darf nur
//                 einmal vorkommen (daran hängt später der Fortschritt).
//   Gewichtsart = "kg", "kg je Hand", "kg Scheiben gesamt", "nur Wdh." oder "nur abhaken"
//   Stufe       = wie wichtig die Übung ist:
//                   1 = Kernübung (kommt in jedem Plan vor, auch bei „Kraft“; mindestens 3 pro Einheit)
//                   2 = Standard (zusätzlich bei „Fitness und Gesundheit“)
//                   3 = Aufbau (zusätzlich bei „Muskelaufbau“)
function ue(id, name, art, stufe) {
  return { id: id, name: name, art: art || "kg", stufe: stufe };
}

const DEHNEN = ue("dehnen", "Mobility", "nur abhaken", 1);   // die id bleibt "dehnen" (daran hängt das Habit)

// Eine Vorlage hat eine Liste „einheiten“ (z. B. Oberkörper und Unterkörper).
// Jede Einheit hat:
//   name      = wie sie in der App heißt
//   uebungen  = die Grundübungen, in der Reihenfolge des Trainings
//   mehrOber  = Extra-Übungen, wenn „mehr Oberkörper“ gewählt wird (darf leer sein)
//   mehrBeine = Extra-Übungen, wenn „mehr Beine“ gewählt wird (darf leer sein)
const GYM_VORLAGEN = {

  // DEINE AUFGABE, Lars: Fülle die Ganzkörper-Vorlage aus (zwei Einheiten, die sich abwechseln).
  // Tipp: Einheit A mit Kniebeuge, Bankdrücken und Rudern, Einheit B mit Kreuzheben,
  // Schulterdrücken und Latzug. Schau dir unten die Vorlage „Oberkörper/Unterkörper“ als Muster an.
  // Solange hier nichts steht, wird die Auswahl „Ganzkörper“ im Fragebogen nicht angeboten.
  ganzkoerper: {
    name: "Ganzkörper",
    info: "Jedes Training den ganzen Körper, zwei Einheiten im Wechsel",
    einheiten: [
      { name: "Ganzkörper A", uebungen: [
        // ue("kniebeuge", "Kniebeuge", "kg", 1),
      ], mehrOber: [], mehrBeine: [] },
      { name: "Ganzkörper B", uebungen: [
        // ue("rumaenisches-kreuzheben", "Rumänisches Kreuzheben", "kg", 1),
      ], mehrOber: [], mehrBeine: [] }
    ]
  },

  oberUnter: {
    name: "Oberkörper / Unterkörper",
    info: "Oberkörper und Unterkörper im Wechsel",
    einheiten: [
      { name: "Oberkörper", uebungen: [
        ue("bankdruecken", "Bankdrücken (Langhantel)", "kg", 1),
        ue("kabelrudern", "Kabelrudern (sitzend)", "kg", 1),
        ue("schulterdruecken", "Schulterdrücken (Kurzhanteln)", "kg je Hand", 1),
        ue("latzug", "Latzug", "kg", 1),
        ue("schraegbank-kh", "Schrägbankdrücken (Kurzhanteln)", "kg je Hand", 2),
        ue("seitheben", "Seitheben", "kg je Hand", 2),
        ue("trizepsdruecken", "Trizepsdrücken (Kabel)", "kg", 3),
        ue("bizepscurls", "Bizepscurls (Kurzhanteln)", "kg je Hand", 3),
        DEHNEN
      ], mehrOber: [
        ue("face-pulls", "Face Pulls (Kabel)", "kg", 3),
        ue("hammer-curls", "Hammer Curls", "kg je Hand", 3)
      ], mehrBeine: [] },
      { name: "Unterkörper", uebungen: [
        ue("kniebeuge", "Kniebeuge", "kg", 1),
        ue("rumaenisches-kreuzheben", "Rumänisches Kreuzheben", "kg", 1),
        ue("beinpresse", "Beinpresse", "kg", 1),
        ue("beinbeuger", "Beinbeuger", "kg", 1),
        ue("ausfallschritte", "Ausfallschritte (Kurzhanteln)", "kg je Hand", 2),
        ue("wadenheben", "Wadenheben", "kg", 2),
        ue("hip-thrust", "Hip Thrust", "kg Scheiben gesamt", 3),
        DEHNEN
      ], mehrOber: [], mehrBeine: [
        ue("beinstrecker", "Beinstrecker", "kg", 3),
        ue("abduktoren", "Abduktoren (Maschine)", "kg", 3)
      ] }
    ]
  },

  pushPullBeine: {
    name: "Push / Pull / Beine",
    info: "Drücken, Ziehen und Beine in drei Einheiten",
    einheiten: [
      { name: "Push", uebungen: [
        ue("bankdruecken", "Bankdrücken (Langhantel)", "kg", 1),
        ue("schulterdruecken", "Schulterdrücken (Kurzhanteln)", "kg je Hand", 1),
        ue("schraegbank-kh", "Schrägbankdrücken (Kurzhanteln)", "kg je Hand", 1),
        ue("seitheben", "Seitheben", "kg je Hand", 2),
        ue("trizepsdruecken", "Trizepsdrücken (Kabel)", "kg", 2),
        ue("butterfly", "Butterfly (Brustmaschine)", "kg", 3),
        DEHNEN
      ], mehrOber: [
        ue("trizeps-ueberkopf", "Trizepsstrecken über Kopf (Kabel)", "kg", 3),
        ue("dips-maschine", "Dips (Maschine)", "kg", 3)
      ], mehrBeine: [] },
      { name: "Pull", uebungen: [
        ue("latzug", "Latzug", "kg", 1),
        ue("kabelrudern", "Kabelrudern (sitzend)", "kg", 1),
        ue("kh-rudern", "Rudern einarmig (Kurzhantel)", "kg je Hand", 1),
        ue("face-pulls", "Face Pulls (Kabel)", "kg", 2),
        ue("bizepscurls", "Bizepscurls (Kurzhanteln)", "kg je Hand", 2),
        ue("hammer-curls", "Hammer Curls", "kg je Hand", 3),
        DEHNEN
      ], mehrOber: [
        ue("klimmzuege", "Klimmzüge", "nur Wdh.", 3),
        ue("reverse-fly", "Reverse Fly (hintere Schulter)", "kg", 3)
      ], mehrBeine: [] },
      { name: "Beine", uebungen: [
        ue("kniebeuge", "Kniebeuge", "kg", 1),
        ue("rumaenisches-kreuzheben", "Rumänisches Kreuzheben", "kg", 1),
        ue("beinpresse", "Beinpresse", "kg", 1),
        ue("beinbeuger", "Beinbeuger", "kg", 2),
        ue("ausfallschritte", "Ausfallschritte (Kurzhanteln)", "kg je Hand", 2),
        ue("wadenheben", "Wadenheben", "kg", 3),
        ue("hip-thrust", "Hip Thrust", "kg Scheiben gesamt", 3),
        DEHNEN
      ], mehrOber: [], mehrBeine: [
        ue("beinstrecker", "Beinstrecker", "kg", 3),
        ue("abduktoren", "Abduktoren (Maschine)", "kg", 3)
      ] }
    ]
  }
};

// Eine Vorlage ist „fertig“, wenn jede Einheit Übungen hat. Unfertige werden nicht angeboten.
function vorlageFertig(vorlage) {
  return vorlage.einheiten.every(function (einheit) { return einheit.uebungen.length > 0; });
}


// ---------- 2. Aus den Antworten einen Plan bauen ----------

const GYM_ZIELE = {
  aufbau:  { text: "Muskelaufbau",           info: "Alle Übungen, 3 Sätze",              maxStufe: 3, saetze: 3 },
  kraft:   { text: "Kraft",                   info: "Nur Kernübungen, 4 Sätze",           maxStufe: 1, saetze: 4 },
  fitness: { text: "Fitness und Gesundheit",  info: "Kern- und Standardübungen, 2 Sätze", maxStufe: 2, saetze: 2 }
};

// Welcher Split passt zu wie vielen Tagen? Die erste fertige Vorlage der Liste wird empfohlen.
function empfohlenerSplit(tage) {
  const reihenfolge = tage <= 2 ? ["ganzkoerper", "oberUnter"]
    : tage === 3 ? ["ganzkoerper", "pushPullBeine", "oberUnter"]
    : ["oberUnter", "pushPullBeine"];
  return reihenfolge.find(function (id) { return vorlageFertig(GYM_VORLAGEN[id]); });
}

// Liefert { plan, einheitenAnzahl, tage, saetze } zu den Antworten
function baueBeispielplan(antworten) {
  const vorlage = GYM_VORLAGEN[antworten.split];
  const ziel = GYM_ZIELE[antworten.ziel];
  const plan = {};
  vorlage.einheiten.forEach(function (einheit, nr) {
    let uebungen = einheit.uebungen;
    if (antworten.schwerpunkt === "ober") uebungen = uebungen.concat(einheit.mehrOber);
    if (antworten.schwerpunkt === "beine") uebungen = uebungen.concat(einheit.mehrBeine);
    // Mobility (id "dehnen") soll immer ganz am Ende stehen
    const gefiltert = uebungen.filter(function (u) { return u.id !== "dehnen" && u.stufe <= ziel.maxStufe; });
    gefiltert.push(gymUebung("dehnen", "Mobility", "nur abhaken"));
    plan["ABC"[nr]] = {
      name: einheit.name,
      untertitel: "",
      uebungen: gefiltert.map(function (u) {
        return u.id === "dehnen" ? u : gymUebung(u.id, u.name, u.art);
      })
    };
  });
  return { plan: plan, einheitenAnzahl: vorlage.einheiten.length, tage: antworten.tage, saetze: ziel.saetze };
}


// ---------- 3. Der Fragebogen ----------

// null = Fragebogen zu; sonst { schritt: 0–4, antworten: {…} }. Schritt 4 = Vorschau.
let gymWahl = null;

// Ändert den Zustand des Fragebogens und zeigt das Ergebnis als seitlichen Wisch
// (derselbe Wechsel wie zwischen Training und „Plan bearbeiten“, siehe weicherWechsel in bewegung.js).
// richtung: 1 = vor (die neue Karte kommt von links), -1 = zurück. Als Anker dient die Tagesleiste,
// sie bleibt immer sichtbar und hält die Seite an ihrem Platz.
function gymWahlWechsel(richtung, aenderung) {
  weicherWechsel(document.getElementById("gym-uebungen"), document.querySelector("#gym .tagesleiste"),
    function () { aenderung(); zeigeGym(); }, richtung);
}

function starteBeispielWahl() {
  gymWahlWechsel(1, function () {
    gymWahl = { schritt: 0, antworten: {} };
  });
}

// Die vier Fragen. Die Optionen der dritten Frage hängen von den Tagen ab.
function gymFragen() {
  const tage = gymWahl.antworten.tage || 3;
  const empfohlen = empfohlenerSplit(tage);
  return [
    {
      schluessel: "ziel", titel: "Was ist dein Ziel?",
      optionen: Object.keys(GYM_ZIELE).map(function (id) {
        return { wert: id, text: GYM_ZIELE[id].text, info: GYM_ZIELE[id].info };
      })
    },
    {
      schluessel: "tage", titel: "Wie oft pro Woche willst du trainieren?",
      optionen: [
        { wert: 2, text: "2 Tage" },
        { wert: 3, text: "3 Tage" },
        { wert: 4, text: "4 Tage oder mehr" }
      ]
    },
    {
      schluessel: "split", titel: "Welcher Split?",
      optionen: Object.keys(GYM_VORLAGEN)
        .filter(function (id) { return vorlageFertig(GYM_VORLAGEN[id]); })
        .map(function (id) {
          return {
            wert: id, text: GYM_VORLAGEN[id].name,
            info: GYM_VORLAGEN[id].info + (id === empfohlen ? " · empfohlen" : "")
          };
        })
    },
    {
      schluessel: "schwerpunkt", titel: "Worauf soll der Fokus liegen?",
      optionen: [
        { wert: "ausgewogen", text: "Ausgewogen" },
        { wert: "ober", text: "Mehr Oberkörper" },
        { wert: "beine", text: "Mehr Beine" }
      ]
    }
  ];
}

// Baut die Karte für den aktuellen Schritt (wird von zeigeGym im leeren Gym eingesetzt)
function gymWahlKarte() {
  const karte = document.createElement("div");
  karte.className = "start-karte gym-wahl";

  if (gymWahl.schritt >= 4) {
    gymVorschau(karte);
    return karte;
  }

  const frage = gymFragen()[gymWahl.schritt];
  const zaehler = document.createElement("p");
  zaehler.className = "gym-wahl-zaehler";
  zaehler.textContent = "Frage " + (gymWahl.schritt + 1) + " von 4";
  const titel = document.createElement("h3");
  titel.textContent = frage.titel;
  karte.append(zaehler, titel);

  for (const option of frage.optionen) {
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.className = "gym-option";
    knopf.classList.toggle("aktiv", gymWahl.antworten[frage.schluessel] === option.wert);
    const text = document.createElement("strong");
    text.textContent = option.text;
    knopf.append(text);
    if (option.info) {
      const info = document.createElement("span");
      info.textContent = option.info;
      knopf.append(info);
    }
    knopf.addEventListener("click", function () {
      gymWahlWechsel(1, function () {
        gymWahl.antworten[frage.schluessel] = option.wert;
        gymWahl.schritt += 1;
      });
    });
    karte.append(knopf);
  }

  karte.append(gymWahlLeiste());
  return karte;
}

// „Zurück“ und „Abbrechen“ unter jeder Frage
function gymWahlLeiste() {
  const leiste = document.createElement("div");
  leiste.className = "gym-wahl-leiste";
  const zurueck = document.createElement("button");
  zurueck.type = "button";
  zurueck.textContent = gymWahl.schritt > 0 ? "Zurück" : "Abbrechen";
  zurueck.addEventListener("click", function () {
    gymWahlWechsel(-1, function () {
      if (gymWahl.schritt > 0) gymWahl.schritt -= 1;
      else gymWahl = null;
    });
  });
  leiste.append(zurueck);
  if (gymWahl.schritt > 0) {
    const abbrechen = document.createElement("button");
    abbrechen.type = "button";
    abbrechen.textContent = "Abbrechen";
    abbrechen.addEventListener("click", function () {
      gymWahlWechsel(-1, function () { gymWahl = null; });
    });
    leiste.append(abbrechen);
  }
  return leiste;
}

// Letzter Schritt: zeigt den fertigen Plan, „Übernehmen“ speichert ihn
function gymVorschau(karte) {
  const ergebnis = baueBeispielplan(gymWahl.antworten);

  const titel = document.createElement("h3");
  titel.textContent = "Dein Beispielplan";
  const kopf = document.createElement("p");
  kopf.textContent = ergebnis.tage + " Tage pro Woche, " + ergebnis.saetze + " Sätze pro Übung. " +
    "Startgewichte trägst du beim ersten Training selbst ein.";
  karte.append(titel, kopf);

  for (const nr in ergebnis.plan) {
    const einheit = ergebnis.plan[nr];
    const name = document.createElement("strong");
    name.className = "gym-vorschau-name";
    name.textContent = einheit.name;
    const liste = document.createElement("ul");
    liste.className = "gym-vorschau-liste";
    for (const uebung of einheit.uebungen) {
      const punkt = document.createElement("li");
      punkt.textContent = uebung.name;
      liste.append(punkt);
    }
    karte.append(name, liste);
  }

  const ersetzt = !gymPlanLeer(ladeGymPlan());   // gibt es schon einen Plan, den das hier ersetzt?
  const hinweis = document.createElement("p");
  hinweis.className = "gym-vorschau-hinweis";
  hinweis.textContent = "Ein allgemeiner Vorschlag, keine persönliche Trainingsberatung. " +
    "Danach kannst du alles unter „Plan bearbeiten“ ändern." +
    (ersetzt ? " Dein jetziger Plan wird ersetzt, deine bisherigen Trainings bleiben gespeichert." : "");
  karte.append(hinweis);

  const uebernehmen = document.createElement("button");
  uebernehmen.type = "button";
  uebernehmen.className = "start-knopf";
  uebernehmen.textContent = "Plan übernehmen";
  uebernehmen.addEventListener("click", function () {
    // Alten Stand merken, falls der Plan ersetzt wird (für „Rückgängig“)
    const alterPlan = ersetzt ? ladeGymPlan() : null;
    const alteEinstellungen = ersetzt ? laden("einstellungen", {}) : null;
    gymWahlWechsel(1, function () {
      speichereGymPlan(ergebnis.plan);
      const einst = ladeEinstellungen();
      einst.gymSplit = ergebnis.einheitenAnzahl;
      einst.gymProWoche = ergebnis.tage;
      einst.gymSaetze = ergebnis.saetze;
      speichern("einstellungen", einst);
      gymWahl = null;
      gymAnsicht = null;
      gymEditId = null;
    });
    zeigeHeute();
    if (ersetzt) {
      zeigeRueckgaengig("Plan ersetzt", function () {
        speichereGymPlan(alterPlan);
        speichern("einstellungen", alteEinstellungen);
        zeigeGym();
        zeigeHeute();
      });
    }
  });
  karte.append(uebernehmen, gymWahlLeiste());
}
