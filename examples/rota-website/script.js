(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in e ? (e[k] = v) : e.setAttribute(k, v);
    e.append(...kids);
    return e;
  };
  const icon = name => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
      u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    s.setAttribute('class', 'i');
    s.setAttribute('aria-hidden', 'true');
    u.setAttribute('href', '#i-' + name);
    s.append(u);
    return s;
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Sample home. A cell is day * 3 + shift, Monday early = 0 ---------- */
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const SHIFTS = [
    { name: 'Early', from: 7, to: 14.5, min: 3 },
    { name: 'Late', from: 14, to: 21.5, min: 3 },
    { name: 'Night', from: 21, to: 31.5, min: 2 },
  ];
  const STAFF = {
    aisha: ['Aisha K.', 1],
    bea: ['Bea L.'],
    carol: ['Carol M.'],
    denise: ['Denise R.', 1],
    femi: ['Femi A.'],
    grace: ['Grace O.', 1],
    joan: ['Joan P.'],
    lewis: ['Lewis T.'],
    marek: ['Marek D.'],
    paul: ['Paul H.'],
    priya: ['Priya S.', 1],
    sunita: ['Sunita V.', 1],
    tomasz: ['Tomasz W.', 1],
  };
  const FULL =
    'carol tomasz aisha,joan bea denise,grace sunita,tomasz lewis aisha,priya bea femi,marek sunita,joan carol tomasz,lewis femi priya,paul grace,joan tomasz aisha,femi denise lewis,paul grace,bea priya carol,denise lewis joan,sunita marek,carol bea aisha,tomasz femi priya,marek sunita,denise bea aisha,joan femi tomasz,paul grace'
      .split(',')
      .map(s => s.split(' '));
  const MIN_REST = 11,
    MAX_WEEK = 48;

  const name = p => STAFF[p][0],
    trained = p => !!STAFF[p][1];
  const clock = h => String(Math.floor(h % 24)).padStart(2, '0') + (h % 1 ? ':30' : ':00');
  const shiftOf = c => SHIFTS[c % 3],
    dayOf = c => Math.floor(c / 3);
  const label = c => `${DAYS[dayOf(c)]} ${shiftOf(c).name.toLowerCase()}`;
  const start = c => dayOf(c) * 24 + shiftOf(c).from,
    end = c => dayOf(c) * 24 + shiftOf(c).to;
  const cellsOf = (r, p) => r.flatMap((who, c) => (who.includes(p) ? [c] : []));
  const hours = (r, p) => cellsOf(r, p).reduce((n, c) => n + end(c) - start(c), 0);
  const without = (r, p, c) => r.map((who, i) => (i === c ? who.filter(x => x !== p) : who));

  /* Why this person cannot take this shift, or null when they can */
  function why(r, p, c) {
    const mine = cellsOf(r, p);
    if (mine.some(x => dayOf(x) === dayOf(c)))
      return { kind: 'busy', short: 'Working', long: `already works on ${DAYS[dayOf(c)]}` };
    for (const x of mine) {
      const rest = x < c ? start(c) - end(x) : start(x) - end(c);
      if (rest < 0)
        return { kind: 'rest', short: 'Overlaps', long: `would still be at work when ${label(Math.max(x, c))} starts` };
      if (rest < MIN_REST)
        return {
          kind: 'rest',
          short: `${rest} h rest`,
          long: `would have ${rest} hours’ rest ${x < c ? 'after' : 'before'} ${label(x)}`,
        };
    }
    const total = hours(r, p) + end(c) - start(c);
    if (total > MAX_WEEK)
      return { kind: 'week', short: `${total} h week`, long: `would reach ${total} hours this week` };
    if (r[c].length + 1 >= shiftOf(c).min && ![...r[c], p].some(trained))
      return { kind: 'meds', short: 'No one trained', long: 'would leave no one trained in medication on the shift' };
    return null;
  }
  /* Everything wrong with a week */
  function problems(r) {
    const out = [];
    r.forEach((who, c) => {
      const s = shiftOf(c),
        short = s.min - who.length;
      if (short > 0) out.push({ kind: 'min', c, text: `${label(c)} is ${short} short of your minimum` });
      if (who.length && !who.some(trained))
        out.push({ kind: 'meds', c, text: `No one trained in medication on ${label(c)}` });
    });
    for (const p in STAFF) {
      const mine = cellsOf(r, p);
      mine.slice(1).forEach((c, i) => {
        const rest = start(c) - end(mine[i]);
        if (rest < MIN_REST)
          out.push({
            kind: 'rest',
            p,
            cells: [mine[i], c],
            text:
              rest < 0
                ? `${name(p)} is still at work when ${label(c)} starts`
                : `${name(p)} has ${rest} hours’ rest before ${label(c)}`,
          });
      });
      const total = hours(r, p);
      if (total > MAX_WEEK)
        out.push({ kind: 'week', p, cells: mine, text: `${name(p)} is at ${total} hours this week` });
    }
    return out;
  }

  const tape = (p, extra = {}) => {
    const t = el(extra.tag || 'span', { className: 'tape ' + (extra.cls || '') }, name(p));
    if (trained(p)) t.append(icon('key'), el('span', { className: 'vh', textContent: ', trained in medication' }));
    return t;
  };

  /* ---------- The working rota ---------- */
  let rota = without(FULL, 'lewis', 10),
    day = 3,
    held = null,
    last = null,
    dragging = false;
  const past = [],
    grid = $('grid'),
    tray = $('tray'),
    box = $('rota');

  function say(text, warn) {
    $('say').textContent = text;
    $('say').classList.toggle('warn', !!warn);
  }
  const handle = (p, c) => {
    // c is null for someone who is off
    const t = tape(p, {
      tag: 'button',
      cls: [last && last.p === p && last.c === c && 'sewn', held && held.p === p && held.c === c && 'held']
        .filter(Boolean)
        .join(' '),
    });
    t.type = 'button';
    t.dataset.p = p;
    t.dataset.c = c ?? '';
    t.setAttribute('aria-pressed', !!(held && held.p === p && held.c === c));
    t.tabIndex = held && held.p === p && held.c === c ? 0 : -1;
    return t;
  };
  function draw() {
    const bad = problems(rota),
      base = held && held.c != null ? without(rota, held.p, held.c) : rota;
    box.classList.toggle('picking', !!held);
    const days = el(
      'div',
      { className: 'days', role: 'group', 'aria-label': 'Day' },
      ...DAYS.map((d, i) => {
        const wrong = bad.some(b => (b.c != null ? dayOf(b.c) === i : b.kind === 'rest' && dayOf(b.cells[1]) === i));
        const b = el(
          'button',
          { type: 'button', className: 'day' },
          el('b', { textContent: d.slice(0, 3) }),
          el('span', { className: 'date', textContent: ' ' + (11 + i) }),
        );
        if (wrong)
          b.append(el('span', { className: 'dot' }), el('span', { className: 'vh', textContent: ', needs attention' }));
        b.dataset.day = i;
        b.setAttribute('aria-pressed', i === day);
        return b;
      }),
    );
    const rows = [el('span', { className: 'corner' }), days];
    SHIFTS.forEach((s, si) => {
      rows.push(
        el(
          'div',
          { className: 'row-name' },
          s.name,
          el('small', { textContent: clock(s.from) }),
          el('small', { textContent: 'to ' + clock(s.to) }),
        ),
      );
      DAYS.forEach((_, d) => {
        const c = d * 3 + si,
          who = rota[c],
          cell = el('div', {
            className: `cell s${si}${d === day ? ' on' : ''}`,
            role: 'group',
            'aria-label': `${label(c)}, ${who.length} on, minimum ${s.min}`,
          });
        let note = '',
          ok = false,
          stop = null;
        if (held) {
          if (held.c === c) ((note = 'Here now'), (ok = true));
          else {
            stop = why(base, held.p, c);
            note = stop ? stop.short : 'Fits';
            ok = !stop;
          }
        } else if (who.length && !who.some(trained)) note = 'No one trained';
        const foot = () =>
          el('p', {
            className: 'foot' + (ok ? ' ok' : stop && stop.kind === 'busy' ? ' busy' : ''),
            textContent: note,
          });
        cell.append(
          el(
            'div',
            { className: 'cell-head' },
            el('span', {}, el('b', { textContent: s.name }), `${clock(s.from)} to ${clock(s.to)}`),
            foot(),
          ),
        );
        who.forEach(p => {
          const t = handle(p, c);
          if (bad.some(b => b.p === p && b.cells.includes(c))) t.classList.add('bad');
          cell.append(t);
        });
        for (let i = who.length; i < s.min; i++)
          cell.append(
            el('span', { className: 'gap', textContent: i === who.length ? `${s.min - who.length} short` : '' }),
          );
        cell.append(foot());
        if (held && held.c !== c && !(stop && stop.kind === 'busy')) {
          const b = el('button', {
            type: 'button',
            className: 'drop' + (stop ? ' no' : ''),
            'aria-label': `Put ${name(held.p)} on ${label(c)}${stop ? '. Warning: ' + stop.long : ''}`,
          });
          b.dataset.drop = c;
          cell.append(b);
        }
        rows.push(cell);
      });
    });
    grid.replaceChildren(...rows);

    const off = Object.keys(STAFF).filter(p => !cellsOf(rota, p).some(c => dayOf(c) === day));
    tray.replaceChildren(el('span', { textContent: `Off on ${DAYS[day]}` }), ...off.map(p => handle(p, null)));
    if (held && held.c != null) {
      const b = el('button', {
        type: 'button',
        className: 'drop',
        'aria-label': `Take ${name(held.p)} off ${label(held.c)}`,
      });
      b.dataset.drop = 'off';
      tray.append(b);
    }

    if (!held)
      (find(last?.p, last?.c) || [...box.querySelectorAll('.tape')].find(t => t.checkVisibility())).tabIndex = 0;
    const rule = (kinds, title, fine, mark) => {
      const hit = bad.filter(b => kinds === b.kind);
      return el(
        'li',
        { className: hit.length ? 'no' : '' },
        icon(hit.length ? 'cross' : 'tick'),
        el(
          'span',
          {},
          el('strong', {}, title, ...(mark ? [' ', icon(mark)] : [])),
          hit.length ? hit[0].text + (hit.length > 1 ? `, and ${hit.length - 1} more` : '') : fine,
        ),
      );
    };
    $('rules').replaceChildren(
      rule('min', 'Enough staff', 'Every shift meets your own minimum'),
      rule('meds', 'Medication', 'Someone trained on every shift', 'key'),
      rule('rest', '11 hours’ rest', 'Everyone has it between shifts'),
      rule('week', '48-hour week', 'No one goes over'),
    );
    $('undo').hidden = !past.length;
    $('hours').replaceChildren(
      ...Object.keys(STAFF)
        .slice(0, 5)
        .map(p => row(p)),
    );
  }
  const counts = p => [0, 1, 2].map(s => cellsOf(rota, p).filter(c => c % 3 === s).length);
  const row = p =>
    el(
      'tr',
      {},
      el('th', { scope: 'row', textContent: name(p) }),
      ...counts(p).map(n => el('td', { textContent: n })),
      el('td', { textContent: hours(rota, p).toFixed(1) }),
    );

  function rest() {
    const b = problems(rota);
    say(
      b.length ? `${b[0].text}. Drag or tap a name to fill it.` : 'Nothing left to fix. This week can go out.',
      b.length,
    );
  }
  const find = (p, c) => box.querySelector(`.tape[data-p="${p}"][data-c="${c ?? ''}"]`);

  function pick(p, c, byKey) {
    held = { p, c };
    last = null;
    draw();
    say(`Where should ${name(p)} go? Each shift shows whether it fits.`);
    if (!byKey) return;
    const shown = [...grid.querySelectorAll('.drop')].filter(b => b.checkVisibility()),
      short = shown.find(b => rota[b.dataset.drop].length < shiftOf(+b.dataset.drop).min);
    (short || shown[0] || find(p, c)).focus();
  }
  function cancel() {
    if (!held) return;
    const h = held;
    held = null;
    draw();
    rest();
    find(h.p, h.c)?.focus();
  }
  function drop(to) {
    const { p, c } = held,
      stop = to === 'off' ? null : why(c != null ? without(rota, p, c) : rota, p, +to);
    past.push(rota);
    let next = c != null ? without(rota, p, c) : rota;
    if (to !== 'off') next = next.map((who, i) => (i === +to ? [...who, p] : who));
    rota = next;
    held = null;
    last = { p, c: to === 'off' ? null : +to };
    if (to !== 'off') day = dayOf(+to);
    draw();
    const left = problems(rota),
      where = to === 'off' ? `${name(p)} is off ${label(c)}` : `${name(p)} is on ${label(+to)}`;
    if (stop) say(`Careful: ${left.find(b => b.p === p || b.c === +to)?.text || stop.long}.`, true);
    else if (left.length) say(`${where}. Still to fix: ${left[0].text}.`, true);
    else say(`${where}. Nothing left to fix, this week can go out.`);
    find(p, last.c)?.focus({ preventScroll: true });
  }
  $('undo').onclick = () => {
    rota = past.pop();
    held = last = null;
    draw();
    rest();
    (past.length ? $('undo') : grid.querySelector('.day[aria-pressed=true]')).focus({ preventScroll: true });
  };

  box.addEventListener('click', e => {
    const d = e.target.closest('[data-drop]'),
      t = e.target.closest('.tape[data-p]'),
      g = e.target.closest('.day');
    if (moved) {
      moved = false;
      return;
    }
    if (d) drop(d.dataset.drop);
    else if (t) {
      const c = t.dataset.c === '' ? null : +t.dataset.c;
      held && held.p === t.dataset.p && held.c === c ? cancel() : pick(t.dataset.p, c, !e.detail);
      if (e.detail && held) find(held.p, held.c)?.focus({ preventScroll: true });
    } else if (g) {
      day = +g.dataset.day;
      last = null;
      draw();
      grid.querySelector(`.day[data-day="${day}"]`).focus({ preventScroll: true });
    }
  });
  const warnAbout = b => {
    if (!held || b.dataset.drop === 'off') return;
    const s = why(held.c != null ? without(rota, held.p, held.c) : rota, held.p, +b.dataset.drop);
    say(s ? `${name(held.p)} ${s.long}.` : `${name(held.p)} can work ${label(+b.dataset.drop)}.`, !!s);
  };
  for (const ev of ['pointerover', 'focusin'])
    box.addEventListener(ev, e => {
      const b = e.target.closest?.('[data-drop]');
      if (b) warnAbout(b);
    });
  box.addEventListener('focusin', e => {
    if (!held && !last && e.target.matches('.tape[data-p]:focus-visible'))
      say(`Enter picks up ${name(e.target.dataset.p)} and the arrow keys move between names.`);
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape' && held) {
      e.preventDefault();
      cancel();
      return;
    }
    const t = e.target.closest('.tape[data-p]'),
      way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (t && way && !held) {
      // nearest name in that direction
      e.preventDefault();
      const mid = x => {
          const r = x.getBoundingClientRect();
          return [r.x + r.width / 2, r.y + r.height / 2];
        },
        [x, y] = mid(t);
      let best,
        near = Infinity;
      for (const o of box.querySelectorAll('.tape[data-p]')) {
        if (o === t || !o.checkVisibility()) continue;
        const [a, b] = mid(o),
          on = (a - x) * way[0] + (b - y) * way[1],
          side = Math.abs(way[0] ? b - y : a - x),
          far = on + side * 4;
        if (on > 8 && far < near) ((near = far), (best = o));
      }
      if (best) {
        t.tabIndex = -1;
        best.tabIndex = 0;
        best.focus();
      }
      return;
    }
    const step = { ArrowRight: 3, ArrowLeft: -3, ArrowDown: 1, ArrowUp: -1 }[e.key],
      from = document.activeElement.dataset.drop;
    if (!held || !step || !from || from === 'off') return;
    e.preventDefault();
    for (let c = +from + step; c >= 0 && c < 21 && (Math.abs(step) === 3 || dayOf(c) === dayOf(+from)); c += step) {
      const b = grid.querySelector(`[data-drop="${c}"]`);
      if (b && b.checkVisibility()) {
        b.focus();
        break;
      }
    }
  });

  /* Dragging, for mouse and pen. Touch keeps scrolling the page and uses tap, then tap */
  let down = null,
    ghost = null,
    over = null,
    moved = false;
  box.addEventListener('pointerdown', e => {
    moved = false;
    const t = e.target.closest('.tape[data-p]');
    if (t && e.pointerType !== 'touch' && e.button === 0) {
      const r = t.getBoundingClientRect();
      down = {
        p: t.dataset.p,
        c: t.dataset.c === '' ? null : +t.dataset.c,
        x: e.clientX,
        y: e.clientY,
        dx: e.clientX - r.left,
        dy: e.clientY - r.top,
        w: r.width,
      };
    }
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    if (!dragging) {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) return;
      dragging = true;
      pick(down.p, down.c);
      document.documentElement.classList.add('dragging');
      ghost = tape(down.p, { cls: 'ghost' });
      ghost.style.width = down.w + 'px';
      document.body.append(ghost);
    }
    ghost.style.translate = `${e.clientX - down.dx}px ${e.clientY - down.dy}px`;
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]') || null;
    if (b !== over) {
      over?.classList.remove('over');
      over = b;
      if (b) {
        b.classList.add('over');
        warnAbout(b);
      }
    }
  });
  const letGo = ok => {
    if (dragging) {
      document.documentElement.classList.remove('dragging');
      ghost.remove();
      moved = true;
      setTimeout(() => {
        moved = false;
      });
      if (ok && over) drop(over.dataset.drop);
      else cancel();
    }
    dragging = false;
    down = ghost = over = null;
  };
  addEventListener('pointerup', () => letGo(true));
  addEventListener('pointercancel', () => letGo(false));
  draw();
  rest();

  /* ---------- Payroll file ---------- */
  $('csv').onclick = () => {
    const lines = [
      ['Name', 'Early', 'Late', 'Night', 'Hours'],
      ...Object.keys(STAFF).map(p => [name(p), ...counts(p), hours(rota, p).toFixed(1)]),
    ];
    const a = el('a', {
      href: URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.join(',')).join('\r\n')], { type: 'text/csv' })),
      download: 'sample-hours-11-to-17-january.csv',
    });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $('csv-say').textContent = 'Downloaded. All 13 staff are in it.';
  };

  /* ---------- Someone is ill: Saturday late, Tomasz ---------- */
  const ILL = 16,
    sick = 'tomasz',
    shortWeek = without(FULL, sick, ILL);
  const others = Object.keys(STAFF)
      .filter(p => p !== sick)
      .map(p => [p, why(shortWeek, p, ILL)]),
    can = others.filter(x => !x[1]).map(x => x[0]);
  let timers = [];
  function ill(step) {
    const taker = can[1],
      slot = [
        ...shortWeek[ILL].map(p => tape(p)),
        step < 3 ? el('span', { className: 'gap', textContent: `${name(sick)} is ill` }) : tape(taker, { cls: 'sewn' }),
      ];
    $('ill-slot').replaceChildren(...slot);
    const state = p =>
      step === 0
        ? ['Free']
        : p === can[0]
          ? [step === 1 ? 'Asked 09:12' : '09:14, can’t do it']
          : p === taker
            ? [step < 3 ? 'Asked 09:12' : '09:16, yes', step === 3]
            : [step < 3 ? 'Asked 09:12' : 'Told it’s covered'];
    $('asked').replaceChildren(
      ...can.map(p => {
        const [t, yes] = state(p),
          s = el('span', { className: yes ? 'yes' : '', textContent: t });
        return el('li', {}, tape(p), s);
      }),
    );
    $('ask').textContent = step === 0 ? `Ask the ${can.length} who can cover` : step < 3 ? 'Asking…' : 'Play it again';
    $('ask').setAttribute('aria-disabled', step === 1 || step === 2);
    $('told').textContent = [
      'Tap once. Their phones do the rest.',
      `Asked ${can.length} people at 09:12.`,
      'Waiting for the first yes.',
      `${name(taker)} said yes at 09:16. Saturday late is covered.`,
    ][step];
  }
  $('ask').onclick = e => {
    if (e.currentTarget.getAttribute('aria-disabled') === 'true') return;
    timers.forEach(clearTimeout);
    ill(1);
    timers = [setTimeout(ill, 1300, 2), setTimeout(ill, 2700, 3)];
  };
  const busy = others.filter(x => x[1]?.kind === 'busy').map(x => name(x[0]).split(' ')[0]);
  $('why').append(
    ...others
      .filter(x => x[1] && x[1].kind !== 'busy')
      .map(([p, w]) =>
        el(
          'div',
          {},
          el('dt', { textContent: name(p) }),
          el('dd', { textContent: w.long[0].toUpperCase() + w.long.slice(1) }),
        ),
      ),
    el(
      'div',
      {},
      el('dt', { textContent: 'Already working on Saturday' }),
      el('dd', { textContent: busy.slice(0, -1).join(', ') + ' and ' + busy.at(-1) }),
    ),
  );
  ill(0);

  /* ---------- Swap and leave ---------- */
  const SWAP = [
      ['aisha', 3],
      ['carol', 6],
    ],
    ask = { swap: '', leave: '' };
  const act = (key, words) => {
    const a = el('div', { className: 'act' });
    if (!ask[key]) {
      const yes = el('button', { type: 'button', className: 'btn quiet', textContent: words[0] }),
        no = el('button', { type: 'button', className: 'text-btn', textContent: 'Say no' });
      yes.onclick = () => decide(key, 'yes');
      no.onclick = () => decide(key, 'no');
      a.append(yes, no);
    } else {
      const u = el('button', { type: 'button', className: 'text-btn', textContent: 'Undo' });
      u.onclick = () => decide(key, '');
      a.append(el('span', { role: 'status', textContent: ask[key] === 'yes' ? words[1] : words[2] }), u);
    }
    return a;
  };
  function requests() {
    const yes = ask.swap === 'yes',
      [[a, ca], [b, cb]] = SWAP,
      side = (p, c) => {
        const t = tape(p, { cls: ask.swap ? 'sewn' : 'loose' });
        t.dataset.who = p;
        return el('div', { className: 'side' }, el('small', { textContent: label(c) }), t);
      };
    $('swap').replaceChildren(
      el('div', { className: 'pair' }, side(yes ? b : a, ca), icon('swap'), side(yes ? a : b, cb)),
      act('swap', ['Approve swap', 'Approved', 'Turned down']),
    );
    $('leave').replaceChildren(
      el('div', {}, el('strong', { textContent: name(a) }), ' asks for leave, 2 to 6 February'),
      act('leave', ['Approve leave', 'Approved', 'Turned down']),
    );
    const mine = cellsOf(
      yes
        ? FULL.map((w, c) => (c === ca ? w.map(p => (p === a ? b : p)) : c === cb ? w.map(p => (p === b ? a : p)) : w))
        : FULL,
      a,
    );
    const line = (top, sub, tag, hot) => {
      const li = el(
        'li',
        { className: hot ? 'changed' : '' },
        el('span', { textContent: top }),
        el('small', { textContent: sub }),
      );
      if (tag) li.append(el('em', { textContent: tag }));
      return li;
    };
    $('mine').replaceChildren(
      ...mine.map(c =>
        line(
          label(c),
          `${clock(shiftOf(c).from)} to ${clock(shiftOf(c).to)}`,
          c === cb ? 'Swapped' : c === ca ? (ask.swap ? 'No swap' : 'Swap asked') : '',
          c === cb || (c === ca && ask.swap),
        ),
      ),
      line('Leave', '2 to 6 February', { yes: 'Approved', no: 'Turned down', '': 'Asked' }[ask.leave], ask.leave),
    );
  }
  function decide(key, to) {
    const spot = () =>
        Object.fromEntries(
          [...document.querySelectorAll('#swap [data-who]')].map(t => [t.dataset.who, t.getBoundingClientRect()]),
        ),
      before = spot();
    ask[key] = to;
    requests();
    if (key === 'swap' && !still.matches)
      for (const t of document.querySelectorAll('#swap [data-who]')) {
        const o = before[t.dataset.who],
          n = t.getBoundingClientRect();
        if (o.left !== n.left || o.top !== n.top)
          t.animate([{ translate: `${o.left - n.left}px ${o.top - n.top}px` }, { translate: '0 0' }], {
            duration: 380,
            easing: 'cubic-bezier(.77,0,.175,1)',
          });
      }
    $(key).querySelector('button').focus({ preventScroll: true });
  }
  requests();

  /* ---------- Residents' names ---------- */
  $('names').onchange = e =>
    document.querySelectorAll('[data-full]').forEach(t => {
      t.dataset.short ??= t.textContent;
      t.textContent = e.target.checked ? t.dataset.full : t.dataset.short;
    });

  /* ---------- Price ---------- */
  const countBox = $('count'),
    price = () => {
      const n = Math.min(999, parseInt(countBox.value, 10) || 0);
      $('total').textContent = '£' + (n * 2.5).toLocaleString('en-GB', { minimumFractionDigits: 2 });
      return n;
    };
  countBox.oninput = () => {
    countBox.value = countBox.value.replace(/\D/g, '');
    price();
  };
  countBox.onblur = () => {
    if (!price()) {
      countBox.value = 1;
      price();
    }
  };
  countBox.onkeydown = e => {
    const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (by) {
      e.preventDefault();
      countBox.value = Math.min(999, Math.max(1, price() + by));
      price();
    }
  };
  document.querySelectorAll('[data-by]').forEach(
    b =>
      (b.onclick = () => {
        countBox.value = Math.min(999, Math.max(1, price() + +b.dataset.by));
        price();
      }),
  );

  /* ---------- Trial: the home's name is woven as it is typed ---------- */
  const form = $('form'),
    home = $('home'),
    email = $('email'),
    done = $('done'),
    woven = $('weave'),
    word = woven.firstElementChild;
  function weave() {
    const text = home.value.trim();
    word.textContent = text || 'Your home’s name goes here';
    woven.classList.toggle('empty', !text);
    word.style.fontSize = '';
    const size = parseFloat(getComputedStyle(word).fontSize),
      room = woven.clientWidth - 2 * parseFloat(getComputedStyle(woven).paddingLeft);
    if (word.offsetWidth > room)
      word.style.fontSize = Math.max(14, Math.floor((size * room) / word.offsetWidth)) + 'px';
  }
  const checks = {
    home: () => (home.value.trim() ? '' : 'Enter the name of the home.'),
    email: () =>
      !email.value.trim()
        ? 'Enter your work email.'
        : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
          ? ''
          : 'This email looks incomplete. It should look like name@home.co.uk.',
  };
  const check = f => {
    const m = checks[f.id]();
    $(f.id + '-e').textContent = m;
    f.toggleAttribute('aria-invalid', false);
    if (m) f.setAttribute('aria-invalid', 'true');
    return !m;
  };
  for (const f of [home, email]) {
    f.addEventListener('blur', () => {
      if (f.value.trim()) check(f);
    });
    f.addEventListener('input', () => {
      if (f.hasAttribute('aria-invalid')) check(f);
    });
  }
  home.addEventListener('input', weave);
  new ResizeObserver(weave).observe(woven.parentElement);
  document.fonts?.ready.then(weave);
  form.onsubmit = e => {
    e.preventDefault();
    const wrong = [home, email].filter(f => !check(f));
    if (wrong.length) return wrong[0].focus();
    const until = new Date();
    until.setDate(until.getDate() + 30);
    done.querySelector('h3').textContent = `${home.value.trim()} is on Handover`;
    done.querySelector('p').textContent =
      `Your 30 free days start today and end on ${until.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. We will write to ${email.value.trim()} with how to sign in.`;
    woven.classList.replace('loose', 'sewn') || woven.classList.add('sewn');
    form.hidden = true;
    done.hidden = false;
    done.focus();
  };
  done.querySelector('button').onclick = () => {
    done.hidden = true;
    form.hidden = false;
    woven.classList.replace('sewn', 'loose');
    home.focus();
  };
  woven.classList.add('loose');
  weave();

  /* Self-check: open the page with #check to test the rules against known cases */
  if (location.hash === '#check') {
    const gap = without(FULL, 'lewis', 10),
      a = (ok, m) => console.assert(ok, m);
    a(!problems(FULL).length, 'full week is clean');
    a(problems(gap).length === 1 && problems(gap)[0].kind === 'min', 'one gap');
    a(!why(gap, 'lewis', 10), 'Lewis fits');
    a(why(gap, 'bea', 10).short === '9.5 h rest', 'Bea rest');
    a(why(gap, 'sunita', 10).kind === 'week', 'Sunita week');
    a(
      !why(without(FULL, 'aisha', 3), 'aisha', 6) && !why(without(FULL, 'carol', 6), 'carol', 3),
      'the swap shown is allowed',
    );
    a(can.length === 3, 'three can cover');
    console.log('rules checked');
  }
})();
