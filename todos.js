// ===== To-dos =====
// Ein eigener Reiter: Aufgabe eintippen, abhaken, Reihenfolge ändern, umbenennen, löschen.
// Gespeichert unter "todo-liste", z. B. [{ id: "t1700000000000", text: "Zahnarzt anrufen", erledigt: false }]
// (bewusst nicht „todos“: Daily teilt sich die Adresse mit einer anderen App, die diesen Namen schon kannte)
//
// Diese Datei lädt VOR app.js. Hier stehen nur Funktionen und Event-Listener, die erst bei
// einem Tipp laufen. Beim Laden der Seite darf sie noch nichts aus app.js aufrufen (laden,
// speichern, heuteZeile …): app.js ist dann noch gar nicht da.

function ladeTodos() {
  return laden("todo-liste", []);
}

function speichereTodos(liste) {
  speichern("todo-liste", liste);
}

// ---------------------------------------------------------------------------------
// DEINE AUFGABE, Lars: Schreib diese Funktion selbst.
//   Sie soll zählen, wie viele To-dos es gibt und wie viele davon erledigt sind, und beides
//   zurückgeben, z. B. { erledigt: 2, gesamt: 5 }.
//   Tipps: ladeTodos() gibt dir die Liste. Jedes To-do hat ein Feld "erledigt" (true/false).
//   Mit liste.filter(function (t) { return … }).length kannst du Treffer zählen.
//   Solange hier nur die 0 steht, zeigt „Heute“ keine To-do-Zeile.
// ---------------------------------------------------------------------------------
function todoStand() {
  return { erledigt: 0, gesamt: 0 };
}

// Die Zeile für „Heute“: „To-dos 2 von 5“. Bei leerer Liste gibt es keine Zeile.
function todoZeile() {
  const stand = todoStand();
  if (stand.gesamt === 0) return null;
  return heuteZeile({
    bild: "liste", name: "To-dos",
    wert: stand.erledigt + " von " + stand.gesamt,
    fertig: stand.erledigt === stand.gesamt, bereich: "todos"
  });
}

// Offene zuerst, Erledigte darunter (die gespeicherte Reihenfolge der Offenen bleibt)
function todosAnzeigeReihenfolge(liste) {
  return liste.filter(function (t) { return !t.erledigt; })
    .concat(liste.filter(function (t) { return t.erledigt; }));
}

function zeigeTodos() {
  const liste = document.getElementById("todo-liste");

  // Wo stehen die Zeilen jetzt? Danach gleiten sie von dort an ihren neuen Platz.
  const vorher = {};
  for (const zeile of liste.querySelectorAll("li[data-id]")) {
    vorher[zeile.dataset.id] = zeile.getBoundingClientRect().top;
  }

  liste.innerHTML = "";
  const alle = ladeTodos();
  const angezeigt = todosAnzeigeReihenfolge(alle);

  for (let i = 0; i < angezeigt.length; i++) {
    const todo = angezeigt[i];

    // Der ganze Eintrag ist ein Knopf: Tippen schaltet zwischen offen und erledigt
    const knopf = document.createElement("button");
    knopf.className = "habit";
    if (todo.erledigt) knopf.classList.add("erledigt");
    const kaestchen = document.createElement("span");
    kaestchen.className = "kaestchen";
    if (todo.erledigt) kaestchen.append(symbol("haken"));
    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;
    knopf.append(kaestchen, text);
    knopf.addEventListener("click", function () {
      schalteTodo(todo.id);
    });

    // ▲ ▼ ✎ ✕ (nur im Bearbeiten-Modus sichtbar). Verschieben geht nur unter Gleichen:
    // Offene tauschen mit Offenen, Erledigte mit Erledigten.
    const nachbarGleich = function (j) {
      return angezeigt[j] !== undefined && angezeigt[j].erledigt === todo.erledigt;
    };
    const kleinerKnopf = function (symbolName, titel, aktion, gesperrt) {
      const k = document.createElement("button");
      k.append(symbol(symbolName));
      k.title = titel;
      k.className = "bearbeiten";
      k.disabled = Boolean(gesperrt);
      k.addEventListener("click", aktion);
      return k;
    };
    const hoch = kleinerKnopf("hoch", "Nach oben", function () { verschiebeTodo(todo.id, i - 1); }, !nachbarGleich(i - 1));
    const runter = kleinerKnopf("runter", "Nach unten", function () { verschiebeTodo(todo.id, i + 1); }, !nachbarGleich(i + 1));
    const umbenennen = kleinerKnopf("stift", "Umbenennen", function () { benenneTodoUm(todo.id); });
    const entfernen = kleinerKnopf("kreuz", "Entfernen (gedrückt halten)", null);
    halteZumBestaetigen(entfernen, todo.text + " entfernen", function () { entferneTodo(todo.id); });

    const zeile = document.createElement("li");
    zeile.dataset.id = todo.id;
    zeile.append(hoch, runter, knopf, umbenennen, entfernen);
    liste.append(zeile);
  }

  // Startkarte, solange noch nichts da ist; „Erledigte aufräumen“ nur, wenn es Erledigte gibt
  const leer = alle.length === 0;
  const hatErledigte = alle.some(function (t) { return t.erledigt; });
  document.getElementById("todo-start").classList.toggle("versteckt", !leer);
  document.getElementById("todo-bearbeiten-knopf").classList.toggle("versteckt", leer);
  document.getElementById("todo-aufraeumen").classList.toggle("versteckt", !hatErledigte);

  // Zeilen, die ihren Platz gewechselt haben, gleiten von der alten Stelle herüber
  for (const zeile of liste.querySelectorAll("li[data-id]")) {
    const alt = vorher[zeile.dataset.id];
    if (alt === undefined) continue;
    const unterschied = alt - zeile.getBoundingClientRect().top;
    if (Math.abs(unterschied) < 1) continue;
    zeile.animate(
      [{ transform: "translateY(" + unterschied + "px)" }, { transform: "none" }],
      { duration: wenigBewegung ? 160 : 380, easing: WECHSEL_KURVE }
    );
  }
}

function fuegeTodoHinzu(text) {
  const liste = ladeTodos();
  liste.push({ id: "t" + Date.now(), text: text, erledigt: false });
  speichereTodos(liste);
  zeigeTodos();
}

function schalteTodo(id) {
  const liste = ladeTodos();
  const todo = liste.find(function (t) { return t.id === id; });
  if (!todo) return;
  todo.erledigt = !todo.erledigt;
  speichereTodos(liste);
  zeigeTodos();
}

// Tauscht ein To-do mit seinem Nachbarn in der Anzeige (ziel = Platz in der Anzeigeliste)
function verschiebeTodo(id, ziel) {
  const liste = ladeTodos();
  const angezeigt = todosAnzeigeReihenfolge(liste);
  const nachbar = angezeigt[ziel];
  if (!nachbar) return;
  const i = liste.findIndex(function (t) { return t.id === id; });
  const j = liste.findIndex(function (t) { return t.id === nachbar.id; });
  if (i === -1 || j === -1) return;
  const gemerkt = liste[i];
  liste[i] = liste[j];
  liste[j] = gemerkt;
  speichereTodos(liste);
  zeigeTodos();
}

function benenneTodoUm(id) {
  const liste = ladeTodos();
  const todo = liste.find(function (t) { return t.id === id; });
  if (!todo) return;
  const neuerText = prompt("Neuer Text:", todo.text);
  if (neuerText && neuerText.trim() !== "") { // nicht abgebrochen und nicht leer
    todo.text = neuerText.trim();
    speichereTodos(liste);
    zeigeTodos();
  }
}

function entferneTodo(id) {
  const liste = ladeTodos();
  const stelle = liste.findIndex(function (t) { return t.id === id; });
  if (stelle === -1) return;
  const todo = liste[stelle];
  speichereTodos(liste.filter(function (t) { return t.id !== id; }));
  zeigeTodos();
  zeigeRueckgaengig("„" + todo.text + "“ entfernt", function () {
    const neu = ladeTodos().slice();
    neu.splice(stelle, 0, todo);   // wieder an die alte Stelle
    speichereTodos(neu);
    zeigeTodos();
  });
}

// Alle erledigten To-dos auf einmal entfernen (5 s „Rückgängig“ stellt sie wieder her)
function raeumeErledigteAuf() {
  const vorher = ladeTodos();
  const anzahl = vorher.filter(function (t) { return t.erledigt; }).length;
  if (anzahl === 0) return;
  speichereTodos(vorher.filter(function (t) { return !t.erledigt; }));
  zeigeTodos();
  zeigeRueckgaengig(anzahl + (anzahl === 1 ? " erledigtes To-do entfernt" : " erledigte To-dos entfernt"), function () {
    speichereTodos(vorher);
    zeigeTodos();
  });
}

// ---------- Bedienung (läuft erst bei einem Tipp) ----------

document.getElementById("todo-neu").addEventListener("submit", function (ereignis) {
  ereignis.preventDefault(); // sonst lädt der Browser die Seite neu
  const eingabe = document.getElementById("todo-neu-text");
  const text = eingabe.value.trim();
  if (!text) return;
  fuegeTodoHinzu(text);
  eingabe.value = "";
});

document.getElementById("todo-start-knopf").addEventListener("click", function () {
  document.getElementById("todo-neu-text").focus();
});

document.getElementById("todo-bearbeiten-knopf").addEventListener("click", function () {
  const liste = document.getElementById("todo-liste");
  liste.classList.toggle("bearbeiten-modus");
  const offen = liste.classList.contains("bearbeiten-modus");
  document.getElementById("todo-halten-hinweis").classList.toggle("versteckt", !offen);
  this.textContent = offen ? "Fertig" : "Bearbeiten";
  this.classList.toggle("offen", offen);   // Aussehen im CSS: gefüllt, solange man bearbeitet
});

document.getElementById("todo-aufraeumen").addEventListener("click", raeumeErledigteAuf);
