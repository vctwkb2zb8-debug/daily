// ===== Demo-Modus =====
// Aufruf: Adresse mit ?demo=1 (oder der Knopf „Demo ansehen“). Zeigt 14 Tage erfundene Beispieldaten.
//
// Wichtigste Regel: Die echten, gespeicherten Daten werden dabei weder gelesen noch verändert.
// Darum ersetzt diese Datei als Allererstes den Speicher der Seite (localStorage und sessionStorage)
// durch einen Speicher, der nur im Arbeitsspeicher lebt. Alle anderen Dateien merken davon nichts:
// sie rufen weiter localStorage.getItem(…) auf, landen aber im Beispiel-Speicher. Schließt man den
// Tab, ist alles weg. Der echte Speicher wird in dieser Datei kein einziges Mal angefasst.
//
// Diese Datei lädt als ERSTES Skript (vor splash.js und app.js) und braucht nichts aus den anderen.
// Alle Werte hier sind ausgedacht. Es werden keine Konten verbunden und nichts aus dem Netz geholt.

(function () {
  "use strict";

  window.DEMO = new URLSearchParams(location.search).get("demo") === "1";
  if (!window.DEMO) return;

  // ---------------------------------------------------------------------------------
  // 1. Speicher nur im Arbeitsspeicher
  // ---------------------------------------------------------------------------------
  function neuerSpeicher() {
    const daten = new Map();
    return {
      getItem: function (schluessel) { return daten.has(String(schluessel)) ? daten.get(String(schluessel)) : null; },
      setItem: function (schluessel, wert) { daten.set(String(schluessel), String(wert)); },
      removeItem: function (schluessel) { daten.delete(String(schluessel)); },
      clear: function () { daten.clear(); },
      key: function (nr) { const alle = Array.from(daten.keys()); return nr < alle.length ? alle[nr] : null; },
      get length() { return daten.size; }
    };
  }

  const beispielSpeicher = neuerSpeicher();
  const beispielSitzung = neuerSpeicher();
  try {
    Object.defineProperty(window, "localStorage", { value: beispielSpeicher, configurable: true });
    Object.defineProperty(window, "sessionStorage", { value: beispielSitzung, configurable: true });
  } catch (fehler) { /* wird gleich geprüft */ }

  // Sicherheitsnetz: Hat das Ersetzen nicht geklappt, läuft die Demo NICHT, sondern die Seite wird
  // ohne ?demo neu geladen. Lieber keine Demo als eine, die an echte Daten käme.
  if (window.localStorage !== beispielSpeicher || window.sessionStorage !== beispielSitzung) {
    window.DEMO = false;
    location.replace(location.pathname);
    return;
  }

  // ---------------------------------------------------------------------------------
  // 2. Kleine Helfer: Datum und Pseudo-Zufall (immer gleich, damit die Demo jedes Mal gleich aussieht)
  // ---------------------------------------------------------------------------------
  function datumVor(tage) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - tage);
    return d;
  }
  function text(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function tagText(tage) { return text(datumVor(tage)); }
  function zufall(n) { const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); }
  function runde(zahl, stellen) { const f = Math.pow(10, stellen || 0); return Math.round(zahl * f) / f; }
  function montagVor(tage) {
    const d = datumVor(tage);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return text(d);
  }

  // ---------------------------------------------------------------------------------
  // 3. Beispieldaten
  // ---------------------------------------------------------------------------------
  const HABITS = [
    { id: "fruehstueck", name: "Frühstück" },
    { id: "wasser", name: "Wasser trinken" },
    { id: "affirmationen", name: "Affirmationen" },
    { id: "lesen", name: "Lesen" },
    { id: "meditieren", name: "Meditieren" },
    { id: "spazieren", name: "Spazieren" },
    { id: "laufen", name: "Laufen" },
    { id: "schwimmen", name: "Schwimmen" },
    { id: "krafttraining", name: "Gym" },
    { id: "dehnen", name: "Mobility" },
    { id: "reflektieren", name: "Abends reflektieren" },
    { id: "handy", name: "Handy früh weglegen" }
  ];
  const MINDEST = ["fruehstueck", "wasser", "affirmationen", "reflektieren"];

  const GYM_PLAN = {
    A: { name: "Unterkörper und Schulter", untertitel: "Beispielplan", uebungen: [
      { id: "kniebeuge", name: "Kniebeuge", einheit: "kg", start: 60 },
      { id: "beinpresse", name: "Beinpresse", einheit: "kg", start: 110 },
      { id: "schulterpresse", name: "Schulterpresse", einheit: "kg je Hand", start: 14 },
      { id: "seitheben", name: "Seitheben", einheit: "kg je Hand", start: 8 },
      { id: "dehnen", name: "Mobility", einheit: "nur abhaken", start: null }
    ] },
    B: { name: "Oberkörper", untertitel: "Beispielplan", uebungen: [
      { id: "bankdruecken", name: "Bankdrücken", einheit: "kg", start: 50 },
      { id: "rudern", name: "Rudern", einheit: "kg", start: 45 },
      { id: "latziehen", name: "Latziehen", einheit: "kg", start: 50 },
      { id: "curls", name: "Bizeps-Curls", einheit: "kg je Hand", start: 10 },
      { id: "dehnen", name: "Mobility", einheit: "nur abhaken", start: null }
    ] }
  };

  // Welche Sportart an welchem Wochentag (0 = Sonntag): wie bei jemandem mit festem Rhythmus
  function sportAm(tage) {
    const d = datumVor(tage);
    const wt = d.getDay();
    if (wt === 1 || wt === 3 || wt === 5) return "kraft";
    if (wt === 2 || wt === 6) return "laufen";
    if (wt === 0 && Math.floor(d.getTime() / 86400000) % 14 < 7) return "schwimmen";
    return null;
  }

  const DANKBAR = ["Sonnenschein am Morgen", "Ein gutes Gespräch mit Mia", "Ein ruhiger Abend zuhause",
    "Der erste Kaffee des Tages", "Pünktlicher Zug", "Ein langer Spaziergang", "Frische Brötchen",
    "Musik beim Kochen", "Genug geschlafen", "Ein Anruf von einem alten Freund", "Warme Dusche nach dem Training",
    "Ein freier Nachmittag", "Leckeres Mittagessen", "Ein Lächeln im Treppenhaus"];
  const FUER_MICH = ["Eine Stunde gelesen", "Laufen gegangen", "Handy früh weggelegt", "Selbst gekocht",
    "10 Minuten meditiert", "Nein gesagt, als ich müde war", "Training geschafft", "Früh ins Bett gegangen",
    "Eine echte Pause gemacht", "Zum Frühstück Zeit genommen", "Draußen frische Luft geholt"];

  function baueDaten() {
    const heuteText = tagText(0);
    const daten = {};

    // Habits: 14 Tage. Sport-Habits folgen dem Rhythmus oben, der Rest bekommt eine feste „Trefferquote“.
    const quote = { fruehstueck: 0.9, wasser: 0.8, affirmationen: 0.7, lesen: 0.6, meditieren: 0.5, spazieren: 0.6,
      reflektieren: 0.75, handy: 0.55 };
    const tage = {};
    for (let v = 13; v >= 0; v--) {
      const eintrag = {};
      HABITS.forEach(function (h, i) {
        const r = zufall(v * 31 + i * 7 + 3);
        if (quote[h.id] !== undefined) {
          if (v === 0) {                       // heute: Morgen-Habits sind geschafft, Abend-Habits noch offen
            if (["fruehstueck", "wasser", "affirmationen"].includes(h.id)) eintrag[h.id] = "x";
            else if (h.id === "lesen") eintrag[h.id] = "/";
            return;
          }
          if (r < quote[h.id]) eintrag[h.id] = "x";
          else if (r < quote[h.id] + 0.1) eintrag[h.id] = "/";
        }
      });
      const sport = v === 0 ? null : sportAm(v);
      if (sport === "laufen") eintrag.laufen = "x";
      if (sport === "schwimmen") eintrag.schwimmen = "x";
      if (sport === "kraft") { eintrag.krafttraining = "x"; eintrag.dehnen = "x"; }
      else if (v > 0 && zufall(v * 5 + 1) < 0.3) eintrag.dehnen = "/";
      tage[tagText(v)] = eintrag;
    }
    daten["checkliste-punkte"] = HABITS;
    daten["habits-tage"] = tage;

    // Happy-Rating: ruhige Kurve zwischen 6 und 9, halbe Schritte (heute noch nicht eingetragen)
    const happy = {};
    for (let v = 13; v >= 1; v--) happy[tagText(v)] = Math.round((7.4 + 1.2 * Math.sin(v / 2.2) + (zufall(v) - 0.5)) * 2) / 2;
    daten["happy"] = happy;

    // Tagebuch
    const tagebuch = {};
    for (let v = 13; v >= 1; v--) {
      const nd = 1 + Math.floor(zufall(v * 3) * 3);
      const nf = 2 + Math.floor(zufall(v * 5) * 2);
      tagebuch[tagText(v)] = {
        dankbar: Array.from({ length: nd }, function (_, k) { return DANKBAR[(v * 3 + k * 5) % DANKBAR.length]; }),
        fuerMich: Array.from({ length: nf }, function (_, k) { return FUER_MICH[(v * 2 + k * 4) % FUER_MICH.length]; })
      };
    }
    tagebuch[heuteText] = { dankbar: [DANKBAR[0]], fuerMich: [""] };
    daten["tagebuch"] = tagebuch;
    daten["tagebuch-bereinigt"] = true;
    daten["affirmationen-text"] =
      "# Morgens\nIch starte ruhig in den Tag.\n!Ich bin genug.\nHeute mache ich einen Schritt nach dem anderen.\n" +
      "# Abends\nIch darf stolz auf mich sein.\nMorgen ist ein neuer Tag.";

    // To-dos
    // Tage, an denen alle To-dos erledigt waren (fürs Wochenbild auf „Heute“)
    daten["todo-tage"] = { [tagText(1)]: "x", [tagText(3)]: "x", [tagText(4)]: "x" };
    daten["todo-liste"] = [
      { id: "t1", text: "Geschenk für Mia besorgen", erledigt: false },
      { id: "t2", text: "Steuerunterlagen sortieren", erledigt: false },
      { id: "t3", text: "Fahrrad zur Inspektion bringen", erledigt: false },
      { id: "t4", text: "Lesezeichen aufräumen", erledigt: false },
      { id: "t5", text: "Zahnarzttermin ausmachen", erledigt: true },
      { id: "t6", text: "Paket zur Post bringen", erledigt: true }
    ];

    // Gym: Plan, Trainings der letzten 14 Tage (alternierend A und B, die Gewichte steigen langsam)
    daten["gym-plan"] = GYM_PLAN;
    daten["gym-start"] = montagVor(13);
    const gym = {};
    let nr = 0;
    for (let v = 13; v >= 1; v--) {
      if (sportAm(v) !== "kraft") continue;
      const einheit = nr % 2 === 0 ? "A" : "B";
      const saetze = {};
      for (const u of GYM_PLAN[einheit].uebungen) {
        if (u.einheit === "nur abhaken") continue;
        const kg = u.start + Math.floor(nr / 2) * (u.start >= 40 ? 2.5 : 1);
        saetze[u.id] = [
          { kg: kg, wdh: 10 - Math.floor(zufall(v + u.start) * 2) },
          { kg: kg, wdh: 8 + Math.floor(zufall(v * 2 + u.start) * 3) }
        ];
      }
      gym[tagText(v)] = { einheit: einheit, saetze: saetze, haken: { dehnen: true } };
      nr++;
    }
    daten["gym"] = gym;

    // Einstellungen: Body-Reiter und Kalender-/Wetter-Kasten an, Ziele gesetzt
    daten["einstellungen"] = {
      reiter: { body: true },
      kaesten: { mail: true },
      gymProWoche: 3, gymSplit: 2, gymSaetze: 2, gymPause: 90,
      sportziele: { laufen: 2, dehnen: 2, schwimmen: 1 },
      mindest: MINDEST
    };
    daten["wecker"] = "07:00";
    daten["einrichtung-weg"] = true;       // keine „Einrichten“-Karte
    daten["rundgang-gesehen"] = true;      // kein Rundgang
    daten["backup-um"] = Date.now();       // keine Backup-Erinnerung

    // Garmin, Strava, Wetter, Termine: alles erfunden, nur zum Anschauen
    const strava = [];
    for (let v = 21; v >= 1; v--) {
      const sport = sportAm(v);
      if (!sport) continue;
      const r = zufall(v * 11);
      if (sport === "laufen") strava.push({ datum: tagText(v), typ: "laufen", minuten: 35 + Math.round(r * 20), km: runde(5.5 + r * 3.5, 1) });
      if (sport === "kraft") strava.push({ datum: tagText(v), typ: "kraft", minuten: 50 + Math.round(r * 10) });
      if (sport === "schwimmen") strava.push({ datum: tagText(v), typ: "schwimmen", minuten: 40, km: 1.4 });
    }

    const verlauf = [];
    for (let v = 59; v >= 0; v--) {
      const w = 59 - v;
      const schlaf = runde(7.1 + 0.7 * Math.sin(w / 3) + (zufall(w * 2) - 0.5) * 0.9, 1);
      const tief = Math.round(schlaf * 60 * (0.16 + zufall(w) * 0.05));
      const rem = Math.round(schlaf * 60 * (0.2 + zufall(w + 9) * 0.05));
      verlauf.push({
        datum: tagText(v),
        schlaf_h: schlaf,
        schlaf_score: Math.round(Math.min(96, Math.max(55, 72 + (schlaf - 7) * 14 + (zufall(w * 3) - 0.5) * 8))),
        schlaf_tief_min: tief, schlaf_rem_min: rem, schlaf_wach_min: 12 + Math.round(zufall(w + 4) * 25),
        body_battery_max: Math.round(82 + zufall(w + 1) * 16),
        body_battery_min: Math.round(18 + zufall(w + 2) * 17),
        hrv_nacht_ms: Math.round(58 + 9 * Math.sin(w / 5) + (zufall(w + 6) - 0.5) * 8),
        ruhepuls: Math.round(54 - 2 * Math.sin(w / 8) + (zufall(w + 7) - 0.5) * 3),
        readiness: Math.round(68 + 14 * Math.sin(w / 4) + (zufall(w + 8) - 0.5) * 10),
        stress_avg: Math.round(28 + 8 * Math.sin(w / 6 + 1) + (zufall(w + 10) - 0.5) * 8),
        schritte: Math.round(7600 + 2600 * zufall(w + 12) + (sportAm(v) === "laufen" ? 3000 : 0)),
        vo2max: runde(46.2 + w * 0.02 + (zufall(w) - 0.5) * 0.2, 1),
        atmung_schlaf: runde(14.2 + (zufall(w + 14) - 0.5) * 1.2, 1),
        spo2_schlaf: Math.round(95 + zufall(w + 15) * 3)
      });
    }

    // Der Hinweistext sagt „Schlaf und HRV liegen über deinem Durchschnitt“. Das muss an jedem Tag stimmen,
    // egal wann man die Demo öffnet: Die Werte von heute werden darum aus dem Schnitt der 29 Tage davor
    // plus einem festen Abstand gebildet (so liegt heute auch über dem 30-Tage-Schnitt, der heute mitzählt).
    const heute = verlauf[verlauf.length - 1];
    const davor = verlauf.slice(-30, -1);
    const schnitt = function (feld) {
      return davor.reduce(function (summe, t) { return summe + t[feld]; }, 0) / davor.length;
    };
    heute.hrv_nacht_ms = Math.round(schnitt("hrv_nacht_ms")) + 8;
    heute.schlaf_h = runde(schnitt("schlaf_h") + 0.8, 1);
    heute.schlaf_score = Math.min(97, Math.round(schnitt("schlaf_score")) + 10);

    const koerper = {
      datum: heuteText, ampel: "gruen",
      fazit: "Gut erholt, bereit fürs Training",
      hinweise: ["Schlaf und HRV liegen über deinem Durchschnitt", "Die Belastung der letzten Woche ist im grünen Bereich"],
      fitness: { vo2max: 47.1, vo2max_trend: 0.8, fitnessalter: 31, trainingsstatus_text: "Produktiv",
        belastung_akut: 412, belastung_chronisch: 388, belastung_verhaeltnis: 1.1 },
      bewegung: { intensitaet_woche: 95, ziel: 150, schritte_gestern: 9420 }
    };

    daten["mail-daten"] = {
      // „auto“ ist neuer als „morgen“, damit Strava und Garmin als jüngste Quelle gelten
      auto: { v: 1, art: "auto", erstellt: heuteText + "T07:20", koerper: koerper, verlauf: verlauf, strava: strava },
      morgen: {
        v: 1, art: "morgen", erstellt: heuteText + "T06:35", fuer: heuteText,
        termine: [
          { start: "09:30", ende: "10:15", titel: "Zahnarzt", ueberschneidung: false },
          { start: "13:00", ende: "14:00", titel: "Mittagessen mit Mia", ueberschneidung: false },
          { start: "18:30", ende: "19:30", titel: "Lauftreff", ueberschneidung: false }
        ],
        geburtstage: [{ name: "Mia", datum: tagText(-2) }],
        wichtig: ["Paket bis 17 Uhr abholen"],
        wetter: { ort: "Beispielstadt", min: 3, max: 9, regen: 30 },
        antwortMails: [
          { von: "Mia", betreff: "Wochenende planen?" },
          { von: "Fitnessstudio", betreff: "Neue Kurszeiten" }
        ]
      }
    };
    return daten;
  }

  const daten = baueDaten();
  for (const schluessel of Object.keys(daten)) {
    beispielSpeicher.setItem(schluessel, JSON.stringify(daten[schluessel]));
  }

  // ---------------------------------------------------------------------------------
  // 4. Banner oben: „Demo mit Beispieldaten“, ein Satz zu Daily, „Demo beenden“
  // ---------------------------------------------------------------------------------
  function baueBanner() {
    const banner = document.createElement("div");
    banner.id = "demo-banner";
    banner.setAttribute("role", "note");

    const titel = document.createElement("strong");
    titel.textContent = "Demo mit Beispieldaten";
    const satz = document.createElement("span");
    satz.textContent = "Daily ist deine Tages-App für Habits, To-dos, Tagebuch, Training und Körperdaten – alles bleibt auf deinem Handy.";
    const klein = document.createElement("span");
    klein.className = "demo-klein";
    klein.textContent = "Alles hier ist erfunden und wird nicht gespeichert. Deine echten Einträge bleiben unberührt.";
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.className = "demo-beenden";
    knopf.textContent = "Demo beenden";
    knopf.addEventListener("click", function () { location.href = location.pathname; });

    const urheber = document.createElement("span");
    urheber.className = "demo-klein";
    urheber.textContent = "Idee und Konzept: Lars Kaltenbach";

    banner.append(titel, satz, klein, urheber, knopf);
    const ersterBereich = document.querySelector("section");
    document.body.insertBefore(banner, ersterBereich);
    document.documentElement.classList.add("demo");

    // Das Zahnrad sitzt fest oben rechts auf der Seite: es rückt um die Höhe des Banners nach unten
    const misse = function () {
      const stil = getComputedStyle(banner);
      document.documentElement.style.setProperty("--demo-hoehe", (banner.offsetHeight + parseFloat(stil.marginBottom)) + "px");
    };
    misse();
    if (window.ResizeObserver) new ResizeObserver(misse).observe(banner);
    window.addEventListener("resize", misse);
  }
  baueBanner();

  // ---------------------------------------------------------------------------------
  // 5. In der Demo öffnet nichts andere Apps (Kalender, Mail, Spotify) und nichts verlässt die Seite
  // ---------------------------------------------------------------------------------
  document.addEventListener("click", function (ereignis) {
    const link = ereignis.target.closest && ereignis.target.closest("a[href]");
    if (!link) return;
    let adresse;
    try { adresse = new URL(link.href, location.href); } catch (fehler) { adresse = null; }
    if (adresse && adresse.origin === location.origin) return;
    ereignis.preventDefault();
    ereignis.stopPropagation();
    if (typeof zeigeLeiste === "function") zeigeLeiste("In der Demo öffnet das keine andere App", null, 2500);
  }, true);

  // ---------------------------------------------------------------------------------
  // 6. Beschriftungen: Garmin, Strava und Wetter sind in der Demo nur Beispielwerte
  // ---------------------------------------------------------------------------------
  function hinweis(textInhalt) {
    const p = document.createElement("p");
    p.className = "hinweis demo-hinweis";
    p.textContent = textInhalt;
    return p;
  }

  const GARMIN_TEXT = "Beispielwerte. In meiner persönlichen Version mit Garmin verbunden.";
  const STRAVA_TEXT = "Beispielwerte. In meiner persönlichen Version mit Strava verbunden.";

  function ergaenzeHeute() {
    const kaesten = document.getElementById("heute-kaesten");
    if (!kaesten || kaesten.querySelector(".demo-hinweis")) return;
    kaesten.append(hinweis("Wetter, Strava und Körperdaten sind hier Beispielwerte, ohne echte Konten. " +
      "In meiner persönlichen Version sind sie mit meinem Wetterdienst, Strava und Garmin verbunden."));
  }

  function ergaenzeBody() {
    const stand = document.getElementById("body-stand");
    if (stand) stand.textContent = GARMIN_TEXT;
    const inhalt = document.getElementById("body-inhalt");
    if (!inhalt) return;
    for (const karte of inhalt.querySelectorAll(".body-karte")) {
      const titel = karte.querySelector("h3");
      if (titel && titel.textContent.indexOf("Sport diese Woche") !== -1 && !karte.querySelector(".demo-hinweis")) {
        karte.append(hinweis(STRAVA_TEXT));
      }
    }
  }

  function ergaenzeGym() {
    const gym = document.getElementById("gym");
    if (!gym || gym.querySelector(".demo-hinweis")) return;
    const ueberschrift = gym.querySelector("h2");
    if (!ueberschrift) return;
    // Die Überschrift steht im Kopf mit der kleinen Landschaft: der Hinweis kommt unter diesen Kopf
    const zeile = ueberschrift.closest("header") || ueberschrift;
    zeile.after(hinweis("Beispieltrainings. In meiner persönlichen Version mit Garmin verbunden."));
  }

  // Erst wenn alle Dateien geladen sind, kann man ihre Funktionen umhüllen: erst läuft die echte Funktion,
  // danach kommt die Beschriftung dazu.
  window.addEventListener("load", function () {
    function umhuelle(name, zusatz) {
      const alt = window[name];
      if (typeof alt !== "function") return;
      window[name] = function () {
        const ergebnis = alt.apply(this, arguments);
        zusatz();
        return ergebnis;
      };
    }
    umhuelle("zeigeHeute", ergaenzeHeute);
    umhuelle("zeigeInfos", ergaenzeHeute);   // nach einem Haken baut zeigeInfos den Bereich allein neu auf
    umhuelle("zeigeBody", ergaenzeBody);
    umhuelle("zeigeGym", ergaenzeGym);
    // Was gerade zu sehen ist, sofort ergänzen
    if (typeof zeigeHeute === "function") zeigeHeute();
    ergaenzeGym();
  });
})();
