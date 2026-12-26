// The Honey House rules: prices, limits and open days. No page code in here.
// Change a price or a date in this block and every sum, reason and day follows.
// The same prices are also written out as words in index.html: change them there too.
const RULES = {
  first: 1.5, after: 1.2, firstUpTo: 20,   // ordinary, pounds a frame
  heather: 2.8,                            // heather, pounds a frame
  fewest: 8,                               // ordinary only: the machine won’t start with less
  most: 60,                                // one person, one day
  opens: '2027-07-01', closes: '2027-09-30',
  weekdays: [2, 4, 6],                     // Tuesday, Thursday, Saturday
  heatherDay: 4,                           // Thursday
  shut: { '2027-08-14': "We’re shut on Saturday 14 August. We’re both judging at the county show." },
};

// Dates travel as 'YYYY-MM-DD' and are read at noon, so clocks changing can’t move a day.
const asDate = iso => new Date(iso + 'T12:00:00');
const asIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const sayDay = iso => { const d = asDate(iso); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const money = n => '£' + n.toFixed(2);

// Every Tuesday, Thursday and Saturday of the season, the shut one included.
const SEASON = (() => {
  const out = [];
  for (const d = asDate(RULES.opens); asIso(d) <= RULES.closes; d.setDate(d.getDate() + 1))
    if (RULES.weekdays.includes(d.getDay())) out.push(asIso(d));
  return out;
})();

function price(frames, kind) {
  if (kind === 'heather') return [{ frames, each: RULES.heather }];
  const first = Math.min(frames, RULES.firstUpTo), rest = frames - first;
  return [{ frames: first, each: RULES.first }, ...(rest ? [{ frames: rest, each: RULES.after }] : [])];
}
const total = lines => lines.reduce((t, l) => t + Math.round(l.frames * l.each * 100), 0) / 100;

// Why a day can’t be had, or '' if it can. The telephone is answered 6 to 8 in the evening,
// after we shut, so today is already too late.
function dayProblem(iso, kind, today) {
  if (RULES.shut[iso]) return RULES.shut[iso];
  if (iso < today) return `${sayDay(iso)} has gone.`;
  if (iso === today) return "It’s too late for today. Gwen answers the telephone in the evening, after we’ve shut.";
  if (kind === 'heather' && asDate(iso).getDay() !== RULES.heatherDay)
    return `Ivor presses heather by hand, on Thursdays only, so ${sayDay(iso)} won’t do.`;
  return '';
}

// The nearest day before and the nearest after that would do.
function nearDays(iso, kind, today) {
  const ok = SEASON.filter(d => !dayProblem(d, kind, today));
  return [ok.filter(d => d < iso).pop(), ok.find(d => d > iso)].filter(Boolean);
}

function framesProblem(text, kind) {
  const t = text.trim();
  if (!t) return null;
  if (!/^\d+$/.test(t)) return /^\d*[.,]\d+$/.test(t)
    ? { ask: true, why: 'We count whole frames. Put in a number such as 24.' }
    : { ask: true, why: 'Put in just the number, such as 24.' };
  const n = Number(t);
  if (n === 0) return { ask: true, why: 'Put in how many frames you have, such as 24.' };
  if (n > RULES.most) return { why: `${n > 9999 ? 'That' : n} is more than we can do. The most for one person in a day is ${RULES.most}. Ask Gwen about another day for the rest.`, make: RULES.most };
  if (kind !== 'heather' && n < RULES.fewest) return { why: `${n} ${n === 1 ? 'frame' : 'frames'} isn’t enough. We need at least ${RULES.fewest} frames to start the machine.`, make: RULES.fewest };
  return null;
}

if (typeof module !== 'undefined') module.exports = { RULES, SEASON, price, total, dayProblem, nearDays, framesProblem, sayDay, money };
