'use client';
// App kit for React 18 and newer: the parts of app.js as components. No JSX, so every build reads it. Types are in react.d.ts.
// Import micro.css and app.css once. Each part draws inside an element React leaves alone, so give it data, not children.
// Read once, when it mounts: columns, label, noun, sort, bulk labels. To change those, give the part a new `key`. Everything else follows its props.
import { createElement as h, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as kit from './app.js';

export { el, announce } from './app.js'; // el() builds what `render`, `sub` and `body` return
const useNewest = value => {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
};
const names = (...c) => c.filter(Boolean).join(' '),
  copy = list => list.map(x => ({ ...x }));

// <DataTable rows columns label noun sort bulk sub onOpen empty error onClear status query filter current picker shown onColumns api />
// shown: the keys of the columns to show; without it, all
export function DataTable({
  rows,
  status = rows ? 'ready' : 'loading',
  query = '',
  filter,
  current = null,
  shown,
  api,
  className,
  ...rest
}) {
  const box = useRef(null),
    table = useRef(null),
    now = useNewest({ ...rest, filter });
  useEffect(() => {
    const p = now.current,
      retry = k => p[k] && { ...p[k], ...(p[k].onAction && { onAction: () => now.current[k]?.onAction?.() }) },
      test = r => now.current.filter?.(r) ?? true;
    table.current = kit.dataTable(box.current, {
      ...p,
      empty: retry('empty'),
      error: retry('error'),
      onOpen: r => now.current.onOpen?.(r),
      onColumns: keys => now.current.onColumns?.(keys),
      onClear: () => {
        table.current.filter(test);
        now.current.onClear?.();
      },
      bulk: p.bulk?.map((b, i) => ({ ...b, run: list => now.current.bulk[i].run(list) })),
    });
    table.current.filter(test);
    if (api) api.current = table.current;
  }, []);
  useEffect(() => {
    status === 'ready' ? table.current.set(rows || []) : table.current.status(status);
  }, [rows, status]);
  useEffect(() => {
    if (query) table.current.query(query);
    return () => query && table.current.query('');
  }, [query]);
  useEffect(() => {
    if (status === 'ready') table.current.refresh();
  }, [filter]);
  useEffect(() => {
    table.current.current(current);
  }, [current]);
  useEffect(() => {
    table.current.columns(shown);
  }, [shown?.join()]);
  return h('div', { ref: box, className: names('a-data', className) });
}

// <SidePanel open title onClose onStep behind={[ref]}>any React content</SidePanel>
export function SidePanel({ open, title, onClose, onStep, behind = [], className, children, ...rest }) {
  const box = useRef(null),
    side = useRef(null),
    from = useRef(null),
    [slot, setSlot] = useState(null),
    now = useNewest({ onClose, onStep });
  useEffect(() => {
    const stop = new AbortController(),
      inside = document.createElement('div');
    inside.style.display = 'contents';
    setSlot(inside);
    side.current = kit.panel(box.current, {
      behind: behind.map(r => r.current ?? r).filter(Boolean),
      signal: stop.signal,
      onStep: onStep && (n => now.current.onStep?.(n)),
      onClose: () => {
        if (from.current?.isConnected) from.current.focus();
        now.current.onClose?.();
      },
    });
    return () => {
      side.current.close();
      stop.abort();
    };
  }, []);
  useEffect(() => {
    if (!slot) return;
    if (open) {
      if (!side.current.isOpen) from.current = document.activeElement;
      side.current.open(title, slot);
    } else side.current.close();
  }, [open, title, slot]);
  return h(
    'aside',
    { ...rest, ref: box, className: names('a-panel', className) },
    slot && createPortal(children, slot),
  );
}

// Board and Gantt move things themselves, then hand you the new list: onChange(next, { before, ... }). Undo is setCards(before).
function useOwnList(list, make, put, key) {
  const box = useRef(null),
    part = useRef(null),
    mine = useRef(null),
    last = useRef(null);
  useEffect(() => {
    mine.current = copy(list);
    last.current = list;
    part.current = make(box.current, mine.current, () => {
      const before = last.current;
      last.current = copy(mine.current);
      return [last.current, before];
    });
  }, [key]);
  useEffect(() => {
    if (list === last.current) return;
    put(mine.current, copy(list));
    last.current = list;
    part.current.draw(
      box.current.contains(document.activeElement)
        ? document.activeElement.closest('[data-id]')?.dataset.id
        : undefined,
    );
  }, [list]);
  return box;
}
// <Board columns cards body onOpen onChange={(next, { before, card }) => setCards(next)} />
export function Board({ columns, cards, body, onOpen, onChange, none, className, ...rest }) {
  const now = useNewest({ body, onOpen, onChange });
  const box = useOwnList(
    cards,
    (root, mine, moved) =>
      kit.board(root, {
        columns,
        cards: mine,
        none,
        body: c => now.current.body?.(c),
        onOpen: c => now.current.onOpen?.(c),
        onMove: card => {
          const [next, before] = moved();
          now.current.onChange?.(next, { before, card: { ...card } });
        },
      }),
    (mine, next) => mine.splice(0, Infinity, ...next),
    JSON.stringify(columns),
  );
  return h('div', { ...rest, ref: box, className: names('a-board', className) });
}
// <Gantt start days today off tasks label onChange={(next, { before, text }) => setTasks(next)} />
export function Gantt({ tasks, start, days, today, off, label, onChange, className, ...rest }) {
  const now = useNewest({ onChange }),
    key = JSON.stringify([tasks.map(t => [t.id, t.name, t.done, t.after]), +start, days, today]);
  const box = useOwnList(
    tasks,
    (root, mine, moved) =>
      kit.gantt(root, {
        start,
        days,
        today,
        off,
        label,
        tasks: mine,
        onChange: text => {
          const [next, before] = moved();
          now.current.onChange?.(next, { before, text });
        },
      }),
    (mine, next) => mine.forEach((t, i) => Object.assign(t, next[i])),
    key,
  );
  return h('div', { ...rest, ref: box, className: names('a-gantt', className) });
}

// <LineChart label x series format height />   <Bars rows format />
const useDrawn = (draw, key) => {
  const box = useRef(null);
  useEffect(() => draw(box.current), [key]);
  return box;
};
export function LineChart({ label, x, series, format, height, range, limits, marks, className }) {
  return h('div', {
    ref: useDrawn(
      root => {
        kit.lineChart(root, { label, x, series, format, height, range, limits, marks });
      },
      JSON.stringify([label, x, series, height, range, limits, marks]),
    ),
    className: names('a-chart', className),
  });
}
export function Bars({ rows, format, className }) {
  return h('div', {
    ref: useDrawn(root => {
      root.replaceChildren(kit.bars(rows, format));
    }, JSON.stringify(rows)),
    className,
  });
}

// <Part draw={root => sankey(root, { label, links, format })} data={links} />: any part of charts.js, chat.js, calendar.js or inputs.js in a React page.
// Drawn again when `data` changes, drawn once without it. A handler that needs changing state should read it from a ref.
export function Part({ draw, data, ...rest }) {
  const box = useRef(null),
    now = useNewest(draw);
  useEffect(() => {
    const root = kit.el('div', { style: 'flex:1;min-width:0;min-height:0' }),
      home = box.current;
    home.append(root);
    const part = now.current(root);
    return () => {
      part?.stop?.();
      root.remove();
    };
  }, [JSON.stringify(data)]);
  return h('div', { ...rest, ref: box });
}

// <Combobox id name defaultValue options onPick />. Put a <label htmlFor> beside it.
export function Combobox({ options, onPick, className = 'a-input', ...rest }) {
  const input = useRef(null),
    now = useNewest({ options, onPick });
  useEffect(() => {
    const stop = new AbortController();
    kit.combobox(
      input.current,
      () => now.current.options,
      o => now.current.onPick?.(o),
      { signal: stop.signal },
    );
    return () => stop.abort();
  }, []);
  return h('div', { style: { display: 'contents' } }, h('input', { type: 'text', ...rest, className, ref: input }));
}
// <MenuButton items={[{ label, run, danger, disabled, hint }, '-']} aria-label="Actions">⋯</MenuButton>
export function MenuButton({ items, className = 'a-btn icon u-press', children, ...rest }) {
  const button = useRef(null),
    now = useNewest(items);
  useEffect(() => {
    const stop = new AbortController();
    kit.menu(button.current, () => now.current, { signal: stop.signal });
    return () => stop.abort();
  }, []);
  return h('button', { type: 'button', ...rest, className, ref: button }, children);
}
// <Form check={{ email: (value, data) => message }} save={async data => {}}>fields with defaultValue, and <span role="status" /> for "Saved"</Form>
export function Form({ check = {}, save, words, className, children, ...rest }) {
  const form = useRef(null),
    now = useNewest({ check, save });
  useEffect(() => {
    const stop = new AbortController(),
      f = form.current;
    kit.form(f, {
      words,
      signal: stop.signal,
      status: f.querySelector('[role=status]'),
      save: d => now.current.save(d),
      check: new Proxy({}, { get: (_, k) => now.current.check[k] }),
    });
    return () => stop.abort();
  }, []);
  return h('form', { ...rest, ref: form, className: names('a-form', className) }, children);
}
// const openCommands = useCommand([{ label, hint, run }]);   Ctrl K or Cmd K opens it too
export function useCommand(items, options) {
  const now = useNewest(items),
    open = useRef(null);
  useEffect(() => {
    const stop = new AbortController();
    open.current = kit.command(() => now.current, { ...options, signal: stop.signal });
    return () => stop.abort();
  }, []);
  return useRef(() => open.current?.()).current;
}
// <State title text action onAction />: empty, no match, error or no access
export const State = ({ title, text, action, onAction }) =>
  h(
    'div',
    { className: 'a-state' },
    h('h2', null, title),
    h('p', null, text),
    action && h('button', { type: 'button', className: 'a-btn u-press', onClick: onAction }, action),
  );
