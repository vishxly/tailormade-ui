// App kit: behaviour for app.css. Plain functions, no dependencies. Use with ../micro.css and ../micro.js.
// In React, use react.js beside this file. Parts that listen on the whole page take { signal } to stop listening.

export const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k in e && !k.includes('-') && k !== 'style') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.filter(k => k != null));
  return e;
};
let seq = 0;
const uid = p => `${p}-${++seq}`;
const phone = () => matchMedia('(max-width: 1000px)').matches;
let live; // one polite announcer for the page
export function announce(text) {
  live ??= document.body.appendChild(el('div', { className: 'a-sr', role: 'status' }));
  live.textContent = '';
  setTimeout(() => {
    live.textContent = text;
  }, 30);
}

// state(box, { title, text, action, onAction }): empty, no match, error or no access, with a way forward
export function state(box, { title, text, action, onAction }) {
  box.replaceChildren(el('h2', { textContent: title }), el('p', { textContent: text }));
  if (action)
    box.append(el('button', { type: 'button', className: 'a-btn u-press', textContent: action, onclick: onAction }));
  box.classList.add('a-state');
  return box;
}

// fold: the plain form in which a search compares: small letters, no accents, ß as ss
const PLAIN = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd', ı: 'i', ς: 'σ' };
const fold = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ßæœøłđıς]/g, c => PLAIN[c]);
// found: a range over every find below a node, at the letters as they are written: "strasse" gives "Straße"
const found = (node, finds) => {
  const out = [],
    walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const t = walk.currentNode,
      at = []; // for each letter of the plain form, where its letter stands in the text
    let plain = '',
      i = 0;
    for (const ch of t.data) {
      const f = fold(ch);
      for (let k = 0; k < f.length; k++) at.push(i);
      plain += f;
      i += ch.length;
    }
    at.push(i);
    for (const w of finds)
      for (let a = plain.indexOf(w); a >= 0; a = plain.indexOf(w, a + w.length)) {
        let b = a + w.length;
        while (at[b] === at[b - 1]) b++; // never half of a letter
        const r = document.createRange();
        r.setStart(t, at[a]);
        r.setEnd(t, at[b]);
        out.push(r);
      }
  }
  return out;
};
let lit; // the finds of all tables, painted by ::highlight(a-found), so what `render` returned is not touched

// One comparer for all rows: making a new one for every pair is what makes sorting text slow
const byText = new Intl.Collator(undefined, { numeric: true });

// dataTable: sorts, filters, selects and draws only the rows on screen. One row is in the tab order; arrows move it.
// sub(row): a second line under the name on phones, for what the hidden columns would have said
// columns: { key, label, type: 'text'|'number', width, hide: 'phone'|'tablet', format(value,row), render(value,row), sortBy(row) }
// picker: true adds a button "Columns" under the table; onColumns(keys) tells what was chosen there. Keep it and give it back with columns(keys)
export function dataTable(
  root,
  {
    columns,
    id = 'id',
    label,
    sub,
    noun = ['row', 'rows'],
    sort,
    bulk = [],
    picker,
    onColumns,
    onOpen,
    empty,
    error,
    onClear,
  },
) {
  let rows = [],
    order = null,
    view = [],
    shown = columns,
    status = 'loading',
    query = '',
    finds = [],
    marks = [],
    test = null,
    active = 0,
    anchor = null,
    rowH = 40,
    shownFrom = -1,
    current = null;
  let by = sort?.key ?? columns[0].key,
    dir = sort?.dir ?? 1;
  const picked = new Set(),
    words = new Map();
  const plural = n => `${n.toLocaleString()} ${noun[n === 1 ? 0 : 1]}`,
    cls = c => [c.type === 'number' && 'num', c.hide && 'hide-' + c.hide].filter(Boolean).join(' ');
  const all = el('input', { type: 'checkbox', className: 'u-check', 'aria-label': `Select all ${noun[1]} shown` });
  const heads = columns.map(c => {
    const th = el(
      'th',
      { scope: 'col', className: cls(c) },
      el('button', {
        type: 'button',
        textContent: c.label,
        onclick: () => {
          dir = by === c.key ? -dir : 1;
          by = c.key;
          order = null;
          update();
          announce(`Sorted by ${c.label}, ${dir > 0 ? 'ascending' : 'descending'}`);
        },
      }),
    );
    if (c.width) th.style.width = c.width;
    return th;
  });
  const body = el('tbody'),
    table = el(
      'table',
      { className: 'a-table', 'aria-label': label },
      el('thead', {}, el('tr', {}, el('th', { className: 'pick' }, el('label', {}, all)), ...heads)),
      body,
    );
  const box = el('div', { className: 'a-scroll', tabIndex: -1 }, table),
    note = el('div'),
    foot = el('div', { className: 'a-count', role: 'status' }),
    bar = el('div', {
      className: 'a-bulk',
      role: 'toolbar',
      'aria-label': `Actions for selected ${noun[1]}`,
      hidden: true,
    });
  box.append(note);
  root.classList.add('a-data');
  root.replaceChildren(box, foot, bar);
  if (picker) {
    const b = el('button', { type: 'button', className: 'a-btn plain', textContent: 'Columns' }),
      fits = c => !c.hide || !matchMedia(`(max-width: ${c.hide === 'phone' ? 800 : 1000}px)`).matches; // as in app.css
    box.after(el('div', { className: 'a-under' }, foot, b));
    menu(b, () =>
      columns.filter(fits).map(c => ({
        label: c.label,
        checked: shown.includes(c),
        stay: true,
        disabled: c === columns[0],
        run: on => {
          choose(columns.filter(x => (x === c ? on : shown.includes(x))).map(x => x.key));
          onColumns?.(shown.map(x => x.key));
        },
      })),
    );
  }
  const val = (r, k) => {
    const c = columns.find(x => x.key === k);
    return c.sortBy ? c.sortBy(r) : r[k];
  };

  const text = r => {
    if (!words.has(r))
      words.set(r, fold(columns.map(c => (c.format ? c.format(r[c.key], r) : r[c.key])).join('\n')));
    return words.get(r);
  }; // remembered, so typing stays quick

  function update() {
    finds = fold(query).split(/\s+/).filter(Boolean); // every word must be found, each in any column
    order ??= [...rows].sort((a, b) => {
      const x = val(a, by),
        y = val(b, by);
      return (
        (x == null) - (y == null) ||
        (typeof x === 'number' ? x - y : byText.compare(String(x), String(y))) * dir
      );
    }); // remembered too: a search only leaves rows out
    view = order.filter(r => (!test || test(r)) && finds.every(w => text(r).includes(w)));
    active = Math.min(active, Math.max(0, view.length - 1));
    heads.forEach((th, i) =>
      columns[i].key === by
        ? th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending')
        : th.removeAttribute('aria-sort'),
    );
    draw(true);
  }
  function choose(keys) {
    const head = table.tHead.rows[0],
      f = document.activeElement,
      had = head.contains(f);
    shown = columns.filter((c, i) => !i || !keys || keys.includes(c.key)); // the first names the row, so it always stays
    head.replaceChildren(head.firstChild, ...heads.filter((_, i) => shown.includes(columns[i])));
    // one column without a width takes the room that is left; without it the boxes would grow
    const room = shown.length < columns.length && shown.every(c => c.width || c.hide);
    heads[0].style.width = room ? '' : columns[0].width || '';
    if (had) (f.isConnected ? f : heads[0].firstChild).focus({ preventScroll: true });
    draw(true);
  }
  function draw(force) {
    const show = status === 'ready' && view.length;
    root.setAttribute('aria-busy', status === 'loading');
    table.hidden = status !== 'loading' && !show;
    note.hidden = status === 'loading' || !!show;
    note.className = '';
    if (status === 'loading')
      body.replaceChildren(
        ...Array.from({ length: 8 }, (_, i) =>
          el(
            'tr',
            { 'aria-hidden': 'true' },
            el('td', { className: 'pick' }),
            ...shown.map((c, k) => {
              const s = el('span', { className: 'u-skeleton' });
              s.style.setProperty('--w', 38 + ((i * 17 + k * 29) % 45) + '%');
              return el('td', { className: cls(c) }, s);
            }),
          ),
        ),
      );
    else if (status === 'error')
      state(note, {
        title: `The ${noun[1]} could not be loaded`,
        text: 'Your connection may have dropped. Nothing was changed.',
        action: 'Try again',
        ...error,
      });
    else if (!rows.length)
      state(note, { title: `No ${noun[1]} yet`, text: `New ${noun[1]} will appear here.`, ...empty });
    else if (!view.length)
      state(note, {
        title: `No ${noun[1]} match`,
        text: query
          ? `Nothing matches “${query}” with the filters you have on.`
          : 'No results with the filters you have on.',
        action: 'Clear filters',
        onAction: () => {
          query = '';
          test = null;
          onClear?.();
          update();
        },
      });
    else rowsIn(force);
    foot.textContent =
      status === 'loading'
        ? `Loading ${noun[1]}…`
        : status === 'error'
          ? ''
          : view.length === rows.length
            ? plural(rows.length)
            : `${view.length.toLocaleString()} of ${plural(rows.length)}`;
    const hit = view.reduce((n, r) => n + picked.has(r[id]), 0);
    all.checked = hit > 0 && hit === view.length;
    all.indeterminate = hit > 0 && hit < view.length;
    all.disabled = !show;
    toolbar();
  }
  function rowsIn(force) {
    // a window of rows between two spacers keeps thousands of rows quick
    rowH = parseFloat(getComputedStyle(root).getPropertyValue('--row')) || 40;
    const from = Math.max(0, Math.floor(box.scrollTop / rowH) - 8),
      to = Math.min(view.length, from + Math.ceil((box.clientHeight || 600) / rowH) + 16);
    if (!force && Math.abs(from - shownFrom) < 4) return;
    shownFrom = from;
    const f = document.activeElement,
      keep = body.contains(f) && [f.closest('tr').dataset.id, f.className];
    const gap = h => el('tr', { className: 'a-gap', 'aria-hidden': 'true' }, el('td', { style: `height:${h}px` }));
    table.setAttribute('aria-rowcount', view.length + 1);
    body.replaceChildren(
      gap(from * rowH),
      ...view.slice(from, to).map((r, k) => row(r, from + k)),
      gap((view.length - to) * rowH),
    );
    if (keep) {
      const tr = body.querySelector(`tr[data-id="${CSS.escape(keep[0])}"]`);
      const same = keep[1] && tr?.querySelector('.' + CSS.escape(keep[1].split(' ')[0]));
      (same || tr?.querySelector('.open') || box).focus({ preventScroll: true });
    }
    if (!window.Highlight) return;
    if (!lit) CSS.highlights.set('a-found', (lit = new Highlight()));
    marks.forEach(r => lit.delete(r));
    marks = finds.length ? found(body, finds) : [];
    marks.forEach(r => lit.add(r));
  }
  function row(r, i) {
    const tab = i === active ? 0 : -1,
      key = r[id],
      first = columns[0],
      name = first.format ? first.format(r[first.key], r) : r[first.key];
    const tick = el('input', {
      type: 'checkbox',
      className: 'u-check',
      checked: picked.has(key),
      tabIndex: tab,
      'aria-label': `Select ${name ?? 'this row'}`,
    });
    tick.onclick = e => {
      const on = tick.checked;
      if (e.shiftKey && anchor != null)
        for (let j = Math.min(anchor, i); j <= Math.max(anchor, i); j++) picked[on ? 'add' : 'delete'](view[j][id]);
      picked[on ? 'add' : 'delete'](key);
      anchor = active = i;
      draw(true);
    };
    return el(
      'tr',
      {
        'data-id': key,
        'aria-rowindex': i + 2,
        className: [picked.has(key) && 'on', key === current && 'current'].filter(Boolean).join(' '),
      },
      el('td', { className: 'pick' }, el('label', {}, tick)),
      el(
        'td',
        {},
        el(
          'button',
          {
            type: 'button',
            className: 'open',
            tabIndex: tab,
            title: name,
            onclick: () => {
              active = i;
              current = key;
              draw(true);
              onOpen?.(r);
            },
          },
          name,
          sub ? el('span', { className: 'sub' }, sub(r)) : null,
        ),
      ),
      ...shown.slice(1).map(c => {
        const v = r[c.key],
          out = c.render ? c.render(v, r) : c.format ? c.format(v, r) : (v ?? '–');
        return el('td', { className: cls(c), title: out instanceof Node ? null : String(out) }, out);
      }),
    );
  }
  function go(i, kind = 'open') {
    if (!view.length) return;
    active = Math.max(0, Math.min(view.length - 1, i));
    const top = active * rowH,
      head = table.tHead.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (top + rowH + head > box.scrollTop + box.clientHeight) box.scrollTop = top + rowH + head - box.clientHeight;
    draw(true);
    body.querySelector(`tr[data-id="${CSS.escape(view[active][id])}"] .${kind}`)?.focus({ preventScroll: true });
  }
  function toolbar() {
    const had = bar.contains(document.activeElement);
    bar.hidden = !picked.size;
    if (bar.hidden) {
      if (had) go(active);
      bar.replaceChildren();
      return;
    }
    if (!bar.childElementCount)
      bar.append(
        el('strong'),
        ...bulk.map(b =>
          el('button', {
            type: 'button',
            className: b.danger ? 'danger' : '',
            textContent: b.label,
            onclick: () => b.run(view.filter(r => picked.has(r[id]))), // never on rows that a filter hides
          }),
        ),
        el('button', {
          type: 'button',
          textContent: 'Clear',
          onclick: () => {
            picked.clear();
            draw(true);
            go(active);
          },
        }),
      );
    const hit = view.reduce((n, r) => n + picked.has(r[id]), 0),
      away = picked.size - hit;
    bar.firstChild.textContent =
      (hit === view.length && hit > 1 ? `All ${hit.toLocaleString()} selected` : `${hit.toLocaleString()} selected`) +
      (away ? `, ${away.toLocaleString()} more not shown` : '');
    [...bar.querySelectorAll('button')].slice(0, -1).forEach(b => (b.disabled = !hit));
  }
  all.onchange = () => {
    view.forEach(r => picked[all.checked ? 'add' : 'delete'](r[id]));
    draw(true);
    announce(all.checked ? `${plural(view.length)} selected` : 'Selection cleared');
  };
  box.addEventListener('scroll', () => status === 'ready' && view.length && rowsIn(false), { passive: true });
  body.addEventListener('keydown', e => {
    const kind = e.target.classList.contains('open') ? 'open' : 'u-check',
      step = Math.max(1, Math.floor(box.clientHeight / rowH) - 2),
      to = {
        ArrowDown: active + 1,
        ArrowUp: active - 1,
        PageDown: active + step,
        PageUp: active - step,
        Home: 0,
        End: view.length - 1,
      }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      go(to, kind);
    } else if (e.key === 'x' && kind === 'open' && !e.ctrlKey && !e.metaKey)
      body.querySelector(`tr[data-id="${CSS.escape(view[active][id])}"] .u-check`).click();
    else if (e.key === 'Escape' && picked.size) {
      e.stopPropagation();
      picked.clear();
      draw(true);
    }
  });
  new ResizeObserver(() => status === 'ready' && view.length && rowsIn(true)).observe(box);
  draw();
  return {
    set(next) {
      rows = next;
      order = null;
      status = 'ready';
      words.clear();
      update();
    },
    status(s) {
      status = s;
      draw(true);
    },
    refresh() {
      order = null;
      words.clear();
      update();
    },
    query(q) {
      query = q;
      box.scrollTop = 0;
      active = 0;
      update();
    },
    filter(fn) {
      test = fn;
      box.scrollTop = 0;
      active = 0;
      update();
    },
    columns: choose,
    clearSelection() {
      picked.clear();
      draw(true);
    },
    current(key) {
      current = key;
      draw(true);
    },
    focus: () => go(active),
    flash(keys) {
      for (const k of keys) {
        const t = body.querySelector(`tr[data-id="${CSS.escape(k)}"]`);
        t?.querySelectorAll('td').forEach(d => d.classList.add('u-changed'));
      }
    },
    step(n) {
      const i = view.findIndex(r => r[id] === current) + n;
      if (i < 0 || i >= view.length) return null;
      go(i);
      current = view[i][id];
      draw(true);
      return view[i];
    },
    get view() {
      return view;
    },
  };
}

// panel(aside, { behind, onClose, onStep }): a side panel that leaves the list usable. On narrow screens it covers the page.
export function panel(aside, { behind = [], onClose, onStep, signal } = {}) {
  const title = el('h2', { tabIndex: -1 }),
    inside = el('div', { className: 'in' }),
    b = (n, t, f) =>
      el('button', {
        type: 'button',
        className: 'a-btn icon u-press',
        'aria-label': n,
        title: n,
        textContent: t,
        onclick: f,
      });
  const block = () =>
    behind.forEach(x => {
      x.inert = !aside.hidden && phone();
    });
  aside.classList.add('a-panel');
  aside.hidden = true;
  title.id = uid('panel');
  aside.setAttribute('aria-labelledby', title.id);
  aside.replaceChildren(
    el(
      'header',
      {},
      title,
      onStep && b('Previous', '↑', () => onStep(-1)),
      onStep && b('Next', '↓', () => onStep(1)),
      b('Close', '×', () => close()),
    ),
    inside,
  );
  const close = () => {
    if (aside.hidden) return;
    aside.hidden = true;
    block();
    onClose?.();
  };
  document.addEventListener(
    'keydown',
    e => {
      if (
        e.key === 'Escape' &&
        !aside.hidden &&
        !e.defaultPrevented &&
        !document.querySelector(':popover-open, dialog[open]')
      )
        close();
    },
    { signal },
  );
  addEventListener('resize', block, { signal });
  return {
    open(name, ...content) {
      title.textContent = name;
      inside.replaceChildren(...content);
      const was = aside.hidden;
      aside.hidden = false;
      aside.scrollTop = 0;
      block();
      if (was) title.focus({ preventScroll: true });
    },
    close,
    get isOpen() {
      return !aside.hidden;
    },
  };
}
export const facts = pairs =>
  el(
    'dl',
    { className: 'a-facts' },
    ...pairs.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v instanceof Node ? v : String(v))]),
  );

export const place = (pop, at) => {
  // under the trigger, flipped when there is no room
  const r = at.getBoundingClientRect(),
    w = pop.offsetWidth,
    h = pop.offsetHeight,
    up = r.bottom + h + 8 > innerHeight && r.top > h + 8,
    right = r.left + w + 8 > innerWidth;
  pop.style.left = Math.max(8, right ? r.right - w : r.left) + 'px';
  pop.style.top = Math.max(8, up ? r.top - h - 4 : Math.min(r.bottom + 4, innerHeight - h - 8)) + 'px';
  pop.style.setProperty('--origin', `${up ? 'bottom' : 'top'} ${right ? 'right' : 'left'}`);
};

// menu(button, items | () => items): { label, run, danger, disabled, hint } or '-' for a divider
// { checked, stay: true }: a checkbox. The menu stays open and run(on) gets the new value
// { context: true }: opens at the pointer on right-click, Shift + F10 or the menu key instead. Never the only way to an action: give it a button too
export function menu(button, items, { signal, context = false } = {}) {
  const pop = el('div', { className: 'a-menu u-pop', popover: 'auto', role: 'menu', id: uid('menu') });
  let typed = '',
    timer;
  if (!context) {
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', pop.id);
  }
  const live = () => [...pop.querySelectorAll('button:not(:disabled)')];
  pop.addEventListener('toggle', e => {
    const open = e.newState === 'open';
    if (!context) button.setAttribute('aria-expanded', open);
    if (!open) {
      if (document.activeElement === document.body || pop.contains(document.activeElement)) (from || button).focus();
      pop.remove();
    }
  });
  let from;
  const open = (last, at = button) => {
    pop.replaceChildren(
      ...(typeof items === 'function' ? items() : items).map(i =>
        i === '-'
          ? el('hr')
          : el(
              'button',
              {
                type: 'button',
                role: i.checked == null ? 'menuitem' : i.stay ? 'menuitemcheckbox' : 'menuitemradio', // { checked: true or false } for a choice: the present one gets a tick
                'aria-checked': i.checked == null ? null : String(i.checked),
                tabIndex: -1,
                className: i.danger ? 'danger' : '',
                disabled: i.disabled,
                onclick: e => {
                  if (!i.stay) {
                    pop.hidePopover();
                    return i.run();
                  }
                  i.checked = !i.checked;
                  e.currentTarget.setAttribute('aria-checked', i.checked);
                  i.run(i.checked);
                },
              },
              i.label,
              i.hint ? el('span', { className: 'a-muted', textContent: i.hint }) : null,
            ),
      ),
    );
    if (!pop.childElementCount) return;
    document.body.append(pop);
    pop.setAttribute(
      'aria-label',
      button.getAttribute('aria-label') || (context ? 'Actions' : button.textContent.trim()),
    );
    pop.showPopover();
    place(pop, at);
    (pop.querySelector('[role=menuitemradio][aria-checked=true]') || live().at(last ? -1 : 0))?.focus();
  };
  if (context)
    button.addEventListener(
      'contextmenu',
      e => {
        e.preventDefault();
        from = document.activeElement === document.body ? null : document.activeElement;
        const r = e.target.getBoundingClientRect(),
          key = (!e.clientX && !e.clientY) || e.button !== 2;
        open(false, { getBoundingClientRect: () => (key ? r : new DOMRect(e.clientX, e.clientY, 0, 0)) });
      },
      { signal },
    );
  let wasOpen = false;
  if (!context)
    button.addEventListener(
      'pointerdown',
      () => {
        wasOpen = pop.isConnected && pop.matches(':popover-open');
      },
      { signal },
    );
  if (!context)
    button.addEventListener(
      'click',
      e => {
        e.stopPropagation();
        if (wasOpen) {
          wasOpen = false;
          return;
        }
        open();
      },
      { signal },
    );
  if (!context)
    button.addEventListener(
      'keydown',
      e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          open(e.key === 'ArrowUp');
        }
      },
      { signal },
    );
  pop.addEventListener('keydown', e => {
    const a = live(),
      i = a.indexOf(document.activeElement),
      n = { ArrowDown: (i + 1) % a.length, ArrowUp: (i - 1 + a.length) % a.length, Home: 0, End: a.length - 1 }[e.key];
    if (n !== undefined) {
      e.preventDefault();
      a[n].focus();
    } else if (e.key === 'Tab') pop.hidePopover();
    else if (e.key.length === 1 && e.key !== ' ') {
      typed += e.key.toLowerCase();
      clearTimeout(timer);
      timer = setTimeout(() => {
        typed = '';
      }, 600);
      a.find(x => x.textContent.toLowerCase().startsWith(typed))?.focus();
    }
    e.stopPropagation();
  });
}

const score = (text, q) => {
  // letters in order; starts of words count more. 0 means no match
  text = text.toLowerCase();
  let i = -1,
    s = 1;
  for (const ch of q) {
    if (ch === ' ') continue;
    const j = text.indexOf(ch, i + 1);
    if (j < 0) return 0;
    s += j === i + 1 ? 3 : j === 0 || text[j - 1] === ' ' ? 2 : 0;
    i = j;
  }
  return s + (text.includes(q) ? 20 : 0) - text.length / 200;
};
export function listbox(input, list, options, { pick, none = 'No results' }) {
  // shared by combobox, command menu and tags
  let found = [],
    at = 0;
  list.setAttribute('role', 'listbox');
  list.id ||= uid('list');
  for (const [k, v] of Object.entries({
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-controls': list.id,
    'aria-expanded': 'false',
    autocomplete: 'off',
    spellcheck: 'false',
  }))
    input.setAttribute(k, v);
  const mark = () => {
    [...list.querySelectorAll('[role=option]')].forEach((o, i) => {
      o.setAttribute('aria-selected', i === at);
      if (i === at) {
        input.setAttribute('aria-activedescendant', o.id);
        o.scrollIntoView({ block: 'nearest' });
      }
    });
    if (!found.length) input.removeAttribute('aria-activedescendant');
  };
  const draw = q => {
    q = q.trim().toLowerCase();
    found = (typeof options === 'function' ? options() : options)
      .map(o => ({ o, s: q ? score(o.label, q) : 1 }))
      .filter(x => x.s)
      .sort((a, b) => b.s - a.s)
      .slice(0, 50)
      .map(x => x.o);
    at = 0;
    list.replaceChildren(
      ...(found.length
        ? found.map((o, i) =>
            el(
              'div',
              {
                role: 'option',
                id: `${list.id}-${i}`,
                onpointermove: () => {
                  if (at !== i) {
                    at = i;
                    mark();
                  }
                },
                onpointerdown: e => e.preventDefault(),
                onclick: () => pick(o),
              },
              o.label,
              o.hint ? el('span', { className: 'a-muted', textContent: o.hint }) : null,
            ),
          )
        : [el('p', { textContent: none })]),
    );
    mark();
  };
  const key = e => {
    const n = { ArrowDown: at + 1, ArrowUp: at - 1 }[e.key];
    if (n !== undefined && found.length) {
      e.preventDefault();
      at = (n + found.length) % found.length;
      mark();
    } else if (e.key === 'Enter' && found[at]) {
      e.preventDefault();
      pick(found[at]);
    }
  };
  return { draw, key };
}

// combobox(input, options, onPick): choose one of many by typing. options: { label, value, hint }
export function combobox(input, options, onPick, { signal } = {}) {
  const pop = el('div', { className: 'a-menu', popover: 'manual' });
  input.after(pop);
  let chosen = input.value;
  const show = on => {
    if (on === pop.matches(':popover-open')) return;
    input.setAttribute('aria-expanded', on);
    if (on) {
      pop.style.width = input.offsetWidth + 'px';
      pop.showPopover();
      place(pop, input);
    } else pop.hidePopover();
  };
  const box = listbox(input, pop, options, {
    pick: o => {
      chosen = input.value = o.label;
      show(false);
      onPick?.(o);
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
  });
  const open = q => {
    box.draw(q);
    show(true);
    place(pop, input);
  };
  input.addEventListener('input', () => open(input.value), { signal });
  input.addEventListener('click', () => open(''), { signal });
  input.addEventListener(
    'keydown',
    e => {
      const on = pop.matches(':popover-open');
      if (!on && e.key === 'ArrowDown') {
        e.preventDefault();
        open('');
      } else if (on && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        input.value = chosen;
        show(false);
      } else if (on) box.key(e);
    },
    { signal },
  );
  input.form?.addEventListener(
    'reset',
    () =>
      setTimeout(() => {
        chosen = input.value;
      }),
    { signal },
  );
  input.addEventListener(
    'blur',
    () => {
      show(false);
      input.value = input.value.trim() ? chosen : (chosen = '');
    },
    { signal },
  );
  signal?.addEventListener('abort', () => pop.remove());
}

// command(items | () => items): Ctrl K or Cmd K. items: { label, hint, run }. Returns open()
export function command(items, { placeholder = 'Search or run a command…', signal } = {}) {
  const input = el('input', { type: 'text', placeholder, 'aria-label': 'Search commands' }),
    list = el('div', { className: 'a-menu' }),
    dialog = el('dialog', { className: 'a-cmd', 'aria-label': 'Command menu' }, input, list);
  document.body.append(dialog);
  const box = listbox(input, list, items, {
    pick: o => {
      dialog.close();
      o.run();
    },
    none: 'No command or result matches',
  });
  const open = () => {
    input.value = '';
    box.draw('');
    dialog.showModal();
    input.setAttribute('aria-expanded', 'true');
    input.focus();
  }; // used often, so it does not animate
  input.addEventListener('input', () => box.draw(input.value));
  input.addEventListener('keydown', box.key);
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
  addEventListener(
    'keydown',
    e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dialog.open ? dialog.close() : open();
      }
    },
    { signal },
  );
  signal?.addEventListener('abort', () => dialog.remove());
  return open;
}

// form(element, { check: { name(value, data) => message }, save(data) }): checks on leaving a field, clears at once when fixed
// words: what it says while it works, for a form that sends, books or pays: { changed, busy, done, failed }
export function form(f, { check = {}, save, status, signal, words = {} }) {
  words = { changed: 'Unsaved changes', busy: 'Saving…', done: 'Saved', failed: 'Not saved', ...words };
  f.noValidate = true;
  let dirty = false,
    start = '';
  const snap = () => JSON.stringify([...new FormData(f)].map(([k, v]) => [k, v instanceof File ? v.name : v]));
  const first = x => (x.type === 'radio' && [...f.elements].find(o => o.type === 'radio' && o.name === x.name)) || x, // a group of radios is one question
    day = v => new Date(v + 'T00:00').toLocaleDateString(document.documentElement.lang || undefined, { day: 'numeric', month: 'long', year: 'numeric' }),
    fields = () => [...f.elements].filter(x => x.name && x.willValidate && x.type !== 'submit' && first(x) === x),
    label = x =>
      (x.closest('fieldset')?.querySelector('legend') && x.type === 'radio'
        ? x.closest('fieldset').querySelector('legend')
        : x.labels?.[0]
      )?.firstChild?.textContent.trim() || x.name;
  const why = x => {
    const v = x.validity,
      n = label(x);
    if (v.valueMissing)
      return x.dataset.missing || `Enter ${/^[A-Z][a-z]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n}.`;
    if (v.typeMismatch && x.type === 'email') return 'Enter a full email address, such as name@company.com.';
    if (v.typeMismatch) return 'Enter a full address that starts with https://.';
    if (v.tooShort) return `Use at least ${x.minLength} characters.`;
    if (v.rangeUnderflow) return x.type === 'date' ? `Choose ${day(x.min)} or later.` : `Enter ${x.min} or more.`;
    if (v.rangeOverflow) return x.type === 'date' ? `Choose ${day(x.max)} or earlier.` : `Enter ${x.max} or less.`;
    if (v.patternMismatch) return x.title || 'Check the format.';
    if (!v.valid) return x.validationMessage;
    return check[x.name]?.(x.value.trim(), new FormData(f)) || '';
  };
  function tell(x) {
    const text = why(x),
      home = x.closest('.a-field') || x.parentElement;
    let m = home.querySelector('.a-err');
    const ids = (x.getAttribute('aria-describedby') || '').split(' ').filter(i => i && !i.endsWith('-err'));
    if (text) {
      if (!m) {
        m = el('div', { className: 'a-err', id: `${x.id || x.name}-err` }, el('span'));
        home.append(m);
      }
      m.firstChild.textContent = text;
      x.setAttribute('aria-invalid', 'true');
      x.setAttribute('aria-describedby', [...ids, m.id].join(' '));
    } else {
      m?.remove();
      x.removeAttribute('aria-invalid');
      ids.length ? x.setAttribute('aria-describedby', ids.join(' ')) : x.removeAttribute('aria-describedby');
    }
    return text;
  }
  f.addEventListener(
    'focusout',
    e => {
      if (fields().includes(e.target) && e.target.value && e.target.type !== 'radio') tell(e.target);
    },
    { signal },
  );
  f.addEventListener(
    'input',
    e => {
      dirty = snap() !== start;
      if (status) status.textContent = dirty ? words.changed : '';
      const x = first(e.target);
      if (x.getAttribute?.('aria-invalid')) tell(x);
    },
    { signal },
  );
  f.addEventListener(
    'submit',
    async e => {
      e.preventDefault();
      const bad = fields().filter(tell),
        b = e.submitter || f.querySelector('[type=submit]');
      let sum = f.querySelector('.a-summary');
      sum?.remove();
      if (bad.length) {
        if (bad.length > 2) {
          sum = el(
            'div',
            { className: 'a-summary', role: 'alert' },
            el('strong', { textContent: `${bad.length} things need fixing` }),
            el(
              'ul',
              {},
              ...bad.map(x =>
                el(
                  'li',
                  {},
                  el('a', {
                    href: '#' + x.id,
                    textContent: why(x),
                    onclick: ev => {
                      ev.preventDefault();
                      x.focus();
                    },
                  }),
                ),
              ),
            ),
          );
          f.prepend(sum);
        }
        bad[0].focus();
        return;
      }
      if (b?.getAttribute('aria-busy') === 'true') return;
      b?.setAttribute('aria-busy', 'true');
      if (status) status.textContent = words.busy;
      try {
        await save(Object.fromEntries(new FormData(f)));
        for (const x of f.elements) {
          if ('defaultValue' in x) x.defaultValue = x.value;
          if ('defaultChecked' in x) x.defaultChecked = x.checked;
          for (const o of x.options || []) o.defaultSelected = o.selected;
        }
        start = snap();
        dirty = false;
        if (status) status.textContent = words.done;
      } catch (err) {
        if (status) status.textContent = '';
        f.prepend(
          el(
            'div',
            { className: 'a-summary', role: 'alert' },
            el('strong', { textContent: words.failed }),
            el('div', {
              textContent: err?.message || 'Check your connection and try again. Your changes are still here.',
            }),
          ),
        );
      } finally {
        b?.removeAttribute('aria-busy');
      }
    },
    { signal },
  );
  addEventListener(
    'beforeunload',
    e => {
      if (dirty) e.preventDefault();
    },
    { signal },
  );
  start = snap();
  return {
    reset() {
      f.reset();
      start = snap();
      dirty = false;
      f.querySelector('.a-summary')?.remove();
      fields().forEach(x => {
        x.removeAttribute('aria-invalid');
        (x.closest('.a-field') || x.parentElement).querySelector('.a-err')?.remove();
      });
      if (status) status.textContent = '';
    },
  };
}

// board(root, { columns: [{id,name}], cards: [{id,col,title,...}], body(card), onMove(card, undo), onOpen }): drag with a mouse;
// touch, keyboard and screen readers use the same moves from each card's menu. Alt + arrows also move a focused card.
export function board(root, { columns, cards, body, onMove, onOpen, none = 'Nothing here' }) {
  const draw = focus => {
    const tops = [...root.querySelectorAll('ul')].map(u => u.scrollTop);
    root.replaceChildren(
      ...columns.map((c, n) => {
        const mine = cards.filter(k => k.col === c.id),
          name = uid('col'),
          ul = el('ul', { 'data-col': c.id, 'aria-labelledby': name }, ...mine.map(card));
        if (!mine.length) ul.append(el('li', { className: 'a-none', textContent: none }));
        const s = el(
          'section',
          { className: 'a-col' },
          el('h2', { id: name }, c.name, el('span', { textContent: mine.length })),
          ul,
        );
        setTimeout(() => {
          ul.scrollTop = tops[n] || 0;
        });
        return s;
      }),
    );
    if (focus) root.querySelector(`[data-id="${CSS.escape(focus)}"] .open`)?.focus();
  };
  const move = (k, col, before) => {
    const old = [...cards],
      was = k.col;
    cards.splice(cards.indexOf(k), 1);
    k.col = col;
    const at = before ? cards.indexOf(before) : -1;
    at < 0 ? cards.push(k) : cards.splice(at, 0, k);
    draw(k.id);
    announce(`${k.title} moved to ${columns.find(c => c.id === col).name}`);
    if (was !== col)
      onMove?.(k, () => {
        k.col = was;
        cards.splice(0, cards.length, ...old);
        draw(k.id);
      });
  };
  function card(k) {
    const more = el('button', {
        type: 'button',
        className: 'a-btn icon more',
        'aria-label': `Actions for ${k.title}`,
        textContent: '⋯',
      }),
      open = el('button', { type: 'button', className: 'open', textContent: k.title, onclick: () => onOpen?.(k) }),
      li = el('li', { className: 'a-card', 'data-id': k.id }, open, body?.(k), more);
    const same = () => cards.filter(x => x.col === k.col),
      shift = d => {
        const s = same(),
          i = s.indexOf(k) + d;
        if (i < 0 || i >= s.length) return;
        move(k, k.col, d < 0 ? s[i] : s[i + 1]);
      };
    menu(more, () => [
      ...columns.filter(c => c.id !== k.col).map(c => ({ label: `Move to ${c.name}`, run: () => move(k, c.id) })),
      '-',
      { label: 'Move up', run: () => shift(-1), disabled: same()[0] === k },
      { label: 'Move down', run: () => shift(1), disabled: same().at(-1) === k },
    ]);
    open.addEventListener('keydown', e => {
      if (!e.altKey) return;
      const i = columns.findIndex(c => c.id === k.col),
        to = { ArrowRight: columns[i + 1], ArrowLeft: columns[i - 1] }[e.key];
      if (to) {
        e.preventDefault();
        move(k, to.id);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        shift(e.key === 'ArrowUp' ? -1 : 1);
      }
    });
    li.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button || e.target.closest('.more')) return;
      drag(e, li, k);
    });
    return li;
  }
  function drag(e, li, k) {
    const r = li.getBoundingClientRect(),
      dx = e.clientX - r.left,
      dy = e.clientY - r.top,
      slot = el('li', { className: 'a-slot', style: `height:${r.height}px` });
    let on = false;
    const mv = v => {
      if (!on) {
        if (Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 5) return;
        on = true;
        li.after(slot);
        li.classList.add('lift');
        li.style.width = r.width + 'px';
        document.body.style.userSelect = 'none';
      }
      li.style.left = v.clientX - dx + 'px';
      li.style.top = v.clientY - dy + 'px';
      const ul = document
        .elementsFromPoint(v.clientX, v.clientY)
        .find(x => x.closest?.('.a-col'))
        ?.closest('.a-col')
        .querySelector('ul');
      if (!ul) return;
      const next = [...ul.querySelectorAll('.a-card:not(.lift)')].find(c => {
        const b = c.getBoundingClientRect();
        return v.clientY < b.top + b.height / 2;
      });
      if (slot.parentElement !== ul || slot.nextElementSibling !== (next || null)) ul.insertBefore(slot, next || null);
      const b = root.getBoundingClientRect();
      if (v.clientX > b.right - 40) root.scrollLeft += 12;
      else if (v.clientX < b.left + 40) root.scrollLeft -= 12;
    };
    const end = v => {
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
      removeEventListener('keydown', esc);
      document.body.style.userSelect = '';
      if (!on) return;
      const eat = c => {
        c.stopPropagation();
        c.preventDefault();
      };
      addEventListener('click', eat, true);
      setTimeout(() => removeEventListener('click', eat, true)); // only the click that ends this drag
      const nx = slot.nextElementSibling,
        to = slot.closest('ul')?.dataset.col;
      if (v?.type === 'pointerup' && to) move(k, to, nx ? cards.find(c => c.id === nx.dataset.id) : undefined);
      else draw(k.id);
    };
    const esc = v => {
      if (v.key === 'Escape') {
        v.preventDefault();
        end();
      }
    };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    addEventListener('keydown', esc);
  }
  draw();
  return { draw };
}

// lineChart(root, { label, x: [labels], series: [{ name, values, tone, dashed }], format, height }): labels on the lines, pointer and arrow keys, data as a table
// Starts at zero, unless range: [low, high] is given: for a size, a temperature or a rate, where small changes matter.
// limits: [{ name, value, bad: 'below' | 'above' }] shades what is not allowed. marks: [{ at: index, text }] says what happened when.
export function lineChart(
  root,
  { label, x, series, format = n => n.toLocaleString(), height = 240, range, limits = [], marks = [] },
) {
  const show1 = format;
  format = v => (v == null || !Number.isFinite(+v) ? '–' : show1(v));
  if (!x.length) {
    root.classList.add('a-chart');
    root.replaceChildren(el('p', { className: 'a-none', textContent: 'No figures yet' }));
    return;
  }
  const NS = 'http://www.w3.org/2000/svg',
    s = (t, a, text) => {
      const e = document.createElementNS(NS, t);
      for (const k in a) e.setAttribute(k, a[k]);
      if (text != null) e.textContent = text;
      return e;
    };
  const svg = s('svg', {
      role: 'slider',
      tabindex: 0,
      'aria-label': label,
      'aria-valuemin': 0,
      'aria-valuemax': x.length - 1,
      height,
    }),
    tip = el('div', { className: 'a-tip', hidden: true }),
    low = range ? Math.min(...range) : 0,
    top = range ? Math.max(...range) : Math.max(0, ...series.flatMap(d => d.values.map(v => v || 0))),
    pow = 10 ** Math.floor(Math.log10((top - low) / 4 || 1)),
    whole = !range && series.every(d => d.values.every(v => !v || Number.isInteger(v))), // things people count have no half steps
    step = [1, 2, 2.5, 5, 10].map(n => n * pow).find(n => n * 4 >= top - low && (!whole || Number.isInteger(n))) || 1,
    min = step * Math.floor(low / step + 1e-9),
    max = Math.max(min + step, step * Math.ceil(top / step - 1e-9));
  const say = i => `${x[i]}: ${series.map(d => `${d.name} ${format(d.values[i])}`).join(', ')}`;
  let at = x.length - 1,
    px,
    py,
    W = 0;
  root.classList.add('a-chart');
  root.replaceChildren(
    svg,
    tip,
    el(
      'details',
      {},
      el('summary', { textContent: 'Show as table' }),
      el(
        'div',
        { className: 'a-mini', tabIndex: 0, role: 'region', 'aria-label': `${label}, table` },
        el(
          'table',
          {},
          el(
            'thead',
            {},
            el(
              'tr',
              {},
              el('th', { textContent: '' }, el('span', { className: 'a-sr', textContent: 'Period' })),
              ...series.map(d => el('th', { scope: 'col', textContent: d.name })),
            ),
          ),
          el(
            'tbody',
            {},
            ...x.map((n, i) =>
              el(
                'tr',
                {},
                el('th', { scope: 'row', textContent: n }),
                ...series.map(d => el('td', { textContent: format(d.values[i]) })),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  const cross = s('line', { class: 'cross', visibility: 'hidden' }),
    dots = series.map(d =>
      s('circle', {
        r: 4,
        fill: d.tone || 'var(--accent)',
        stroke: 'var(--surface)',
        'stroke-width': 2,
        visibility: 'hidden',
      }),
    );
  const draw = () => {
    W = root.clientWidth;
    if (!W) return;
    const right = Math.min(120, 14 + Math.max(...series.map(d => d.name.length)) * 7),
      L = 8 + format(max).length * 7;
    px = i => L + (i / (x.length - 1 || 1)) * (W - L - right);
    py = v => height - 26 - ((v - min) / (max - min)) * (height - 44);
    svg.setAttribute('viewBox', `0 0 ${W} ${height}`);
    svg.replaceChildren();
    for (const { value, bad } of limits) {
      const y = Math.max(18, Math.min(height - 26, py(value))),
        [from, to] = bad === 'above' ? [18, y] : [y, height - 26];
      if (bad)
        svg.append(s('rect', { class: 'bad', x: L, y: from, width: Math.max(0, W - right - L), height: to - from }));
    }
    for (let v = min; v <= max + step / 9; v += step)
      svg.append(
        s('line', { class: 'tick', x1: L, x2: W - right, y1: py(v), y2: py(v) }),
        s('text', { x: L - 8, y: py(v) + 4, 'text-anchor': 'end' }, format(v)),
      );
    const every = Math.ceil(x.length / Math.max(2, (W - L - right) / 72));
    x.forEach((n, i) => {
      if (i % every === 0) svg.append(s('text', { x: px(i), y: height - 6, 'text-anchor': i ? 'middle' : 'start' }, n));
    });
    for (const { name, value, bad } of limits)
      if (value >= min && value <= max)
        svg.append(
          s('line', { class: 'limit', x1: L, x2: W - right, y1: py(value), y2: py(value) }),
          s('text', { class: 'limit', x: L + 8, y: py(value) + (bad === 'above' ? -6 : 16) }, name),
        );
    for (const { at, text } of marks) {
      const left = px(at) > (W - right) * 0.7;
      svg.append(
        s('line', { class: 'event', x1: px(at), x2: px(at), y1: 8, y2: height - 26 }),
        s('text', { class: 'event', x: px(at) + (left ? -6 : 6), y: 16, 'text-anchor': left ? 'end' : 'start' }, text),
      );
    }
    const ends = series.map(d => ({ d, y: py(d.values.findLast(v => v != null) ?? min) })).sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => {
      if (i && e.y - ends[i - 1].y < 16) e.y = ends[i - 1].y + 16;
    });
    series.forEach(d =>
      svg.append(
        s('path', {
          d: d.values
            .map((v, i) => (v == null ? '' : `${d.values[i - 1] == null ? 'M' : 'L'}${px(i)} ${py(v)}`))
            .join(''),
          fill: 'none',
          stroke: d.tone || 'var(--accent)',
          'stroke-width': 2,
          'stroke-linejoin': 'round',
          'stroke-dasharray': d.dashed ? '4 4' : 'none',
        }),
        ...d.values.flatMap((v, i) =>
          v != null && d.values[i - 1] == null && d.values[i + 1] == null
            ? [s('circle', { cx: px(i), cy: py(v), r: 3.5, fill: d.tone || 'var(--accent)' })]
            : [],
        ),
      ),
    );
    ends.forEach(({ d, y }) =>
      svg.append(
        s('text', { class: 'end', x: W - right + 8, y: y + 4, style: `fill:${d.tone || 'var(--accent)'}` }, d.name),
      ),
    );
    svg.append(cross, ...dots);
  };
  const show = i => {
    at = Math.max(0, Math.min(x.length - 1, i));
    for (const [k, v] of Object.entries({ x1: px(at), x2: px(at), y1: 8, y2: height - 26, visibility: 'visible' }))
      cross.setAttribute(k, v);
    dots.forEach((c, n) => {
      c.setAttribute('cx', px(at));
      c.setAttribute('cy', py(series[n].values[at] ?? min));
      c.setAttribute('visibility', series[n].values[at] == null ? 'hidden' : 'visible');
    });
    svg.setAttribute('aria-valuenow', at);
    svg.setAttribute('aria-valuetext', say(at));
    tip.hidden = false;
    const known = series.filter(d => d.values[at] != null);
    tip.replaceChildren(
      el('strong', { textContent: x[at] }),
      ...(known.length ? known : series).map(d => el('div', { textContent: `${d.name} ${format(d.values[at])}` })),
    );
    tip.style.left =
      Math.max(0, Math.min(W - tip.offsetWidth, px(at) + (px(at) > W / 2 ? -tip.offsetWidth - 12 : 12))) + 'px';
  };
  const hide = () => {
    tip.hidden = true;
    for (const n of [cross, ...dots]) n.setAttribute('visibility', 'hidden');
  };
  svg.setAttribute('aria-valuenow', at);
  svg.setAttribute('aria-valuetext', say(at));
  svg.addEventListener('pointermove', e =>
    show(Math.round((e.clientX - svg.getBoundingClientRect().left - px(0)) / (px(1) - px(0)))),
  );
  svg.addEventListener('pointerleave', hide);
  svg.addEventListener('blur', hide);
  svg.addEventListener('focus', () => svg.matches(':focus-visible') && show(at));
  svg.addEventListener('keydown', e => {
    const n = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: x.length - 1 }[e.key];
    if (n !== undefined) {
      e.preventDefault();
      show(n);
    } else if (e.key === 'Escape') hide();
  });
  new ResizeObserver(draw).observe(root);
}
export const bars = (rows, format = n => n.toLocaleString()) => {
  const top = Math.max(...rows.map(r => r.value || 0), 1);
  return el(
    'ul',
    { className: 'a-bars' },
    ...rows.map(r => {
      const i = el('i', { 'aria-hidden': 'true' });
      i.style.setProperty('--v', (Math.max(0, r.value || 0) / top) * 100 + '%');
      if (r.tone) i.style.setProperty('--tone', r.tone);
      return el(
        'li',
        {},
        el('span', { textContent: r.name }),
        el('b', { textContent: r.value == null ? '–' : format(r.value) }),
        i,
      );
    }),
  );
};

// gantt(root, { start: Date, days, today, off(dayIndex), tasks: [{ id, name, s, n, after: [ids], done }], onChange(text, undo) })
// s is the first day, n the number of working days. Drag a bar or its end; arrows move, Shift + arrows resize. Later tasks follow.
export function gantt(root, { start, days, today, off = () => false, tasks, onChange, label = 'Schedule' }) {
  const by = new Map(tasks.map(t => [t.id, t]));
  if (!tasks.length) {
    root.classList.add('a-gantt');
    root.replaceChildren(el('p', { className: 'a-none', textContent: 'No tasks yet' }));
    return { draw() {} };
  }
  for (const t of tasks) if (t.after) t.after = t.after.filter(a => by.has(a) && a !== t.id); // a task that was deleted holds nobody up
  const date = d => new Date(start.getFullYear(), start.getMonth(), start.getDate() + d),
    fmt = d =>
      date(d).toLocaleDateString(document.documentElement.lang || undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    open = (d, dir = 1) => {
      while (off(d) && d > 0 && d < days) d += dir;
      return Math.max(0, d);
    },
    last = t => {
      let d = t.s;
      for (let k = 1; k < t.n; k++) d = open(d + 1);
      return d;
    };
  const follow = () => {
      for (let g = 0; g < tasks.length; g++) {
        let moved = false;
        for (const t of tasks)
          for (const a of t.after || []) {
            const min = open(last(by.get(a)) + 1);
            if (t.s < min) {
              t.s = min;
              moved = true;
            }
          }
        if (!moved) return;
      }
    },
    floor = t => Math.max(0, ...(t.after || []).map(a => open(last(by.get(a)) + 1)));
  const inner = el('div', { role: 'group', 'aria-label': label }),
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    bar = new Map();
  svg.setAttribute('aria-hidden', 'true');
  root.classList.add('a-gantt');
  root.style.setProperty('--days', days);
  root.replaceChildren(inner);
  inner.append(
    el(
      'div',
      { className: 'a-ghead', 'aria-hidden': 'true' },
      el('strong', { textContent: 'Task' }),
      ...Array.from({ length: days }, (_, d) => {
        const x = date(d);
        return el(
          'span',
          { className: off(d) ? 'off' : '' },
          d === 0 || x.getDay() === 1
            ? el('b', {
                textContent: x.toLocaleDateString(document.documentElement.lang || undefined, {
                  day: 'numeric',
                  month: 'short',
                }),
              })
            : null,
          String(x.getDate()),
        );
      }),
    ),
  );
  const X = d => `calc(var(--name) + ${d} * var(--day))`;
  for (let d = 0; d < days; d++)
    if (off(d)) {
      const o = el('div', { className: 'a-goff' });
      o.style.left = X(d);
      inner.append(o);
    }
  if (today != null) {
    const n = el('div', { className: 'a-gnow' });
    n.style.left = X(today + 0.5);
    inner.append(n);
  }
  inner.append(svg);
  for (const t of tasks) {
    const b = el(
      'button',
      { type: 'button', className: 'a-gbar' + (t.done ? ' done' : '') },
      el('span'),
      t.done ? null : el('i'),
    );
    bar.set(t.id, b);
    inner.append(
      el('div', { className: 'a-grow' }, el('span', { title: t.name }, el('span', { textContent: t.name })), b),
    );
    if (!t.done) wire(t, b);
  }
  const px = () => inner.querySelector('.a-ghead > span').offsetWidth,
    shot = () => tasks.map(t => [t, t.s, t.n]),
    undo = was => () => {
      was.forEach(([t, s, n]) => {
        t.s = s;
        t.n = n;
      });
      draw();
    };
  function draw() {
    const D = px(),
      N = inner.querySelector('.a-ghead > strong').offsetWidth,
      H = inner.querySelector('.a-grow').offsetHeight,
      row = new Map(tasks.map((t, i) => [t.id, i]));
    for (const t of tasks) {
      const b = bar.get(t.id),
        e = last(t);
      b.style.left = `calc(${X(t.s)} + 1px)`;
      b.style.width = `calc(${e - t.s + 1} * var(--day) - 2px)`;
      b.firstChild.textContent = (e - t.s + 1) * D > 84 ? fmt(e).replace(/^[^\d]+?[,\s]+/, '') : '';
      b.setAttribute('aria-label', `${t.name}, ${fmt(t.s)} to ${fmt(e)}${t.done ? ', done' : ''}`);
      b.title = `${fmt(t.s)} to ${fmt(e)}`;
    }
    svg.replaceChildren(
      ...tasks.flatMap(t =>
        (t.after || []).map(a => {
          const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'),
            A = by.get(a),
            x1 = N + (last(A) + 1) * D,
            y1 = (row.get(a) + 0.5) * H,
            x2 = N + t.s * D + 8,
            y2 = row.get(t.id) * H + (H - bar.get(t.id).offsetHeight) / 2;
          p.setAttribute('d', `M${x1} ${y1}H${Math.max(x1 + 4, x2)}V${y2}`);
          return p;
        }),
      ),
    );
  }
  function wire(t, b) {
    const done = (was, verb) => {
      if (was.some(([k, s, n]) => k.s !== s || k.n !== n)) {
        const moved = was.filter(([k, s]) => k !== t && k.s !== s).length;
        onChange?.(
          `${t.name} ${verb} ${fmt(verb === 'now ends' ? last(t) : t.s)}${moved ? `, ${moved} later ${moved === 1 ? 'task' : 'tasks'} moved` : ''}`,
          undo(was),
        );
      }
    };
    b.addEventListener('pointerdown', e => {
      if (e.button) return;
      const size = e.target.tagName === 'I',
        was = shot(),
        s0 = t.s,
        e0 = last(t),
        x0 = e.clientX;
      let on = false;
      b.setPointerCapture(e.pointerId);
      const mv = v => {
        const d = Math.round((v.clientX - x0) / px());
        if (!on && Math.abs(v.clientX - x0) < 4) return;
        on = true;
        b.classList.add('live');
        was.forEach(([k, s, n]) => {
          k.s = s;
          k.n = n;
        });
        if (size) {
          let n = 1,
            q = t.s;
          while (q < Math.min(days - 1, e0 + d)) {
            q = open(q + 1);
            n++;
          }
          t.n = n;
        } else t.s = open(Math.max(floor(t), Math.min(days - 1, s0 + d)));
        follow();
        draw();
        b.firstChild.textContent = size ? `to ${fmt(last(t))}` : fmt(t.s);
      };
      const end = v => {
        b.removeEventListener('pointermove', mv);
        b.removeEventListener('pointerup', end);
        b.removeEventListener('pointercancel', end);
        b.classList.remove('live');
        if (v.type === 'pointercancel') undo(was)();
        draw();
        if (on) done(was, size ? 'now ends' : 'now starts');
      };
      b.addEventListener('pointermove', mv);
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
    });
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const was = shot();
      if (e.shiftKey) t.n = Math.max(1, t.n + d);
      else t.s = Math.max(floor(t), open(Math.min(days - 1, t.s + d), d));
      follow();
      draw();
      announce(b.getAttribute('aria-label'));
      done(was, e.shiftKey ? 'now ends' : 'now starts');
    });
  }
  follow();
  draw();
  new ResizeObserver(draw).observe(root);
  return { draw };
}
