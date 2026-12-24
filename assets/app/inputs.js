// Inputs and controls the browser does not have. Use with app.css and inputs.css. A plain date, time, colour or single choice is not here:
// <input type="date">, "time", "color" and <select> are better than any copy of them.
import { el, listbox, place, announce } from './app.js';
import { drag, resist, settle } from '../micro.js';

// tags(input, { options, free, max, value, name, onChange }): several answers from a list (or your own, with free). Each can be removed by key or button
export function tags(
  input,
  { options = [], free = false, max = Infinity, value = [], name = input.name, onChange } = {},
) {
  const label = input.labels?.[0]?.textContent.trim() || input.getAttribute('aria-label'),
    wrap = el('div', { className: 'a-tags a-input' }),
    list = el('ul', { 'aria-label': `${label}, chosen` }),
    pop = el('div', { className: 'a-menu', popover: 'manual' });
  let chosen = [...value];
  input.replaceWith(wrap);
  wrap.append(list, input, pop);
  input.removeAttribute('name');
  input.classList.remove('a-input');
  const left = () => options.map(o => (o.label ? o : { label: o })).filter(o => !chosen.includes(o.label)),
    show = on => {
      if (on !== pop.matches(':popover-open')) {
        input.setAttribute('aria-expanded', on);
        on ? pop.showPopover() : pop.hidePopover();
      }
      if (on) {
        pop.style.width = wrap.offsetWidth + 'px';
        place(pop, wrap);
      }
    };
  const box = listbox(input, pop, left, { pick: o => add(o.label), none: free ? 'Press Enter to add it' : 'No match' }),
    full = () => chosen.length >= max;
  const draw = () => {
    list.replaceChildren(
      ...chosen.map(t =>
        el(
          'li',
          {},
          el('span', { textContent: t }),
          el('button', {
            type: 'button',
            'aria-label': `Remove ${t}`,
            textContent: '×',
            onclick: () => {
              drop(t);
              input.focus();
            },
          }),
          name ? el('input', { type: 'hidden', name, value: t }) : null,
        ),
      ),
    );
    input.readOnly = full();
    input.placeholder = chosen.length ? (full() ? `${max} is the most` : '') : input.dataset.hint || '';
  };
  const add = t => {
    t = t.trim();
    if (!t || full() || chosen.some(c => c.toLowerCase() === t.toLowerCase())) return;
    chosen.push(t);
    input.value = '';
    draw();
    announce(`${t} added`);
    onChange?.([...chosen]);
    left().length && !full() ? (box.draw(''), show(pop.matches(':popover-open'))) : show(false);
  };
  const drop = t => {
    chosen = chosen.filter(c => c !== t);
    draw();
    announce(`${t} removed`);
    onChange?.([...chosen]);
    if (pop.matches(':popover-open')) {
      box.draw(input.value);
      show(true);
    }
  };
  input.dataset.hint ??= input.placeholder;
  input.addEventListener('input', () => {
    box.draw(input.value);
    show(true);
  });
  wrap.addEventListener('click', e => {
    if (e.target === wrap || e.target === list) input.focus();
    if (!full() && !e.target.closest('button')) {
      box.draw(input.value);
      show(true);
    }
  });
  wrap.addEventListener('pointerdown', e => {
    if (e.target === wrap || e.target === list) e.preventDefault();
  });
  input.addEventListener('keydown', e => {
    const on = pop.matches(':popover-open');
    if (e.key === 'Backspace' && !input.value && chosen.length) drop(chosen.at(-1));
    else if (e.key === 'Escape' && on) {
      e.preventDefault();
      e.stopPropagation();
      show(false);
    } else if (!on && e.key === 'ArrowDown' && !full()) {
      e.preventDefault();
      box.draw('');
      show(true);
    } else if (
      !e.isComposing &&
      (e.key === 'Enter' || e.key === ',') &&
      free &&
      input.value.trim() &&
      !pop.querySelector('[aria-selected=true]')
    ) {
      e.preventDefault();
      add(input.value);
    } else if (on) box.key(e);
  });
  input.addEventListener('blur', () => {
    show(false);
    if (free) add(input.value);
    else input.value = '';
  });
  draw();
  return {
    get value() {
      return [...chosen];
    },
    set(v) {
      chosen = [...v];
      draw();
    },
  };
}

// oneTimeCode(input, { length, onDone(code) }): one real input drawn as boxes, so pasting, password managers and the phone's own suggestion all work
export function oneTimeCode(input, { length = 6, onDone } = {}) {
  Object.assign(input, { type: 'text', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: length + 6 });
  input.pattern = `\\d{${length}}`;
  input.classList.add('a-code');
  input.style.setProperty('--n', length);
  let sent = '';
  input.addEventListener('input', () => {
    const v = input.value.replace(/\D/g, '').slice(0, length);
    if (v !== input.value) input.value = v;
    input.scrollLeft = 0;
    if (v.length === length && v !== sent) {
      sent = v;
      onDone?.(v);
    } else if (v.length < length) sent = '';
  });
  input.addEventListener('scroll', () => {
    input.scrollLeft = 0;
  });
}

// stepper(input type=number): minus and plus beside it, held down to keep going. Arrow keys come with the input
export function stepper(input) {
  const label = input.labels?.[0]?.textContent.trim() || input.getAttribute('aria-label') || '',
    wrap = el('div', { className: 'a-stepper' }),
    go = dir => {
      dir > 0 ? input.stepUp() : input.stepDown();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      edge();
    };
  const make = (dir, name, sign) => {
    let t;
    const stop = () => clearTimeout(t),
      b = el('button', {
        type: 'button',
        'aria-label': `${name} ${label.toLowerCase()}`,
        textContent: sign,
        onpointerdown: e => {
          if (e.button) return;
          e.preventDefault();
          const run = wait => {
            t = setTimeout(() => {
              go(dir);
              held = true;
              run(70);
            }, wait);
          };
          held = false;
          run(420);
        },
        onclick: () => {
          stop();
          if (!held) go(dir);
          held = false;
        },
      });
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop);
    return b;
  };
  let held = false;
  const less = make(-1, 'Less', '−'),
    more = make(1, 'More', '+'),
    edge = () => {
      const v = input.valueAsNumber;
      less.disabled = input.min !== '' && v <= +input.min;
      more.disabled = input.max !== '' && v >= +input.max;
    };
  input.before(wrap);
  wrap.append(less, input, more);
  input.addEventListener('input', edge);
  input.addEventListener('change', () => {
    const v = input.valueAsNumber;
    if (Number.isNaN(v)) input.value = input.min || 0;
    else if (input.min !== '' && v < +input.min) input.value = input.min;
    else if (input.max !== '' && v > +input.max) input.value = input.max;
    edge();
  });
  edge();
}

// tree(ul, { onOpen(li), label }): folders in folders, made from nested lists: <ul><li data-open>Name<ul>…</ul></li></ul>. One Tab stop, arrows, Home, End, type a name
export function tree(root, { label = 'Files', onOpen } = {}) {
  root.classList.add('a-tree');
  root.setAttribute('role', 'tree');
  root.setAttribute('aria-label', label);
  let typed = '',
    timer;
  const kids = li => li.querySelector(':scope > ul'),
    parent = li => li.parentElement.closest('li'),
    seen = () => [...root.querySelectorAll('li')].filter(li => !li.parentElement.closest('[aria-expanded=false]'));
  root.querySelectorAll('li').forEach(li => {
    const sub = kids(li),
      row = el('span', { className: 'row' }),
      deep = (n => {
        let d = 0;
        while ((n = parent(n))) d++;
        return d;
      })(li);
    row.append(...[...li.childNodes].filter(n => n !== sub));
    row.style.setProperty('--deep', deep);
    li.prepend(row);
    li.setAttribute('role', 'treeitem');
    li.tabIndex = -1;
    li.setAttribute('aria-label', row.querySelector('[data-name]')?.textContent.trim() || row.textContent.trim());
    if (sub) {
      sub.setAttribute('role', 'group');
      li.setAttribute('aria-expanded', li.dataset.open !== undefined);
    }
  });
  const focus = li => {
      if (!li) return;
      root.querySelector('li[tabindex="0"]')?.setAttribute('tabindex', -1);
      li.tabIndex = 0;
      li.focus({ preventScroll: true });
      li.firstChild.scrollIntoView({ block: 'nearest' });
    },
    turn = (li, on) => li.setAttribute('aria-expanded', on),
    use = li => {
      if (kids(li)) turn(li, li.getAttribute('aria-expanded') !== 'true');
      else {
        root.querySelector('[aria-selected=true]')?.removeAttribute('aria-selected');
        li.setAttribute('aria-selected', 'true');
        onOpen?.(li);
      }
    };
  const start = root.querySelector('[aria-selected=true]') || root.querySelector('li');
  if (start) start.tabIndex = 0;
  root.addEventListener('click', e => {
    const li = e.target.closest('li');
    if (li) {
      focus(li);
      use(li);
    }
  });
  root.addEventListener('keydown', e => {
    const li = e.target.closest('li');
    if (!li || e.ctrlKey || e.metaKey || e.altKey) return;
    const all = seen(),
      i = all.indexOf(li),
      open = li.getAttribute('aria-expanded'),
      to = { ArrowDown: all[i + 1], ArrowUp: all[i - 1], Home: all[0], End: all.at(-1) };
    if (e.key in to) focus(to[e.key]);
    else if (e.key === 'ArrowRight') {
      if (open === 'false') turn(li, true);
      else if (open) focus(kids(li).firstElementChild);
    } else if (e.key === 'ArrowLeft') {
      if (open === 'true') turn(li, false);
      else focus(parent(li));
    } else if (e.key === 'Enter' || e.key === ' ') use(li);
    else if (e.key.length === 1) {
      typed += e.key.toLowerCase();
      clearTimeout(timer);
      timer = setTimeout(() => {
        typed = '';
      }, 600);
      focus(
        [...all.slice(i + (typed.length === 1)), ...all.slice(0, i)].find(x =>
          x.getAttribute('aria-label').toLowerCase().startsWith(typed),
        ),
      );
    } else return;
    e.preventDefault();
    e.stopPropagation();
  });
}

// panes(box, { label, min, max, start, key }): two panes and a line between them to drag. Percent. Double-click puts it back; the place is remembered
export function panes(box, { label = 'Resize', min = 20, max = 80, start = 50, key } = {}) {
  const bar = el('div', {
      className: 'a-bar',
      role: 'separator',
      tabIndex: 0,
      'aria-orientation': 'vertical',
      'aria-label': label,
      'aria-valuemin': min,
      'aria-valuemax': max,
    }),
    set = (v, keep = true) => {
      v = Math.round(Math.max(min, Math.min(max, v)) * 10) / 10;
      box.style.setProperty('--at', v + '%');
      bar.setAttribute('aria-valuenow', Math.round(v));
      at = v;
      if (keep && key)
        try {
          localStorage.setItem(key, v);
        } catch {}
    };
  let at;
  box.classList.add('a-panes');
  box.firstElementChild.after(bar);
  let was;
  try {
    was = key && parseFloat(localStorage.getItem(key));
  } catch {}
  set(was || start, false);
  const rtl = () => (getComputedStyle(box).direction === 'rtl' ? -1 : 1);
  bar.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    bar.focus({ preventScroll: true });
    bar.setPointerCapture(e.pointerId);
    const r = box.getBoundingClientRect(),
      from = at,
      x0 = e.clientX,
      mv = v => set(from + ((v.clientX - x0) / r.width) * 100 * rtl(), false),
      end = () => {
        bar.removeEventListener('pointermove', mv);
        set(at);
      };
    bar.addEventListener('pointermove', mv);
    bar.addEventListener('lostpointercapture', end, { once: true });
  });
  bar.addEventListener('dblclick', () => set(start));
  bar.addEventListener('keydown', e => {
    const v = { ArrowLeft: at - 2 * rtl(), ArrowRight: at + 2 * rtl(), Home: min, End: max, Enter: start }[e.key];
    if (v !== undefined) {
      e.preventDefault();
      set(v);
    }
  });
}

// pager(nav, { page, pages, onPage }): 1 … 4 5 6 … 20. Returns draw(page, pages)
export function pager(nav, { page = 1, pages = 1, onPage } = {}) {
  nav.classList.add('a-pager');
  nav.setAttribute('aria-label', nav.getAttribute('aria-label') || 'Pages');
  const draw = (p = page, n = pages, moved) => {
    n = Math.max(1, n || 1);
    p = Math.max(1, Math.min(n, p || 1));
    page = p;
    pages = n;
    const near = [
        ...new Set([1, p - 1, p, p + 1, n, ...(p < 4 ? [2, 3, 4] : []), ...(p > n - 3 ? [n - 1, n - 2, n - 3] : [])]),
      ]
        .filter(x => x >= 1 && x <= n)
        .sort((a, b) => a - b),
      b = (text, to, name, off) =>
        el('button', {
          type: 'button',
          className: 'a-btn plain',
          disabled: off,
          'aria-label': name,
          'aria-current': to === p && !off && text === String(p) ? 'page' : null,
          textContent: text,
          onclick: () => {
            draw(to, n, text);
            onPage?.(to);
          },
        });
    nav.replaceChildren(
      b('Previous', p - 1, 'Previous page', p <= 1),
      ...near
        .flatMap((x, i) => [
          i && x - near[i - 1] > 1 ? el('span', { textContent: '…', 'aria-hidden': 'true' }) : null,
          b(String(x), x, `Page ${x}`),
        ])
        .filter(Boolean),
      el('small', { className: 'a-muted', textContent: `${p} of ${n}` }),
      b('Next', p + 1, 'Next page', p >= n),
    );
    if (moved)
      (
        [...nav.children].find(c => c.textContent === moved && !c.disabled) || nav.querySelector('[aria-current]')
      ).focus();
  };
  draw();
  return draw;
}

// sheet(dialog): a <dialog class="a-sheet"> that rises from the bottom on phones. It follows the finger, gives way a little when pulled up,
// closes on a long pull or a short flick, and can be caught again on its way. A normal window on wide screens. Returns open()
export function sheet(dialog) {
  const grip = el('div', { className: 'grip', 'aria-hidden': 'true' });
  dialog.prepend(grip);
  let now = 0,
    run;
  const set = y => {
    now = y;
    dialog.style.translate = `0 ${y}px`;
    dialog.style.setProperty('--shown', 1 - Math.max(0, y) / dialog.offsetHeight);
  };
  const clear = () => {
    dialog.style.translate = '';
    dialog.style.removeProperty('--shown');
  };
  drag(grip, {
    start() {
      now = dialog.getBoundingClientRect().top - (innerHeight - dialog.offsetHeight); // wherever it is, also halfway
      run?.cancel();
      dialog.classList.add('pull');
      set(now);
      return now;
    },
    move: y => set(y < 0 ? -resist(-y, 160) : y),
    end(y, speed, letGo) {
      const away = letGo && speed > -0.1 && (y > dialog.offsetHeight * 0.4 || (y > 12 && speed > 0.3)),
        from = now;
      set(away ? dialog.offsetHeight : 0);
      run = settle(dialog, from, now, speed, { ms: 300 });
      run.onfinish = () => {
        if (away) dialog.close();
        dialog.classList.remove('pull');
        clear();
      };
    },
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dialog.close();
  });
  return () => dialog.showModal();
}
