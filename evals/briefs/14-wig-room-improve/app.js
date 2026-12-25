var list = [
  { id: 1, time: '16:40', chair: 1, singer: 'Ottilie Brandvold', role: 'First Lady', wig: 'W-031', min: 30, state: 'done', note: '' },
  { id: 2, time: '16:40', chair: 3, singer: 'Imre Szalontai', role: 'First Priest', wig: 'W-207', min: 25, state: 'done', note: 'Lace is loose behind the left ear.' },
  { id: 3, time: '16:45', chair: 2, singer: 'Ruben Achterberg', role: 'Monostatos', wig: 'W-112', min: 45, state: 'done', note: '' },
  { id: 4, time: '17:05', chair: 3, singer: 'Maximiliane-Theodora von Hohenfels-Wartenberg zu Oberkirchschlag', role: 'Queen of the Night', wig: 'W-001', min: 50, state: 'in chair', note: 'Crown goes on last, four long pins.' },
  { id: 5, time: '17:10', chair: 1, singer: 'Dilys Penhallow', role: 'Second Lady', wig: 'W-032', min: 35, state: 'in chair', note: '' },
  { id: 6, time: '17:30', chair: 2, singer: 'Caspar Nightingale', role: 'Second Armed Man (understudy)', wig: 'W-218', state: 'waiting', note: 'Never worn this one. Ask how long.' },
  { id: 7, time: '17:50', chair: 1, singer: 'Marguerite Oyelaran', role: 'Third Lady', wig: 'W-033', min: 45, state: 'waiting', note: '' },
  { id: 8, time: '17:55', chair: 3, singer: 'Tobias Ferrante', role: 'Tamino', wig: 'W-010', min: 30, state: 'waiting', note: 'Allergic to spirit gum, use the water-based one.' },
  { id: 9, time: '18:00', chair: 2, singer: 'Bohdan Lysenko', role: 'Sarastro', wig: 'W-004', min: 50, state: 'waiting', note: 'Beard first, then wig.' },
  { id: 10, time: '18:25', chair: 3, singer: 'Yuki Tanabe-Holm', role: 'Pamina', wig: 'W-011', min: 30, state: 'waiting', note: '' },
  { id: 11, time: '18:35', chair: 1, singer: 'Alasdair Quill', role: 'Papageno', wig: 'W-020', min: 25, state: 'waiting', note: 'Feathers are in the blue tin.' },
  { id: 12, time: '18:50', chair: 2, singer: 'Pilar Etxeberria', role: 'Papagena, old woman', wig: 'W-021', min: 20, state: 'waiting', note: '' },
  { id: 13, time: '18:55', chair: 3, singer: 'Finn Abernethy', role: 'First Boy', wig: 'W-301', min: 20, state: 'waiting', note: '' },
  { id: 14, time: '19:00', chair: 1, singer: 'Lotte Wijnants', role: 'Second Boy', wig: 'W-302', min: 15, state: 'waiting', note: 'Mother waits at the stage door.' }
];
var sel = null;
var last = null;
var nextId = 15;

function el(id) { return document.getElementById(id); }
function two(n) { return (n < 10 ? '0' : '') + n; }
function find(id) { return list.find(function (x) { return x.id === id; }); }
function say(text) { el('msg').textContent = text; }

function move(time, by) {
  var p = time.split(':');
  return p[0] + ':' + two(Number(p[1]) + by);
}

function until(x) {
  var p = x.time.split(':');
  var m = Number(p[0]) * 60 + Number(p[1]) + x.min;
  return two(Math.floor(m / 60) % 24) + ':' + two(m % 60);
}

function shown() {
  var q = el('q').value.trim().toLowerCase();
  var c = el('chair').value;
  return list.filter(function (x) {
    if (c && String(x.chair) !== c) return false;
    if (el('hide').checked && x.state === 'done') return false;
    return (x.singer + ' ' + x.role + ' ' + x.wig).toLowerCase().indexOf(q) !== -1;
  });
}

function buttons(x, i) {
  var b = '';
  if (x.state === 'waiting') {
    b += '<button class="btn" data-do="start">Start</button> ' +
      '<button class="btn" data-do="less">-5</button> ' +
      '<button class="btn" data-do="more">+5</button> ';
  }
  if (x.state === 'in chair') b += '<button class="btn" data-do="done">Done</button> ';
  if (x.state === 'done') b += '<button class="btn" data-do="back">Back</button> ';
  return b + '<button class="btn" data-do="remove" data-i="' + i + '">&times;</button>';
}

function drawRows() {
  var rows = shown();
  var html = '';
  rows.forEach(function (x, i) {
    var cls = x.state.replace(' ', '') + (x.id === sel ? ' sel' : '');
    html += '<tr class="' + cls + '" data-id="' + x.id + '">' +
      '<td>' + x.time + '</td><td>' + x.chair + '</td><td>' + x.singer + '</td><td>' + x.role + '</td>' +
      '<td>' + (x.min || '-') + '</td><td>' + x.state + '</td><td>' + buttons(x, i) + '</td></tr>';
  });
  el('rows').innerHTML = html || '<tr><td colspan="7">Nobody found.</td></tr>';
}

function drawPanel() {
  var x = find(sel);
  if (!x) {
    el('panel').innerHTML = '<p>Click a singer to see the wig and the note.</p>';
    return;
  }
  el('panel').innerHTML = '<h2>' + x.singer + '</h2><dl>' +
    '<dt>Role</dt><dd>' + (x.role || '-') + '</dd><dt>Wig</dt><dd>' + (x.wig || '-') + '</dd>' +
    '<dt>In the chair until</dt><dd>' + until(x) + '</dd></dl>' +
    '<label for="note">Note</label><textarea id="note"></textarea>' +
    '<button class="btn" id="save">Save note</button>';
  el('note').value = x.note;
  el('save').onclick = function () {
    x.note = el('note').value;
    say('Note saved.');
  };
}

function draw() {
  list.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : a.chair - b.chair; });
  drawRows();
  drawPanel();
  var n = { waiting: 0, 'in chair': 0, done: 0 };
  var mins = 0;
  var door = [];
  list.forEach(function (x) {
    n[x.state]++;
    if (x.state === 'done') return;
    mins += x.min || 0;
    door.push(x.time + ' | Chair ' + x.chair + ' | ' + x.singer + ' | ' + (x.role || '-'));
  });
  el('sum').textContent = n.waiting + ' waiting, ' + n['in chair'] + ' in the chair, ' + n.done +
    ' done, ' + mins + ' minutes still to do';
  el('door').textContent = door.join('\n');
}

function start(x) {
  var other = list.find(function (y) { return y.chair === x.chair && y.state === 'in chair'; });
  if (other) {
    say('Chair ' + x.chair + ' is taken by ' + other.singer + '.');
    return;
  }
  x.state = 'in chair';
  say(x.singer + ' is in chair ' + x.chair + '.');
}

function remove(i) {
  last = list.splice(i, 1)[0];
  if (last.id === sel) sel = null;
  el('undo').disabled = false;
  say(last.singer + ' removed.');
}

function undo() {
  if (!last) return;
  list.push(last);
  say(last.singer + ' is back in the plan.');
  draw();
}

el('rows').onclick = function (e) {
  var tr = e.target.closest('tr');
  var x = find(Number(tr.dataset.id));
  var b = e.target.closest('button');
  if (!x) return;
  if (!b) {
    sel = x.id;
  } else if (b.dataset.do === 'start') {
    start(x);
  } else if (b.dataset.do === 'done') {
    x.state = 'done';
    say(x.singer + ' is done.');
  } else if (b.dataset.do === 'back') {
    x.state = 'waiting';
    say(x.singer + ' is waiting again.');
  } else if (b.dataset.do === 'remove') {
    remove(Number(b.dataset.i));
  } else {
    x.time = move(x.time, b.dataset.do === 'more' ? 5 : -5);
    say(x.singer + ' now at ' + x.time + '.');
  }
  draw();
};

function openAdd() {
  el('form').reset();
  el('err').textContent = '';
  el('dlg').showModal();
}

el('form').onsubmit = function (e) {
  e.preventDefault();
  var t = el('f-time').value.trim();
  if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)) {
    el('form').reset();
    el('err').textContent = 'The time must look like 17:35.';
    return;
  }
  var x = {
    id: nextId++, time: t.length < 5 ? '0' + t : t, chair: Number(el('f-chair').value),
    singer: el('f-singer').value.trim(), role: el('f-role').value.trim(), wig: el('f-wig').value.trim(),
    min: Number(el('f-min').value) || undefined, state: 'waiting', note: ''
  };
  list.push(x);
  el('dlg').close();
  say(x.singer + ' added at ' + x.time + '.');
  draw();
};

el('cancel').onclick = function () { el('dlg').close(); };
el('add').onclick = openAdd;
el('undo').onclick = undo;
el('q').oninput = draw;
el('chair').onchange = draw;
el('hide').onchange = draw;

document.onkeydown = function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey || el('dlg').open) return;
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'n') { e.preventDefault(); openAdd(); }
  if (e.key === '/') { e.preventDefault(); el('q').focus(); }
  if (e.key === 'u') { e.preventDefault(); undo(); }
};

draw();
