var today = new Date(2026, 2, 12);
var rows = ["A", "B", "C", "D"];
var sel = null;
var book = [];

function d(day, month) { return new Date(2026, month - 1, day); }

// place, name, milk, made, last turned, turn every (days), last washed, weight, note
var wheels = [
  ["A1", "Tomme Oda", "Cow", d(2, 1), d(10, 3), 3, d(8, 3), 2.4, ""],
  ["A2", "Tomme Oda", "Cow", d(2, 1), d(9, 3), 3, d(8, 3), 2.3, "Small crack on the side"],
  ["A3", "Hay Tomme", "Goat", d(14, 1), d(11, 3), 3, d(6, 3), 1.8, ""],
  ["A5", "Black Pepper Tomme", "Sheep", d(20, 1), d(8, 3), 3, d(9, 3), 2.1, ""],
  ["A6", "Tomme of the Upper Meadow with Wild Garlic, Nettle and Smoked Salt, second milking", "Cow", d(22, 1), d(11, 3), 3, d(10, 3), 2.6, "For the fair in May"],
  ["B1", "Cider Monk", "Cow", d(3, 2), d(11, 3), 2, d(11, 3), 0.9, ""],
  ["B2", "Cider Monk", "Cow", d(3, 2), d(10, 3), 2, d(10, 3), 0.8, ""],
  ["B3", "Red Friar", "Goat", d(9, 2), d(11, 3), 2, d(11, 3), 0.7, "Very soft in the middle"],
  ["B4", "Stinking Abbot", "Cow", d(11, 2), d(9, 3), 2, d(9, 3), 1.1, ""],
  ["C1", "Old Harbour", "Cow", d(5, 1), d(7, 3), 7, null, 11.6, ""],
  ["C2", "Old Harbour", "Cow", d(5, 1), d(5, 3), 7, null, 11.9, ""],
  ["C3", "Mountain Clothbound", "Cow", d(8, 1), d(8, 3), 7, null, 14.2, "Cloth changed in February"],
  ["C4", "Winter Sheep", "Sheep", d(17, 1), d(6, 3), 7, null, undefined, "Scales were broken"],
  ["C6", "Winter Sheep", "Sheep", d(17, 1), d(10, 3), 7, null, 6.3, ""],
  ["D2", "Blue Lantern", "Cow", d(1, 2), d(11, 3), 3, null, 3.2, ""],
  ["D3", "Blue Lantern", "Cow", d(1, 2), d(9, 3), 3, null, 3.1, ""],
  ["D5", "Night Blue", "Sheep", d(12, 2), d(10, 3), 3, null, 2.7, "Pierced twice"]
].map(function (a) {
  return { place: a[0], name: a[1], milk: a[2], made: a[3], turned: a[4], every: a[5], washed: a[6], weight: a[7], note: a[8] };
});

function el(id) { return document.getElementById(id); }
function two(n) { return (n < 10 ? "0" : "") + n; }
function date(x) { return two(x.getDate()) + "." + two(x.getMonth() + 1) + "." + x.getFullYear(); }
function days(x) { return Math.round((today - x) / 86400000); }
function kg(n) { return (n ? n.toFixed(1) : String(n)).replace(".", ",") + " kg"; }
function ago(x) { var n = days(x); return n === 0 ? "today" : n === 1 ? "1 day ago" : n + " days ago"; }
function isDue(w) { return days(w.turned) >= w.every; }
function at(place) { return wheels.find(function (w) { return w.place === place; }); }
function say(text) { el("msg").textContent = text; }
function write(place, text) { book.unshift(date(today) + " " + place + " " + text); }

function draw() {
  var find = el("find").value.trim().toLowerCase();
  var html = "<tr><th></th>";
  for (var n = 1; n <= 6; n++) html += "<th>" + n + "</th>";
  html += "</tr>";
  rows.forEach(function (r) {
    html += "<tr><th>" + r + "</th>";
    for (var n = 1; n <= 6; n++) {
      var w = at(r + n);
      if (!w) { html += "<td></td>"; continue; }
      var cls = "cell " + (isDue(w) ? "due" : "ok");
      if (w === sel) cls += " sel";
      if (find && w.name.toLowerCase().indexOf(find) >= 0) cls += " found";
      html += '<td><div class="' + cls + '" data-place="' + w.place + '"><div class="name">' + w.name +
        '</div><div class="small">' + days(w.made) + " days old</div></div></td>";
    }
    html += "</tr>";
  });
  el("shelves").innerHTML = html;
  el("day").textContent = date(today);
  var total = 0;
  wheels.forEach(function (w) { if (w.weight) total += w.weight; });
  el("sums").textContent = "To turn today: " + wheels.filter(isDue).length + " | Wheels: " + wheels.length + " | Together: " + kg(total);
  el("log").innerHTML = book.join("<br>") || "Nothing written yet.";
  el("empty").hidden = !!sel;
  el("wheel").hidden = !sel;
  if (!sel) return;
  el("wName").textContent = sel.place + " " + sel.name;
  el("wFacts").textContent = sel.milk + ", made " + date(sel.made);
  el("wTurned").textContent = "Turned " + date(sel.turned) + " (" + ago(sel.turned) + "), every " + sel.every + " days";
  el("wWashed").textContent = sel.washed ? "Washed " + date(sel.washed) + " (" + ago(sel.washed) + ")" : "Never washed";
  el("wWeight").textContent = kg(sel.weight);
}

function shownWeight() { return sel.weight ? kg(sel.weight).replace(" kg", "") : ""; }
function fill() {
  el("weight").value = shownWeight();
  el("note").value = sel.note;
  el("to").value = sel.place;
}
function pick(w) {
  if (sel && el("note").value !== sel.note) saveNote();
  if (sel && el("weight").value !== shownWeight()) saveWeight();
  sel = w;
  fill();
  draw();
}

function turn() { sel.turned = today; write(sel.place, "Turned"); say(sel.place + " turned."); draw(); }
function wash() { sel.washed = today; write(sel.place, "Washed"); say(sel.place + " washed."); draw(); }
function saveWeight() {
  var n = parseFloat(el("weight").value);
  if (!(n > 0)) { say("Weight not understood."); return; }
  sel.weight = n;
  write(sel.place, "Weight " + kg(n));
  say("Weight saved.");
  el("weight").value = shownWeight();
  draw();
}
function saveNote() {
  sel.note = el("note").value;
  write(sel.place, "Note: " + sel.note);
  say("Note saved.");
  draw();
}
function move() {
  var from = sel.place, to = el("to").value;
  if (to === from) { say("It is already there."); return; }
  wheels = wheels.filter(function (w) { return w.place !== to; });
  sel.place = to;
  write(from, "Moved to " + to);
  say(from + " moved to " + to + ".");
  draw();
}
function takeOut() {
  wheels.splice(wheels.indexOf(sel), 1);
  write(sel.place, "Taken out");
  say(sel.place + " taken out.");
  sel = null;
  draw();
}

rows.forEach(function (r) {
  for (var n = 1; n <= 6; n++) el("to").add(new Option(r + n));
});
el("shelves").onclick = function (e) {
  var c = e.target.closest(".cell");
  if (c) pick(at(c.dataset.place));
};
el("next").onclick = function () {
  today = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  say("");
  draw();
};
el("find").oninput = function () {
  draw();
  var n = document.querySelectorAll(".found").length;
  say(this.value.trim() ? (n ? n + " found." : "No wheel found.") : "");
};
el("turn").onclick = turn;
el("wash").onclick = wash;
el("saveWeight").onclick = saveWeight;
el("saveNote").onclick = saveNote;
el("move").onclick = move;
el("out").onclick = takeOut;
document.onkeydown = function (e) {
  if (!sel || e.ctrlKey || e.altKey || e.metaKey) return;
  var k = e.key.toLowerCase();
  if (k === "t") turn();
  if (k === "w") wash();
};
draw();
