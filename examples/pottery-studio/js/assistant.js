// What Theo asks between jobs, answered from the same records the other two screens show. The answers are prepared; the calendar in them is the real one.
// ponytail: each question is matched by a few words. A real assistant replaces reply(), and passes `signal` to its request.
import { el } from '../../../assets/app/app.js';
import { chat } from '../../../assets/app/chat.js';
import {
  NOW,
  HOUR,
  KILNS,
  OWED,
  SHELF,
  ROSE,
  MONTHS,
  load,
  save,
  clash,
  gaps,
  kiln,
  KINDS,
  called,
  span,
  hm,
  date,
  midnight,
  pounds,
  fires,
} from './data.js';
import { $, wanted, plain, crack, slip, svg } from './frame.js';
import { board, status } from './board.js';

const day = (n, h) => midnight(NOW, n) + h * HOUR,
  first = n => n.split(' ')[0],
  list = () => load(),
  go = u => ({
    open: () => {
      location.href = u;
    },
  });
let fast = false;
const wait = (ms, signal) =>
  new Promise((yes, no) => {
    if (fast) return yes();
    const t = setTimeout(yes, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(t);
        no(new DOMException('Stopped', 'AbortError'));
      },
      { once: true },
    );
  });
const speak = async (reply, text, signal) => {
  for (const w of text.match(/\S+\s*/g)) {
    reply.write(w);
    await wait(w.includes('\n') ? 120 : 26, signal);
  }
};
const look = async (reply, signal, ...steps) => {
  for (const [doing, found, ms = 650] of steps) {
    const s = reply.step(doing);
    await wait(ms, signal);
    s.done(found);
  }
};
const card = (title, ...inside) =>
  el('section', { className: 'slab card on-clay' }, el('h2', { textContent: title }), ...inside);
const offers = (reply, ...all) =>
  reply.show(
    el(
      'div',
      { className: 'offers' },
      ...all.map(([label, ask], i) =>
        el('button', {
          type: 'button',
          className: `a-btn u-press${i ? '' : ' primary'}`,
          textContent: label,
          onclick: () => (ask.startsWith('/') ? (location.href = ask.slice(1)) : talk.send(ask)),
        }),
      ),
    ),
  );
const letters = all =>
  el(
    'div',
    { className: 'letters' },
    ...all.map(([to, text], i) =>
      el('details', { open: !i }, el('summary', { textContent: `To ${to}` }), el('p', { textContent: text })),
    ),
  );
async function post(reply, signal, all, done) {
  const n = all.length,
    ok = await reply.allow({
      title: n === 1 ? 'Send this message?' : `Send these ${n} messages?`,
      detail: letters(all),
      yes: n === 1 ? 'Send it' : `Send ${n} messages`,
      no: 'Do not send',
    });
  if (!ok) return speak(reply, 'Nothing was sent.', signal);
  await look(reply, signal, [n === 1 ? 'Sending the message' : `Sending ${n} messages`, 'Sent', 900]);
  return speak(reply, done, signal);
}

/* ---- the answers ---- */
async function kilns({ signal, reply }) {
  // read from the calendar, so it stays true after something was moved
  const from = day(1, 17),
    to = day(1, 23),
    all = list(),
    free = KILNS.filter(k => !clash(k.id, from, to, null, all)),
    big = free.find(k => k.id !== 'kt'),
    stretch = k => gaps(k.id, +NOW, day(6, 0), all).find(([a, b]) => a <= from && b >= to);
  await look(
    reply,
    signal,
    [
      'Reading the kiln calendar',
      `${all.filter(e => fires(e) && e.start < day(6, 0) && e.end > +NOW).length} firings to Sunday`,
    ],
    [
      'Checking what comes after',
      all.some(e => e.kind === 'repair' && e.end > NOW) ? 'A repair visit' : 'Nothing in the way',
      500,
    ],
  );
  reply.sources([{ title: 'Kiln calendar, Wednesday', ...go('calendar.html?day=2026-12-02') }]);
  const say = k => {
    const [a, b] = stretch(k),
      next = all.find(e => e.kiln === k.id && e.start === b);
    return `**${k.name}.** It is empty from ${a <= NOW ? 'now' : hm(a)} until ${date(b, { weekday: 'long' })} ${hm(b)}${next?.kind === 'repair' ? ', when Marta comes to change its elements' : next ? ', when the next firing goes in' : ''} [1].`;
  };
  await speak(
    reply,
    big
      ? say(big)
      : free.length
        ? 'Only the **test kiln**, and it holds about ten pots. Both large kilns are taken [1].'
        : 'None of them. All three are taken from five until eleven [1].',
    signal,
  );
  reply.show(
    card(
      'Tomorrow midday to Thursday midday',
      el(
        'div',
        { className: 'hrs', 'aria-hidden': 'true' },
        ...['12:00', '18:00', '00:00', '06:00', '12:00'].map(t => el('span', { textContent: t })),
      ),
      board({
        from: day(1, 12),
        to: day(2, 12),
        list: all,
        words: true,
        lines: 4,
        best: big && { kiln: big.id, at: from },
        note: k => (clash(k.id, from, to, null, all) ? 'Taken' : 'Free'),
      }),
    ),
  );
  if (!big) return offers(reply, ['Open the calendar', '/calendar.html']);
  const start = day(1, 19),
    len = 12 * HOUR,
    fits = !clash(big.id, start, start + len, null, all);
  await speak(
    reply,
    `${free.length > 1 ? 'The test kiln is free too, but it only holds about ten pots. ' : ''}${fits ? `A twelve-hour bisque lit at 19:00 opens at 07:00, ${stretch(big)[1] - start - len <= 4 * HOUR ? `${Math.round((stretch(big)[1] - start - len) / HOUR)} hours before it is needed` : 'with time to spare'}.` : ''}`,
    signal,
  );
  if (fits)
    offers(
      reply,
      [`Put a bisque in ${big.name} at 19:00`, `Put a bisque in ${big.name} tomorrow at 19:00`],
      ['Open the calendar', '/calendar.html?day=2026-12-02'],
    );
}
async function book({ text, signal, reply }) {
  const k = /kiln 1/i.test(text) ? 'k1' : /test/i.test(text) ? 'kt' : 'k2',
    start = day(1, 19),
    end = start + 12 * HOUR,
    why = clash(k, start, end, null, list());
  if (why) {
    await look(reply, signal, ['Reading the kiln calendar', 'Taken']);
    await speak(
      reply,
      `${kiln(k).name} is already taken: ${called(why).toLowerCase().replace('kiln', 'Kiln')}, ${span(why)}. Nothing was changed.`,
      signal,
    );
    return offers(reply, ['Open the calendar', '/calendar.html?day=2026-12-02']);
  }
  await wait(500, signal);
  const e = { id: `a${Date.now()}`, kind: 'bisque', kiln: k, start, end, who: 'Theo', load: '' };
  const ok = await reply.allow({
    title: 'Put this on the calendar?',
    detail: el(
      'dl',
      { className: 'a-facts' },
      ...[
        ['What', KINDS.bisque.title],
        ['Kiln', kiln(k).name],
        ['Lit', `${date(start, { weekday: 'long', day: 'numeric', month: 'long' })}, ${hm(start)}`],
        ['Opens', `${date(end, { weekday: 'long' })}, ${hm(end)}`],
      ].flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]),
    ),
    yes: 'Put it on',
    no: 'Not now',
  });
  if (!ok) return speak(reply, 'Left as it was.', signal);
  save([...list(), e]);
  aside();
  await speak(
    reply,
    `Done. ${kiln(k).name} is yours from 19:00 tomorrow. Write down what is in it when you load it.`,
    signal,
  );
  offers(reply, ['See it on the calendar', `/calendar.html?day=2026-12-02&new=${e.id}`]);
}
async function shelf({ signal, reply }) {
  const late = SHELF.filter(s => s.days > 21),
    n = a => a.reduce((x, s) => x + s.n, 0);
  await look(
    reply,
    signal,
    ['Reading the shelf list', `${n(SHELF)} pieces, ${SHELF.length} people`],
    ['Working out how long each has waited', `${late.length} over three weeks`, 500],
  );
  await speak(
    reply,
    `Seventeen pieces from six people. **${first(late[0].name)}, ${first(late[1].name)} and ${first(late[2].name)}** have left theirs for more than three weeks, ten pieces between them.`,
    signal,
  );
  reply.show(
    card(
      'Days on the shelf',
      el(
        'ul',
        { className: 'shelf' },
        ...SHELF.map(s =>
          el(
            'li',
            { className: s.days > 21 ? 'late' : '' },
            el('span', { textContent: s.name }),
            el(
              'span',
              { className: 'bar', style: `--v:${s.days / 50}` },
              slip('thin'),
              el('span', {}, el('b', { textContent: `${s.days} days` }), `, ${s.what}`),
            ),
          ),
        ),
      ),
    ),
  );
  await speak(reply, 'Rosalind also owes £153, the oldest bill in the book. One message could cover both.', signal);
  offers(
    reply,
    ['Write to the three', 'Write to Rosalind, Juno and Samir'],
    ['Write to all six', 'Write to everyone with pots on the shelf'],
  );
}
const pots = s => [
  s.name,
  `Hello ${first(s.name)},\n\nYour ${s.what.replace(/^\d+ /, '')} ${s.n === 1 ? 'has' : 'have'} been out of the kiln since ${date(midnight(NOW, -s.days), { day: 'numeric', month: 'long' })} and ${s.n === 1 ? 'is' : 'are'} waiting on the shelf by the door. Could you collect ${s.n === 1 ? 'it' : 'them'} by Sunday? We need the space for the next firing.${s.name === 'Rosalind Acheson' ? '\n\nThere is also £153 to pay, for October’s membership and 17 pieces fired. You can pay at the desk when you come.' : ''}\n\nOpen studio is Wednesday 10:00 to 17:00 and Thursday 13:00 to 18:00.\n\nTheo, Slipware`,
];
async function writeShelf({ text, signal, reply }) {
  const to = /every|all/i.test(text) ? SHELF : SHELF.filter(s => s.days > 21);
  await wait(600, signal);
  await speak(
    reply,
    `Here ${to.length === 1 ? 'it is' : 'they are'}. Open each name to read the message first.`,
    signal,
  );
  return post(
    reply,
    signal,
    to.map(pots),
    `All ${to.length === 6 ? 'six' : 'three'} are sent. Replies come to the studio’s inbox, and a name leaves the list when the pots do.`,
  );
}
async function power({ signal, reply }) {
  const a = MONTHS[0].power,
    b = MONTHS.at(-1).power,
    tones = ['honey', 'copper', 'ember'],
    names = ['13 more firings', 'Price, 25p to 28p a unit', 'Kiln 2’s worn elements'];
  await look(
    reply,
    signal,
    ['Reading the electricity bills', 'March to November'],
    ['Counting the firings', '24 then, 37 now'],
    ['Comparing how long each kiln takes', 'Kiln 2 is slower', 800],
  );
  reply.sources([
    { title: 'Electricity by month', ...go('index.html#electricity') },
    { title: 'Firings in November', ...go('calendar.html?view=month&day=2026-11-15') },
  ]);
  await speak(
    reply,
    `Mostly because you fire more. The bill was ${pounds(a)} in March and ${pounds(b)} in November, so ${pounds(b - a)} more [1].`,
    signal,
  );
  reply.show(
    card(
      'From March’s bill to November’s',
      el(
        'div',
        { className: 'rise' },
        el(
          'div',
          { className: 'bars', 'aria-hidden': 'true' },
          slip('', `--v:${a}`),
          ...ROSE.map(([n], i) => slip('', `--v:${n};--tone:var(--${tones[i]})`)),
        ),
        el(
          'ul',
          {},
          el(
            'li',
            { style: '--tone:var(--slip)' },
            el('i', { 'aria-hidden': 'true' }),
            el('span', { textContent: 'March' }),
            el('b', { textContent: pounds(a) }),
          ),
          ...ROSE.map(([n], i) =>
            el(
              'li',
              { style: `--tone:var(--${tones[i]})` },
              el('i', { 'aria-hidden': 'true' }),
              el('span', { textContent: names[i] }),
              el('b', { textContent: `+${pounds(n)}` }),
            ),
          ),
          el('li', {}, el('span'), el('span', { textContent: 'November' }), el('b', { textContent: pounds(b) })),
        ),
      ),
    ),
  );
  await speak(
    reply,
    'You lit the kilns 37 times in November and 24 times in March [2]. Each firing costs about £40, and members paid for them: firing fees came to £2,180.\n\nThe part you can fix is Kiln 2. It runs about two hours longer than it did in spring. Marta changes its elements on Thursday morning, so that £120 should go.',
    signal,
  );
  offers(reply, ['See Thursday’s visit', '/calendar.html?day=2026-12-03']);
}
async function owed({ signal, reply }) {
  const all = OWED.reduce((n, o) => n + o.sum, 0);
  await look(
    reply,
    signal,
    ['Reading unpaid bills', `${OWED.length} members`],
    ['Checking who has been reminded', 'Nobody yet', 500],
  );
  reply.sources([{ title: 'Money, November', ...go('index.html') }]);
  await speak(
    reply,
    `Nine members owe ${pounds(all)} altogether [1]. Rosalind’s is the oldest, at 47 days, and a quarter of the whole.\n\n| Member | Days late | Owes |\n|---|---|---|\n${OWED.map(o => `| ${o.name} | ${o.days} | ${pounds(o.sum)} |`).join('\n')}`,
    signal,
  );
  offers(
    reply,
    ['Write to all nine', 'Write to all nine who owe money'],
    ['Only to Rosalind', 'Write to Rosalind about the £153'],
  );
}
const bill = o => [
  o.name,
  `Hello ${first(o.name)},\n\n${pounds(o.sum)} is still open on your Slipware account: ${o.what[0].toLowerCase() + o.what.slice(1).replace('october', 'October')}. It was due ${date(midnight(NOW, -o.days), { day: 'numeric', month: 'long' })}.`.replace(
    /november|october/g,
    m => m[0].toUpperCase() + m.slice(1),
  ) +
    '\n\nYou can pay at the desk or by bank transfer. If something is wrong with the bill, or you need more time, just reply.\n\nHana, Slipware',
];
async function writeOwed({ text, signal, reply }) {
  const to = /nine/i.test(text) ? OWED : OWED.slice(0, 1);
  await wait(600, signal);
  await speak(
    reply,
    to.length === 1 ? 'Here it is.' : 'Here they are. Each has its own amount and date; open a name to read it first.',
    signal,
  );
  return post(
    reply,
    signal,
    to.map(bill),
    to.length === 1
      ? 'Sent to Rosalind. The reply will come to the studio’s inbox.'
      : 'All nine are sent. I will not remind anyone again unless you ask.',
  );
}
async function tonight({ signal, reply }) {
  const all = list(),
    eve = all.filter(e => !fires(e) && e.start >= day(0, 17) && e.start < day(1, 0)),
    open = all.filter(e => fires(e) && e.end > NOW && e.end < day(1, 0)).sort((a, b) => a.end - b.end);
  await look(reply, signal, ['Reading today’s calendar', `${eve.length + open.length} things left`]);
  reply.sources([{ title: 'Today', ...go('calendar.html') }]);
  await speak(
    reply,
    `${eve.length ? eve.map(e => `**${e.title}** from ${hm(e.start)} to ${hm(e.end)}${e.of ? `, ${e.went} of ${e.of} places taken` : ''} [1].`).join('\n') : 'No class tonight [1].'}\n\n${open.map(e => `- ${kiln(e.kiln).name} can be opened at ${hm(e.end)}${eve.some(x => x.start < e.end && x.end > e.end) ? ', while the class is still on' : ''}`).join('\n')}`,
    signal,
  );
}
async function reply(m) {
  document.querySelectorAll('.offers').forEach(x => x.remove());
  const q = m.text.toLowerCase();
  await wait(600, m.signal);
  if (/^put .*kiln/.test(q)) return book(m);
  if (/^write/.test(q)) return /shelf|juno/.test(q) ? writeShelf(m) : writeOwed(m);
  if (/electric|bill go|power|energy/.test(q)) return power(m);
  if (/shelf|waiting|collect|pots/.test(q)) return shelf(m);
  if (/owe|unpaid|paid|money/.test(q)) return owed(m);
  if (/tonight|today|this evening/.test(q)) return tonight(m);
  if (/kiln|free|fire|firing/.test(q)) return kilns(m);
  return speak(
    m.reply,
    'This example only knows a few answers: which kiln is free tomorrow evening, whose pots are on the shelf, why the electricity went up, who owes money, and what is on tonight. Ask one of those, or press one below.',
    m.signal,
  );
}
const ASK = {
  kiln: 'Which kiln is free tomorrow evening?',
  shelf: 'Whose pots are still waiting on the shelf?',
  electricity: 'Why did the electricity bill go up?',
  owed: 'Who owes us money?',
  tonight: 'What is on tonight?',
};

/* ---- speaking, for hands with clay on them. Only where the browser can do it ---- */
function mic() {
  const Hear = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Hear) return el('span');
  const b = el(
    'button',
    { type: 'button', className: 'a-btn plain u-press', 'aria-pressed': 'false' },
    Object.assign(
      svg('0 0 24 24', [
        'M12 4a2.5 2.5 0 0 0-2.500 2.500v5a2.500 2.500 0 0 0 5 0v-5A2.500 2.500 0 0 0 12 4zM6.500 11.500a5.500 5.500 0 0 0 11 0M12 17v3',
      ]),
      {},
    ),
    el('span', { textContent: 'Speak' }),
  );
  b.firstChild.classList.add('mic');
  let ear = null;
  const said = t => {
      b.lastChild.textContent = t;
    },
    over = () => {
      ear = null;
      b.setAttribute('aria-pressed', 'false');
    };
  b.onclick = () => {
    if (ear) return ear.stop();
    ear = new Hear();
    ear.lang = 'en-GB';
    said('Listening. Press to stop');
    b.setAttribute('aria-pressed', 'true');
    let heard = '';
    ear.onresult = e => {
      heard = e.results[0][0].transcript;
    };
    ear.onerror = e => {
      said(e.error === 'not-allowed' ? 'Microphone is blocked' : 'Did not hear that');
      setTimeout(() => said('Speak'), 2600);
      over();
    };
    ear.onend = () => {
      if (!ear) return;
      over();
      said('Speak');
      if (heard) talk.send(heard);
    };
    try {
      ear.start();
    } catch {
      over();
      said('Speak');
    }
  };
  return b;
}

/* ---- the studio now, beside the talk ---- */
function aside() {
  const all = list(),
    a = day(0, 0),
    b = day(1, 0),
    eve = all.find(e => e.kind === 'class' && e.start > NOW && e.start < b),
    k = el('div', { className: 'mini' });
  const rows = board({ from: a, to: b, list: all, lines: 1 });
  k.append(
    ...rows.children,
    el(
      'p',
      { className: 'hrs', 'aria-hidden': 'true' },
      ...['00:00', '06:00', '12:00', '18:00', '24:00'].map(t => el('span', { textContent: t })),
    ),
  );
  $('aside').replaceChildren(
    el('section', {}, el('h2', { textContent: 'The kilns today' }), k),
    eve
      ? el(
          'section',
          {},
          el('h2', { textContent: 'Tonight' }),
          el('p', { className: 'fact', textContent: `${hm(eve.start)} ${eve.title}` }),
          el('p', { textContent: `${eve.went} of ${eve.of} places taken` }),
        )
      : '',
    el(
      'section',
      {},
      el('h2', { textContent: 'Coming up' }),
      el(
        'ul',
        { className: 'soon' },
        ...all
          .filter(e => e.start > b && (fires(e) || e.kind === 'repair'))
          .sort((x, y) => x.start - y.start)
          .slice(0, 4)
          .map(e =>
            el(
              'li',
              {},
              el('span', { textContent: `${date(e.start, { weekday: 'short' })} ${hm(e.start)}` }),
              el('span', { textContent: fires(e) ? `${KINDS[e.kind].name}, ${kiln(e.kiln).name}` : e.title }),
            ),
          ),
      ),
    ),
    el(
      'section',
      {},
      el('h2', { textContent: 'On the shelf' }),
      el('p', {
        className: 'fact',
        textContent: `${SHELF.reduce((n, s) => n + s.n, 0)} pieces from ${SHELF.length} people`,
      }),
      el('p', { textContent: `The oldest has waited ${SHELF[0].days} days` }),
    ),
  );
  $('brief').replaceChildren(
    ...KILNS.map(k =>
      el(
        'span',
        {},
        el('b', { textContent: k.name }),
        ` ${status(k, all)
          .replace(/^\w+, opens/, 'opens')
          .replace(/^Free/, 'free')
          .replace(/ until .*/, ' now')}`,
      ),
    ),
  );
}

/* ---- the page ---- */
let talk;
const home = $('talk');
function start(hello = true, past = []) {
  const box = el('div', { style: 'display:flex;flex:1;min-width:0' });
  home.replaceChildren(box);
  talk?.stop();
  talk = chat(box, {
    onSend: reply,
    key: 'slipware-ask',
    placeholder: matchMedia('(max-width: 800px)').matches
      ? 'Ask a question'
      : 'Ask about the kilns, the shelf or the money',
    files: false,
    tool: mic(),
    past,
    note: 'It reads the studio’s records and can be wrong. It asks before it sends or changes anything.',
    ...(hello
      ? {
          intro: 'What do you need to know?',
          suggestions: [
            ['kiln', 'From the calendar'],
            ['shelf', '17 pieces, six people'],
            ['electricity', 'Bills since March'],
            ['owed', 'Nine members'],
            ['tonight', 'Classes and kilns'],
          ].map(([k, hint]) => ({ label: ASK[k], hint })),
        }
      : {}),
  });
  const quick = el(
    'div',
    { className: 'quick', role: 'group', 'aria-label': 'Common questions' },
    ...['kiln', 'shelf', 'electricity', 'owed'].map(k =>
      el('button', {
        type: 'button',
        className: 'a-btn u-press',
        textContent: {
          kiln: 'Free kiln tomorrow?',
          shelf: 'Pots on the shelf',
          electricity: 'Electricity bill',
          owed: 'Who owes money?',
        }[k],
        onclick: () => {
          if (!talk.busy || box.querySelector('.a-allow:not(.over)')) talk.send(ASK[k]);
        },
      }),
    ),
  );
  box.querySelector('.a-dock > .a-err').before(quick);
  if (hello) quick.hidden = true;
  const see = new MutationObserver(() => {
    if (!box.classList.contains('empty')) {
      quick.hidden = false;
      see.disconnect();
    }
  });
  see.observe(box, { attributes: true });
  return talk;
}
const asked = ASK[new URLSearchParams(location.search).get('ask')];
aside();
$('fresh').onclick = () => {
  start();
  talk.focus();
};
if (wanted === 'loading') {
  home.setAttribute('aria-busy', 'true');
  home.append(
    el('span', { className: 'a-sr', textContent: 'Opening the conversation' }),
    el(
      'div',
      { style: 'display:grid;gap:14px;align-content:start;width:min(100%,768px);margin:0 auto;padding:20px 24px' },
      ...[
        'width:52%;height:46px;justify-self:end',
        'width:94%;height:16px',
        'width:70%;height:16px',
        'width:100%;height:210px',
        'width:60%;height:16px',
      ].map(style => el('span', { className: 'u-skeleton', style })),
    ),
  );
} else if (wanted === 'error') {
  home.style.cssText = 'overflow:auto';
  home.append(
    el(
      'div',
      { style: 'width:min(100%,768px);margin:auto;padding:20px 24px' },
      el(
        'section',
        { className: 'slab card on-clay' },
        el('h2', {
          className: 'big',
          style: 'font-size:clamp(26px,3vw,38px)',
          textContent: 'The assistant is not answering',
        }),
        el('p', {
          className: 'sub',
          style: 'font-size:16px',
          textContent: 'The connection dropped. The calendar and the money still work, and nothing was sent.',
        }),
        crack(),
        el('button', { type: 'button', className: 'c-btn fill u-press', textContent: 'Try again', onclick: plain }),
      ),
    ),
  );
} else if (wanted === 'empty') start();
else if (asked) {
  history.replaceState(null, '', location.pathname);
  start(false).send(asked);
} else {
  // the conversation as it stands this afternoon: two questions asked before lunch, the second still waiting for a decision
  fast = true;
  const signal = new AbortController().signal,
    told = f => ({ answer: reply => f({ reply, signal }) });
  start(false, [
    { text: ASK.electricity },
    told(power),
    { text: ASK.shelf },
    {
      answer: async reply => {
        await shelf({ reply, signal });
        fast = false;
      },
    },
  ]);
  home.querySelector('.a-log .in').prepend(el('p', { className: 'stamp', textContent: 'This morning' }));
}
