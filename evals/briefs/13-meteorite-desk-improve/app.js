// Meteorite post. The finds of the day come in here, the night export takes them out again.
var STAGES = ['Arrived', 'Weighed', 'Sawn', 'Judged', 'Sent back'];
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var FIELDS = ['finder', 'place', 'found', 'grams', 'magnet', 'verdict', 'promised'];

function find(no, finder, place, found, grams, magnet, verdict, stage, promised, notes) {
  return { no: no, finder: finder, place: place, found: found, grams: grams, magnet: magnet,
    verdict: verdict, stage: stage, promised: promised, notes: notes };
}

var finds = [
  find('M-403', 'Ines Falk', 'gravel pit, Nussdorf', '2026-09-02', 412.5, 'strong', 'slag', 'Sent back', '2026-11-20', [['18 Nov 10:20', 'Sent back with the card.'], ['9 Nov 15:41', 'Bubbles inside, furnace slag.']]),
  find('M-404', 'Tomasz Wrona', 'field path near Lubin', '2026-09-11', 86, 'weak', 'basalt', 'Sent back', '2026-11-27', [['24 Nov 09:05', 'Sent back with the card.']]),
  find('M-405', 'Greta Lindqvist', 'lake shore, Rättvik', '2026-08-29', 1250, 'strong', 'iron ore', 'Judged', '2026-12-08', [['3 Dec 11:30', 'Red streak on the tile, haematite.']]),
  find('M-406', 'Paul Achterberg', 'heath behind the camp site', '2026-10-01', 37.2, 'strong', 'meteorite', 'Judged', '2027-02-26', [['10 Dec 16:12', 'Metal grains and chondrules. University wants a slice.']]),
  find('M-407', 'Wilma Okonkwo', 'roof gutter, Aldgate Lane 4', '2026-10-04', 9, 'strong', 'open', 'Sawn', '2026-11-30', [['26 Nov 14:00', 'Finder asks when it comes back.']]),
  find('M-408', 'Lorenzo Bassi', 'Monte Grappa, scree', '2026-07-19', 3120, 'none', 'open', 'Sawn', '2027-02-19', []),
  find('M-409', 'School class 5b, Tarnby', 'school yard', '2026-10-12', 154, 'weak', 'open', 'Sawn', '2027-02-12', [['2 Dec 08:50', 'Write the answer so that children can read it.']]),
  find('M-410', 'Yusuf Demirel', 'ploughed field, Kaman', '2026-10-15', 640, 'strong', 'open', 'Weighed', '2027-03-05', []),
  find('M-411', 'Freiherr Maximilian-Alexander von und zu Hohenstein-Waldenburg-Schillingsberg, for the Natural History Society of Upper Franconia', 'castle moat, drained in autumn', '2026-10-18', 2085, 'weak', 'open', 'Weighed', '2027-03-05', [['4 Dec 13:33', 'Wants the bag back too.']]),
  find('M-412', 'Oona Kettunen', 'ice of lake Saimaa', '2026-11-30', null, 'not tested', 'open', 'Arrived', '2027-03-19', [['14 Dec 09:10', 'Arrived wet, drying before weighing.']]),
  find('M-413', 'Dirk van Aalst', 'beach at Cadzand', '2026-10-25', 71.8, 'none', 'open', 'Weighed', '2027-03-12', []),
  find('M-414', 'Marisol Quispe', 'dry river bed, Nazca road', '2026-06-08', 518, 'strong', 'open', 'Weighed', '2027-03-12', [['11 Dec 10:44', 'Dark crust on one side only.']]),
  find('M-415', 'Hamish Orr', 'peat cutting, Lewis', '2026-11-02', 22.4, 'weak', 'open', 'Arrived', '2027-03-26', []),
  find('M-416', 'Jana Novotná', 'forest road, Třeboň', '2026-11-06', 305, 'not tested', 'open', 'Arrived', '2027-03-26', []),
  find('M-417', 'Ines Falk', 'gravel pit, Nussdorf', '2026-11-09', 198.6, 'strong', 'open', 'Arrived', '2027-04-02', [['16 Dec 12:01', 'Second one from the same pit, see M-403.']]),
  find('M-418', 'Bertil Aas', 'glacier edge, Jostedal', '2026-09-21', 47, 'strong', 'open', 'Arrived', '2027-04-02', [['17 Dec 09:26', 'Photo of the place is in the letter.']])
];

var shown = [];
var cur = 0;
var sortKey = 'no';
var sortDown = true;

function el(id) { return document.getElementById(id); }

function day(iso) {
  if (!iso) return '-';
  var p = iso.split('-');
  return Number(p[2]) + ' ' + MONTHS[p[1] - 1] + ' ' + p[0];
}

function stamp() {
  var d = new Date();
  return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' +
    String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function draw() {
  var stage = el('stage').value;
  var q = el('q').value.trim().toLowerCase();
  shown = finds.filter(function (f) {
    return (!stage || f.stage === stage) &&
      (f.no + ' ' + f.finder + ' ' + f.place).toLowerCase().indexOf(q) > -1;
  });
  shown.sort(function (a, b) {
    var r = String(a[sortKey]).localeCompare(String(b[sortKey]));
    return sortDown ? -r : r;
  });
  ['no', 'finder', 'grams'].forEach(function (k) {
    el('h-' + k).setAttribute('aria-sort', k !== sortKey ? 'none' : sortDown ? 'descending' : 'ascending');
  });

  var today = new Date().toLocaleDateString('sv');
  var total = 0;
  el('rows').innerHTML = '';
  shown.forEach(function (f, i) {
    var tr = document.createElement('tr');
    if (i === cur) tr.className = 'on';
    tr.onclick = function () { pick(i); };
    [f.no, f.finder, f.place, f.grams === null ? '-' : f.grams.toLocaleString('en-GB'), f.stage, day(f.promised)].forEach(function (t) {
      tr.insertCell().textContent = t;
    });
    if (f.promised && f.promised < today && f.stage !== 'Sent back') tr.cells[5].className = 'late';
    el('rows').appendChild(tr);
    total += f.grams;
  });
  if (!shown.length) el('rows').innerHTML = '<tr><td colspan="6">No finds.</td></tr>';
  el('sum').textContent = shown.length + (shown.length === 1 ? ' find, ' : ' finds, ') + total.toLocaleString('en-GB') + ' g together';
}

function sortBy(key) {
  sortDown = key === sortKey ? !sortDown : false;
  sortKey = key;
  draw();
}

function pick(i) {
  var f = shown[i];
  cur = i;
  FIELDS.forEach(function (k) { el('f-' + k).value = f[k] === null ? '' : f[k]; });
  el('note').value = '';
  el('msg').textContent = '';
  record(f);
  draw();
}

function record(f) {
  el('head').textContent = f.no + ' ' + f.finder;
  el('now').textContent = '' + f.stage;
  el('notes').innerHTML = f.notes.map(function (n) { return '<li>' + n[0] + ' - ' + n[1] + '</li>'; }).join('');
}

function save() {
  var f = shown[cur];
  FIELDS.forEach(function (k) { f[k] = el('f-' + k).value.trim(); });
  f.grams = f.grams === '' ? null : Number(f.grams);
  record(f);
  draw();
  el('msg').textContent = 'Saved.';
}

function move() {
  var f = shown[cur];
  f.stage = STAGES[STAGES.indexOf(f.stage) + 1];
  f.notes.unshift([stamp(), 'Moved to ' + f.stage + '.']);
  el('msg').textContent = '';
  record(f);
  draw();
}

function addNote() {
  var text = el('note').value.trim();
  if (!text) return;
  var f = shown[cur];
  f.notes.unshift([stamp(), text]);
  record(f);
  el('note').value = '';
  el('note').focus();
}

document.addEventListener('keydown', function (e) {
  if (e.key === '/') { e.preventDefault(); el('q').focus(); }
  if (e.altKey && e.code === 'KeyS') { e.preventDefault(); save(); }
});

STAGES.forEach(function (s) { el('stage').add(new Option(s, s)); });
draw();
pick(0);
