const $ = id => document.getElementById(id);

const jars = [
  [1, 'Madder extract', 'A1', 640],
  [2, 'Weld extract', 'A2', 85],
  [3, 'Indigo, natural, ground', 'A3', 1200],
  [4, 'Cochineal, whole silver-grey insects from Lanzarote, second sieving, only for the crimson borders of the hunting tapestries', 'A4', 310.5],
  [5, 'Walnut hull', 'B1', 2150],
  [6, 'Logwood chips, fine', 'B2', 45],
  [7, 'Brazilwood', 'B3', 9.5],
  [8, 'Cutch', 'B4', 720],
  [9, 'Lac, seedless', 'C1', null],
  [10, 'Dyer\'s broom', 'C2', 132],
  [11, 'Osage orange', 'C3', 98.4],
  [12, 'Oak gall', 'C4', 505],
  [13, 'Alum', 'D1', 5400],
  [14, 'Iron sulphate', 'D2', 60]
].map(([no, name, shelf, g]) => ({ no, name, shelf, g }));

let log = [
  'Bath 7 · 2400 g wool · Weld extract 2 % = 48.0 g, Indigo, natural, ground 0.5 % = 12.0 g',
  'Filled up · Alum · 5000.0 g · lot AL-2207',
  'Bath 6 · 800 g wool · Madder extract 4 % = 32.0 g'
].map(text => ({ text }));

let bath = [];
let bathNo = 8;
let wool = 1000;
let sortKey = 'no', sortDir = 1;
let last = null;
let filling = null;

const num = s => parseFloat(s);
const grams = g => g === null ? '?' : g.toFixed(1) + ' g';
const need = line => wool * line.pct / 100;
const isShort = line => line.jar.g !== null && need(line) > line.jar.g;

function say(text) {
  $('msg').textContent = text;
  setTimeout(() => { $('msg').textContent = ''; }, 2500);
}

function compare(a, b) {
  if (sortKey === 'no') return (a.no - b.no) * sortDir;
  return String(a[sortKey]).localeCompare(String(b[sortKey])) * sortDir;
}

function renderJars() {
  const q = $('find').value.trim().toLowerCase();
  const list = jars.filter(j => (j.name + ' ' + j.shelf).toLowerCase().includes(q)).sort(compare);
  $('jars').innerHTML = list.map((j, i) => `<tr data-no="${j.no}">
    <td class="num">${j.no}</td><td>${j.name}</td><td>${j.shelf}</td><td class="num">${grams(j.g)}</td>
    <td><button type="button" class="fill" data-i="${i}" aria-label="Fill up ${j.name}">Fill up</button></td></tr>`).join('')
    || '<tr><td colspan="5">No jar found.</td></tr>';
}

function renderBath() {
  $('bathno').textContent = bathNo;
  $('bath').innerHTML = bath.map((l, i) => `<tr class="${isShort(l) ? 'short' : ''}">
    <td>${l.jar.name}</td>
    <td><input class="pct" data-i="${i}" value="${l.pct}" autocomplete="off" aria-label="Per cent ${l.jar.name}"> %</td>
    <td class="num">${grams(need(l))}</td>
    <td><button type="button" class="out" data-i="${i}" aria-label="Take out ${l.jar.name}">x</button></td></tr>`).join('')
    || '<tr><td colspan="4">Nothing in the bath yet.</td></tr>';
  $('sumpct').textContent = +bath.reduce((s, l) => s + l.pct, 0).toFixed(2) + ' %';
  $('sumg').textContent = grams(bath.reduce((s, l) => s + need(l), 0));
}

function renderLog() {
  $('log').innerHTML = log.map(e => `<li>${e.text}</li>`).join('');
}

function render() { renderJars(); renderBath(); renderLog(); }

function addJar(no) {
  const jar = jars.find(j => j.no === no);
  if (bath.some(l => l.jar === jar)) return say('Already in the bath.');
  bath.push({ jar, pct: 1 });
  renderBath();
}

function weighOut() {
  if (!bath.length) return say('The bath is empty.');
  if (bath.some(isShort)) return say('Not enough in a jar. Nothing was weighed out.');
  const entry = { text: `Bath ${bathNo} · ${wool} g wool · ` + bath.map(l => `${l.jar.name} ${l.pct} % = ${grams(need(l))}`).join(', ') };
  last = { entry, before: jars.map(j => j.g) };
  bath.forEach(l => { l.jar.g -= need(l); });
  log.unshift(entry);
  say(`Weighed out. Bath ${bathNo} is in the log.`);
  bath = [];
  bathNo++;
  render();
}

function undoLast() {
  if (!last) return say('Nothing to undo.');
  jars.forEach((j, i) => { j.g = last.before[i]; });
  log = log.filter(e => e !== last.entry);
  last = null;
  bathNo--;
  say(`Bath ${bathNo} taken back.`);
  render();
}

$('find').addEventListener('input', renderJars);

document.querySelector('thead').addEventListener('click', e => {
  const key = e.target.dataset.key;
  if (!key) return;
  sortDir = key === sortKey ? -sortDir : 1;
  sortKey = key;
  document.querySelectorAll('th[aria-sort]').forEach(th => th.removeAttribute('aria-sort'));
  e.target.parentNode.setAttribute('aria-sort', sortDir === 1 ? 'ascending' : 'descending');
  renderJars();
});

$('jars').addEventListener('click', e => {
  if (e.target.className === 'fill') {
    filling = jars[e.target.dataset.i];
    $('fill').reset();
    $('err').textContent = '';
    $('dlgname').textContent = 'Fill up: ' + filling.name;
    return $('dlg').showModal();
  }
  const row = e.target.closest('tr[data-no]');
  if (row) addJar(+row.dataset.no);
});

$('cancel').addEventListener('click', () => $('dlg').close());

$('fill').addEventListener('submit', e => {
  e.preventDefault();
  const g = num($('amount').value);
  if (!(g > 0)) {
    $('err').textContent = 'Please type the grams as a number above 0.';
    return $('amount').focus();
  }
  filling.g += g;
  const lot = $('lot').value.trim();
  log.unshift({ text: `Filled up · ${filling.name} · ${grams(g)}` + (lot ? ` · lot ${lot}` : '') });
  $('dlg').close();
  render();
  say('Jar filled up.');
  document.querySelector(`tr[data-no="${filling.no}"] .fill`)?.focus();
});

$('wool').addEventListener('change', () => {
  const g = num($('wool').value);
  if (g > 0) wool = g; else say('Please type a number above 0.');
  $('wool').value = wool;
  renderBath();
});

$('bath').addEventListener('change', e => {
  const p = num(e.target.value);
  if (p > 0 && p <= 100) bath[e.target.dataset.i].pct = p; else say('Please type a per cent above 0, up to 100.');
  renderBath();
});

$('bath').addEventListener('click', e => {
  if (e.target.className !== 'out') return;
  bath.splice(e.target.dataset.i, 1);
  renderBath();
  $('weigh').focus();
});

$('weigh').addEventListener('click', weighOut);
$('undo').addEventListener('click', undoLast);
$('empty').addEventListener('click', () => {
  if (bath.length && confirm('Empty the bath?')) { bath = []; renderBath(); }
});

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (['find', 'wool'].includes(e.target.id) || e.target.className === 'pct') return;
  const key = e.key.toLowerCase();
  if (key === 'w') weighOut();
  if (key === 'u') undoLast();
  if (key === '/') { e.preventDefault(); $('find').focus(); }
});

render();
