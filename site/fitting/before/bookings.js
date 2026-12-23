// Prices per day. Bookings live in localStorage so the office can reload.
var PRICE = { 'Transit L2': 68, 'Transit L3': 79, 'Luton': 96, 'Vito': 59 }, KEY = 'rentwell-bookings', filter = 'all';
var START = [['R-1041', 'Fairclough Joinery', 'Transit L3', '2026-12-14', '2026-12-19', 'late'], ['R-1042', 'Amina Yusuf', 'Luton', '2026-12-18', '2026-12-20', 'late'], ['R-1043', 'Norbury School', 'Transit L2', '2026-12-20', '2026-12-24', 'out'], ['R-1044', 'P. Okonkwo', 'Vito', '2026-12-21', '2026-12-23', 'out'], ['R-1045', 'Hollis & Daughters Removals', 'Luton', '2026-12-21', '2026-12-28', 'out'], ['R-1046', 'Greenline Events', 'Transit L3', '2026-12-22', '2026-12-23', 'out'], ['R-1047', 'Tomás Reyes', 'Transit L2', '2026-12-27', '2026-12-29', 'booked'], ['R-1048', 'St Brigid Hospice Shop', 'Luton', '2027-01-04', '2027-01-05', 'booked'], ['R-1049', 'Fairclough Joinery', 'Transit L3', '2027-01-06', '2027-01-15', 'booked'], ['R-1036', 'Wren Bakery', 'Vito', '2026-12-08', '2026-12-10', 'back'], ['R-1037', 'Amina Yusuf', 'Transit L2', '2026-12-09', '2026-12-12', 'back'], ['R-1039', 'Greenline Events', 'Luton', '2026-12-11', '2026-12-13', 'back']];
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || START.map(function (r) { return { ref: r[0], customer: r[1], van: r[2], from: r[3], to: r[4], status: r[5] }; }); } catch (e) { return []; } }
var list = load(); function store() { localStorage.setItem(KEY, JSON.stringify(list)); }
function days(b) { return Math.max(1, Math.round((new Date(b.to) - new Date(b.from)) / 864e5)); }
function draw() {
  var q = document.getElementById('q').value.toLowerCase(), html = '', n = 0;
  list.forEach(function (b, i) { if (filter !== 'all' && b.status !== filter) return; if (q && (b.ref + b.customer + b.van).toLowerCase().indexOf(q) < 0) return; n++;
    html += '<tr><td><span class="pill ' + b.status + '"></span></td><td>' + b.ref + '</td><td>' + esc(b.customer) + '</td><td>' + b.van + '</td><td>' + b.from + '</td><td>' + b.to + '</td><td>£' + days(b) * PRICE[b.van] + '</td><td>' + (b.status === 'out' || b.status === 'late' ? '<button class="btn light" onclick="back(' + i + ')">Returned</button>' : '') + ' <button class="btn light" onclick="del(' + i + ')">x</button></td></tr>'; });
  document.getElementById('rows').innerHTML = html; document.getElementById('count').innerHTML = n + ' bookings';
}
function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function back(i) { list[i].status = 'back'; store(); draw(); }
function del(i) { if (confirm('Delete ' + list[i].ref + '?')) { list.splice(i, 1); store(); draw(); } }
function openNew() { document.getElementById('new').className = 'modal open'; } function closeNew() { document.getElementById('new').className = 'modal'; }
function save() { var c = document.getElementById('c').value, f = document.getElementById('f').value, t = document.getElementById('t').value; if (!c || !f || !t) { document.getElementById('msg').innerHTML = 'Fill in everything'; return; } if (t < f) { document.getElementById('msg').innerHTML = 'Wrong dates'; return; }
  var max = list.reduce(function (m, b) { return Math.max(m, +b.ref.slice(2)); }, 0); list.push({ ref: 'R-' + (max + 1), customer: c, van: document.getElementById('v').value, from: f, to: t, status: 'booked' }); store(); closeNew(); draw(); }
document.getElementById('q').oninput = draw; document.getElementById('tabs').onclick = function (e) { if (!e.target.dataset.f) return; filter = e.target.dataset.f; [].forEach.call(this.children, function (s) { s.className = s === e.target ? 'on' : ''; }); draw(); };
draw();
