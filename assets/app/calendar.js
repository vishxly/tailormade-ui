// Dates: a range picker, and a calendar of events by month and week. Use with app.css and inputs.css. For one plain date use <input type="date">.
// `now` fixes the clock for a demo or a test: a Date, or a function that returns one.
import { el, announce, place } from './app.js';

const lang = () => document.documentElement.lang || undefined,
  day = (d, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n),
  same = (a, b) => a && b && a.toDateString() === b.toDateString(),
  clock = now => () => (typeof now === 'function' ? now() : now || new Date()),
  fmt = (d, o) => d.toLocaleDateString(lang(), o),
  hour = d => d.toLocaleTimeString(lang(), { hour: 'numeric', minute: '2-digit' });
const firstDay = () => {
    try {
      const l = new Intl.Locale(lang() || navigator.language);
      return (l.getWeekInfo?.() || l.weekInfo).firstDay % 7;
    } catch {
      return 1;
    }
  },
  startOfWeek = d => day(d, -((d.getDay() - firstDay() + 7) % 7)),
  icon = (dir, name, f) =>
    el(
      'button',
      { type: 'button', className: `a-btn icon u-press ${dir}`, 'aria-label': name, title: name, onclick: f },
      el('i', { className: 'a-chev', 'aria-hidden': 'true' }),
    );

// dateRange(button, { from, to, min, max, presets: [{ label, from, to }], single, off(date), onPick(from, to) }): the button shows the choice
export function dateRange(
  button,
  { from, to, min, max, now, presets = [], single = false, off = () => false, onPick } = {},
) {
  const today = clock(now);
  let a = from && day(from),
    b = to && day(to),
    start = null,
    at = b || a || day(today()),
    over = null;
  const pop = el('div', {
      className: 'a-dates u-pop',
      popover: 'auto',
      role: 'dialog',
      'aria-label': button.getAttribute('aria-label') || 'Choose dates',
    }),
    short = d =>
      fmt(d, {
        day: 'numeric',
        month: 'short',
        ...(d.getFullYear() === today().getFullYear() ? {} : { year: 'numeric' }),
      }),
    closed = d => (min && d < day(min)) || (max && d > day(max)) || off(d);
  const name = () => {
      const known = a && presets.find(p => same(day(p.from), a) && same(day(p.to), b));
      button.textContent = !a
        ? button.dataset.none || 'Any date'
        : known
          ? known.label
          : single || same(a, b)
            ? short(a)
            : `${short(a)} – ${short(b)}`;
    },
    done = (x, y) => {
      a = x;
      b = y;
      start = null;
      name();
      pop.hidePopover();
      onPick?.(a, b);
    };
  const pick = d => {
    if (closed(d)) return;
    if (single) return done(d, d);
    if (!start) {
      start = d;
      at = d;
      draw(true);
      announce('Start date chosen. Now choose the end date');
    } else done(...(d < start ? [d, start] : [start, d]));
  };
  function month(first) {
    const lead = (first.getDay() - firstDay() + 7) % 7,
      n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(),
      [lo, hi] = start ? [over && over < start ? over : start, over && over > start ? over : start] : [a, b],
      cells = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => day(first, i))],
      rows = [];
    while (cells.length % 7) cells.push(null);
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return el(
      'table',
      { role: 'grid', 'aria-label': fmt(first, { month: 'long', year: 'numeric' }) },
      el('caption', { textContent: fmt(first, { month: 'long', year: 'numeric' }) }),
      el(
        'thead',
        {},
        el(
          'tr',
          {},
          ...Array.from({ length: 7 }, (_, i) => {
            const d = day(startOfWeek(first), i);
            return el('th', {
              scope: 'col',
              abbr: fmt(d, { weekday: 'long' }),
              textContent: fmt(d, { weekday: 'narrow' }),
            });
          }),
        ),
      ),
      el(
        'tbody',
        {},
        ...rows.map(r =>
          el(
            'tr',
            {},
            ...r.map(d => {
              if (!d) return el('td');
              const on = lo && hi && d >= lo && d <= hi,
                end = same(d, lo) || same(d, hi);
              return el(
                'td',
                {
                  className: [on && !same(lo, hi) && 'in', same(d, lo) && 'lo', same(d, hi) && 'hi']
                    .filter(Boolean)
                    .join(' '),
                  'aria-selected': String(!!on),
                },
                el('button', {
                  type: 'button',
                  tabIndex: same(d, at) ? 0 : -1,
                  className: [end && 'end', same(d, today()) && 'today'].filter(Boolean).join(' '),
                  'aria-disabled': closed(d) ? 'true' : null,
                  'aria-label': fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
                  textContent: d.getDate(),
                  onclick: () => pick(d),
                  onpointerenter: () => {
                    if (start && !same(over, d)) {
                      over = d;
                      tint();
                    }
                  },
                }),
              );
            }),
          ),
        ),
      ),
    );
  }
  const tint = () => {
    const lo = over < start ? over : start,
      hi = over > start ? over : start;
    pop.querySelectorAll('td button').forEach(q => {
      const d = (q.day ??= new Date(q.dataset.d)),
        t = q.parentElement;
      t.classList.toggle('in', d >= lo && d <= hi && !same(lo, hi));
      t.classList.toggle('lo', same(d, lo));
      t.classList.toggle('hi', same(d, hi));
      q.classList.toggle('end', same(d, lo) || same(d, hi));
    });
  };
  let shown;
  const draw = focus => {
    const two = !single && innerWidth > 760,
      first = new Date(at.getFullYear(), at.getMonth(), 1);
    if (!shown || first < shown || first > new Date(shown.getFullYear(), shown.getMonth() + (two ? 1 : 0), 1))
      shown = two && !start && shown === undefined ? new Date(first.getFullYear(), first.getMonth() - 1, 1) : first;
    const months = [shown, ...(two ? [new Date(shown.getFullYear(), shown.getMonth() + 1, 1)] : [])],
      turn = n => {
        shown = new Date(shown.getFullYear(), shown.getMonth() + n, 1);
        at = shown;
        draw();
      };
    pop.replaceChildren(
      ...[
        presets.length &&
          el(
            'ul',
            { 'aria-label': 'Common ranges' },
            ...presets.map(p =>
              el(
                'li',
                {},
                el('button', {
                  type: 'button',
                  'aria-pressed': String(!!(same(day(p.from), a) && same(day(p.to), b))),
                  textContent: p.label,
                  onclick: () => done(day(p.from), day(p.to)),
                }),
              ),
            ),
          ),
        el(
          'div',
          { className: 'months' },
          icon('back', 'Earlier month', () => {
            turn(-1);
            pop.querySelector('.months > .icon').focus();
          }),
          ...months.map(month),
          icon('on', 'Later month', () => {
            turn(1);
            pop.querySelector('.months > .icon:last-child').focus();
          }),
        ),
        !single &&
          el('p', { textContent: start ? `From ${short(start)}. Choose the last day.` : 'Choose the first day.' }),
      ].filter(Boolean),
    );
    let k = 0;
    months.forEach(m => {
      const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      for (let i = 0; i < n; i++) pop.querySelectorAll('td button')[k++].dataset.d = day(m, i).toISOString();
    });
    if (focus) pop.querySelector('td [tabindex="0"]')?.focus();
  };
  pop.addEventListener('keydown', e => {
    if (!e.target.closest('td')) return;
    const m = n => {
        const d = new Date(at.getFullYear(), at.getMonth() + n, 1);
        return new Date(
          d.getFullYear(),
          d.getMonth(),
          Math.min(at.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()),
        );
      },
      to = {
        ArrowLeft: () => day(at, -1),
        ArrowRight: () => day(at, 1),
        ArrowUp: () => day(at, -7),
        ArrowDown: () => day(at, 7),
        Home: () => startOfWeek(at),
        End: () => day(startOfWeek(at), 6),
        PageUp: () => m(-1),
        PageDown: () => m(1),
      }[e.key];
    if (!to) return;
    e.preventDefault();
    at = to();
    if (start) over = at;
    draw(true);
  });
  pop.addEventListener('toggle', e => {
    const on = e.newState === 'open';
    button.setAttribute('aria-expanded', on);
    if (!on) {
      if (pop.contains(document.activeElement) || document.activeElement === document.body) button.focus();
      start = over = null;
      pop.remove();
    }
  });
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  let was = false;
  button.addEventListener('pointerdown', () => {
    was = pop.isConnected;
  });
  button.addEventListener('click', () => {
    if (was) {
      was = false;
      return;
    }
    at = b || a || day(today());
    shown = undefined;
    button.after(pop);
    draw();
    pop.showPopover();
    place(pop, button);
    pop.querySelector('td [tabindex="0"]').focus({ preventScroll: true });
  });
  name();
  return {
    get value() {
      return [a, b];
    },
    set(x, y) {
      a = x && day(x);
      b = y && day(y);
      name();
    },
  };
}

/* calendar(root, { events: [{ id, title, start, end, group, tone, allDay }], groups: [{ name, tone }], date, view: 'month' | 'week', hours: [7, 19], onOpen(event), onAdd(start, end), onMove(event, undo) })
   groups say what the colours mean and switch each one on and off.
   Month: days with as many events as fit, then "3 more". On phones, dots and the chosen day's list. Week: drag to move, drag on empty time to add; on phones, one day.
   Keys: arrows between days in the month; Alt + arrows move a focused event in the week by a day or 15 minutes. Returns { draw, go(date), show(view) } */
export function calendar(
  root,
  { events, groups = [], now, date, view = 'month', hours = [7, 19], onOpen, onAdd, onMove } = {},
) {
  const today = clock(now);
  let at = day(date || today());
  const hidden = new Set(),
    tint = new Map(groups.map((g, i) => [g.name, g.tone || `var(--c${(i % 5) + 1})`])),
    title = el('h2', { 'aria-live': 'polite' }),
    box = el('div', { className: 'a-cal-body' }),
    phone = () => root.clientWidth < 640,
    seg = ['month', 'week'].map(v =>
      el(
        'label',
        {},
        el('input', {
          type: 'radio',
          name: 'a-cal-view',
          value: v,
          checked: v === view,
          onchange: () => {
            view = v;
            draw();
          },
        }),
        el('span', { textContent: v[0].toUpperCase() + v.slice(1) }),
      ),
    );
  const step = n => {
    at = view === 'month' ? new Date(at.getFullYear(), at.getMonth() + n, 1) : day(at, n * (phone() ? 1 : 7));
    draw();
  };
  root.classList.add('a-cal');
  root.replaceChildren(
    el(
      'div',
      { className: 'a-cal-head' },
      icon('back', 'Earlier', () => step(-1)),
      el('button', {
        type: 'button',
        className: 'a-btn u-press',
        textContent: 'Today',
        onclick: () => {
          at = day(today());
          draw();
        },
      }),
      icon('on', 'Later', () => step(1)),
      title,
      groups.length
        ? el(
            'div',
            { className: 'a-groups', role: 'group', 'aria-label': 'Show' },
            ...groups.map(g => {
              const l = el(
                'label',
                {},
                el('input', {
                  type: 'checkbox',
                  checked: true,
                  onchange: e => {
                    e.target.checked ? hidden.delete(g.name) : hidden.add(g.name);
                    draw();
                  },
                }),
                el('i', { 'aria-hidden': 'true' }),
                g.name,
              );
              l.style.setProperty('--tone', tint.get(g.name));
              return l;
            }),
          )
        : null,
      el('div', { className: 'a-seg', role: 'group', 'aria-label': 'View' }, ...seg),
    ),
    box,
  );
  const on = d =>
      events
        .filter(e => !hidden.has(e.group) && e.start < day(d, 1) && (e.end > day(d) || same(e.start, d)))
        .sort((a, b) => (b.allDay || 0) - (a.allDay || 0) || a.start - b.start),
    say = e =>
      `${e.title}${e.group ? `, ${e.group}` : ''}, ${fmt(e.start, { weekday: 'long', day: 'numeric', month: 'long' })}${e.allDay ? '' : `, ${hour(e.start)} to ${hour(e.end)}${same(e.start, new Date(e.end - 1)) ? '' : ` on ${fmt(e.end, { weekday: 'long' })}`}`}`;
  const chip = (e, d) => {
    const late = d instanceof Date && e.start < d,
      b = el(
        'button',
        {
          type: 'button',
          className: `a-ev${e.allDay ? ' all' : ''}`,
          'aria-label': say(e),
          onclick: v => {
            v.stopPropagation();
            onOpen?.(e);
          },
        },
        e.allDay ? null : el('time', { textContent: late ? `to ${hour(e.end)}` : hour(e.start) }),
        el('span', { textContent: e.title }),
      );
    const t = e.tone || tint.get(e.group);
    if (t) b.style.setProperty('--tone', t);
    return b;
  };
  const more = (d, list, from) => {
    const pop = el(
      'div',
      {
        className: 'a-menu a-day u-pop',
        popover: 'auto',
        role: 'dialog',
        'aria-label': fmt(d, { day: 'numeric', month: 'long' }),
      },
      el('strong', { textContent: fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }) }),
      ...list.map(e => chip(e, d)),
    );
    pop.addEventListener('toggle', e => {
      if (e.newState === 'closed') {
        if (document.activeElement === document.body || pop.contains(document.activeElement)) from.focus();
        pop.remove();
      }
    });
    root.append(pop);
    pop.showPopover();
    place(pop, from);
    pop.querySelector('.a-ev').focus();
  };
  function drawMonth() {
    const first = startOfWeek(new Date(at.getFullYear(), at.getMonth(), 1)),
      end = new Date(at.getFullYear(), at.getMonth() + 1, 0),
      weeks = Math.ceil((Math.round((end - first) / 864e5) + 1) / 7),
      small = phone();
    title.textContent = fmt(at, { month: 'long', year: 'numeric' });
    const grid = el(
        'table',
        { role: 'grid', 'aria-label': title.textContent, className: small ? 'small' : '' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            ...Array.from({ length: 7 }, (_, i) =>
              el('th', {
                scope: 'col',
                abbr: fmt(day(first, i), { weekday: 'long' }),
                textContent: fmt(day(first, i), { weekday: small ? 'narrow' : 'short' }),
              }),
            ),
          ),
        ),
        el('tbody', {}),
      ),
      room = () => Math.max(1, Math.floor(((box.clientHeight - 34) / weeks - 36) / 25));
    const list = el('section', { className: 'a-cal-list', 'aria-live': 'polite' }),
      tell = () => {
        const l = on(at);
        list.replaceChildren(
          el('h3', { textContent: fmt(at, { weekday: 'long', day: 'numeric', month: 'long' }) }),
          ...(l.length
            ? l.map(e => chip(e, at))
            : [el('p', { className: 'a-muted', textContent: 'Nothing on this day.' })]),
          ...(onAdd
            ? [
                el('button', {
                  type: 'button',
                  className: 'a-btn u-press',
                  textContent: 'Add',
                  onclick: () => onAdd(new Date(at.getFullYear(), at.getMonth(), at.getDate(), 9)),
                }),
              ]
            : []),
        );
      };
    box.replaceChildren(grid, ...(small ? [list] : []));
    const fits = room();
    for (let w = 0; w < weeks; w++)
      grid.tBodies[0].append(
        el(
          'tr',
          {},
          ...Array.from({ length: 7 }, (_, i) => {
            const d = day(first, w * 7 + i),
              l = on(d),
              shown = l.length > fits ? l.slice(0, Math.max(0, fits - 1)) : l,
              n = el(
                'button',
                {
                  type: 'button',
                  className: 'n',
                  tabIndex: same(d, at) ? 0 : -1,
                  'aria-current': same(d, today()) ? 'date' : null,
                  'aria-pressed': small ? String(same(d, at)) : null,
                  'aria-label': `${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${l.length || 'no'} ${l.length === 1 ? 'event' : 'events'}`,
                  onclick: () => {
                    if (!small && same(d, at)) return onAdd?.(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9));
                    at = d;
                    small ? drawMonth() : ((view = 'week'), (seg[1].firstChild.checked = true), draw());
                    box.querySelector('.n[tabindex="0"]')?.focus({ preventScroll: true });
                  },
                },
                el('span', { textContent: d.getDate() }),
                ...(small
                  ? [
                      el(
                        'i',
                        { 'aria-hidden': 'true' },
                        ...l.slice(0, 3).map(e => {
                          const o = el('b');
                          const t = e.tone || tint.get(e.group);
                          if (t) o.style.background = t;
                          return o;
                        }),
                      ),
                    ]
                  : []),
              );
            n.day = d;
            return el(
              'td',
              { className: d.getMonth() === at.getMonth() ? '' : 'out' },
              n,
              ...(small
                ? []
                : [
                    ...shown.map(e => chip(e, d)),
                    ...(l.length > shown.length
                      ? [
                          el('button', {
                            type: 'button',
                            className: 'more',
                            textContent: `${l.length - shown.length} more`,
                            'aria-label': `${l.length - shown.length} more on ${fmt(d, { day: 'numeric', month: 'long' })}`,
                            onclick: e => more(d, l, e.currentTarget),
                          }),
                        ]
                      : []),
                  ]),
            );
          }),
        ),
      );
    if (small) tell();
    grid.addEventListener('keydown', e => {
      const n = e.target.closest('.n'),
        by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!n || !by) return;
      e.preventDefault();
      const was = at;
      at = day(n.day, by);
      if (small || at.getMonth() !== was.getMonth()) drawMonth();
      else {
        grid.querySelector('.n[tabindex="0"]').tabIndex = -1;
        [...grid.querySelectorAll('.n')].find(x => same(x.day, at)).tabIndex = 0;
      }
      box.querySelector('.n[tabindex="0"]').focus({ preventScroll: true });
    });
  }
  function drawWeek() {
    const one = phone(),
      first = one ? at : startOfWeek(at),
      n = one ? 1 : 7,
      [h0, h1] = hours,
      H = Math.max(one ? 64 : 52, Math.min(84, Math.floor((box.clientHeight - 46) / (h1 - h0)))),
      days = Array.from({ length: n }, (_, i) => day(first, i)),
      Y = (t, d = day(t)) =>
        Math.max(0, Math.min(h1 - h0, t < d ? 0 : t >= day(d, 1) ? 24 : t.getHours() + t.getMinutes() / 60 - h0)) * H;
    title.textContent = one
      ? fmt(at, { weekday: 'short', day: 'numeric', month: 'long' })
      : `${fmt(first, { day: 'numeric', month: first.getMonth() === days[6].getMonth() ? undefined : 'short' })} – ${fmt(days[6], { day: 'numeric', month: 'long', year: 'numeric' })}`;
    const scroll = el('div', {
        className: 'a-week',
        tabIndex: 0,
        role: 'region',
        'aria-label': `${title.textContent}, by hour`,
      }),
      head = el(
        'div',
        { className: 'heads' },
        el('span'),
        ...days.map(d =>
          el(
            'div',
            { className: same(d, today()) ? 'today' : '' },
            el('span', {}, fmt(d, { weekday: 'short' }) + ' ', el('b', { textContent: d.getDate() })),
            ...on(d)
              .filter(e => e.allDay)
              .map(e => chip(e, d)),
          ),
        ),
      ),
      lanes = el(
        'div',
        { className: 'lanes' },
        el(
          'div',
          { className: 'hours', 'aria-hidden': 'true' },
          ...Array.from({ length: h1 - h0 }, (_, i) =>
            el('span', { textContent: i ? hour(new Date(2024, 0, 1, h0 + i)).replace(/:00(?=\s)/, '') : '' }),
          ),
        ),
      );
    scroll.style.setProperty('--n', n);
    scroll.style.setProperty('--hour', H + 'px');
    lanes.style.height = (h1 - h0) * H + 'px';
    scroll.append(head, lanes);
    box.replaceChildren(scroll);
    const moved = (e, was) => {
      const undo = () => {
        [e.start, e.end] = was;
        draw();
      };
      draw();
      [...box.querySelectorAll('.a-ev')].find(b => b.ev === e)?.focus({ preventScroll: true });
      announce(say(e));
      onMove?.(e, undo);
    };
    days.forEach((d, i) => {
      const lane = el('div', { className: 'lane' + ([0, 6].includes(d.getDay()) ? ' rest' : '') }),
        list = on(d).filter(e => !e.allDay),
        cols = [];
      let group = [],
        until = 0;
      lanes.append(lane);
      const close = () => {
        const many = cols.length,
          tight = many > 1 && lane.offsetWidth / many < 72,
          by = tight ? Math.min(30, 48 / (many - 1)) : 100 / many;
        group.forEach(g => {
          g.b.classList.toggle('over', tight && g.c > 0);
          g.b.style.left = `calc(${g.c * by}% + 1px)`;
          g.b.style.width = `calc(${tight ? 100 - g.c * by : by}% - 4px)`;
        });
        group = [];
        cols.length = 0;
      };
      for (const e of list) {
        if (+e.start >= until) close();
        let c = cols.findIndex(t => t <= +e.start);
        if (c < 0) c = cols.length;
        cols[c] = +e.end;
        until = Math.max(until, +e.end);
        const b = chip(e, d),
          y0 = Y(e.start, d),
          y1 = Y(e.end, d);
        b.ev = e;
        b.style.top = Math.min(y0, (h1 - h0) * H - 22) + 'px';
        b.style.height = Math.max(one ? 44 : 22, y1 - y0 - 2) + 'px';
        b.classList.toggle('from', e.start < d);
        b.classList.toggle('on', e.end > day(d, 1));
        const lines = Math.floor((parseFloat(b.style.height) - 7) / 15.6);
        if (lines < 2) b.classList.add('short');
        else b.style.setProperty('--lines', lines - 1);
        lane.append(b);
        group.push({ b, c });
        if (onMove) drag(b, e, lane, i);
      }
      close();
      if (same(d, today())) {
        const y = Y(today());
        if (y > 0 && y < (h1 - h0) * H) {
          const l = el('i', { className: 'now', 'aria-hidden': 'true' });
          l.style.top = y + 'px';
          lane.append(l);
        }
      }
      if (onAdd)
        lane.addEventListener('pointerdown', e => {
          if (e.button || e.target !== lane || e.pointerType === 'touch') return;
          e.preventDefault();
          const r = lane.getBoundingClientRect(),
            slot = v => Math.max(0, Math.min((h1 - h0) * 4, Math.floor(((v.clientY - r.top) / H) * 4))),
            a = slot(e),
            g = el('div', { className: 'a-ghost' }),
            when = q => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h0, q * 15);
          let lo = a,
            hi = a + 4;
          lane.append(g);
          const show = () => {
              g.style.top = (lo * H) / 4 + 'px';
              g.style.height = ((hi - lo) * H) / 4 + 'px';
              g.textContent = `${hour(when(lo))} to ${hour(when(hi))}`;
            },
            mv = v => {
              const s = slot(v);
              if (Math.abs(v.clientY - e.clientY) < 6) return;
              lo = Math.min(a, s);
              hi = Math.max(a + 1, s + 1);
              show();
            },
            end = v => {
              lane.removeEventListener('pointermove', mv);
              g.remove();
              if (v.type === 'pointerup') onAdd(when(lo), when(hi));
            };
          show();
          lane.setPointerCapture(e.pointerId);
          lane.addEventListener('pointermove', mv);
          lane.addEventListener('pointerup', end, { once: true });
          lane.addEventListener('pointercancel', end, { once: true });
        });
    });
    function drag(b, e, lane, i) {
      b.addEventListener('keydown', k => {
        const v = { ArrowUp: [0, -15], ArrowDown: [0, 15], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k.key];
        if (!v || !k.altKey) return;
        k.preventDefault();
        if (getComputedStyle(root).direction === 'rtl') v[0] *= -1;
        const was = [e.start, e.end],
          len = e.end - e.start,
          s = new Date(
            e.start.getFullYear(),
            e.start.getMonth(),
            e.start.getDate() + v[0],
            e.start.getHours(),
            e.start.getMinutes() + v[1],
          );
        if (
          s.getHours() < h0 ||
          s.getHours() >= h1 ||
          (same(was[0], new Date(was[1] - 1)) && +s + len > +new Date(s.getFullYear(), s.getMonth(), s.getDate(), h1))
        )
          return;
        e.start = s;
        e.end = new Date(+s + len);
        at = day(s);
        moved(e, was);
      });
      b.addEventListener('pointerdown', p => {
        if (p.button || p.pointerType === 'touch') return;
        const was = [e.start, e.end],
          len = e.end - e.start,
          w = lane.offsetWidth,
          q0 = (e.start.getHours() - h0) * 4 + e.start.getMinutes() / 15,
          over = !same(e.start, new Date(e.end - 1));
        let live = false,
          s = e.start;
        b.setPointerCapture(p.pointerId);
        const mv = v => {
            const dx = v.clientX - p.clientX,
              dy = v.clientY - p.clientY;
            if (!live && Math.hypot(dx, dy) < 5) return;
            live = true;
            b.classList.add('live');
            const q = Math.max(-q0, Math.min((h1 - h0) * 4 - (over ? 1 : len / 9e5) - q0, Math.round((dy / H) * 4))),
              way = getComputedStyle(root).direction === 'rtl' ? -1 : 1,
              c = Math.max(-i, Math.min(n - 1 - i, Math.round(dx / w) * way));
            s = new Date(
              e.start.getFullYear(),
              e.start.getMonth(),
              e.start.getDate() + c,
              e.start.getHours(),
              e.start.getMinutes() + q * 15,
            );
            b.style.translate = `${c * w * way}px ${(q * H) / 4}px`;
            const t = b.querySelector('time');
            if (t) t.textContent = hour(s);
          },
          stop = v => {
            b.removeEventListener('pointermove', mv);
            removeEventListener('keydown', esc, true);
            if (!live) return;
            b.addEventListener(
              'click',
              k => {
                k.stopImmediatePropagation();
                k.preventDefault();
              },
              { capture: true, once: true },
            );
            if (v.type !== 'pointerup' || +s === +e.start) return draw();
            e.start = s;
            e.end = new Date(+s + len);
            setTimeout(() => moved(e, was));
          },
          esc = k => {
            if (k.key === 'Escape' && live) {
              k.preventDefault();
              k.stopPropagation();
              s = e.start;
              stop({ type: 'cancel' });
            }
          };
        b.addEventListener('pointermove', mv);
        b.addEventListener('pointerup', stop, { once: true });
        b.addEventListener('pointercancel', stop, { once: true });
        addEventListener('keydown', esc, true);
      });
    }
    scroll.scrollTop = h0 > 5 ? 0 : Math.max(0, (days.some(d => same(d, today())) ? Y(today()) / H - 2 : 7 - h0) * H); // a full day opens where people are, not at midnight
  }
  const draw = () => {
    seg[1].lastChild.textContent = phone() ? 'Day' : 'Week';
    const y = box.querySelector('.a-week')?.scrollTop;
    view === 'month' ? drawMonth() : drawWeek();
    if (y && box.querySelector('.a-week')) box.querySelector('.a-week').scrollTop = y;
  };
  let size = '';
  new ResizeObserver(() => {
    const now = `${root.clientWidth}x${root.clientHeight}`;
    if (now !== size) {
      size = now;
      draw();
    }
  }).observe(root);
  return {
    draw,
    go(d) {
      at = day(d);
      draw();
    },
    show(v) {
      view = v;
      seg.forEach(l => {
        l.firstChild.checked = l.firstChild.value === v;
      });
      draw();
    },
  };
}

/* timeline(root, { rows: [{ id, name }], events: [{ id, row, title, start, end, tone }], from, days: 7, step: 60, now, label, free: true, onOpen(event), onAdd(row, start, end), onMove(event, undo), onClash(event, other) })
   Rooms, machines, vehicles or people as rows, time running sideways without a break at midnight. Says for each row if it is free now and until when.
   Drag an entry along or to another row; drag across empty time to add. An entry never lands on another: it goes back, and onClash hears why.
   Keys: Alt + left and right move by a step, Alt + up and down change the row, Enter opens. Returns { draw, go(date), status(rowId) } */
export function timeline(
  root,
  {
    rows,
    events,
    from,
    days = 7,
    step = 60,
    now,
    label = 'Timeline',
    free = true,
    onOpen,
    onAdd,
    onMove,
    onClash,
  } = {},
) {
  const today = clock(now),
    part = d => (d.getHours() + d.getMinutes() / 60) / 24,
    shift = (d, n, m = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes() + m),
    short = d => `${same(d, today()) ? '' : fmt(d, { weekday: 'short' }) + ' '}${hour(d)}`;
  let first = day(from || startOfWeek(today()));
  const pos = d => (Math.max(0, Math.min(days, Math.round((day(d) - first) / 864e5) + part(d))) / days) * 100,
    mine = id => events.filter(e => e.row === id).sort((a, b) => a.start - b.start),
    clash = (e, row, s, t) => mine(row).find(o => o !== e && o.start < t && o.end > s),
    say = e =>
      `${e.title}, ${rows.find(r => r.id === e.row).name}, ${fmt(e.start, { weekday: 'long', day: 'numeric', month: 'long' })} ${hour(e.start)} to ${same(e.start, e.end) ? '' : fmt(e.end, { weekday: 'long' }) + ' '}${hour(e.end)}`;
  function status(id) {
    const t = today(),
      l = mine(id);
    let busy = l.find(e => e.start <= t && e.end > t);
    if (busy) {
      let end = busy.end;
      for (const e of l) if (e.start <= end && e.end > end) end = e.end;
      return { free: false, until: end, text: `In use until ${short(end)}` };
    }
    const next = l.find(e => e.start > t);
    return { free: true, until: next?.start, text: next ? `Free until ${short(next.start)}` : 'Free' };
  }
  root.classList.add('a-time');
  root.tabIndex = 0;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', label);
  root.style.setProperty('--days', days);
  function draw(focus) {
    const t = today(),
      D = Array.from({ length: days }, (_, i) => day(first, i));
    root.replaceChildren(
      el(
        'div',
        { className: 'a-time-in' },
        el(
          'div',
          { className: 'a-time-head' },
          el('span'),
          ...D.map(d =>
            el(
              'div',
              { className: [same(d, t) && 'today', [0, 6].includes(d.getDay()) && 'rest'].filter(Boolean).join(' ') },
              fmt(d, { weekday: 'short' }) + ' ',
              el('b', { textContent: d.getDate() }),
            ),
          ),
        ),
        ...rows.map(r => {
          const s = free && status(r.id),
            track = el('div', { className: 'track' });
          for (const e of mine(r.id))
            if (e.end > first && e.start < day(first, days)) {
              const b = el(
                'button',
                {
                  type: 'button',
                  className: ['a-ev', e.end <= t && 'past', e.start < first && 'from', e.end > day(first, days) && 'on']
                    .filter(Boolean)
                    .join(' '),
                  'aria-label': say(e),
                  title: say(e),
                  onclick: () => onOpen?.(e),
                },
                el('span', { textContent: e.title }),
                el('time', { textContent: `to ${hour(e.end)}` }),
              );
              if (e.tone) b.style.setProperty('--tone', e.tone);
              b.style.left = pos(e.start) + '%';
              b.style.width = `calc(${pos(e.end) - pos(e.start)}% - 2px)`;
              b.ev = e;
              if (onMove) wire(b, e, track);
              track.append(b);
            }
          if (t > first && t < day(first, days)) {
            const l = el('i', { className: 'now', 'aria-hidden': 'true' });
            l.style.left = pos(t) + '%';
            track.append(l);
          }
          if (onAdd) adder(track, r);
          track.row = r.id;
          return el(
            'div',
            { className: 'a-time-row' },
            el(
              'div',
              { className: 'name' },
              el('b', { textContent: r.name }),
              s ? el('small', { className: s.free ? 'free' : '', textContent: s.text }) : null,
            ),
            track,
          );
        }),
      ),
    );
    fit();
    if (focus) [...root.querySelectorAll('.a-ev')].find(b => b.ev === focus)?.focus({ preventScroll: true });
  }
  const fit = () =>
    root.querySelectorAll('.track').forEach(track => {
      const all = [...track.querySelectorAll('.a-ev')];
      all.forEach((b, i) => {
        b.classList.remove('spill', 'tight');
        const need = Math.max(...[...b.children].map(c => c.scrollWidth)) + 14;
        if (need <= b.offsetWidth + 1) return;
        const room = (all[i + 1]?.offsetLeft ?? track.offsetWidth) - b.offsetLeft - 6;
        b.classList.add(need <= room ? 'spill' : 'tight');
      });
    }); // a short entry writes its name past its end when the row is free there
  const put = (e, row, s, t) => {
    const hit = clash(e, row, s, t);
    if (hit) {
      announce(`${rows.find(r => r.id === row).name} is taken by ${hit.title} then`);
      onClash?.(e, hit);
      draw(e);
      return;
    }
    const was = [e.row, e.start, e.end];
    [e.row, e.start, e.end] = [row, s, t];
    draw(e);
    announce(say(e));
    onMove?.(e, () => {
      [e.row, e.start, e.end] = was;
      draw();
    });
  };
  function wire(b, e, track) {
    b.addEventListener('keydown', k => {
      const v = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k.key];
      if (!v || !k.altKey) return;
      k.preventDefault();
      const r = rows[rows.findIndex(x => x.id === e.row) + v[1]];
      if (r) put(e, r.id, shift(e.start, 0, v[0]), shift(e.end, 0, v[0]));
    });
    b.addEventListener('pointerdown', p => {
      if (p.button || p.pointerType === 'touch') return;
      b.setPointerCapture(p.pointerId);
      let live = false,
        m = 0,
        row = e.row;
      const w = track.offsetWidth,
        tracks = [...root.querySelectorAll('.track')],
        y = track.getBoundingClientRect().top;
      const mv = v => {
        const dx = v.clientX - p.clientX,
          dy = v.clientY - p.clientY;
        if (!live && Math.hypot(dx, dy) < 5) return;
        live = true;
        b.classList.add('live');
        m = Math.round(((dx / w) * days * 1440) / step) * step;
        const to =
          tracks.find(q => {
            const r = q.getBoundingClientRect();
            return v.clientY >= r.top && v.clientY < r.bottom;
          }) || track;
        row = to.row;
        b.style.translate = `${(m / 1440 / days) * w}px ${to.getBoundingClientRect().top - y}px`;
        const s = shift(e.start, 0, m),
          t = shift(e.end, 0, m);
        b.classList.toggle('no', !!clash(e, row, s, t));
        b.querySelector('time').textContent = `from ${short(s)}`;
      };
      const done = v => {
          b.removeEventListener('pointermove', mv);
          removeEventListener('keydown', esc, true);
          if (!live) return;
          b.addEventListener(
            'click',
            k => {
              k.stopImmediatePropagation();
              k.preventDefault();
            },
            { capture: true, once: true },
          );
          if (v.type !== 'pointerup' || (!m && row === e.row)) return draw();
          setTimeout(() => put(e, row, shift(e.start, 0, m), shift(e.end, 0, m)));
        },
        esc = k => {
          if (k.key === 'Escape' && live) {
            k.preventDefault();
            k.stopPropagation();
            m = 0;
            row = e.row;
            done({ type: 'cancel' });
            live = false;
          }
        };
      b.addEventListener('pointermove', mv);
      b.addEventListener('pointerup', done, { once: true });
      b.addEventListener('pointercancel', done, { once: true });
      addEventListener('keydown', esc, true);
    });
  }
  function adder(track, r) {
    track.addEventListener('pointerdown', p => {
      if (p.button || p.target !== track || p.pointerType === 'touch') return;
      p.preventDefault();
      const box = track.getBoundingClientRect(),
        cell = v =>
          Math.max(
            0,
            Math.min((days * 1440) / step, Math.floor((((v.clientX - box.left) / box.width) * days * 1440) / step)),
          ),
        a = cell(p),
        g = el('div', { className: 'a-ghost' }),
        when = q => shift(first, 0, q * step);
      let lo = a,
        hi = a + 1;
      track.append(g);
      const show = () => {
          g.style.left = ((lo * step) / 1440 / days) * 100 + '%';
          g.style.width = (((hi - lo) * step) / 1440 / days) * 100 + '%';
          g.textContent = `${hour(when(lo))} to ${hour(when(hi))}`;
          g.classList.toggle('no', !!clash(null, r.id, when(lo), when(hi)));
        },
        mv = v => {
          const q = cell(v);
          lo = Math.min(a, q);
          hi = Math.max(a, q) + 1;
          show();
        },
        end = v => {
          track.removeEventListener('pointermove', mv);
          g.remove();
          if (v.type !== 'pointerup') return;
          const hit = clash(null, r.id, when(lo), when(hi));
          hit ? onClash?.(null, hit) : onAdd(r, when(lo), when(hi));
        };
      show();
      track.setPointerCapture(p.pointerId);
      track.addEventListener('pointermove', mv);
      track.addEventListener('pointerup', end, { once: true });
      track.addEventListener('pointercancel', end, { once: true });
    });
  }
  draw();
  let wide = 0;
  new ResizeObserver(() => {
    if (root.clientWidth === wide) return;
    const fresh = !wide;
    wide = root.clientWidth;
    fit();
    if (fresh && rows.length && root.scrollWidth > wide)
      root.scrollLeft = Math.max(
        0,
        (pos(today()) / 100) * (root.scrollWidth - root.querySelector('.name').offsetWidth) - wide / 4,
      );
  }).observe(root);
  return {
    draw: () => draw(),
    status,
    go(d) {
      first = day(d);
      draw();
    },
  };
}
