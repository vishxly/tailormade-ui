// The question: did November pay for itself, from what, on what, and is anything getting worse? The heading answers the first, the two trails the next two.
import { el } from '../../../assets/app/app.js';
import { IN, OUT, MONTHS, OWED, ROSE, pounds } from './data.js';
import { $, wanted, plain, crack, slip, sr } from './frame.js';
const sum = a => a.reduce((n, x) => n + x.value, 0),
  came = sum(IN),
  went = sum(OUT),
  last = MONTHS.at(-2),
  before = MONTHS.at(-3),
  power = MONTHS.map(m => m.power),
  hero = $('hero'),
  main = $('under'),
  oldest = OWED[0];
const more = power.at(-1) - power[0],
  spare = IN.find(x => x.id === 'firing').value - power.at(-1),
  owed = OWED.reduce((n, x) => n + x.sum, 0),
  k = n => (n / 1000).toFixed(1);

// one scale for both trails: the wider total is the full width
function trail(name, cls, parts, total) {
  let at = 0;
  const li = parts.map(p => {
    const a = at / came,
      w = p.value / came;
    at += p.value;
    return el(
      'li',
      { style: `--a:${a};--w:${w}`, className: w < 0.05 ? 'tiny' : '' },
      el(
        'a',
        { href: `#${p.id}`, 'aria-label': `${p.name}, ${pounds(p.value)}. See what is behind it` },
        slip('feather', `--stroke:${(500 / p.value) * 100}%`),
        el('span', { className: 'lab' }, p.name, ' ', el('b', { textContent: pounds(p.value) })),
      ),
    );
  });
  if (total < came)
    li.push(
      el(
        'li',
        { className: 'left', style: `--a:${total / came};--w:${(came - total) / came}` },
        'Kept',
        el('b', { textContent: pounds(came - total) }),
      ),
    );
  return el(
    'section',
    { className: cls },
    el('h2', {}, name, ' ', el('b', { textContent: pounds(total) })),
    el('ol', {}, ...li),
  );
}
const key = tone => slip('thin key', `--tone:var(--${tone})`),
  b = n => el('b', { textContent: pounds(n) });

function draw() {
  hero.append(
    el('h1', { className: 'big', textContent: `November kept ${pounds(came - went)}` }),
    el(
      'p',
      { className: 'sub' },
      key('slip'),
      b(came),
      ' came in and ',
      key('honey'),
      b(went),
      ' went out. October kept ',
      b(last.kept),
      ', September ',
      b(before.kept),
      '. One stroke of the feather is £500.',
    ),
    el('div', { className: 'flow' }, trail('Came in', 'came', IN, came), trail('Went out', 'went', OUT, went)),
  );

  const top = Math.max(...power),
    cols = el(
      'ol',
      { className: 'cols', 'aria-label': 'Electricity by month' },
      ...MONTHS.map(m =>
        el(
          'li',
          {},
          el(
            'span',
            { className: 'bar', style: `--v:${(m.power / top) * 86}` },
            slip('thin'),
            el('b', { textContent: m.power.toLocaleString('en-GB') }),
          ),
          el('span', { textContent: m.name }),
        ),
      ),
    );
  cols.lastChild.querySelector('b').textContent = pounds(power.at(-1));
  const list = el(
    'ul',
    { className: 'owed' },
    ...OWED.map(o =>
      el(
        'li',
        { className: o.days > 30 ? 'late' : o.days > 20 ? 'due' : '' },
        el('span', { className: 'd' }, String(o.days), el('small', { textContent: 'days' })),
        el('span', { className: 'n' }, el('b', { textContent: o.name }), el('span', { textContent: o.what })),
        el('span', { className: 'm', textContent: pounds(o.sum) }),
      ),
    ),
  );
  const row = (name, f, g = f) =>
    el(
      'tr',
      {},
      el(
        'th',
        { scope: 'row' },
        el('span', { className: 'f', textContent: name[0] }),
        el('span', { className: 's', textContent: name[1] }),
      ),
      ...MONTHS.map(m =>
        el(
          'td',
          {},
          el('span', { className: 'f', textContent: f(m) }),
          el('span', { className: 's', 'aria-hidden': 'true', textContent: g(m) }),
        ),
      ),
    );
  const plot = el(
    'tr',
    { className: 'plot' },
    el('th', { scope: 'row', textContent: 'Kept' }),
    ...MONTHS.map(m =>
      el(
        'td',
        { style: `--v:${Math.abs(m.kept) * 0.092}` },
        el('i', { className: m.kept < 0 ? 'down' : 'up', 'aria-hidden': 'true' }),
        el('b', { textContent: `${m.kept < 0 ? '−' : ''}${Math.abs(m.kept).toLocaleString('en-GB')}` }),
      ),
    ),
  );
  plot.lastChild.querySelector('b').textContent = pounds(MONTHS.at(-1).kept);
  const made = (name, parts) =>
    el(
      'section',
      {},
      el('h2', { textContent: name }),
      el(
        'ul',
        { className: 'made' },
        ...parts.map(p =>
          el(
            'li',
            { id: p.id },
            el('b', { textContent: p.name }),
            el('span', { className: 'm', textContent: pounds(p.value) }),
            el('span', { textContent: p.from }),
          ),
        ),
      ),
    );

  main.append(
    el(
      'div',
      { className: 'sec pair' },
      el(
        'section',
        {},
        el('h2', { textContent: 'Electricity is getting worse' }),
        el('p', {
          textContent: `It cost ${pounds(more)} more in November than in March. Firing fees still cover it, with ${pounds(spare)} to spare.`,
        }),
        cols,
        el(
          'ul',
          { className: 'why', 'aria-label': 'What pushed it up' },
          ...ROSE.map(([n, t]) =>
            el('li', {}, el('b', { textContent: `+${pounds(n)}` }), el('span', { textContent: t })),
          ),
        ),
        el('a', {
          className: 'a-btn u-press',
          href: 'assistant.html?ask=electricity',
          textContent: 'Ask the assistant about it',
        }),
      ),
      el(
        'section',
        {},
        el('h2', { textContent: `${OWED.length === 9 ? 'Nine' : OWED.length} members owe ${pounds(owed)}` }),
        el('p', {
          textContent: `The oldest, ${pounds(oldest.sum)} from ${oldest.name.split(' ')[0]}, is ${oldest.days} days late.`,
        }),
        list,
        el('a', {
          className: 'a-btn primary u-press',
          href: 'assistant.html?ask=owed',
          textContent: 'Write to all nine',
        }),
      ),
    ),
    el(
      'section',
      { className: 'sec' },
      el('h2', { textContent: 'Each month since July kept more than the last' }),
      el('p', { textContent: 'What was left once everything was paid, in pounds. June and July ran at a loss.' }),
      el(
        'table',
        { className: 'months' },
        el('caption', { className: 'a-sr', textContent: 'Kept, came in and went out, March to November 2026' }),
        el('colgroup', {}, ...Array.from({ length: 10 }, () => el('col'))),
        el(
          'thead',
          {},
          el('tr', {}, el('th', {}, sr('Month')), ...MONTHS.map(m => el('th', { scope: 'col', textContent: m.name }))),
        ),
        el(
          'tbody',
          {},
          plot,
          row(
            ['Came in', 'In, k'],
            m => m.came.toLocaleString('en-GB'),
            m => k(m.came),
          ),
          row(
            ['Went out', 'Out, k'],
            m => m.went.toLocaleString('en-GB'),
            m => k(m.went),
          ),
        ),
      ),
    ),
    el('div', { className: 'sec pair even' }, made('What came in', IN), made('What it went on', OUT)),
    el('div', { className: 'foot' }),
  );
}

if (wanted === 'loading') {
  hero.setAttribute('aria-busy', 'true');
  hero.append(
    el('h1', { className: 'big', textContent: 'Adding up November' }),
    el('p', { className: 'sub', textContent: 'Reading the bank feed and the bills.' }),
    el(
      'div',
      { style: 'display:grid;gap:44px;margin:64px 0 60px' },
      el('div', { className: 'wet', style: 'height:58px' }),
      el('div', { className: 'wet', style: 'height:58px;width:90%' }),
    ),
  );
} else if (wanted === 'empty')
  hero.append(
    el('h1', { className: 'big', textContent: 'Nothing in and nothing out yet' }),
    el('p', {
      className: 'sub',
      textContent:
        'The first payment lays the first trail here. Connect the studio’s bank account in the office, or look at a finished month to see how it reads.',
    }),
    el('div', { className: 'score', style: 'margin:40px 0 22px' }, 'Bare clay'),
    el('button', {
      type: 'button',
      className: 'c-btn fill u-press',
      style: 'margin-bottom:24px',
      textContent: 'Show November',
      onclick: plain,
    }),
  );
else if (wanted === 'error')
  hero.append(
    el('h1', { className: 'big', textContent: 'The figures did not arrive' }),
    el('p', {
      className: 'sub',
      textContent:
        'The bank feed did not answer. Nothing has changed in the accounts, and the calendar and assistant still work.',
    }),
    crack(),
    el('button', {
      type: 'button',
      className: 'c-btn fill u-press',
      style: 'margin-bottom:24px',
      textContent: 'Try again',
      onclick: plain,
    }),
  );
else {
  draw();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}
