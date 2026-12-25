var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
var WEEKS = 4;
var week = 0, limit = 1200, undos = [], shown = [], noteBird = null;
function $(id) { return document.getElementById(id); }
function blank() { return [null, null, null, null, null, null, null]; }
function bird(name, species, lo, hi, weight, food, note) {
  return { name: name, species: species, lo: lo, hi: hi, weight: weight, note: note || '',
    food: [food || blank(), blank(), blank(), blank()] };
}
var birds = [
  bird('Bess', "Harris's hawk", 880, 940, 915, [120, 120, 110, 120, 120, 130, null]),
  bird('Old Tom', 'Barn owl', 290, 330, 342, [50, 50, 40, 50, 50, 60, null], 'Left foot swollen, look every morning.'),
  bird('Wilhelmina Featherstonehaugh-Cholmondeley of the Upper Mews (on loan from Castle Drumnadrochit)', 'Peregrine falcon', 900, 980, 960, [110, 110, 0, 150, 110, 110, 110]),
  bird('Gunnar', 'Goshawk', 760, 820, 748, [130, 130, 140, 140, 130, 130, null]),
  bird('Pip', 'Kestrel', 190, 215, 204, [30, 30, 27.5, 30, 30, 32.5, 30]),
  bird('Duchess', 'Eagle owl', 1900, 2150, null, [250, 0, 250, 250, 250, 250, null]),
  bird('Sirocco', 'Lanner falcon', 560, 610, 588, [90, 90, 90, 90, 90, 90, null]),
  bird('Nib', 'Little owl', 150, 175, 171, [25, 25, 25, 25, 25, 25, 25]),
  bird('Boadicea', 'Golden eagle', 3900, 4300, 4420, [350, 350, 300, 400, 350, 380, null], 'Too heavy since the frost. No rabbit.')
];

function num(s) {
  s = s.trim();
  if (s === '') return null;
  var n = parseFloat(s);
  return isNaN(n) || n < 0 ? undefined : n;
}
function show(v) { return v === null ? '' : String(v); }
function sum(list) {
  return Math.round(list.reduce(function (a, b) { return a + (b || 0); }, 0) * 10) / 10;
}
function state(b) {
  if (b.weight > b.hi) return 'heavy';
  if (b.weight < b.lo) return 'light';
  return 'ready';
}
function cell(r, c, v) {
  return '<td><input data-r="' + r + '" data-c="' + c + '" inputmode="decimal" value="' + show(v) + '"></td>';
}

function draw() {
  var first = 23 + week * 7, q = $('find').value.trim().toLowerCase();
  $('week').textContent = 'Week of ' + first + ' March 2026';
  $('head').innerHTML = '<tr><th>Bird</th><th>Species</th><th>Flying weight</th><th>Weight today</th><th>Fly</th>' +
    DAYS.map(function (d, i) { return '<th>' + d + ' ' + (first + i) + '</th>'; }).join('') +
    '<th>Week</th><th>Note</th><th>Strike off</th></tr>';
  shown = birds.filter(function (b) { return (b.name + ' ' + b.species).toLowerCase().indexOf(q) > -1; });
  $('rows').innerHTML = shown.map(function (b, r) {
    return '<tr><th scope="row">' + b.name + '</th><td>' + b.species + '</td><td>' + b.lo + ' - ' + b.hi + '</td>' +
      cell(r, 'w', b.weight) + '<td><span class="sq ' + state(b) + '"></span></td>' +
      b.food[week].map(function (v, i) { return cell(r, i, v); }).join('') +
      '<td class="num">' + sum(b.food[week]) + '</td>' +
      '<td><button data-note="' + r + '">' + (b.note ? 'note *' : 'note') + '</button></td>' +
      '<td><button data-off="' + r + '">strike off</button></td></tr>';
  }).join('');
  var days = DAYS.map(function (d, i) { return sum(shown.map(function (b) { return b.food[week][i]; })); });
  $('foot').innerHTML = '<tr><th colspan="5">Day total (g)</th>' + days.map(function (t) {
    return '<td class="num">' + t + (t > limit ? '<span class="o">OVER by ' + sum([t, -limit]) + ' g</span>' : '') + '</td>';
  }).join('') + '<td class="num">' + sum(days) + '</td><td></td><td></td></tr>';
  var over = DAYS.filter(function (d, i) { return days[i] > limit; });
  $('over').textContent = over.length ? 'Over the thaw limit: ' + over.join(', ') + '.' : '';
  var n = { ready: 0, heavy: 0, light: 0 };
  birds.forEach(function (b) { n[state(b)]++; });
  $('count').textContent = 'Ready to fly: ' + n.ready + ' | Too heavy: ' + n.heavy + ' | Too light: ' + n.light;
  $('limit').value = limit;
  if (!$('log').hidden) $('log').value = logText();
}
function logText() {
  return birds.map(function (b) {
    return [b.name].concat(b.food[week].map(show), sum(b.food[week])).join(';');
  }).join('\n');
}

// true when the cell holds a good value
function save(el) {
  if (el.value === el.defaultValue) return true;
  var n = num(el.value), r = +el.dataset.r, c = el.dataset.c, b = birds[r];
  if (n === undefined) {
    el.value = el.defaultValue;
    alert('That is not a number.');
    return false;
  }
  el.defaultValue = el.value;
  undos.push({ week: week, r: r, c: c, old: c === 'w' ? b.weight : b.food[week][c] });
  put(b, week, c, n);
  draw();
  return true;
}
function put(b, w, c, v) {
  if (c === 'w') b.weight = v;
  else b.food[w][c] = v;
}
function undo() {
  var u = undos.pop();
  if (!u) return alert('Nothing to undo.');
  if (u.c !== 'w') week = u.week;
  put(birds[u.r], u.week, u.c, u.old);
  draw();
}
function go(r, c) {
  var el = document.querySelector('[data-r="' + r + '"][data-c="' + c + '"]');
  if (el) { el.focus(); el.select(); }
}
function openNote(b) {
  noteBird = b;
  $('noteFor').textContent = 'Note for ' + b.name;
  $('note').value = b.note;
  $('back').hidden = false;
}
function closeNote() { $('back').hidden = true; }

$('rows').addEventListener('change', function (e) { save(e.target); });
$('rows').addEventListener('click', function (e) {
  var d = e.target.dataset, b;
  if (d.note) openNote(shown[d.note]);
  if (d.off) {
    b = shown[d.off];
    if (!confirm('Strike off ' + b.name + '? This cannot be undone.')) return;
    birds.splice(birds.indexOf(b), 1);
    draw();
    go(Math.min(d.off, shown.length - 1), 'w');
  }
});
document.addEventListener('keydown', function (e) {
  var el = e.target, inCell = el.dataset && el.dataset.c !== undefined;
  if (e.altKey && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (!inCell || save(el)) undo();
  } else if (e.key === '/' && (inCell || !el.matches('input, textarea'))) {
    e.preventDefault();
    $('find').focus();
  } else if (e.key === 'F2' && inCell) {
    e.preventDefault();
    openNote(shown[el.dataset.r]);
  } else if (inCell && (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    var r = +el.dataset.r + (e.key === 'ArrowUp' ? -1 : 1);
    if (save(el)) go(Math.max(0, Math.min(r, shown.length - 1)), el.dataset.c);
  }
});
$('noteSave').onclick = function () { noteBird.note = $('note').value.trim(); closeNote(); draw(); };
$('noteCancel').onclick = closeNote;
$('back').onclick = function (e) { if (e.target === this) closeNote(); };
$('find').oninput = draw;
$('limit').onchange = function () {
  var n = num(this.value);
  if (n === undefined || n === null) alert('That is not a number.');
  else limit = n;
  draw();
};
$('prev').onclick = function () { if (week === 0) return alert('This is the first week.'); week--; draw(); };
$('next').onclick = function () { if (week === WEEKS - 1) return alert('This is the last week.'); week++; draw(); };
$('carry').onclick = function () {
  if (week === 0) return alert('There is no week before this one.');
  var used = birds.some(function (b) { return b.food[week].some(function (v) { return v !== null; }); });
  if (used && !confirm('Overwrite what is already in this week?')) return;
  birds.forEach(function (b) { b.food[week] = b.food[week - 1]; });
  draw();
};
$('undo').onclick = undo;
$('text').onclick = function () { $('log').hidden = false; $('log').value = logText(); };
$('add').onsubmit = function (e) {
  e.preventDefault();
  var name = $('aName').value.trim(), lo = num($('aLo').value), hi = num($('aHi').value);
  if (!name) return alert('Give the bird a name.');
  if (!lo || !hi || lo >= hi) return alert('Flying weight needs two numbers, the lower one first.');
  birds.push(bird(name, $('aSpecies').value.trim(), lo, hi, null));
  this.reset();
  draw();
};
draw();
