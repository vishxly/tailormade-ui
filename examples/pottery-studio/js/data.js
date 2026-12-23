// The studio's records. Figures for November come from the books; the calendar is kept in this browser so that a change made on one screen shows on the others.
// ponytail: localStorage stands in for the studio's server. Swap load() and save() for two requests when there is one.
export const NOW = new Date(2026, 11, 1, 14, 20); // the example is set on the first of the month, in the afternoon
export const HOUR = 36e5,
  DAY = 24 * HOUR;

export const IN = [
  { id: 'memberships', name: 'Memberships', value: 7310, from: '86 members at £85' },
  { id: 'classes', name: 'Classes', value: 5240, from: '131 places at £40' },
  { id: 'firing', name: 'Firing fees', value: 2180, from: '545 pieces at £4' },
  { id: 'shop', name: 'Shop', value: 1890, from: '126 sales, £15 on average' },
];
export const OUT = [
  { id: 'wages', name: 'Wages', value: 5350, from: 'Theo £3,150, teachers £2,200' },
  { id: 'rent', name: 'Rent', value: 4600, from: 'One payment, on the 1st' },
  { id: 'clay', name: 'Clay and glaze', value: 2460, from: 'Clay £1,640, glaze materials £820' },
  { id: 'electricity', name: 'Electricity', value: 1970, from: '7,036 units at 28p' },
  { id: 'repairs', name: 'Repairs', value: 640, from: 'Wheel motor £410, extractor fan £230' },
];
export const MONTHS = [
  ['Mar', 13100, 12600, 1120],
  ['Apr', 13480, 12820, 1150],
  ['May', 12900, 12700, 1190],
  ['Jun', 11800, 12450, 1210],
  ['Jul', 12250, 12300, 1260],
  ['Aug', 14600, 13900, 1430],
  ['Sep', 15240, 14310, 1610],
  ['Oct', 15900, 14750, 1790],
  ['Nov', 16620, 15020, 1970],
].map(([name, came, went, power]) => ({ name, came, went, power, kept: came - went }));
export const ROSE = [
  [520, 'More firings: 37 in November, 24 in March'],
  [210, 'Dearer power: 28p a unit, up from 25p'],
  [120, 'Kiln 2 runs two hours longer on worn elements. They are changed on Thursday'],
]; // March to November, adds up to 850
export const OWED = [
  ['Rosalind Acheson', 'October membership, 17 pieces fired', 47, 153],
  ['Idris Kamara', 'November membership', 30, 85],
  ['Mei-Lin Foster', 'November membership', 30, 85],
  ['Tomasz Wilk', 'November membership', 30, 85],
  ['Beth Okafor', '16 pieces fired', 24, 64],
  ['Gwen Pritchard', '13 pieces fired', 19, 52],
  ['Samir Haddad', 'One class place', 16, 40],
  ['Juno Marsh', '7 pieces fired', 9, 28],
  ['Alistair Crowe', '5 pieces fired', 6, 20],
].map(([name, what, days, sum]) => ({ name, what, days, sum }));
export const SHELF = [
  ['Rosalind Acheson', '5 bowls', 5, 50],
  ['Juno Marsh', '3 mugs', 3, 30],
  ['Samir Haddad', '2 bowls', 2, 22],
  ['Gwen Pritchard', '1 large jar', 1, 13],
  ['Tomasz Wilk', '4 tiles', 4, 7],
  ['Beth Okafor', '2 plates', 2, 3],
].map(([name, what, n, days]) => ({ name, what, n, days }));

export const KILNS = [
  { id: 'k1', name: 'Kiln 1', holds: 90 },
  { id: 'k2', name: 'Kiln 2', holds: 90 },
  { id: 'kt', name: 'Test kiln', holds: 10 },
];
export const kiln = id => KILNS.find(k => k.id === id);
export const KINDS = {
  bisque: { name: 'Bisque', title: 'Bisque firing', heat: '1,000°', hours: 12 },
  glaze: { name: 'Glaze', title: 'Glaze firing', heat: '1,240°', hours: 14 },
  test: { name: 'Test', title: 'Test tiles', heat: '1,240°', hours: 8 },
  class: { name: 'Class', hours: 2.5 },
  open: { name: 'Open studio', hours: 7 },
  repair: { name: 'Repair', hours: 2 },
};
export const fires = e => e.kind === 'bisque' || e.kind === 'glaze' || e.kind === 'test';

/* ---- words ---- */
export const pounds = n => `${n < 0 ? '−' : ''}£${Math.abs(Math.round(n)).toLocaleString('en-GB')}`;
export const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const date = (t, o = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Date(t).toLocaleDateString('en-GB', o).replace(',', '');
export const midnight = (t, n = 0) => {
  const d = new Date(t);
  return +new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
};
export const fullHour = t => {
  const d = new Date(t);
  return +new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + (d.getMinutes() ? 1 : 0));
}; // the next whole hour, by the clock on the wall
export const monday = t => midnight(t, -((new Date(t).getDay() + 6) % 7));
export const sameDay = (a, b) => midnight(a) === midnight(b);
export const near = t =>
  sameDay(t, NOW) ? 'today' : midnight(t) === midnight(NOW, 1) ? 'tomorrow' : date(t, { weekday: 'long' }); // only used inside this week
export const hours = ms => {
  const h = Math.floor(ms / HOUR),
    m = Math.round((ms % HOUR) / 6e4);
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ');
};
export const span = e =>
  sameDay(e.start, e.end)
    ? `${date(e.start)} ${hm(e.start)} – ${hm(e.end)}`
    : `${date(e.start)} ${hm(e.start)} – ${date(e.end, { weekday: 'short' })} ${hm(e.end)}`;
export const called = e => (fires(e) ? `${KINDS[e.kind].title}, ${kiln(e.kiln).name}` : e.title);

/* ---- the calendar ---- */
const at = (mon, day, h) =>
  +new Date(
    new Date(mon).getFullYear(),
    new Date(mon).getMonth(),
    new Date(mon).getDate() + day,
    Math.floor(h),
    (h % 1) * 60,
  );
function plan() {
  const list = [],
    put = (mon, day, h, len, kind, more) => {
      const start = at(mon, day, h);
      list.push({ id: `e${list.length + 1}`, kind, start, end: start + len * HOUR, ...more });
    };
  const fire = (mon, day, h, len, kind, k, who = 'Theo', load = '') =>
    put(mon, day, h, len, kind, { kiln: k, who, load });
  const usual = m => {
    // an ordinary week: nine firings
    fire(m, 0, 18, 12, 'bisque', 'k1');
    fire(m, 2, 20, 14, 'glaze', 'k1');
    fire(m, 4, 19, 14, 'glaze', 'k1', 'Hana');
    fire(m, 6, 20, 12, 'glaze', 'k1');
    fire(m, 1, 8, 10, 'bisque', 'k2');
    fire(m, 3, 19, 12, 'glaze', 'k2');
    fire(m, 5, 10, 12, 'bisque', 'k2', 'Hana');
    fire(m, 2, 9, 8, 'test', 'kt');
    fire(m, 5, 9, 9, 'test', 'kt', 'Priya');
  };
  const people = (m, days = 7) => {
    const c = (d, h, len, title, who, went, of) => d < days && put(m, d, h, len, 'class', { title, who, went, of }),
      o = (d, h, len, who) => d < days && put(m, d, h, len, 'open', { title: 'Open studio', who });
    o(0, 10, 7, 'Hana');
    c(0, 18.5, 2.5, 'Throwing for beginners', 'Theo', 10, 10);
    c(1, 10, 2.5, 'Hand-building', 'Priya', 7, 10);
    c(1, 19, 2.5, 'Glazing evening', 'Theo', 9, 10);
    o(2, 10, 7, 'Hana');
    c(2, 18.5, 2.5, 'Throwing, next steps', 'Theo', 8, 10);
    o(3, 13, 5, 'Priya');
    c(3, 18.5, 2.5, 'Slip trailing', 'Nadia', 8, 10);
    o(4, 10, 10, 'Theo');
    c(5, 10, 3, 'Family clay morning', 'Priya', 12, 12);
    o(5, 14, 4, 'Hana');
    o(6, 11, 5, 'Nadia');
  };
  const w = d => +new Date(2026, 10, d); // Monday the d-th of November
  for (const d of [2, 9, 16, 23]) {
    usual(w(d));
    people(w(d));
  }
  const now = w(30);
  people(now);
  fire(now, 0, 19, 12, 'bisque', 'k2', 'Theo', 'Monday beginners, 58 pots');
  fire(now, 1, 7, 14, 'glaze', 'k1', 'Theo', 'Members’ shelf, 84 pots');
  fire(now, 1, 9, 8, 'test', 'kt', 'Priya', '9 tiles, new tin white');
  fire(now, 2, 6, 10, 'bisque', 'k2', 'Theo', 'Family morning, 61 pots');
  fire(now, 2, 18, 12, 'bisque', 'k1', 'Theo', 'Wednesday class, 70 pots');
  fire(now, 3, 20, 8, 'test', 'kt', 'Priya', '10 tiles');
  fire(now, 4, 19, 14, 'glaze', 'k1', 'Hana', 'Shop stock, 66 pots');
  fire(now, 5, 8, 12, 'glaze', 'k2', 'Theo', 'Members’ shelf, 80 pots');
  fire(now, 6, 11, 8, 'test', 'kt', 'Priya', '8 tiles');
  put(now, 3, 10, 2, 'repair', {
    title: 'Kiln 2 elements',
    who: 'Marta Lind, Northfire',
    kiln: 'k2',
    note: 'The kiln has to be cold and empty.',
  });
  for (const d of [37, 44]) {
    usual(w(d));
    people(w(d));
  }
  people(w(51), 3);
  fire(w(51), 0, 18, 12, 'glaze', 'k1');
  fire(w(51), 0, 9, 12, 'glaze', 'k2');
  fire(w(51), 1, 9, 8, 'test', 'kt', 'Priya'); // last firings before the holiday
  return list;
}
const KEY = 'slipware-calendar-1';
let kept;
export function load() {
  if (!kept) {
    try {
      kept = JSON.parse(localStorage.getItem(KEY));
    } catch {
      /* private window */
    }
    kept ||= plan();
  }
  return kept;
}
export function save(list) {
  kept = list;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* it still works until the page closes */
  }
  return kept;
}

export const inKiln = (k, list = load()) => list.filter(e => e.kiln === k).sort((a, b) => a.start - b.start);
export const clash = (k, start, end, but, list = load()) =>
  inKiln(k, list).find(e => e.id !== but && e.start < end && e.end > start); // what is in the way, if anything
export function gaps(k, from, to, list = load()) {
  const out = [];
  let t = from;
  for (const e of inKiln(k, list)) {
    if (e.end <= from || e.start >= to) continue;
    if (e.start > t) out.push([t, e.start]);
    t = Math.max(t, e.end);
  }
  if (t < to) out.push([t, to]);
  return out;
}
export const nextFree = (k, from, len, but, list = load()) => {
  let t = from,
    e;
  while ((e = clash(k, t, t + len, but, list))) t = e.end;
  return t;
};
export const firing = (k, t = +NOW, list = load()) => inKiln(k, list).find(e => e.start <= t && e.end > t);
export const opensNext = (k, t = +NOW, list = load()) => inKiln(k, list).find(e => e.start > t); // the next thing that will fill it
