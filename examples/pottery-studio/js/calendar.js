// The question: when is a kiln free? The heading says it for now, the bare clay shows it for the week. People's hours sit below on the same seven columns.
import { el, announce, facts } from '../../../assets/app/app.js';
import { sheet } from '../../../assets/app/inputs.js';
import { toast as pop } from '../../../assets/micro.js';
import {
  NOW,
  HOUR,
  DAY,
  KILNS,
  KINDS,
  kiln,
  fires,
  load,
  save,
  inKiln,
  clash,
  nextFree,
  firing,
  opensNext,
  called,
  span,
  hm,
  date,
  hours,
  midnight,
  monday,
  sameDay,
  fullHour,
} from './data.js';
import { $, wanted, plain, crack, slip } from './frame.js';
import { board, when, fire } from './board.js';

const url = new URLSearchParams(location.search),
  hero = $('hero'),
  main = $('under'),
  dialog = $('sheet'),
  openSheet = sheet(dialog),
  phone = matchMedia('(max-width: 900px)');
let list = wanted ? [] : load(),
  day = url.get('day') ? midnight(`${url.get('day')}T12:00`) : midnight(NOW),
  view = url.get('view') === 'month' ? 'month' : 'week',
  landed = url.get('new'),
  shown = null;
if (!Number.isFinite(day)) day = midnight(NOW);
const ymd = t => {
    const d = new Date(t),
      p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  },
  iso = (d, t) => +new Date(`${d}T${t}`),
  find = id => list.find(e => e.id === id);
let bye;
const toast = (...a) => {
  bye?.();
  bye = pop(...a);
}; // one message at a time, so Undo always means the last thing done
const place = e => (e.of ? `${e.who}, ${e.went} of ${e.of} places` : e.who);
const names = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`),
  low = k => (k.name === 'Test kiln' ? 'the test kiln' : k.name);

/* ---- the answer, in words ---- */
function answer() {
  const free = KILNS.filter(k => !firing(k.id, +NOW, list) && k.id !== 'kt'),
    soon = k => opensNext(k.id, +NOW, list),
    first = free.sort((a, b) => (soon(b)?.start ?? Infinity) - (soon(a)?.start ?? Infinity))[0],
    busy = KILNS.filter(k => firing(k.id, +NOW, list));
  if (free.length === 2 && !busy.length)
    return [
      'All three kilns are free',
      soon(first) ? `The next firing starts ${when(Math.min(...KILNS.map(k => soon(k)?.start ?? Infinity)))}.` : '',
    ];
  const rest = busy.length
    ? `${busy.map((k, i) => `${i ? low(k) : low(k)[0].toUpperCase() + low(k).slice(1)} opens at ${when(firing(k.id, +NOW, list).end)}`).join(', ')}.`
    : '';
  if (first)
    return [soon(first) ? `${first.name} is free until ${when(soon(first).start)}` : `${first.name} is free`, rest];
  const next = busy
    .filter(k => k.id !== 'kt')
    .sort((a, b) => firing(a.id, +NOW, list).end - firing(b.id, +NOW, list).end)[0];
  return [`${next.name} opens at ${when(firing(next.id, +NOW, list).end)}`, `Both large kilns are firing. ${rest}`];
}

/* ---- frame ---- */
const h1 = el('h1', { className: 'big' }),
  sub = el('p', { className: 'sub' }),
  range = el('p', { className: 'range', role: 'status' }),
  stage = el('div');
const step = n => {
    day =
      view === 'week' ? midnight(day, 7 * n) : +new Date(new Date(day).getFullYear(), new Date(day).getMonth() + n, 1);
    draw();
  },
  arrow = (cls, name, n) =>
    el(
      'button',
      {
        type: 'button',
        className: `c-btn icon u-press ${cls}`,
        'aria-label': name,
        title: name,
        onclick: () => step(n),
      },
      el('i', { className: 'chev', 'aria-hidden': 'true' }),
    );
const radios = ['week', 'month'].map(v =>
  el(
    'label',
    {},
    el('input', {
      type: 'radio',
      name: 'view',
      value: v,
      checked: v === view,
      onchange: () => {
        view = v;
        draw();
      },
    }),
    v === 'week' ? 'Week' : 'Month',
  ),
);
hero.append(
  el(
    'div',
    { className: 'cal-top' },
    h1,
    sub,
    el(
      'div',
      { className: 'ctl' },
      arrow('back', 'Earlier', -1),
      range,
      arrow('on', 'Later', 1),
      el('button', {
        type: 'button',
        className: 'c-btn u-press today',
        textContent: 'Today',
        onclick: () => {
          day = midnight(NOW);
          draw();
        },
      }),
      el('div', { className: 'seg', role: 'radiogroup', 'aria-label': 'Show' }, ...radios),
      el('button', {
        type: 'button',
        className: 'c-btn fill u-press',
        textContent: 'Add',
        'aria-label': 'Add to the calendar',
        onclick: () => add(),
      }),
    ),
  ),
  stage,
);

function draw() {
  const [head, more] =
    wanted === 'loading'
      ? ['Opening the calendar', 'Reading firings, classes and open hours.']
      : wanted === 'error'
        ? ['The calendar did not open', 'The studio’s calendar did not answer. Nothing has been moved or lost.']
        : wanted === 'empty'
          ? [
              'All three kilns are free',
              'Nothing is planned yet. Add the first firing, class or open hours, or tap the clay where it should go.',
            ]
          : answer();
  h1.textContent = head;
  sub.textContent = more;
  sub.hidden = !more;
  radios.forEach(r => {
    r.firstChild.checked = r.firstChild.value === view;
  });
  if (!wanted) {
    const q = new URLSearchParams();
    if (!sameDay(day, NOW)) q.set('day', ymd(day));
    if (view === 'month') q.set('view', 'month');
    history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  }
  range.textContent = view === 'week' ? weekName(monday(day)) : date(day, { month: 'long', year: 'numeric' });
  if (wanted === 'error') {
    stage.replaceChildren(
      crack(),
      el('button', {
        type: 'button',
        className: 'c-btn fill u-press',
        style: 'margin-bottom:22px',
        textContent: 'Try again',
        onclick: plain,
      }),
    );
    main.replaceChildren();
    return;
  }
  view === 'week' ? week() : month();
  if (wanted === 'loading') {
    stage.setAttribute('aria-busy', 'true');
    main.replaceChildren();
    stage.querySelectorAll('.track').forEach((t, i) =>
      t.append(
        ...[
          [4, 22],
          [34, 14],
          [62, 24],
        ].map(([l, w]) =>
          el('i', {
            className: 'wet',
            style: `position:absolute;top:22%;bottom:22%;left:${l + i * 7}%;width:${w - i * 4}%`,
          }),
        ),
      ),
    );
  }
  if (landed) {
    const n = [...document.querySelectorAll('.fire, .item')].filter(x => x.entry?.id === landed);
    n.forEach(x => x.classList.add('land'));
    landed = null;
  }
}

/* ---- week ---- */
const BANDS = [
  ['Morning', 'until 12:00', 0, 12],
  ['Afternoon', '12:00 to 17:00', 12, 17],
  ['Evening', 'from 17:00', 17, 24],
];
const still = (d, from) =>
  list
    .filter(e => !fires(e) && e.start >= d && e.start < from && e.end > from + HOUR)
    .sort((a, b) => a.start - b.start); // began earlier and still going for more than an hour
const people = (from, to) =>
  list.filter(e => !fires(e) && e.start >= from && e.start < to).sort((a, b) => a.start - b.start);
function item(e, full) {
  const n = el('button', {
    type: 'button',
    className: ['item', e.kind, e.end <= NOW && 'past'].filter(Boolean).join(' '),
    onclick: () => show(e, n),
  });
  n.entry = e;
  if (full) {
    const lit = fires(e) && e.start <= NOW && e.end > NOW,
      from = e.start < full;
    n.append(
      el(
        'time',
        {},
        hm(from ? e.end : e.start),
        el('small', { textContent: from ? (e.end <= NOW ? 'opened' : 'opens') : `to ${hm(e.end)}` }),
      ),
      el(
        'b',
        {},
        called(e),
        fires(e)
          ? el('i', {
              'aria-hidden': 'true',
              style: `--tone:var(--${{ bisque: 'slip', glaze: 'copper', test: 'honey' }[e.kind]})`,
            })
          : null,
      ),
      el('small', {
        textContent: lit
          ? `Firing now, opens at ${when(e.end)}`
          : from
            ? `Lit ${date(e.start)} ${hm(e.start)}`
            : fires(e)
              ? e.load || `${KINDS[e.kind].heat}, ${hours(e.end - e.start)}`
              : place(e),
      }),
    );
  } else
    n.append(
      el('time', { textContent: `${hm(e.start)} – ${hm(e.end)}` }),
      el('b', { textContent: called(e) }),
      el('small', { textContent: place(e) }),
    );
  return n;
}
const weekName = m => {
  const e = midnight(m, 6);
  return `${date(m, new Date(m).getMonth() === new Date(e).getMonth() ? { day: 'numeric' } : { day: 'numeric', month: 'short' })} – ${date(e, { day: 'numeric', month: 'short' })}`;
};
function week() {
  const mon = monday(day),
    end = midnight(mon, 7),
    days = Array.from({ length: 7 }, (_, i) => midnight(mon, i)),
    small = phone.matches;
  const heads = el(
    'div',
    { className: 'days', ...(small ? { role: 'group', 'aria-label': 'Choose a day' } : {}) },
    ...days.map(d =>
      el(
        small ? 'button' : 'div',
        {
          ...(small
            ? {
                type: 'button',
                'aria-pressed': String(sameDay(d, day)),
                'aria-label': date(d, { weekday: 'long', day: 'numeric', month: 'long' }),
                onclick: () => {
                  day = d;
                  draw();
                  document.querySelector('.day[aria-pressed=true]').focus({ preventScroll: true });
                },
              }
            : {}),
          className: `day${sameDay(d, NOW) ? ' now' : ''}`,
        },
        date(d, { weekday: 'short' }),
        ' ',
        el('b', { textContent: new Date(d).getDate() }),
      ),
    ),
  );
  const quiet =
    wanted === 'loading' ? { note: () => '' } : { onOpen: show, onAdd: (k, t) => add({ kiln: k, start: t }) };
  if (small) {
    // the week chooses the day; the clay shows that one day, large enough to read and press
    stage.replaceChildren(
      el('div', { className: 'board choose', style: '--n:7' }, heads),
      board({ from: day, to: midnight(day, 1), list, lines: 4, ...quiet }),
      el(
        'p',
        { className: 'hrs', 'aria-hidden': 'true' },
        ...['00:00', '06:00', '12:00', '18:00', '24:00'].map(t => el('span', { textContent: t })),
      ),
    );
    return dayList();
  }
  stage.replaceChildren(board({ from: mon, to: end, list, heads, ...quiet }));
  const grid = el('div', { className: 'folk' });
  for (const [name, hint, a, b] of BANDS)
    grid.append(
      el('strong', {}, name, el('span', { textContent: hint })),
      ...days.map(d => {
        const c = el(
          'div',
          { className: `cell${sameDay(d, NOW) ? ' today' : ''}` },
          ...still(d, d + a * HOUR).map(e =>
            el('p', {
              className: `cont${e.end <= NOW ? ' past' : ''}`,
              'aria-hidden': 'true',
              textContent: `${called(e)}, to ${hm(e.end)}`,
            }),
          ),
          ...people(d + a * HOUR, d + b * HOUR).map(e => {
            const n = item(e);
            drag(n, e, days);
            return n;
          }),
        );
        c.day = d;
        return c;
      }),
    );
  main.replaceChildren(
    grid,
    el(
      'p',
      { className: 'under' },
      ...['bisque', 'glaze', 'test'].map((k, i) =>
        el(
          'span',
          {},
          el('i', { style: `--tone:var(--${['slip', 'copper', 'honey'][i]})` }),
          `${KINDS[k].title}${k === 'test' ? '' : `, ${KINDS[k].heat}`}`,
        ),
      ),
      el('span', {}, el('i', { style: '--tone:var(--ember)' }), 'Firing now'),
      el('span', {}, el('i', { className: 'hatch' }), 'Repair'),
      el('span', {
        textContent: 'Drag anything to move it, or press Alt and an arrow key. Click bare clay to add a firing.',
      }),
    ),
  );
  stage.querySelectorAll('.fire').forEach(n => dragFire(n, n.entry, mon));
}
function dayList() {
  // phones: the week above picks the day, the day is read here
  const at = e => (e.start < day ? e.end : e.start),
    all = list.filter(e => e.start < midnight(day, 1) && e.end > day).sort((a, b) => at(a) - at(b)),
    over = sameDay(day, NOW) ? all.filter(e => e.end <= NOW) : [],
    ahead = all.filter(e => !over.includes(e)),
    rows = a => el('ul', {}, ...a.map(e => el('li', {}, item(e, day))));
  main.replaceChildren(
    el(
      'section',
      { className: 'list' },
      el('h2', {
        textContent: sameDay(day, NOW) ? 'Today' : date(day, { weekday: 'long', day: 'numeric', month: 'long' }),
      }),
      ahead.length
        ? rows(ahead)
        : el('p', {
            className: 'none',
            textContent: all.length ? 'Nothing more today.' : 'Nothing planned, and all three kilns are free.',
          }),
      el('button', {
        type: 'button',
        className: 'a-btn u-press',
        style: 'margin-top:14px;min-height:48px',
        textContent: `Add to ${date(day, { weekday: 'long' })}`,
        onclick: () => add({ start: sameDay(day, NOW) ? null : day + 18 * HOUR }),
      }),
      ...(over.length ? [el('h3', { textContent: 'Earlier today' }), rows(over)] : []),
    ),
  );
}

/* ---- month ---- */
function month() {
  const d0 = new Date(day),
    first = +new Date(d0.getFullYear(), d0.getMonth(), 1),
    stop = +new Date(d0.getFullYear(), d0.getMonth() + 1, 1),
    small = phone.matches;
  const n = list.filter(e => fires(e) && e.start >= first && e.start < stop).length;
  stage.replaceChildren(
    el('p', {
      className: 'sub',
      style: 'margin:0 0 14px',
      textContent: `${date(first, { month: 'long' })} has ${n || 'no'} ${n === 1 ? 'firing' : 'firings'}. Each strip of clay is one week: Kiln 1, Kiln 2 and the test kiln, from the top.`,
    }),
  );
  const box = el(
    'div',
    { className: 'month' },
    el(
      'div',
      { className: 'mhead', 'aria-hidden': 'true' },
      ...Array.from({ length: 7 }, (_, i) =>
        el('span', { textContent: date(midnight(monday(first), i), { weekday: small ? 'narrow' : 'short' }) }),
      ),
    ),
  );
  for (let m = monday(first); m < stop; m = midnight(m, 7)) {
    const to = midnight(m, 7),
      strip = el(
        'div',
        { className: 'slab strip', 'aria-hidden': 'true' },
        ...KILNS.map(k =>
          el(
            'div',
            { className: 'r' },
            ...inKiln(k.id, list)
              .filter(e => e.end > m && e.start < to)
              .map(e => {
                const a = Math.max(e.start, m),
                  b = Math.min(e.end, to),
                  style = `left:${((a - m) / (to - m)) * 100}%;width:${((b - a) / (to - m)) * 100}%`;
                return fires(e)
                  ? slip(
                      `thin${e.end <= NOW ? ' past' : e.start <= NOW ? ' lit' : ''}`,
                      `${style};--tone:var(--${{ bisque: 'slip', glaze: 'copper', test: 'honey' }[e.kind]})`,
                    )
                  : el('i', { className: 'rep', style });
              }),
          ),
        ),
        ...[1, 2, 3, 4, 5, 6].map(i => el('i', { className: 'ln', style: `left:${(i / 7) * 100}%` })),
      );
    box.append(
      el(
        'div',
        { className: 'mweek' },
        strip,
        ...Array.from({ length: 7 }, (_, i) => {
          const d = midnight(m, i),
            e = midnight(d, 1),
            folk = people(d, e).filter(x => x.kind !== 'open'),
            lit = KILNS.filter(k => inKiln(k.id, list).some(x => fires(x) && x.start < e && x.end > d)).map(
              k => k.name,
            );
          return el(
            'button',
            {
              type: 'button',
              className: ['mday', sameDay(d, NOW) && 'today', e <= NOW && 'past', (d < first || d >= stop) && 'out']
                .filter(Boolean)
                .join(' '),
              'aria-pressed': small ? String(sameDay(d, day)) : null,
              'aria-label': `${date(d, { weekday: 'long', day: 'numeric', month: 'long' })}. ${lit.length ? `${names(lit)} firing` : 'All kilns free'}. ${folk.map(x => `${x.title} at ${hm(x.start)}`).join(', ')}`,
              onclick: () => {
                day = d;
                if (!small) view = 'week';
                draw();
                if (small) document.querySelector('.mday[aria-pressed=true]').focus({ preventScroll: true });
                else {
                  radios[0].firstChild.focus({ preventScroll: true });
                  scrollTo(0, 0);
                }
              },
            },
            el('span', { className: 'n', textContent: new Date(d).getDate() }),
            small
              ? el('span', { className: 't dots', 'aria-hidden': 'true', textContent: '•'.repeat(folk.length) })
              : el(
                  'span',
                  { className: 't' },
                  ...folk.map(x => el('span', {}, el('time', { textContent: hm(x.start) }), ` ${x.title}`)),
                ),
          );
        }),
      ),
    );
  }
  if (small) {
    dayList();
    main.prepend(box);
  } else
    main.replaceChildren(
      box,
      el(
        'p',
        { className: 'under' },
        ...['bisque', 'glaze', 'test'].map((k, i) =>
          el('span', {}, el('i', { style: `--tone:var(--${['slip', 'copper', 'honey'][i]})` }), KINDS[k].title),
        ),
        el('span', { textContent: 'Choose a day to open its week.' }),
      ),
    );
}

/* ---- changing things. Every change can be undone ---- */
function put(e, change, said) {
  const was = { start: e.start, end: e.end, kiln: e.kiln };
  Object.assign(e, change);
  save(list);
  landed = e.id;
  day = midnight(e.start);
  draw();
  [...document.querySelectorAll('.fire, .item')].find(x => x.entry === e)?.focus({ preventScroll: true });
  toast(said || `${called(e)} moved to ${span(e)}`, {
    action: 'Undo',
    onAction: () => {
      Object.assign(e, was);
      save(list);
      landed = e.id;
      day = midnight(e.start);
      draw();
    },
  });
}
const stuck = (e, start, end, k) => {
  const c = k && clash(k, start, end, e?.id, list);
  return c
    ? `${kiln(k).name} has ${fires(c) ? `a ${KINDS[c.kind].title.toLowerCase().replace(/^test tiles$/, 'test firing')}` : 'the repair visit'} ${span(c)}.`
    : '';
};
const begun = e => e.start <= NOW,
  fixed = e => fires(e) && begun(e);

function dragFire(n, e, mon) {
  // sideways changes the time, up and down changes the kiln
  if (fixed(e) || e.end <= NOW) return;
  const len = e.end - e.start,
    tracks = [...stage.querySelectorAll('.track')],
    row = tracks.findIndex(t => t.kiln === e.kiln);
  n.addEventListener('keydown', k => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k.key];
    if (!k.altKey || !by) return;
    k.preventDefault();
    const start = e.start + by[0] * HOUR,
      to = fires(e) ? KILNS[row + by[1]]?.id : e.kiln;
    if (!to || start < NOW) return announce('It cannot go further');
    const why = stuck(e, start, start + len, to);
    why ? (toast(why), announce(why)) : put(e, { start, end: start + len, kiln: to });
  });
  n.addEventListener('pointerdown', p => {
    if (p.button || p.pointerType === 'touch') return;
    const w = tracks[0].offsetWidth,
      h = tracks[0].getBoundingClientRect().height,
      top = stage.getBoundingClientRect(),
      hint = el('p', { className: 'hint', 'aria-hidden': 'true' });
    let live = false,
      start = e.start,
      to = e.kiln,
      why = '';
    n.setPointerCapture(p.pointerId);
    const move = v => {
        const dx = v.clientX - p.clientX,
          dy = v.clientY - p.clientY;
        if (!live && Math.hypot(dx, dy) < 5) return;
        if (!live) {
          live = true;
          n.classList.add('hold');
          document.body.append(hint);
          hint.style.position = 'fixed';
        }
        const r = fires(e) ? Math.max(0, Math.min(2, row + Math.round(dy / h))) : row,
          half = HOUR / 2;
        start = Math.max(
          fullHour(NOW),
          Math.min(midnight(mon, 7) - HOUR, e.start + Math.round(((dx / w) * 7 * DAY) / half) * half),
        );
        to = tracks[r].kiln;
        why = stuck(e, start, start + len, to);
        n.style.translate = `${((start - e.start) / (7 * DAY)) * w}px ${tracks[r].getBoundingClientRect().top - tracks[row].getBoundingClientRect().top}px`;
        n.classList.toggle('no', !!why);
        hint.classList.toggle('no', !!why);
        hint.textContent = why
          ? `${kiln(to).name} is taken`
          : `${date(start, { weekday: 'short' })} ${hm(start)} – ${date(start + len, { weekday: 'short' })} ${hm(start + len)}`;
        const b = n.getBoundingClientRect();
        hint.style.left = `${Math.max(110, Math.min(innerWidth - 110, b.left + b.width / 2))}px`;
        hint.style.top = `${b.top - 6}px`;
      },
      stop = v => {
        n.removeEventListener('pointermove', move);
        removeEventListener('keydown', esc, true);
        hint.remove();
        if (!live) return;
        n.addEventListener(
          'click',
          c => {
            c.stopImmediatePropagation();
            c.preventDefault();
          },
          { capture: true, once: true },
        );
        setTimeout(() => {
          if (v.type !== 'pointerup' || (start === e.start && to === e.kiln)) return draw();
          if (why) {
            toast(`Not moved. ${why}`);
            return draw();
          }
          put(e, { start, end: start + len, kiln: to });
        });
      },
      esc = k => {
        if (k.key === 'Escape' && live) {
          k.preventDefault();
          k.stopPropagation();
          stop({ type: 'cancel' });
          live = false;
        }
      };
    n.addEventListener('pointermove', move);
    n.addEventListener('pointerup', stop, { once: true });
    n.addEventListener('pointercancel', stop, { once: true });
    addEventListener('keydown', esc, true);
  });
}
function drag(n, e, days) {
  // a class keeps its hour and changes its day
  const at = days.findIndex(d => sameDay(d, e.start)),
    go = by => {
      const start = midnight(e.start, by) + (e.start - midnight(e.start)),
        end = start + e.end - e.start,
        why = e.kiln ? stuck(e, start, end, e.kiln) : '';
      if (why) {
        toast(`Not moved. ${why}`);
        draw();
      } else put(e, { start, end });
    };
  n.addEventListener('keydown', k => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[k.key];
    if (!k.altKey || !by) return;
    k.preventDefault();
    go(by);
  });
  n.addEventListener('pointerdown', p => {
    if (p.button || p.pointerType === 'touch') return;
    const cells = [...main.querySelectorAll('.cell')],
      w = cells[0].getBoundingClientRect().width,
      own = cells.indexOf(n.closest('.cell'));
    let live = false,
      by = 0;
    n.setPointerCapture(p.pointerId);
    const move = v => {
        const dx = v.clientX - p.clientX,
          dy = v.clientY - p.clientY;
        if (!live && Math.hypot(dx, dy) < 5) return;
        live = true;
        n.classList.add('hold');
        n.style.translate = `${dx}px ${dy}px`;
        by = Math.max(-at, Math.min(6 - at, Math.round(dx / w)));
        cells.forEach((c, i) => c.classList.toggle('over', by !== 0 && i === own + by));
      },
      stop = v => {
        n.removeEventListener('pointermove', move);
        removeEventListener('keydown', esc, true);
        if (!live) return;
        n.addEventListener(
          'click',
          c => {
            c.stopImmediatePropagation();
            c.preventDefault();
          },
          { capture: true, once: true },
        );
        setTimeout(() => (v.type === 'pointerup' && by ? go(by) : draw()));
      },
      esc = k => {
        if (k.key === 'Escape' && live) {
          k.preventDefault();
          k.stopPropagation();
          stop({ type: 'cancel' });
          live = false;
        }
      };
    n.addEventListener('pointermove', move);
    n.addEventListener('pointerup', stop, { once: true });
    n.addEventListener('pointercancel', stop, { once: true });
    addEventListener('keydown', esc, true);
  });
}

/* ---- the sheet: open an entry, move it, or add one ---- */
const field = (id, label, input) => {
  input.id = id;
  input.name = id;
  input.classList.add('a-input');
  return el('div', { className: 'a-field' }, el('label', { htmlFor: id, textContent: label }), input);
};
const pick = (name, label, options, value, onchange) =>
  el(
    'fieldset',
    { className: 'a-field' },
    el('legend', { textContent: label, style: 'margin-bottom:6px' }),
    el(
      'div',
      { className: 'pick' },
      ...options.map(([v, t]) =>
        el('label', {}, el('input', { type: 'radio', name, value: v, checked: v === value, onchange }), t),
      ),
    ),
  );
const grip = () => dialog.querySelector('.grip');
function fill(...kids) {
  dialog.replaceChildren(grip(), ...kids.filter(Boolean));
  if (!dialog.open) openSheet();
  dialog.scrollTop = 0;
}
dialog.addEventListener('close', () => {
  const back = shown?.isConnected
    ? shown
    : [...document.querySelectorAll('.fire, .item')].find(x => shown?.entry && x.entry === shown.entry);
  (back || document.querySelector('.c-btn.fill')).focus({ preventScroll: true });
});

// says what the chosen time would mean, and offers the next one that works
function watch(form, e, len) {
  const say = el('div', { className: 'say', role: 'status' }),
    read = () => {
      const d = new FormData(form),
        start = iso(d.get('day'), d.get('time')),
        k = d.get('kiln') || e?.kiln,
        l = len ? len() : e.end - e.start;
      return { start, end: start + l, k: d.has('kiln') || e?.kiln ? k : null, l };
    };
  const tell = () => {
    const { start, end, k, l } = read();
    say.classList.remove('no');
    if (!Number.isFinite(start) || !(l > 0)) {
      say.textContent = 'Choose a day, a time and how long it takes.';
      return false;
    }
    const why = stuck(e, start, end, k);
    if (why) {
      const free = nextFree(k, Math.max(start, +NOW), l, e?.id, list);
      say.classList.add('no');
      say.replaceChildren(
        `${why} `,
        el('button', {
          type: 'button',
          className: 'a-btn',
          textContent: `Use ${date(free)} ${hm(free)} instead`,
          onclick: () => {
            form.elements.day.value = ymd(free);
            form.elements.time.value = hm(free);
            tell();
          },
        }),
      );
      return false;
    }
    if (k && start < NOW) {
      say.classList.add('no');
      say.textContent = 'That time has already gone. Choose a later one.';
      return false;
    }
    say.textContent =
      k && (!e || fires(e))
        ? `${kiln(k).name} is free then. It opens ${sameDay(end, start) ? '' : `${date(end, { weekday: 'long' })} `}at ${hm(end)}.`
        : `Until ${hm(end)}.`;
    return true;
  };
  form.addEventListener('input', tell);
  return { say, tell, read };
}
const times = start =>
  el(
    'div',
    { className: 'two' },
    field('day', 'Day', el('input', { type: 'date', value: ymd(start), required: true })),
    field('time', 'Starts', el('input', { type: 'time', value: hm(start), step: 900, required: true })),
  );

function show(e, from) {
  shown = from;
  const past = e.end <= NOW,
    lit = fires(e) && !past && begun(e),
    h = el('h2', { id: 'st', tabIndex: -1, style: 'outline:0', textContent: called(e) });
  const left = lit
    ? `Firing now. It can be opened at ${when(e.end)}, in ${hours(e.end - NOW)}.`
    : past
      ? 'This is over.'
      : e.kind === 'repair'
        ? `${kiln(e.kiln).name} has to be cold and empty. It is free again ${when(e.end)}.`
        : e.of
          ? e.went < e.of
            ? `${e.of - e.went} ${e.of - e.went === 1 ? 'place' : 'places'} left.`
            : 'Full.'
          : '';
  const what = facts(
    fires(e)
      ? [
          ['In it', e.load || 'Not written down yet'],
          ['Heat', KINDS[e.kind].heat],
          ['Loaded by', e.who],
        ]
      : [
          [e.kind === 'class' ? 'Teacher' : e.kind === 'repair' ? 'Coming' : 'On duty', e.who],
          ...(e.of ? [['Places', `${e.went} of ${e.of} taken`]] : []),
        ],
  );
  const form = el('form', { className: 'line' }),
    w = !past && !lit && watch(form, e);
  if (w) {
    form.append(
      ...[
        fires(e) &&
          pick(
            'kiln',
            'Kiln',
            KILNS.map(k => [k.id, k.name]),
            e.kiln,
          ),
        times(e.start),
        w.say,
        el(
          'div',
          { className: 'acts' },
          el('button', { type: 'submit', className: 'a-btn primary u-press', textContent: 'Move it' }),
          el('button', {
            type: 'button',
            className: 'a-btn u-press',
            textContent: 'Close',
            onclick: () => dialog.close(),
          }),
          el('button', {
            type: 'button',
            className: 'a-btn danger plain u-press end',
            textContent: 'Take it off',
            onclick: () => {
              dialog.close();
              list = save(list.filter(x => x !== e));
              draw();
              hero.querySelector('.fill').focus({ preventScroll: true });
              toast(`${called(e)} is off the calendar`, {
                action: 'Undo',
                onAction: () => {
                  list = save([...list, e]);
                  landed = e.id;
                  draw();
                },
              });
            },
          }),
        ),
      ].filter(Boolean),
    );
    w.tell();
    form.onsubmit = v => {
      v.preventDefault();
      if (!w.tell()) return form.querySelector('.say button')?.focus();
      const { start, end, k } = w.read(),
        same = start === e.start && (k || null) === (e.kiln || null);
      dialog.close();
      if (!same) put(e, { start, end, ...(k ? { kiln: k } : {}) });
    };
  }
  fill(
    h,
    el('p', { className: 'when', textContent: `${span(e)}, ${hours(e.end - e.start)}` }),
    left && el('p', { className: 'left', textContent: left }),
    what,
    w
      ? form
      : el(
          'div',
          { className: 'acts', style: 'margin-top:22px' },
          el('button', {
            type: 'button',
            className: 'a-btn u-press',
            textContent: 'Close',
            onclick: () => dialog.close(),
          }),
        ),
  );
  h.focus({ preventScroll: true });
}

function add({ kiln: k, start } = {}) {
  shown = document.activeElement;
  let kind = k === 'kt' ? 'test' : 'bisque';
  if (!start) {
    start = day < midnight(NOW) || sameDay(day, NOW) ? +NOW + 40 * 6e4 : day + 18 * HOUR;
  }
  k ||= KILNS.map(x => [x.id, nextFree(x.id, start, 12 * HOUR, null, list)]).sort((a, b) => a[1] - b[1])[0][0];
  const form = el('form', { style: 'margin-top:14px' }),
    w = watch(form, null, () => +form.elements.long.value * HOUR),
    h = el('h2', { id: 'st', textContent: 'Add to the calendar' });
  const paint = () => {
    const old = form.elements.day ? new FormData(form) : null,
      hot = fires({ kind }),
      t0 = old ? iso(old.get('day'), old.get('time')) : start,
      t = Number.isFinite(t0) ? t0 : start;
    k = old?.get('kiln') || k;
    form.replaceChildren(
      ...[
        pick(
          'kind',
          'What is it?',
          Object.entries(KINDS).map(([v, x]) => [v, v === 'test' ? 'Test tiles' : x.name]),
          kind,
          v => {
            kind = v.target.value;
            if (kind === 'test') form.querySelector('[name=kiln][value=kt]')?.click();
            paint();
            form.querySelector('[name=kind]:checked').focus();
          },
        ),
        hot || kind === 'repair'
          ? pick(
              'kiln',
              kind === 'repair' ? 'Which kiln?' : 'Kiln',
              KILNS.map(x => [x.id, x.name]),
              kind === 'test' && !old?.get('kiln') ? 'kt' : k,
            )
          : null,
        !hot && kind !== 'open'
          ? field(
              'title',
              kind === 'class' ? 'Name of the class' : 'What needs doing',
              el('input', {
                type: 'text',
                required: true,
                maxLength: 60,
                autocomplete: 'off',
                value: old?.get('title') || '',
              }),
            )
          : null,
        times(t),
        el(
          'div',
          { className: 'two' },
          field(
            'long',
            'Hours',
            el('input', {
              type: 'number',
              inputMode: 'decimal',
              min: hot ? 8 : 0.5,
              max: hot ? 14 : 12,
              step: 0.5,
              required: true,
              value: KINDS[kind].hours,
            }),
          ),
          field(
            'who',
            hot ? 'Loaded by' : kind === 'class' ? 'Teacher' : kind === 'repair' ? 'Who is coming' : 'On duty',
            el('input', {
              type: 'text',
              autocomplete: 'off',
              value: old?.get('who') || (kind === 'repair' ? '' : 'Theo'),
            }),
          ),
        ),
        w.say,
        el(
          'div',
          { className: 'acts' },
          el('button', { type: 'submit', className: 'a-btn primary u-press', textContent: 'Add it' }),
          el('button', {
            type: 'button',
            className: 'a-btn u-press',
            textContent: 'Cancel',
            onclick: () => dialog.close(),
          }),
        ),
      ].filter(Boolean),
    );
    w.tell();
  };
  paint();
  form.onsubmit = v => {
    v.preventDefault();
    if (!w.tell()) return form.querySelector('.say button')?.focus();
    const d = new FormData(form),
      { start: a, end, k: into } = w.read(),
      e = {
        id: `n${Date.now()}`,
        kind,
        start: a,
        end,
        who: d.get('who') || 'Nobody named',
        ...(into ? { kiln: into } : {}),
        ...(fires({ kind }) ? { load: '' } : { title: d.get('title') || 'Open studio' }),
      };
    list = save([...list, e]);
    landed = e.id;
    day = midnight(a);
    shown = { entry: e };
    dialog.close();
    draw();
    toast(`${called(e)} added, ${span(e)}`, {
      action: 'Undo',
      onAction: () => {
        list = save(list.filter(x => x !== e));
        draw();
      },
    });
  };
  fill(h, form);
  form.querySelector('[name=kind]:checked').focus();
}

phone.addEventListener('change', draw);
draw();
