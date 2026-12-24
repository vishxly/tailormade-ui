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
export function toast(text, { action, onAction, ms = action ? 12000 : 5000 } = {}) {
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
  // The same news again takes the place of the old one, and so does a newer thing to undo
  for (const old of [...region.children])
    if (old.firstElementChild.textContent === text || (action && old.querySelector('button'))) old.remove(); // one Undo at a time: an older one would also take back what came after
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

// Change a word or icon in place: the old one blurs out, the new one in, so the eye sees one thing changing and not two crossing.
// Call it as often as you like: the last one wins
export function swap(el, text) {
  const now = getComputedStyle(el);
  const from = { opacity: now.opacity, filter: now.filter === 'none' ? 'blur(0)' : now.filter };
  el.getAnimations().forEach(a => a.cancel());
  el.textContent = text;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.animate(
    [
      { ...from, opacity: from.opacity * 0.4, filter: 'blur(2px)' },
      { opacity: 1, filter: 'blur(0)' },
    ],
    {
      duration: 180,
      easing: 'cubic-bezier(.23,1,.32,1)',
    },
  );
}

// Finish what a finger or mouse was dragging: from where it is, at the speed it has (px per ms), to its resting place, like a spring.
// Returns the animation. When the finger comes back: read the place, cancel it, go on from there. bounce: 0 for windows, 0.2 for things that were thrown
export function settle(el, from, to, speed = 0, { bounce = 0, ms = 400, axis = 'y' } = {}) {
  const at = v => ({ translate: axis === 'y' ? `0 ${v}px` : `${v}px 0` });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return el.animate([at(to), at(to)], 1);
  const z = 1 - Math.min(0.9, bounce),
    w = (2 * Math.PI) / ms,
    d = from - to,
    turn = w * Math.sqrt(1 - z * z),
    pull = speed + z * w * d;
  const place = t =>
    to + Math.exp(-z * w * t) * (turn ? d * Math.cos(turn * t) + (pull / turn) * Math.sin(turn * t) : d + pull * t);
  const frames = [];
  for (let t = 0; t < 1500; t += 1000 / 60) {
    frames.push(at(place(t)));
    if (Math.abs(place(t) - to) < 0.4 && Math.abs(place(t + 16) - to) < 0.4) break;
  }
  frames.push(at(to));
  return el.animate(frames, { duration: (frames.length - 1) * (1000 / 60), easing: 'linear' });
}

// drag(handle, { start, move(distance, speed), end(distance, speed, let go) }): one finger, up or down, even when it leaves the handle.
// speed is that of the last tenth of a second, in px per ms: a flick counts, a slow pull that ends still does not
export function drag(handle, { start, move, end, axis = 'y' }) {
  let id = null,
    from = 0,
    trail = [];
  const where = e => (axis === 'y' ? e.clientY : e.clientX);
  const speed = t => {
    trail = trail.filter(p => t - p[1] < 100);
    const [a, b] = [trail[0], trail.at(-1)];
    return a && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
  };
  handle.addEventListener('pointerdown', e => {
    if (id !== null || e.button) return; // a second finger does not take over
    id = e.pointerId;
    handle.setPointerCapture(id);
    from = where(e) - (start?.() || 0);
    trail = [[where(e), e.timeStamp]];
  });
  handle.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    trail.push([where(e), e.timeStamp]);
    move(where(e) - from, speed(e.timeStamp));
  });
  const done = e => {
    if (e.pointerId !== id) return;
    id = null;
    end(where(e) - from, speed(e.timeStamp), e.type === 'pointerup');
  };
  handle.addEventListener('pointerup', done);
  handle.addEventListener('pointercancel', done);
}

// Past the edge a thing still gives way, less and less: resist(80, 300) is 63
export const resist = (over, room) => (1 - 1 / ((over * 0.55) / room + 1)) * room * (over > 0 ? 1 : -1) || 0;

// hold(button, run): for what cannot be undone. Press and hold with mouse, finger, Space or Enter. Someone whose software can only
// click gets a second question instead
export function hold(button, run, { ms = 1500, again = 'Press again to confirm' } = {}) {
  let t = 0,
    held = false;
  const text = button.textContent.trim();
  button.dataset.text = text;
  button.style.setProperty('--hold', ms + 'ms');
  const begin = () => {
      if (t || button.disabled) return;
      held = true;
      button.classList.add('holding');
      t = setTimeout(() => {
        stop();
        run();
      }, ms);
    },
    stop = () => {
      clearTimeout(t);
      t = 0;
      button.classList.remove('holding');
    },
    release = () => {
      stop();
      setTimeout(() => (held = false), 50); // after the click that letting go sends
    };
  button.addEventListener('pointerdown', e => !e.button && begin());
  for (const k of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) button.addEventListener(k, release);
  button.addEventListener('contextmenu', e => t && e.preventDefault());
  button.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.key !== 'Enter') return e.key === 'Escape' && stop();
    e.preventDefault();
    if (!e.repeat) begin();
  });
  button.addEventListener('click', () => {
    if (held) return (held = false); // a real press: holding decides, not the click
    if (button.textContent === again) {
      button.textContent = text;
      return run();
    }
    button.textContent = again;
    setTimeout(() => (button.textContent = text), 5000);
  });
}

// segments(list): the sliding choice whose colours change exactly at the moving edge. Works on tabs and on buttons with aria-pressed or aria-checked.
// Calls nothing: it follows whatever you mark as chosen
export function segments(list) {
  const chosen =
    '[aria-selected="true"],[aria-pressed="true"],[aria-checked="true"],[aria-current]:not([aria-current="false"])';
  const copy = document.createElement('div');
  copy.className = 'on';
  copy.setAttribute('aria-hidden', 'true');
  copy.append(
    ...[...list.children].map(c => {
      const s = document.createElement('span');
      s.className = c.className;
      s.innerHTML = c.innerHTML;
      return s;
    }),
  );
  list.append(copy);
  const fit = () => {
    const on = list.querySelector(chosen);
    if (!on) return copy.style.setProperty('--r', '100%');
    copy.style.setProperty('--l', on.offsetLeft + 'px');
    copy.style.setProperty('--r', list.clientWidth - on.offsetLeft - on.offsetWidth + 'px');
  };
  new MutationObserver(fit).observe(list, {
    subtree: true,
    attributeFilter: ['aria-selected', 'aria-pressed', 'aria-checked', 'aria-current'],
  });
  new ResizeObserver(fit).observe(list);
  fit();
}
