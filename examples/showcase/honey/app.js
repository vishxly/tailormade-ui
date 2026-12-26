// The form, the price and the note. The rules themselves are in rules.js.
const $ = id => document.getElementById(id);
const form = $('form'), frames = $('frames'), nameBox = $('name'), pail = $('pail'), rack = $('rack');
const PHONE = '01632 960418', KEEP = 'honey-house-note';
const now = asIso(new Date());
const steps = form.querySelectorAll('[data-step]');
const still = matchMedia('(prefers-reduced-motion: reduce)');

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/* ---------- draw the box of frames and the season ---------- */

const rails = [...document.querySelectorAll('.rail')];
const bars = Array.from({ length: RULES.most }, () => el('i'));
bars.forEach((b, i) => rails[Math.floor(i * rails.length / RULES.most)].append(b));
bars[RULES.fewest - 1].dataset.n = RULES.fewest;

const byMonth = [...new Set(SEASON.map(d => d.slice(0, 7)))];
for (const m of byMonth) {
  const label = MONTHS[+m.slice(5) - 1];
  const tab = el('button', { type: 'button', textContent: label });
  tab.dataset.m = m;
  tab.onclick = () => showMonth(m);
  $('tabs').append(tab);

  const grid = el('div', { className: 'grid' }, ...RULES.weekdays.map(w => {
    const h = el('span', { className: 'wd', textContent: DAYS[w].slice(0, 3) }); h.setAttribute('aria-hidden', 'true'); return h;
  }));
  for (const iso of SEASON.filter(d => d.startsWith(m))) {
    const radio = el('input', { type: 'radio', name: 'day', value: iso });
    const cell = el('label', {}, radio, el('span', { textContent: +iso.slice(8) }));
    cell.style.gridColumn = RULES.weekdays.indexOf(asDate(iso).getDay()) + 1;
    grid.append(cell);
  }
  const month = el('div', { className: 'month' }, el('p', { className: 'mname', textContent: label }), grid);
  month.dataset.m = m;
  $('months').append(month);
  for (const d of Object.keys(RULES.shut).filter(d => d.startsWith(m))) {
    const shut = el('p', { className: 'closed', textContent: RULES.shut[d] });
    shut.dataset.m = m;
    $('closed').append(shut);
  }
}
const radios = [...form.elements.day];

function showMonth(m) {
  for (const x of document.querySelectorAll('.month, .closed')) x.classList.toggle('on', x.dataset.m === m);
  for (const x of $('tabs').children) x.setAttribute('aria-pressed', x.dataset.m === m);
}

// Up and down go a week at a time; left and right are the browser’s own.
$('months').addEventListener('keydown', e => {
  const by = { ArrowUp: -RULES.weekdays.length, ArrowDown: RULES.weekdays.length }[e.key];
  if (!by) return;
  e.preventDefault();
  const to = radios[radios.indexOf(e.target) + by];
  if (to && to.offsetParent) { to.focus(); to.click(); }
});

/* ---------- read the form, answer it ---------- */

const read = () => ({ frames: frames.value, kind: form.elements.kind.value, day: form.elements.day.value, name: nameBox.value.trim().replace(/\s+/g, ' ') });
const many = (n, kind = '') => `${n} ${kind ? kind + ' ' : ''}${n === 1 ? 'frame' : 'frames'}`;
const setFrames = n => { frames.value = n; update(); };
const setDay = iso => { radios.find(r => r.value === iso).checked = true; showMonth(iso.slice(0, 7)); update(); };

const COPY = $('copy').textContent;
let noteText = '';
// The box starts at the fewest we can spin, so the frames, the bucket and the note already show one true answer.
const FIRST = String(RULES.fewest);
// Pressing Enter asks for the note. From then on each empty field says what it still needs.
let asked = false, owed = [];
const ASK = { frames: 'Put in how many frames you have, such as 24.', days: 'Choose the day you’d like.', name: 'Put in your name, so Gwen knows who’s ringing.' };

function update() {
  const s = read(), heather = s.kind === 'heather';
  const count = /^\s*\d+\s*$/.test(s.frames) ? Number(s.frames) : 0;
  const badFrames = framesProblem(s.frames, s.kind), badDay = s.day && dayProblem(s.day, s.kind, now);
  const ok = count > 0 && !badFrames;

  const title = badFrames && badFrames.ask && !badDay ? 'How many frames?' : 'We can’t do that one';

  // the box of frames
  form.dataset.kind = s.kind;
  form.classList.toggle('no-frames', !!badFrames);
  // they fill, or empty, one after another
  const had = bars.filter(b => b.className === 'on').length, to = Math.min(count, RULES.most);
  bars.forEach((b, i) => {
    b.style.transitionDelay = Math.min(500, (to > had ? i - had : had - 1 - i) * 22) + 'ms';
    // before the first tap the fewest we can spin glow faintly, to match the price on the bucket
    b.className = i < to ? 'on' : !s.frames.trim() && !heather && i < RULES.fewest ? 'eg' : '';
  });
  rack.setAttribute('aria-valuenow', to || 1);
  rack.setAttribute('aria-valuetext', count ? many(count) : 'None yet');
  const need = (id, empty) => asked && empty ? ASK[id] : '';
  $('frames-why').textContent = badFrames ? badFrames.why : need('frames', !count);
  frames.setAttribute('aria-invalid', !!$('frames-why').textContent);
  // a name of spaces is no name: it is said at once, and the note keeps its price back until everything is there
  const blank = nameBox.value && !s.name;
  $('name-why').textContent = blank ? 'That’s only spaces. ' + ASK.name : need('name', !s.name);
  nameBox.setAttribute('aria-invalid', !!$('name-why').textContent);
  for (const b of steps) b.setAttribute('aria-disabled', count > 0 && (+b.dataset.step < 0 ? count === 1 : count >= RULES.most));

  // the season
  for (const r of radios) {
    const p = dayProblem(r.value, s.kind, now);
    r.parentNode.classList.toggle('off', !!p);
    r.parentNode.classList.toggle('shut', r.value in RULES.shut);
    r.setAttribute('aria-label', sayDay(r.value) + (p ? ', not available' : ''));
  }
  // the reason for a shut day already stands under its month
  $('day-why').textContent = s.day in RULES.shut ? 'We’re shut that day. Choose another one.' : badDay || need('days', !s.day);
  owed = [!ok && 'frames', (!s.day || badDay) && 'days', !s.name && 'name'].filter(Boolean);

  // the way out of a no, beside the reason and again in the note
  const offer = (textContent, change, to) => el('button', { type: 'button', className: 'fix', textContent, onclick: () => { change(); to.focus({ preventScroll: true }); } });
  const wayFrames = to => badFrames && badFrames.make ? [offer(`Make it ${badFrames.make}`, () => setFrames(badFrames.make), to)] : [];
  const wayDay = to => badDay ? nearDays(s.day, s.kind, now).map(d => offer(sayDay(d), () => setDay(d), to || radios.find(x => x.value === d))) : [];
  $('frames-fix').replaceChildren(...wayFrames(frames));
  $('day-fix').replaceChildren(...wayDay());

  // the answer
  const result = $('result'), say = $('say');
  result.className = 'result';
  if (badFrames || badDay) {
    const reasons = [];
    if (badFrames) reasons.push(el('li', {}, el('p', { textContent: badFrames.why }), ...wayFrames($('note'))));
    if (badDay) reasons.push(el('li', {}, el('p', { textContent: badDay }), ...wayDay($('note'))));
    result.classList.add('no');
    result.replaceChildren(el('h3', { textContent: title }), el('ul', {}, ...reasons));
  } else result.replaceChildren();

  // the bucket: the price is written on it, and the honey stands higher with every frame
  const lines = ok ? price(count, s.kind) : [];
  pail.dataset.kind = s.kind;
  pail.classList.toggle('stop', !!badFrames);
  const level = ok ? (.5 + .46 * (count - 1) / (RULES.most - 1)).toFixed(3) : badFrames ? '0' : '.48';
  if (pail.style.getPropertyValue('--lv') !== level) {
    pail.style.setProperty('--lv', level);
    // one slow wobble, as a carried bucket makes
    if (!still.matches) pail.querySelector('.level').animate({ rotate: ['0deg', '1.5deg', '-1deg', '.5deg', '0deg'] }, { duration: 1900, easing: 'ease-in-out' });
    $('peek').style.setProperty('--tip', $('peek').style.getPropertyValue('--tip') === '1.3deg' ? '-1.3deg' : '1.3deg');
  }
  const short = !badFrames ? '' : !badFrames.make ? 'Put in just the number.' : badFrames.make === RULES.fewest ? `It takes ${RULES.fewest} frames to start the machine.` : `${RULES.most} frames is the most in a day.`;
  $('face').replaceChildren(...(ok && badDay ? [
    // a day that can’t be had has no price beside it
    el('p', { className: 'who', textContent: many(count, s.kind) }),
    el('p', { className: 'ask', textContent: 'Not on that day' }),
    el('p', { className: 'how', textContent: 'Pick another one below.' }),
  ] : ok ? [
    el('p', { className: 'who', textContent: many(count, s.kind) }),
    el('p', { className: 'total', textContent: money(total(lines)) }),
    el('p', { className: 'how' }, ...lines.flatMap((l, i) => [i ? ', ' : '', i ? el('span', { className: 'wide', textContent: 'then ' }) : '', `${l.frames} at ${money(l.each)}`])),
  ] : badFrames ? [el('p', { className: 'ask', textContent: title }), el('p', { className: 'how', textContent: short })]
    // before the first tap the label says where it starts
    : [el('p', { className: 'who', textContent: heather ? 'Heather' : 'From' }), el('p', { className: 'total', textContent: money(total(price(heather ? 1 : RULES.fewest, s.kind))) }), el('p', { className: 'how', textContent: heather ? 'a frame, Thursdays only' : `for ${many(RULES.fewest)}` }, heather ? '' : el('span', { className: 'wide', textContent: '. Tap yours.' }))]));

  // the note
  const held = blank || (asked && owed.length);
  const gap = w => {
    const [label, to] = { m: ['how many frames', 'frames'], l: ['the day', 'days'], s: ['the price', owed[0]] }[w];
    const a = el('a', { className: 'gap ' + w, href: '#' + to, onclick: e => { e.preventDefault(); goTo(to); } });
    a.dataset.l = label; a.setAttribute('aria-label', label + (w === 's' ? ', written in once the rest is there' : ', still to choose'));
    return a;
  };
  const put = (v, w) => v ? el('b', { textContent: v }) : gap(w);
  say.hidden = !!(badFrames || badDay);
  $('words').replaceChildren(
    el('span', { className: 'dot', textContent: '. ' }), el('br', { className: 'wide' }), 'I’d like to bring ', put(ok && many(count, s.kind), 'm'),
    ' on ', el('span', { className: 'keep' }, put(s.day && sayDay(s.day).replace(/ (?=\D+$)/, '\u00a0'), 'l'), '.'), ' ', el('br', { className: 'wide' }), 'The page says that comes to ', el('span', { className: 'keep' }, put(ok && !held && money(total(price(count, s.kind))), 's'), '.'),
    ' Is that all right with you?');

  const ready = !owed.length && !say.hidden;
  $('note').firstElementChild.classList.toggle('ready', ready);
  $('copy').hidden = !ready;
  $('copy').textContent = COPY;
  noteText = ready ? `Hello Gwen, my name is ${s.name}${$('words').textContent.replace(/\u00a0/g, ' ')}` : '';

  // phones: the price lies in the honey under the count
  const peek = $('peek'), no = !!(badFrames || badDay);
  peek.classList.toggle('no', no);
  peek.dataset.kind = s.kind;
  peek.style.setProperty('--lv', ok ? count / RULES.most : 0);
  const least = heather ? 1 : RULES.fewest;
  peek.replaceChildren(no ? el('b', { className: 'say1', textContent: badFrames ? short : 'Not on that day' })
    : el('b', {}, ...(ok || heather ? [] : [el('small', { textContent: 'From ' })]), money(total(price(ok ? count : least, s.kind)))),
    el('span', {}, no ? '' : ok ? many(count, s.kind) : heather ? 'a frame, Thursdays only' : `for ${many(least)}`, ...(no || ok ? [el('u', { textContent: no ? 'See why' : !s.day ? 'Pick a day' : !s.name ? 'Add your name' : 'Read your note' })] : [])));
  peek.href = ready ? '#note' : '#frames';
  peek.onclick = ready ? null : e => { e.preventDefault(); goTo(badFrames || !ok ? 'frames' : badDay || !s.day ? 'days' : 'name'); };

  const any = !!(s.frames !== FIRST || s.day || s.name || heather);
  $('kept').hidden = !any;
  if (any) $('cleared').hidden = true;
  try { any ? localStorage.setItem(KEEP, JSON.stringify(s)) : localStorage.removeItem(KEEP); } catch { /* private window: nothing kept */ }
}

function goTo(id) {
  const t = id === 'days' ? radios.find(r => r.offsetParent && !dayProblem(r.value, form.elements.kind.value, now)) || $('tabs').firstChild : $(id);
  t.focus({ preventScroll: true });
  // a frame count that won’t do has its reason, and the way out, under the frames
  const why = $('frames-why');
  (id === 'frames' && why.textContent ? why : t.closest('.field') || t).scrollIntoView({ block: 'center' });
}

/* ---------- listen ---------- */

// On the way to typing 24 you pass through 2: a complaint waits for a pause, a price doesn’t.
let pause;
form.addEventListener('input', e => {
  clearTimeout(pause); pause = 0;
  if (e.target === frames && framesProblem(frames.value, form.elements.kind.value)) pause = setTimeout(answer, 700);
  else update();
});
// Leaving the box answers at once, but only if an answer is still owed: redrawing it here
// would pull a “Make it 8” button out from under the click that is on its way to it.
const answer = () => { pause = 0; update(); };
frames.addEventListener('change', () => { if (pause) { clearTimeout(pause); answer(); } });
// Typing replaces the number that stands there.
// (After the click is over: a click on selected words puts the caret there last of all.)
for (const t of ['focus', 'click']) frames.addEventListener(t, () => { const v = frames.value; frames.select(); setTimeout(() => frames.value === v && frames.select()); });
form.addEventListener('submit', e => {
  e.preventDefault();
  clearTimeout(pause); asked = true; answer();
  if (owed.length) return goTo(owed[0]);
  $('note').focus({ preventScroll: true });
  $('note').scrollIntoView({ block: 'center' });
});
// Tap a frame, or draw along them, and that many are filled.
const pick = e => {
  const i = bars.indexOf(document.elementFromPoint(e.clientX, e.clientY));
  if (i >= 0 && frames.value !== String(i + 1)) { clearTimeout(pause); pause = 0; setFrames(i + 1); }
};
rack.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { e.preventDefault(); pick(e); } });
rack.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons === 1) pick(e); });
rack.addEventListener('click', pick);
rack.addEventListener('keydown', e => {
  const n = parseInt(frames.value, 10) || 0;
  const goal = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, PageUp: n + 10, PageDown: n - 10, Home: 1, End: RULES.most }[e.key];
  if (goal === undefined) return;
  e.preventDefault();
  setFrames(Math.min(RULES.most, Math.max(1, goal)));
});
for (const b of steps) b.onclick = () => {
  if (b.getAttribute('aria-disabled') === 'true') return;
  const n = parseInt(frames.value, 10), by = +b.dataset.step;
  // from empty, start at the fewest we can do
  setFrames(Number.isNaN(n) ? (form.elements.kind.value === 'heather' ? 1 : RULES.fewest) : Math.min(RULES.most, Math.max(1, n + by)));
};

$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(`${noteText}\n\nGwen, ${PHONE}, evenings 6 to 8`);
    $('copy').textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren($('words'));
    $('copy').textContent = 'Selected, now copy it';
  }
};

let before;
$('clear').onclick = () => {
  before = read(); asked = false;
  form.reset(); frames.value = FIRST; update(); showMonth(firstMonth()); frames.focus();
  $('cleared').hidden = false;
};
$('undo').onclick = () => { fill(before); update(); frames.focus(); };

/* ---------- start, with whatever was kept from last time ---------- */

const openLeft = () => SEASON.find(d => !dayProblem(d, 'ordinary', now));
const firstMonth = () => (openLeft() || SEASON[0]).slice(0, 7);
let was = {};
try { was = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { /* nothing kept */ }
function fill(s) {
  frames.value = s.frames ?? FIRST;
  nameBox.value = s.name || '';
  if (s.kind === 'heather') form.elements.kind.value = 'heather';
  if (SEASON.includes(s.day)) form.elements.day.value = s.day;
  showMonth(form.elements.day.value.slice(0, 7) || firstMonth());
}
fill(was);
if (!openLeft()) document.querySelector('#days .hint').textContent = `We’ve finished for 2027. Our last day was ${sayDay(RULES.closes)}.`;
update();

// The lights come on once the village is in view, just before the very foot of the page.
const dusk = $('find');
dusk.classList.add('dark');
new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { dusk.classList.remove('dark'); io.disconnect(); } }), { rootMargin: '0px 0px 420px 0px' }).observe(dusk.querySelector('.sign'));

/* ---------- the bucket and the falling thread ---------- */

// Phones: once the bucket with the price on it is out of sight, the price stays at the foot of the screen until the note is reached.
const foot = () => $('peek').classList.toggle('gone', pail.getBoundingClientRect().bottom > 40 || $('note').getBoundingClientRect().top < innerHeight * .8);
addEventListener('scroll', foot, { passive: true }); addEventListener('resize', foot); foot();

const room = document.querySelector('.room');
new IntersectionObserver(([e]) => pail.classList.toggle('run', e.isIntersecting), { rootMargin: '700px 0px' }).observe(pail);

// The first time down the page the tap opens and the honey falls as fast as the reader scrolls, until it lands.
if (!still.matches) {
  const rope = pail.querySelector('.rope'), tip = pail.querySelector('.tip'), neck = document.querySelector('.neck');
  const cutAt = (e, y) => { const under = e.getBoundingClientRect().bottom - y; e.style.clipPath = under > 0 ? `inset(0 -44px ${under}px)` : ''; };
  const follow = () => {
    const front = innerHeight * .92, from = neck.getBoundingClientRect().top;
    const landed = front >= rope.getBoundingClientRect().bottom;
    room.classList.toggle('shut', front < from + 30);
    pail.classList.toggle('falling', !landed);
    cutAt(neck, front); cutAt(rope, front);
    tip.style.top = `${front - pail.getBoundingClientRect().top}px`;
    tip.hidden = front < from + 20;
    // as wide as the thread is at that height
    const box = neck.getBoundingClientRect(), y = Math.min(400, Math.max(0, (front - from) / box.height * 400));
    tip.style.width = `${(24.5 + 57.5 * Math.exp(-y / 110) * (1 - y / 400)) * box.width / 84}px`;
    if (landed) { neck.style.clipPath = rope.style.clipPath = ''; removeEventListener('scroll', follow); }
  };
  addEventListener('scroll', follow, { passive: true });
  follow();
}
