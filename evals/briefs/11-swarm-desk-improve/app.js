function $(id) { return document.getElementById(id); }

function call(no, at, place, caller, phone, height, state, who, urgent) {
  return { no: no, at: at, place: place, caller: caller, phone: phone, height: height, state: state, who: who, urgent: !!urgent };
}

// state: 0 open, 1 on the way, 2 collected
var calls = [
  call(401, '2026-05-02T10:15', "Churchyard wall, St Anne's", 'Rev. Colin Udo', '07700 900112', 1.5, 2, 'Odile'),
  call(402, '2026-05-03T14:40', 'Bus shelter, Mill Lane', 'Bus depot office', '07700 900145', 2.2, 2, 'Marten'),
  call(403, '2026-05-05T08:05', 'Chimney, 14 Tanner Street', 'Josephine Kett', '07700 900178', 9, 2, 'Priya'),
  call(404, '2026-05-06T12:30', 'Goalpost, school field', 'Wexley Primary School', '07700 900201', 2.4, 2, 'Wanda'),
  call(405, '2026-05-08T17:55', 'Compost bin, allotment 31', 'The Ancient and Worshipful Society of Allotment Holders, Pigeon Fanciers and Sweet Pea Growers of Upper and Lower Thistlethwaite-under-Edge, c/o Bartholomea Featherstonehaugh-Cholmondeley', '07700 900233', 0.6, 1, 'Tom Hale'),
  call(406, '2026-05-09T11:10', 'Letterbox, The Old Forge', 'Dilys Prothero', '07700 900256', 1.1, 2, 'Odile'),
  call(407, '2026-05-10T16:25', 'Cherry tree, 3 Quay Rise', 'Hamid Rezai', '07700 900289', 4.5, 1, 'Marten'),
  call(408, '2026-05-11T09:50', 'Pub sign, The Drowned Rat (rear)', 'Bernie Stubbs', '07700 900301', 3.2, 0, 'anyone'),
  call(409, '2026-05-12T13:05', 'Hollow oak, Coldharbour Wood', 'Forest ranger', '07700 900334', null, 0, 'Priya'),
  call(410, '2026-05-12T18:45', 'Pram, 22 Larch Close', 'Tamsin Oyelaran', '07700 900367', 0.8, 0, 'Wanda', true),
  call(411, '2026-05-13T10:00', 'Traffic light, High Street crossing', 'County roads', '07700 900390', 3, 1, 'Tom Hale', true),
  call(412, '2026-05-13T15:35', 'Ice cream van, harbour car park', 'Gino Falcone', '07700 900412', 2.7, 0, 'anyone'),
  call(413, '2026-05-14T07:45', 'Gutter, town library', 'Night caretaker', '07700 900445', 6.5, 0, 'Odile'),
  call(414, '2026-05-14T09:20', "Washing line, 8 Fuller's Row", 'Maud Pettigrew', '07700 900478', 1.8, 0, 'anyone')
];
var nextNo = 415;
var sortKey = 'at';
var sortDir = -1;

function two(n) { return (n < 10 ? '0' : '') + n; }
function showNo(c) { return 'SW-0' + c.no; }
function showAt(c) { return c.at.slice(8, 10) + '.' + c.at.slice(5, 7) + '. ' + c.at.slice(11, 16); }
function showHeight(c) { return c.height === null ? '?' : c.height.toFixed(1) + ' m'; }
function showCaller(c) { return c.caller + (c.phone ? ', ' + c.phone : ''); }

function compare(a, b) {
  // urgent calls always stay on top
  if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
  var x = a[sortKey], y = b[sortKey];
  if (x === null) x = -1;
  if (y === null) y = -1;
  if (typeof x === 'string') { x = x.toLowerCase(); y = y.toLowerCase(); }
  return (x < y ? -1 : x > y ? 1 : 0) * sortDir;
}

function cell(tr, text, cls) {
  var td = document.createElement('td');
  td.textContent = text;
  if (cls) td.className = cls;
  tr.appendChild(td);
  return td;
}

function button(td, text, action) {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'act';
  b.textContent = text;
  b.onclick = action;
  td.appendChild(b);
}

function draw() {
  var find = new RegExp($('search').value.trim(), 'i');
  var show = $('show').value;
  var list = calls.filter(function (c) {
    return (show === '' || c.state === Number(show)) &&
      find.test([showNo(c), c.place, showCaller(c), c.who].join(' '));
  }).sort(compare);

  $('rows').innerHTML = '';
  list.forEach(function (c) {
    var tr = document.createElement('tr');
    cell(tr, showNo(c), 'dim');
    cell(tr, showAt(c), 'dim');
    cell(tr, (c.urgent ? '! ' : '') + c.place, c.urgent ? 'urgent' : '');
    cell(tr, showCaller(c));
    cell(tr, showHeight(c));
    var sq = document.createElement('span');
    sq.className = 'sq s' + c.state;
    sq.onclick = function () { c.state = (c.state + 1) % 3; draw(); };
    cell(tr, '').appendChild(sq);
    cell(tr, c.who);
    var td = cell(tr, '');
    button(td, c.urgent ? 'Not urgent' : 'Urgent', function () { c.urgent = !c.urgent; draw(); });
    button(td, 'Del', function () { calls.splice(calls.indexOf(c), 1); draw(); });
    $('rows').appendChild(tr);
  });

  var open = calls.filter(function (c) { return c.state === 0; }).length;
  $('count').textContent = list.length + ' of ' + calls.length + ' calls, ' + open + ' open';

  heads.forEach(function (th) {
    th.textContent = th.dataset.label + (th.dataset.key === sortKey ? (sortDir === 1 ? ' ▲' : ' ▼') : '');
  });
}

var heads = Array.prototype.slice.call(document.querySelectorAll('th[data-key]'));
heads.forEach(function (th) {
  th.dataset.label = th.textContent;
  th.onclick = function () {
    if (sortKey === th.dataset.key) sortDir = -sortDir;
    else { sortKey = th.dataset.key; sortDir = 1; }
    draw();
  };
});

$('form').onsubmit = function (e) {
  e.preventDefault();
  var place = $('place').value.trim(), caller = $('caller').value.trim(), height = $('height').value.trim();
  if (place && caller) {
    var d = new Date();
    var at = d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + 'T' + two(d.getHours()) + ':' + two(d.getMinutes());
    calls.push(call(nextNo++, at, place, caller, $('phone').value.trim(), height === '' ? null : parseFloat(height), 0, $('who').value));
    $('search').value = '';
    $('show').value = '';
    draw();
  }
  $('form').reset();
  $('place').focus();
};

$('search').oninput = draw;
$('show').onchange = draw;
$('search').onkeydown = function (e) {
  if (e.key === 'Escape') { $('search').value = ''; draw(); }
};
document.addEventListener('keydown', function (e) {
  if (e.key === 'F2') { e.preventDefault(); $('place').focus(); }
});

draw();
