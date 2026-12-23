// Small behaviours for micro.css. No dependencies. In React, port the idea, not the DOM code.

// Tabs with a sliding marker, arrow keys and panels.
// Markup: .u-tabs[role=tablist] > button[role=tab][aria-controls=panelId]
export function tabs(list) {
  const all = [...list.querySelectorAll('[role=tab]')];
  const current = () => all.find(t => t.getAttribute('aria-selected') === 'true') || all[0];
  const mark = () => {
    const t = current();
    list.style.setProperty('--tab-x', t.offsetLeft + 'px');
    list.style.setProperty('--tab-w', t.offsetWidth / 100);
  };
  const pick = (t, focus) => {
    const panel = x => document.getElementById(x.getAttribute('aria-controls'));
    for (const x of all) {
      x.setAttribute('aria-selected', x === t);
      x.tabIndex = x === t ? 0 : -1;
      if (panel(x)) panel(x).hidden = true;
    }
    if (panel(t)) panel(t).hidden = false; // last, so tabs may share one panel
    mark();
    if (focus) t.focus();
  };
  list.addEventListener('click', e => {
    const t = e.target.closest('[role=tab]');
    if (t) pick(t);
  });
  list.addEventListener('keydown', e => {
    const i = all.indexOf(document.activeElement),
      dir = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
    const n = { ArrowRight: i + dir, ArrowLeft: i - dir, Home: 0, End: all.length - 1 }[e.key];
    if (i < 0 || n === undefined) return;
    e.preventDefault();
    pick(all[(n + all.length) % all.length], true);
  });
  new ResizeObserver(mark).observe(list);
  pick(current());
}

// Toast with an optional action such as Undo. Pauses on hover and focus. Returns a close function.
let region;
export function toast(text, { action, onAction, ms = 6000 } = {}) {
  if (!region) {
    region = Object.assign(document.createElement('div'), { className: 'u-toasts' });
    region.setAttribute('role', 'status');
    document.body.append(region);
  }
  const el = Object.assign(document.createElement('div'), { className: 'u-toast' });
  el.append(Object.assign(document.createElement('span'), { textContent: text }));
  let timer;
  const hold = () => clearTimeout(timer);
  const close = () => {
    hold();
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 180);
  };
  const wait = () => {
    hold();
    timer = setTimeout(close, ms);
  };
  if (action) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: action });
    b.onclick = () => {
      close();
      onAction?.();
    };
    el.append(b);
  }
  el.addEventListener('pointerenter', hold);
  el.addEventListener('pointerleave', wait);
  el.addEventListener('focusin', hold);
  el.addEventListener('focusout', wait);
  // Keeps three at most by dropping the oldest. Use a queue if messages must never be missed.
  while (region.children.length > 2) region.firstElementChild.remove();
  region.append(el);
  wait();
  return close;
}

// Run async work from a button: label and width stay, repeat clicks are ignored.
export async function busy(button, work) {
  if (button.getAttribute('aria-busy') === 'true') return;
  button.setAttribute('aria-busy', 'true');
  try {
    return await work();
  } finally {
    button.removeAttribute('aria-busy');
  }
}

// Copy with a visible, announced result. The button needs a child: <span data-label aria-live="polite">Copy</span>
export async function copy(button, text) {
  const label = button.querySelector('[data-label]');
  label.dataset.old ??= label.textContent;
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = 'Copied';
  } catch {
    label.textContent = 'Copy failed';
  }
  clearTimeout(button._t);
  button._t = setTimeout(() => {
    label.textContent = label.dataset.old;
  }, 1500);
}

// Count quickly to a new value; instant when motion is reduced. For totals and scores only: never for prices,
// balances or live readings, which must not show a false value, and never inside an aria-live region.
export function count(el, to, format = n => Math.round(n).toLocaleString()) {
  const from = +el.dataset.value || 0;
  el.dataset.value = to;
  cancelAnimationFrame(el._f);
  clearTimeout(el._t);
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = format(to);
    return;
  }
  const start = performance.now();
  const step = now => {
    const p = Math.min(1, Math.max(0, (now - start) / 400));
    el.textContent = format(from + (to - from) * (1 - (1 - p) ** 4));
    if (p < 1) el._f = requestAnimationFrame(step);
  };
  el._f = requestAnimationFrame(step);
  // Browsers may pause frames in covered windows, so the true value is always set on time.
  el._t = setTimeout(() => {
    cancelAnimationFrame(el._f);
    el.textContent = format(to);
  }, 450);
}
