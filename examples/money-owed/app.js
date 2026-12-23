// The question this screen answers: who should Jo chase today, and will enough come in for Friday's wages?
const $ = id => document.getElementById(id),
  ME = 'Jo';
const params = new URLSearchParams(location.search);
let view = {
  state: params.get('state'),
  show: params.get('show') || 'all',
  q: params.get('q') || '',
  sort: 'chase',
  dir: 1,
  open: null,
  form: null,
  active: null,
};

/* Dates and money */
const at = d => Date.parse(d + 'T12:00Z'),
  days = (a, b) => Math.round((at(b) - at(a)) / 864e5);
const addDays = n => new Date(at(TODAY) + n * 864e5).toISOString().slice(0, 10);
const fmt = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o });
const F = {
  short: fmt({ day: 'numeric', month: 'short' }),
  week: fmt({ weekday: 'short', day: 'numeric', month: 'short' }),
  day: fmt({ weekday: 'long' }),
  long: fmt({ day: 'numeric', month: 'long', year: 'numeric' }),
};
const short = d => F.short.format(at(d)).replace(' ', '\u00a0'),
  week = d => F.week.format(at(d)).replace(',', '').replace(/ /g, '\u00a0'); // a date never breaks over two lines
const near = d => ({ 0: 'today', 1: 'tomorrow', '-1': 'yesterday' })[days(TODAY, d)] || week(d);
const cap = s => s[0].toUpperCase() + s.slice(1);
const money = n =>
  '£' +
  n.toLocaleString('en-GB', { minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 });
const p2 = n => Math.round(n * 100) / 100,
  sum = (a, f) => p2(a.reduce((t, x) => t + f(x), 0));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* Facts about one invoice. Everything on the screen comes from these. */
const net = v => sum(v.l, x => x[1]),
  total = v => p2(net(v) * 1.2),
  paid = v => sum(v.pay || [], x => x[1]),
  owed = v => p2(total(v) - paid(v));
const late = v => Math.max(0, days(v.d, TODAY));
const lastProm = v => v.prom?.at(-1),
  promised = v => owed(v) > 0 && !v.dis && lastProm(v)?.[1] >= TODAY,
  broken = v => owed(v) > 0 && !v.dis && lastProm(v)?.[1] < TODAY;
const lastRem = v => v.rem?.at(-1),
  waiting = v => lastRem(v) && days(lastRem(v)[0], TODAY) <= 4;
const level = n => (n >= 30 ? 3 : n >= 14 ? 2 : 1);
const byFriday = v => promised(v) && lastProm(v)[1] <= WAGE_DAY;
const find = n => INVOICES.find(v => v.n === +n),
  openOnes = () => INVOICES.filter(v => owed(v) > 0),
  paidOnes = () => INVOICES.filter(v => !owed(v) && v.pay.at(-1)[0] >= WEEK_START);

const SHOW = [
  ['all', 'All', () => true],
  ['chase', 'Chase today', v => group(v) === 'chase'],
  ['late', 'Overdue', v => late(v) > 0],
  ['broken', 'Broken promise', broken],
  ['promised', 'Promised', promised],
  ['part', 'Part paid', v => paid(v) > 0],
  ['dispute', 'In dispute', v => !!v.dis],
  ['week', 'Due this week', v => v.d >= TODAY && v.d <= WEEK_END],
  ['later', 'Not due yet', v => v.d > WEEK_END],
  ['paid', 'Paid', v => !owed(v)],
];
if (!SHOW.some(s => s[0] === view.show)) view.show = 'all';
const GROUPS = [
  ['chase', 'Chase today', v => late(v) && !waiting(v)],
  ['wait', 'Reminded, waiting to hear', v => late(v)],
  ['promised', 'Promised', null],
  ['dispute', 'In dispute', null],
  ['week', 'Due this week', v => v.d <= WEEK_END],
  ['later', 'Not due yet', () => true],
  ['paid', 'Paid in full this week', null],
];
const group = v => (!owed(v) ? 'paid' : v.dis ? 'dispute' : promised(v) ? 'promised' : GROUPS.find(g => g[2]?.(v))[0]);

/* Friday's wages: money in since Monday, plus promises that fall by Friday */
function wages() {
  const came = INVOICES.flatMap(v =>
    (v.pay || [])
      .filter(p => p[0] >= WEEK_START && p[0] <= TODAY)
      .map(p => ({
        v,
        amt: p[1],
        when: p[0],
        seq: p[4] || 0,
        kind: 'in',
        text: `${money(p[1])} from ${v.c}, in ${near(p[0])}`,
      })),
  ).sort((a, b) => a.seq - b.seq || (a.when < b.when ? -1 : a.when > b.when ? 1 : a.amt - b.amt));
  const due = openOnes()
    .filter(byFriday)
    .sort((a, b) => (lastProm(a)[1] < lastProm(b)[1] ? -1 : 1))
    .map(v => ({
      v,
      amt: owed(v),
      kind: 'prom',
      text: `${money(owed(v))} from ${v.c}, promised for ${near(lastProm(v)[1])}`,
    }));
  const inn = sum(came, x => x.amt),
    prom = sum(due, x => x.amt);
  return { bricks: [...came, ...due], inn, prom, gap: p2(WAGES - inn - prom) };
}
// The first late invoice that would close the gap by itself
const closer = gap =>
  gap > 0
    ? openOnes()
        .filter(v => group(v) === 'chase' && owed(v) >= gap)
        .sort((a, b) => late(b) - late(a))[0]
    : null;

/* The wall: three courses up to the line, four on a phone, all to one scale. A brick that runs on carries an arrow and its name in both
   places. What goes over the wages is laid above the line. */
function drawWall() {
  const w = wages(),
    ready = !view.state,
    small = matchMedia('(max-width: 640px)').matches,
    N = small ? 4 : 3,
    C = WAGES / N,
    courses = Array.from({ length: N + 1 }, () => []);
  const open = find(view.open),
    maybe =
      open && w.gap > 0 && owed(open) > 0 && !open.dis && !promised(open)
        ? {
            v: open,
            amt: Math.min(owed(open), w.gap),
            kind: 'maybe',
            text: `${money(owed(open))} from ${open.c} would go here`,
          }
        : null;
  let x = 0;
  const lay = b => {
    let left = b.amt,
      first = true;
    while (left > 0.001 && x < (N + 1) * C - 0.001) {
      const k = Math.floor(x / C + 1e-9),
        take = Math.min(left, (k + 1) * C - x);
      courses[k].push({ ...b, take, first, last: left - take < 0.001 });
      x += take;
      left -= take;
      first = false;
    }
  };
  if (ready) [...w.bricks, maybe].filter(Boolean).forEach(lay);
  const gapFrom = x;
  if (x < WAGES) lay({ amt: WAGES - x, kind: 'gap' });
  // Put the label on the widest piece of a brick that runs over two courses
  const pieces = courses.flat(),
    widest = p =>
      pieces
        .filter(q => q.v === p.v && q.kind === p.kind && q.seq === p.seq)
        .reduce((a, q) => (q.take > a.take ? q : a)) === p;
  $('wall').innerHTML = courses
    .map((c, i) =>
      c.length || i < N
        ? `<div class="course${i === N ? ' over' : ''}">${c
            .map(p => {
              const style = `style="width:${(p.take / C) * 100}%"`,
                cls = `bk ${p.kind}${p.first ? '' : ' from'}${p.last ? '' : ' on'}${view.laid === p.v?.n + p.kind ? ' laid' : ''}`;
              if (p.kind === 'gap')
                return `<span class="${cls}" ${style}>${ready && !maybe && widest(p) ? `<span class="t">${money(WAGES - gapFrom)} to find</span>` : ''}</span>`;
              const label = `<span class="t">${p.first ? '' : '→ '}<span class="nm">${esc(p.v.s || p.v.c)}</span>${widest(p) ? ` <b>${money(p.kind === 'maybe' ? owed(p.v) : p.amt)}</b>` : ''}${p.last || small ? '' : ' →'}</span>`;
              if (small) return `<span class="${cls}" ${style}>${label}</span>`;
              return `<button type="button" class="${cls}" ${style} data-open="${p.v.n}" title="${esc(p.text)}" aria-label="${esc(p.text)}${p.first ? '' : ', rest of the brick'}" ${p.first ? '' : 'tabindex="-1"'}>${label}</button>`;
            })
            .join('')}</div>`
        : '',
    )
    .join('');
  if (small) {
    $('wall').setAttribute('role', 'img');
    $('wall').setAttribute('aria-label', w.bricks.map(b => b.text).join('. ') || 'Nothing in yet');
  } else {
    $('wall').removeAttribute('role');
    $('wall').removeAttribute('aria-label');
  }
  $('wall').setAttribute('aria-busy', view.state === 'loading');
  fitBricks();
  const best = closer(w.gap),
    g = $('gap'),
    y = $('why');
  if (view.state === 'loading') {
    g.innerHTML = `<b>${money(WAGES)}</b> <span>needed for Friday’s wages</span>`;
    y.textContent = 'Adding up what has come in…';
  } else if (view.state === 'error') {
    g.innerHTML = `<b>${money(WAGES)}</b> <span>needed for Friday’s wages</span>`;
    y.textContent = 'What is coming in shows here once the invoices load.';
  } else {
    g.classList.toggle('met', w.gap <= 0);
    g.innerHTML =
      w.inn >= WAGES
        ? `<b>${money(p2(w.inn - WAGES))}</b> <span>over Friday’s wages, all of it in</span>`
        : w.gap <= 0
          ? `<b>${money(-w.gap)}</b> <span>over Friday’s wages, if every promise is kept</span>`
          : `<b>${money(w.gap)}</b> <span>still to find for Friday’s wages</span>`;
    y.innerHTML =
      w.gap <= 0
        ? 'Friday is Christmas Day. Bacs and cheques will not clear, so watch that it lands by Thursday.'
        : `Friday is Christmas Day. Bacs and cheques will not clear, so it needs to land by Thursday.${openOnes().length ? '' : ' There is nobody left to chase.'}`;
  }
  $('fix').innerHTML =
    ready && best
      ? `<button type="button" class="link" data-open="${best.n}">${esc(best.c)} alone would cover it</button>`
      : '';
  $('key').innerHTML = ready
    ? `<li><i class="bk in"></i>In since Monday <b>${money(w.inn)}</b></li><li><i class="bk prom"></i>Promised by Friday <b>${money(w.prom)}</b></li><li class="aside">Bank balance not counted</li>`
    : '';
  return { w, best };
}
function fitBricks() {
  // a brick shows name and amount, or the amount, or nothing. Never a cut word
  for (const b of $('wall').querySelectorAll('.bk')) {
    b.classList.remove('nonm', 'not');
    const t = b.firstElementChild;
    if (!t) continue;
    if (t.offsetWidth > b.clientWidth - 8) b.classList.add('nonm');
    if (t.offsetWidth > b.clientWidth - 4) b.classList.add('not');
  }
}

/* Marks: the same brick means the same thing in the list, the panel and the wall */
const lateMark = v =>
  !owed(v)
    ? '<span class="late paidmk">Paid</span>'
    : late(v)
      ? `<span class="late l${level(late(v))}${broken(v) ? ' cracked' : ''}"><b>${late(v)}</b> <span>${late(v) === 1 ? 'day' : 'days'} <br>late</span></span>`
      : `<span class="late l0">${v.d === TODAY ? 'due today' : `in ${plural(-days(v.d, TODAY), 'day')}`}</span>`;
const nth = n => ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][n] || n + 'th';
function standing(v) {
  // [mark, main, more]
  const r = v.rem?.length || 0,
    last = lastRem(v),
    said = r
      ? `${plural(r, 'reminder')}, last ${near(last[0]).replace(/^(\w{3})\s/, 'on $1\u00a0')}`
      : 'No reminder sent yet';
  if (!owed(v)) return ['in', `Paid ${near(v.pay.at(-1)[0])}`, v.pay.at(-1)[2]];
  if (v.dis) return ['dis', 'In dispute', v.dis[1]];
  if (promised(v))
    return ['prom', `Promised for ${near(lastProm(v)[1])}`, byFriday(v) ? 'Counted towards Friday’s wages' : ''];
  if (late(v) && waiting(v))
    return ['sent', `Reminded ${near(last[0])}`, `${nth(r)} reminder, by ${last[1].toLowerCase()}`];
  if (broken(v)) return ['broken', `Promised ${week(lastProm(v)[1])}, nothing came`, said];
  if (late(v)) return ['', said, v.note?.at(-1)?.[1] || ''];
  return [
    '',
    v.d <= WEEK_END ? `Due ${near(v.d).replace(/^\w{3}\s.*/, F.day.format(at(v.d)))}` : `Due ${week(v.d)}`,
    '',
  ];
}
const mark = k => (k ? `<i class="mk ${k}" aria-hidden="true"></i>` : '');

/* The list */
const PAY = ['pay', 'Payment'],
  REMIND = ['remind', 'Remind'],
  ACTIONS = {
    chase: [REMIND, PAY],
    wait: [REMIND, PAY],
    promised: [PAY],
    dispute: [['note', 'Add a note']],
    week: [PAY],
    later: [PAY],
    paid: [['', 'Open']],
  };
const RULE = 'The one that closes the gap, then broken promises, then the longest late';
const SORT = {
  late: (a, b) => days(b.d, a.d),
  owed: (a, b) => owed(b) - owed(a),
  name: (a, b) => a.c.localeCompare(b.c),
};
const words = v => `${v.c} ${v.j} ${v.n}`.toLowerCase().replace(/’/g, "'");
function visible() {
  const test = SHOW.find(s => s[0] === view.show)[2],
    q = view.q.trim().toLowerCase().replace(/’/g, "'").split(/\s+/);
  const best = closer(wages().gap),
    rank = v => (v === best ? 0 : broken(v) ? 1 : 2),
    order = view.sort === 'chase' ? (a, b) => rank(a) - rank(b) || SORT.late(a, b) : SORT[view.sort];
  const found = (view.show === 'paid' ? paidOnes() : openOnes())
    .filter(v => test(v) && q.every(w => words(v).includes(w)))
    .sort((a, b) => order(a, b) * view.dir || a.n - b.n);
  return GROUPS.map(g => [g, found.filter(v => group(v) === g[0])]).filter(g => g[1].length);
}
function row(v, g, best) {
  const [m, main, more] = standing(v),
    closes = v === best,
    hot = g === 'chase' && (closes || broken(v)),
    on = v.n === view.active,
    tab = on ? 0 : -1;
  return `<tr role="row" class="row${v.n === view.open ? ' current' : ''}${hot ? ' hot' : ''}" data-n="${v.n}">
<td role="cell" class="c-late">${lateMark(v)}</td>
<th role="rowheader" scope="row" class="c-who"><button type="button" class="open" tabindex="${tab}">${esc(v.c)}</button><span class="more2">${esc(v.j)}</span></th>
<td role="cell" class="c-stand"><span class="main">${mark(m)}${esc(main)}</span>${closes ? '<span class="more2"><span class="closes">Would close the wages gap</span></span>' : more ? `<span class="more2">${esc(more)}</span>` : ''}</td>
<td role="cell" class="c-due">${short(v.d)}<span class="more2">No. ${v.n}</span></td>
<td role="cell" class="c-owed"><b>${money(owed(v) || total(v))}</b>${paid(v) ? `<span class="more2">${owed(v) ? `of ${money(total(v))}` : 'paid'}</span>` : ''}</td>
<td role="cell" class="c-act">${ACTIONS[g].map(([act, label]) => `<button type="button" class="btn ${hot && act === 'remind' ? 'primary' : g === 'chase' || g === 'wait' ? '' : 'plain'} press" data-act="${act}" tabindex="${tab}">${label}<span class="sr">, ${esc(v.c)}</span></button>`).join('')}<button type="button" class="btn icon press more" aria-label="More for ${esc(v.c)}" tabindex="${tab}">⋯</button></td></tr>`;
}
const HEADS = [
  ['late', 'Days late'],
  ['name', 'Customer and job'],
  [null, 'Where it stands'],
  [null, 'Due'],
  ['owed', 'Owed'],
];
function drawList(best, gap) {
  const box = $('list'),
    f = document.activeElement,
    keep = box.contains(f) &&
      f.closest('tr')?.dataset.n && [
        f.closest('tr').dataset.n,
        f.dataset.act ? `[data-act="${f.dataset.act}"]` : f.classList.contains('more') ? '.more' : '.open',
      ],
    keepSort = box.contains(f) && f.dataset.sort;
  const all = openOnes(),
    sets = view.state ? [] : visible(),
    shown = sets.flatMap(s => s[1]),
    filtered = view.show !== 'all' || view.q.trim();
  box.setAttribute('aria-busy', view.state === 'loading');
  if (!shown.some(v => v.n === view.active)) view.active = shown[0]?.n;
  const head = `<thead role="rowgroup"><tr role="row">${HEADS.map(([k, t]) => `<th role="columnheader" scope="col"${view.sort === k && k ? ` aria-sort="${view.dir > 0 === (k === 'name') ? 'ascending' : 'descending'}"` : ''}>${k ? `<button type="button" data-sort="${k}">${t}</button>` : t}</th>`).join('')}<th role="columnheader" scope="col"><span class="sr">Actions</span></th></tr></thead>`;
  const table = body => `<table role="table" aria-label="Open invoices">${head}${body}</table>`;
  const note = (cls, title, text, action) =>
    `<div class="state ${cls}"><div class="tiny" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h2>${title}</h2><p>${text}</p>${action ? `<button type="button" class="btn press${cls === 'error' ? ' primary' : ''}" id="way">${action}</button>` : ''}</div>`;
  if (view.state === 'loading')
    box.innerHTML = table(
      `<tbody role="rowgroup" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<tr role="row" class="row wait"><td class="c-late"><i class="sk" style="width:84px;height:36px"></i></td><td class="c-who"><i class="sk" style="width:${46 + ((i * 17) % 40)}%"></i><i class="sk thin" style="width:${40 + ((i * 23) % 30)}%"></i></td><td class="c-stand"><i class="sk" style="width:${40 + ((i * 13) % 35)}%"></i></td><td class="c-due"><i class="sk" style="width:60%"></i></td><td class="c-owed"><i class="sk" style="width:58%"></i></td><td class="c-act"></td></tr>`).join('')}</tbody>`,
    );
  else if (view.state === 'error')
    box.innerHTML = note(
      'error',
      'The invoices could not be loaded',
      'The connection may have dropped. Nothing has been changed or lost.',
      'Try again',
    );
  else if (!all.length && view.show !== 'paid')
    box.innerHTML =
      table('') +
      note(
        gap > 0 ? 'none' : 'done',
        'Nobody owes you anything',
        'Every invoice is paid. A new one shows here as soon as it is sent, and stays until the money is in.',
        'Check for new invoices',
      );
  else if (!shown.length)
    box.innerHTML =
      table('') +
      note(
        'none',
        'No invoice matches',
        view.q.trim()
          ? `Nothing for “${esc(view.q.trim())}”${view.show === 'all' ? '' : ` under ${SHOW.find(s => s[0] === view.show)[1]}`}. Try part of the name, the job or the number.`
          : `No open invoice is under ${SHOW.find(s => s[0] === view.show)[1]} just now.`,
        'Show all invoices',
      );
  else
    box.innerHTML = table(
      sets
        .map(
          ([g, rows]) =>
            `<tbody role="rowgroup" class="g-${g[0]}"><tr role="row" class="ghead"><th role="rowheader" scope="rowgroup" colspan="6"><h2>${g[1]}</h2><span>${plural(rows.length, 'invoice')}, ${money(sum(rows, g[0] === 'paid' ? total : owed))}</span>${g[0] === 'chase' && view.sort === 'chase' && rows.length > 1 ? `<span class="rule">${RULE}</span>` : ''}</th></tr>${rows.map(v => row(v, g[0], best)).join('')}</tbody>`,
        )
        .join(''),
    );
  if ($('way'))
    $('way').onclick =
      view.state || !all.length
        ? reload
        : () => {
            setShow('all');
            $('q').value = view.q = '';
            draw();
            $('list').querySelector('.open')?.focus();
          };
  box.querySelectorAll('.more').forEach(b => {
    const v = find(b.closest('tr').dataset.n);
    menu(b, () =>
      !owed(v)
        ? [{ label: 'Open invoice', hint: 'Enter', run: () => show(v.n) }]
        : [
            { label: 'Record payment', hint: 'P', run: () => show(v.n, 'pay') },
            { label: 'Note a promise', hint: 'N', run: () => show(v.n, 'promise') },
            { label: 'Send reminder', hint: 'R', run: () => show(v.n, 'remind') },
            { label: 'Add a note', run: () => show(v.n, 'note') },
            '-',
            { label: 'Open invoice', hint: 'Enter', run: () => show(v.n) },
          ],
    );
  });
  if (keep)
    (box.querySelector(`tr[data-n="${keep[0]}"] ${keep[1]}`) || box.querySelector('.row [tabindex="0"]'))?.focus({
      preventScroll: true,
    });
  if (keepSort) box.querySelector(`[data-sort="${keepSort}"]`)?.focus();
  const lates = all.filter(late);
  $('total').innerHTML =
    view.state === 'loading'
      ? 'Loading the invoices…'
      : view.state === 'error'
        ? 'Invoices not loaded'
        : !all.length
          ? 'Nothing is owed'
          : view.show === 'paid'
            ? `<b>${money(sum(shown, total))}</b> on invoices paid in full this week`
            : filtered
              ? `<b>${money(sum(shown, owed))}</b> on ${shown.length} of ${plural(all.length, 'invoice')}`
              : `<b>${money(sum(all, owed))}</b> owed on ${plural(all.length, 'invoice')}, <b>${money(sum(lates, owed))}</b> of it late`;
  const counts = SHOW.map(s => (view.state ? '' : (s[0] === 'paid' ? paidOnes() : all).filter(s[2]).length)),
    had = $('show').contains(document.activeElement);
  $('show').innerHTML = SHOW.map(
    ([k, t], i) =>
      `<label><input type="radio" name="show" value="${k}"${k === view.show ? ' checked' : ''}>${t} <span>${counts[i]}</span></label>`,
  ).join('');
  for (const x of [$('q'), $('show2'), $('sort2'), ...$('show').querySelectorAll('input')])
    x.disabled = view.state === 'error'; // nothing to search until the invoices are here
  if (had) $('show').querySelector(':checked').focus();
  $('show2').innerHTML = SHOW.map(
    ([k, t], i) =>
      `<option value="${k}"${k === view.show ? ' selected' : ''}>${t}${counts[i] === '' ? '' : ` (${counts[i]})`}</option>`,
  ).join('');
}

/* One invoice */
const TONE = [
  v =>
    `Hello ${v.c},\n\nInvoice ${v.n} (${v.j}) was due on ${F.long.format(at(v.d))}. ${money(owed(v))} is still to pay.\n\nIf it is already on its way, thank you, and please ignore this. If anything is wrong with the work or the bill, ring me and we will sort it out.\n\n${ME}\nHartley & Daughter`,
  v =>
    `Hello ${v.c},\n\nInvoice ${v.n} (${v.j}) is now ${plural(late(v), 'day')} late, and ${money(owed(v))} is still to pay. This is our ${nth((v.rem?.length || 0) + 1).toLowerCase()} reminder.\n\nPlease pay this week, or ring me today with a date that suits.\n\n${ME}\nHartley & Daughter`,
];
const toneFor = v => TONE[late(v) && v.rem?.length ? 1 : 0](v),
  smsFor = v =>
    `Hartley & Daughter: ${money(owed(v))} is still to pay on invoice ${v.n}${late(v) ? `, ${plural(late(v), 'day')} late` : `, due ${short(v.d)}`}. Please pay or ring us with a date. Thank you, ${ME}`;
const field = (id, label, input, help) =>
  `<div class="a-field"><label for="${id}">${label}</label>${input}${help ? `<small id="${id}-help">${help}</small>` : ''}</div>`;
const seg = (name, legend, opts, on) =>
  `<fieldset class="a-field"><legend>${legend}</legend><div class="seg">${opts.map(o => `<label><input type="radio" name="${name}" value="${o}"${o === on ? ' checked' : ''}>${o}</label>`).join('')}</div></fieldset>`;
const foot = label =>
  `<div class="ffoot"><button type="submit" class="btn primary press">${label}</button><button type="button" class="btn plain press" data-cancel>Cancel</button></div>`;
const FORMS = {
  pay: v =>
    `<h3>Record a payment</h3>${field('amount', 'Amount, £', `<input class="input amt" id="amount" name="amount" inputmode="decimal" autocomplete="off" required value="${owed(v).toFixed(2).replace(/\.00$/, '')}" aria-describedby="amount-help">`, 'Pays it in full')}${seg('how', 'How it was paid', ['Bank transfer', 'Card', 'Cheque', 'Cash'], 'Bank transfer')}${field('when', 'Date it came in', `<input class="input day" id="when" name="when" type="date" required value="${TODAY}" max="${TODAY}">`)}${foot(`Record ${money(owed(v))}`)}`,
  promise: v =>
    `<h3>Note a promise</h3><fieldset class="a-field"><legend>They will pay on</legend><div class="seg wrap">${[addDays(1), addDays(2), addDays(3), '2026-12-31'].map((d, i) => `<label><input type="radio" name="quick" value="${d}"${i === 1 ? ' checked' : ''}>${week(d)}</label>`).join('')}</div></fieldset>${field('pday', 'Or another day', `<input class="input day" id="pday" name="pday" type="date" required min="${TODAY}" value="${addDays(2)}">`)}${field('said', 'What they said (optional)', '<textarea class="input" id="said" name="said" rows="2"></textarea>')}${foot(`Note promise for ${week(addDays(2))}`)}`,
  remind: v =>
    `<h3>Send ${v.rem?.length ? `reminder ${v.rem.length + 1}` : 'the first reminder'}</h3>${v.dis ? '<p class="warnline">This invoice is in dispute. Settle that before you chase.</p>' : waiting(v) ? `<p class="warnline">They were last reminded ${near(lastRem(v)[0])}.</p>` : promised(v) ? `<p class="warnline">They promised to pay ${near(lastProm(v)[1])}.</p>` : ''}${seg('by', 'Send by', ['Email', 'Text'], 'Email')}${field('msg', 'Message', `<textarea class="input tall" id="msg" name="msg" required aria-describedby="msg-help">${esc(toneFor(v))}</textarea>`, `To ${v.e}`)}${foot('Send reminder')}`,
  note: () =>
    `<h3>Add a note</h3>${field('text', 'Note', '<textarea class="input" id="text" name="text" required rows="3" data-missing="Write the note first."></textarea>')}${foot('Save note')}`,
};
function events(v) {
  const bad = p => p[1] < TODAY && owed(v) > 0,
    items = [
      [v.i, '', 'Invoice sent', `${money(total(v))}, due ${short(v.d)}`],
      ...(v.rem || []).map((r, i) => [
        r[0],
        'sent',
        `${nth(i + 1)} reminder sent`,
        `By ${r[1].toLowerCase()}, ${r[2]}`,
        r[3],
      ]),
      ...(v.prom || []).map(p => [
        p[0],
        bad(p) ? 'broken' : 'prom',
        `Promised to pay on ${week(p[1])}`,
        `${bad(p) ? 'Nothing came. ' : ''}Noted by ${p[2]}`,
        p[3],
      ]),
      ...(v.dis ? [[v.dis[0], 'dis', 'Put in dispute', `${v.dis[1]}. Noted by ${v.dis[2]}`]] : []),
      ...(v.pay || []).map(p => [p[0], 'in', `${money(p[1])} paid`, `${p[2]}, recorded by ${p[3]}`, p[4]]),
      ...(v.note || []).map(n => [n[0], 'note', n[1], n[2], n[3]]),
    ];
  return items
    .map((x, i) => [...x, i])
    .sort((a, b) => (b[4] || 0) - (a[4] || 0) || (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : b.at(-1) - a.at(-1)));
}
function drawPanel(keepForm) {
  const v = find(view.open),
    box = $('panel');
  if (!v) return;
  const [m, main, more] = standing(v),
    fresh = view.fresh,
    list = events(v),
    order = visible().flatMap(s => s[1]),
    i = order.indexOf(v),
    done = !owed(v);
  if (keepForm && view.form) return; // never redraw over something half typed
  forms.abort();
  forms = new AbortController();
  box.innerHTML = `<header><h2 id="ptitle" tabindex="-1">${esc(v.c)}</h2><button type="button" class="btn icon press" data-step="-1" aria-label="Previous invoice"${i > 0 ? '' : ' disabled'}>↑</button><button type="button" class="btn icon press" data-step="1" aria-label="Next invoice"${i >= 0 && i < order.length - 1 ? '' : ' disabled'}>↓</button><button type="button" class="btn icon press" data-close aria-label="Close">✕</button></header>
<div class="sheet"><p class="ref">${esc(v.j)}<br>Invoice ${v.n}, due ${week(v.d)}</p>
<div class="big">${lateMark(v)}<p><b>${money(done ? total(v) : owed(v))}</b> <span>${done ? 'paid in full' : paid(v) ? `still owed of ${money(total(v))}` : 'owed'}</span></p></div>
${done ? '' : `<p class="now">${mark(m)}<span><b>${esc(main)}</b>${more ? `<br>${esc(more)}` : ''}</span></p>`}
<p class="contact"><a href="tel:${v.t.replace(/ /g, '')}">Call ${v.t}</a><a href="mailto:${v.e}">${v.e}</a></p>
${view.form ? `<form class="act a-form" id="form" aria-label="${{ pay: 'Record a payment', promise: 'Note a promise', remind: 'Send a reminder', note: 'Add a note' }[view.form]}">${FORMS[view.form](v)}</form>` : done ? '' : `<div class="acts"><button type="button" class="btn primary press" data-form="pay">Record payment</button><button type="button" class="btn press" data-form="promise">Note a promise</button><button type="button" class="btn press" data-form="remind">Send reminder</button></div>`}
<section><h3>What it is for</h3><table class="lines"><caption class="sr">Lines on invoice ${v.n}</caption><tbody>${v.l.map(l => `<tr><th scope="row">${esc(l[0])}</th><td>${money(l[1])}</td></tr>`).join('')}<tr class="dim"><th scope="row">VAT at 20%</th><td>${money(p2(net(v) * 0.2))}</td></tr><tr class="tot"><th scope="row">Total</th><td>${money(total(v))}</td></tr>${(v.pay || []).map(p => `<tr class="got"><th scope="row">Paid ${short(p[0])}, ${p[2].toLowerCase()}</th><td>−${money(p[1])}</td></tr>`).join('')}${paid(v) ? `<tr class="tot"><th scope="row">Still owed</th><td>${money(owed(v))}</td></tr>` : ''}</tbody></table></section>
<section><div class="sh"><h3>History</h3>${view.form === 'note' ? '' : '<button type="button" class="btn plain press" data-form="note">Add a note</button>'}</div><ol class="hist">${list.map(h => `<li${h[4] && h[4] === fresh ? ' class="fresh"' : ''}>${mark(h[1] || 'dot')}<div><b>${esc(h[2])}</b><span>${esc(h[3])}</span></div><time datetime="${h[0]}">${cap(near(h[0]).replace(/^\w{3}\s(?=\d)/, ''))}</time></li>`).join('')}</ol></section></div>`;
  box.hidden = false;
  document.body.classList.toggle('has-form', !!view.form);
  cover();
  if (view.form) wire(v);
}
const narrow = () => matchMedia('(max-width: 999px)').matches;
const cover = () => {
  for (const x of [$('left'), $('band')]) x.inert = !$('panel').hidden && narrow();
};
function show(n, form = null) {
  const was = view.open,
    i = +n;
  view.open = i;
  view.form = form && owed(find(i)) ? form : null;
  if (visible().some(s => s[1].some(v => v.n === i))) view.active = i;
  draw();
  if (was !== i) $('panel').scrollTop = 0;
  if (view.form) {
    const first = $('form').querySelector('.amt, textarea, :checked');
    first.focus();
    if (first.select && view.form === 'pay') first.select();
    $('form').scrollIntoView({ block: 'nearest' });
    if (view.form === 'remind') $('msg').setSelectionRange(0, 0);
  } else $('ptitle').focus({ preventScroll: true });
}
function hide() {
  const n = view.open;
  forms.abort();
  $('panel').hidden = true;
  view.open = view.form = null;
  document.body.classList.remove('has-form');
  cover();
  draw();
  (
    $('list').querySelector(`tr[data-n="${n}"] .open`) ||
    $('list').querySelector('.row [tabindex="0"]') ||
    $('q')
  ).focus();
}
function closeForm() {
  const was = view.form;
  view.form = null;
  drawPanel();
  ($('panel').querySelector(`[data-form="${was}"]`) || $('ptitle')).focus({ preventScroll: true });
}

const amount = s => {
  const t = String(s).replace(/[£,\s]/g, '');
  return /^\d+(\.\d{1,2})?$/.test(t) ? +t : NaN;
};
let clock = 0,
  forms = new AbortController();
const stamp = () => (view.fresh = ++clock);
function wire(v) {
  const f = $('form'),
    go = f.querySelector('[type=submit]'),
    kind = view.form;
  f.querySelector('[data-cancel]').onclick = closeForm;
  if (kind === 'pay')
    f.addEventListener('input', () => {
      const a = amount(f.amount.value),
        ok = a > 0 && a <= owed(v);
      go.textContent = ok ? `Record ${money(a)}` : 'Record payment';
      $('amount-help').textContent = !ok
        ? `${money(owed(v))} is owed`
        : a === owed(v)
          ? 'Pays it in full'
          : `Leaves ${money(p2(owed(v) - a))} owing`;
    });
  if (kind === 'promise')
    f.addEventListener('input', e => {
      if (e.target.name === 'quick') f.pday.value = e.target.value;
      else if (e.target.name === 'pday')
        f.querySelectorAll('[name=quick]').forEach(r => {
          r.checked = r.value === f.pday.value;
        });
      go.textContent = f.pday.value >= TODAY ? `Note promise for ${week(f.pday.value)}` : 'Note promise';
    });
  if (kind === 'remind') {
    let own = f.msg.value;
    f.addEventListener('change', e => {
      if (e.target.name !== 'by') return;
      const sms = f.by.value === 'Text';
      if (f.msg.value === own) f.msg.value = own = sms ? smsFor(v) : toneFor(v);
      $('msg-help').textContent = `To ${sms ? v.t : v.e}`;
    });
  }
  form(f, {
    signal: forms.signal,
    check: {
      amount: s => {
        const a = amount(s);
        return !(a > 0)
          ? 'Enter an amount in pounds, such as 250 or 99.50.'
          : a > owed(v)
            ? `Only ${money(owed(v))} is owed. Enter that or less.`
            : '';
      },
      when: d =>
        d > TODAY
          ? 'Enter today or an earlier day.'
          : d < v.i
            ? `The invoice was sent on ${short(v.i)}. Enter that day or later.`
            : '',
      pday: d => (d < TODAY ? 'Enter today or a later day.' : ''),
    },
    async save(d) {
      const k = stamp();
      if (kind === 'pay') {
        const a = amount(d.amount);
        act(
          v,
          `${money(a)} from ${v.c} recorded${a === owed(v) ? '. Paid in full' : `, ${money(p2(owed(v) - a))} still owed`}`,
          () => (v.pay ??= []).push([d.when, a, d.how, ME, k]),
          'in',
        );
      }
      if (kind === 'promise')
        act(
          v,
          `${v.c} will pay ${near(d.pday).replace(/^(\w{3})\s/, 'on $1\u00a0')}`,
          () => {
            (v.prom ??= []).push([TODAY, d.pday, ME, k]);
            if (d.said.trim()) (v.note ??= []).push([TODAY, d.said.trim(), ME, k]);
          },
          'prom',
        );
      if (kind === 'remind') act(v, `Reminder sent to ${v.c}`, () => (v.rem ??= []).push([TODAY, d.by, ME, k]));
      if (kind === 'note') act(v, `Note saved for ${v.c}`, () => (v.note ??= []).push([TODAY, d.text.trim(), ME, k]));
    },
  });
}

/* Changing things. Every change can be taken back, by the button or Ctrl Z */
const undos = [];
function act(v, text, change, laid) {
  const before = JSON.stringify(v),
    order = visible().flatMap(s => s[1]),
    next = order[order.indexOf(v) + 1] || order[order.indexOf(v) - 1],
    from = owed(v) && group(v);
  change();
  undos.push([v, before]);
  view.form = null;
  view.laid = laid && v.n + laid;
  draw();
  view.laid = null;
  if (!owed(v) && next) {
    view.active = next.n;
  }
  tint(v.n);
  const to = owed(v) && group(v),
    moved = to && to !== from ? `. Now under ${GROUPS.find(g => g[0] === to)[1]}` : '';
  toast(text + moved, { action: 'Undo', onAction: undo, ms: 9000 });
  if (view.open) {
    $('panel').scrollTop = 0;
    ($('panel').querySelector('.now') || $('panel').querySelector('.big')).classList.add('u-changed');
    $('ptitle').focus({ preventScroll: true });
  }
}
function undo() {
  const last = undos.pop();
  if (!last) return;
  const [v, before] = last;
  for (const k in v) delete v[k];
  Object.assign(v, JSON.parse(before));
  view.fresh = null;
  draw();
  tint(v.n);
  document.querySelectorAll('.u-toast').forEach(t => t.remove());
  toast(`Undone. ${v.c} is back as it was.`, { ms: 5000 });
  if (view.open) $('ptitle').focus({ preventScroll: true });
  else $('list').querySelector(`tr[data-n="${v.n}"] .open`)?.focus();
}
const tint = n => $('list').querySelector(`tr[data-n="${n}"]`)?.classList.add('u-changed');

function draw(keepForm) {
  const { w, best } = drawWall();
  drawList(best, w.gap);
  if (view.open) drawPanel(keepForm);
  address();
}
function address() {
  const p = new URLSearchParams();
  if (view.state || emptied) p.set('state', view.state || 'empty');
  if (view.show !== 'all') p.set('show', view.show);
  if (view.q.trim()) p.set('q', view.q.trim());
  if (view.open) p.set('invoice', view.open);
  try {
    history.replaceState(null, '', p.size ? '?' + p : location.pathname);
  } catch {
    /* opened from disk: the address stays as it is */
  }
}
function reload() {
  view.state = 'loading';
  draw();
  setTimeout(() => {
    view.state = null;
    if (emptied) {
      INVOICES.push(...emptied);
      emptied = null;
    }
    draw();
    $('list').querySelector('.open')?.focus({ preventScroll: true });
    announce('Invoices loaded');
  }, 500);
}
function setShow(k) {
  view.show = k;
  $('list').scrollTop = 0;
}
function setSort(k) {
  // up, down, then back to the order for chasing
  const third = view.sort === k && view.dir < 0;
  view.dir = view.sort === k && !third ? -1 : 1;
  view.sort = third ? 'chase' : k;
  $('sort2').value = view.sort;
  draw(true);
  announce(third ? 'Sorted by who to chase' : `Sorted by ${HEADS.find(h => h[0] === k)[1].toLowerCase()}`);
}

/* Listening */
$('q').value = view.q;
$('q').addEventListener('input', () => {
  view.q = $('q').value;
  $('list').scrollTop = 0;
  draw(true);
});
$('q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    $('list').querySelector('.row .open')?.focus();
  }
  if (e.key === 'Escape' && view.q) {
    e.preventDefault();
    e.stopPropagation();
    $('q').value = view.q = '';
    draw(true);
  }
});
$('show').addEventListener('change', e => {
  setShow(e.target.value);
  draw(true);
});
$('show2').addEventListener('change', e => {
  setShow(e.target.value);
  draw(true);
});
$('sort2').addEventListener('change', e => {
  view.sort = e.target.value;
  view.dir = 1;
  draw(true);
});
$('band').addEventListener('click', e => {
  const b = e.target.closest('[data-open]');
  if (b) show(b.dataset.open);
});
$('list').addEventListener('click', e => {
  const s = e.target.closest('[data-sort]');
  if (s) return setSort(s.dataset.sort);
  const r = e.target.closest('.row[data-n]');
  if (!r) return;
  const a = e.target.closest('[data-act]');
  if (a) show(r.dataset.n, a.dataset.act);
  else if (e.target.closest('.open')) show(r.dataset.n);
});
$('list').addEventListener('keydown', e => {
  const r = e.target.closest('.row[data-n]');
  if (!r || e.ctrlKey || e.metaKey || e.altKey) return;
  const rows = [...$('list').querySelectorAll('.row')],
    i = rows.indexOf(r),
    kind = e.target.dataset.act
      ? `[data-act="${e.target.dataset.act}"]`
      : e.target.classList.contains('more')
        ? '.more'
        : '.open';
  const to = { ArrowDown: i + 1, ArrowUp: i - 1, PageDown: i + 7, PageUp: i - 7, Home: 0, End: rows.length - 1 }[e.key],
    key = { p: 'pay', n: 'promise', r: 'remind' }[e.key.toLowerCase()];
  if (to !== undefined && !(kind === '.more' && /Arrow/.test(e.key))) {
    e.preventDefault();
    const t = rows[Math.max(0, Math.min(rows.length - 1, to))];
    r.querySelectorAll('button').forEach(b => {
      b.tabIndex = -1;
    });
    t.querySelectorAll('button').forEach(b => {
      b.tabIndex = 0;
    });
    view.active = +t.dataset.n;
    (t.querySelector(kind) || t.querySelector('.open')).focus({ preventScroll: true });
    t.scrollIntoView({ block: 'nearest' });
  } else if (key) {
    e.preventDefault();
    show(r.dataset.n, key);
  }
});
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if ('close' in b.dataset) hide();
  else if (b.dataset.form) show(view.open, b.dataset.form);
  else if (b.dataset.step) {
    const o = visible().flatMap(s => s[1]),
      n = o[o.findIndex(v => v.n === view.open) + +b.dataset.step];
    if (n) {
      show(n.n);
      $('list').querySelector(`tr[data-n="${n.n}"]`)?.scrollIntoView({ block: 'nearest' });
      const again = $('panel').querySelector(`[data-step="${b.dataset.step}"]`);
      if (!again.disabled) again.focus();
    }
  }
});
document.addEventListener('keydown', e => {
  const typing = e.target.matches?.('input:not([type=radio]), textarea, select');
  if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector(':popover-open')) {
    if (view.form) closeForm();
    else if (view.open) hide();
  } else if (e.key === '/' && !typing && !$('left').inert) {
    e.preventDefault();
    $('q').focus();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing && undos.length) {
    e.preventDefault();
    undo();
  }
});
addEventListener('resize', cover);
matchMedia('(max-width: 640px)').addEventListener('change', drawWall);
new ResizeObserver(fitBricks).observe($('wall'));
document.fonts?.ready.then(fitBricks);

let emptied = null;
if (view.state === 'empty') {
  emptied = INVOICES.splice(0);
  view.state = null;
}
if (!['loading', 'error', null].includes(view.state)) view.state = null;
const start = params.get('invoice');
if (!view.state && start && find(start)) show(start);
else draw();
