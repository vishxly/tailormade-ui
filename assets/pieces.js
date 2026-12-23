// Behaviour for pieces.css. No dependencies. Everything also works by keyboard and stands still under reduced motion.
// In React: call one inside an effect on a ref, and pass { signal } to stop listening.

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  wait = ms => new Promise(r => setTimeout(r, ms));
const make = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const seen = (el, fn) => {
  const io = new IntersectionObserver(
    ([x]) => {
      if (x.isIntersecting) {
        io.disconnect();
        fn();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(el);
};

// marquee(box, pauseButton): repeats the row and moves it. The button is needed: anything that moves on must be stoppable
export function marquee(box, button) {
  const copy = box.firstElementChild.cloneNode(true);
  copy.classList.add('p-copy');
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  box.append(copy);
  box.classList.add('is-on');
  const show = () => {
    button.textContent = box.classList.contains('is-paused') ? 'Play' : 'Pause';
  };
  if (button) {
    button.hidden = still();
    button.addEventListener('click', () => {
      box.classList.toggle('is-paused');
      show();
    });
    show();
  }
}

// carousel(section): adds Previous, Next and "2 of 6" to a native scroller. Swipe, wheel and arrow keys come with the browser
export function carousel(section, { labels = ['Previous', 'Next'], of = 'of' } = {}) {
  const list = section.querySelector('ul'),
    items = [...list.children],
    count = make('span', { role: 'status' });
  const step = d => {
    const i = now();
    items[Math.max(0, Math.min(items.length - 1, i + d))].scrollIntoView({
      block: 'nearest',
      inline: 'start',
      behavior: still() ? 'auto' : 'smooth',
    });
  };
  const now = () => {
    const x = list.getBoundingClientRect().left;
    return items.reduce(
      (b, e, i) =>
        Math.abs(e.getBoundingClientRect().left - x) < Math.abs(items[b].getBoundingClientRect().left - x) ? i : b,
      0,
    );
  };
  const [back, next] = labels.map((l, i) => {
    const b = make('button', {
      type: 'button',
      className: 'p-round',
      textContent: i ? '→' : '←',
      onclick: () => step(i ? 1 : -1),
    });
    b.setAttribute('aria-label', l);
    return b;
  });
  const show = () => {
    const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
    count.textContent = `${end && list.scrollLeft > 4 ? items.length : now() + 1} ${of} ${items.length}`;
    back.disabled = list.scrollLeft < 4;
    next.disabled = end;
  };
  list.tabIndex = 0;
  list.setAttribute('aria-label', section.getAttribute('aria-label') || 'Items');
  let t;
  list.addEventListener(
    'scroll',
    () => {
      clearTimeout(t);
      t = setTimeout(show, 80);
    },
    { passive: true },
  );
  section.append(make('div', { className: 'p-nav' }, count, back, next));
  new ResizeObserver(show).observe(list);
}

// track(group, selector): keeps the pointer position on each match, once a frame, for .p-spot, .p-lens and .p-reveal
export function track(group, selector, { signal } = {}) {
  const all = group.matches(selector) ? [group] : [...group.querySelectorAll(selector)];
  let raf = 0;
  group.addEventListener(
    'pointermove',
    e => {
      if (raf || e.pointerType === 'touch') return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const boxes = all.map(x => x.getBoundingClientRect());
        all.forEach((x, i) => {
          const b = boxes[i],
            l = e.clientX - b.left,
            t = e.clientY - b.top;
          for (const [k, v] of [
            ['--px', l + 'px'],
            ['--py', t + 'px'],
            ['--pxp', (l / b.width) * 100 + '%'],
            ['--pyp', (t / b.height) * 100 + '%'],
          ])
            x.style.setProperty(k, v);
        });
      });
    },
    { signal },
  );
}

// tilt(card, degrees): leans towards the pointer and catches light. Nothing happens on touch or with reduced motion
export function tilt(card, max = 7, { signal } = {}) {
  track(card, '.p-tilt', { signal });
  const set = (x, y) => {
    card.style.setProperty('--p-rx', x);
    card.style.setProperty('--p-ry', y);
  };
  card.addEventListener(
    'pointermove',
    e => {
      if (e.pointerType === 'touch' || still()) return;
      const b = card.getBoundingClientRect();
      card.classList.add('is-on');
      set(((e.clientX - b.left) / b.width - 0.5) * 2 * max, ((e.clientY - b.top) / b.height - 0.5) * -2 * max);
    },
    { signal },
  );
  card.addEventListener(
    'pointerleave',
    () => {
      card.classList.remove('is-on');
      set(0, 0);
    },
    { signal },
  );
}

// glide(list): one highlight slides under the item that is pointed at or focused
export function glide(list) {
  const under = make('span', { className: 'p-under' });
  under.setAttribute('aria-hidden', 'true');
  list.prepend(under);
  let on = false;
  const go = e => {
    const x = [...list.children].find(c => c !== under && c.contains(e.target));
    if (!x) return;
    if (!on) under.style.transition = 'opacity 160ms ease';
    Object.assign(under.style, {
      transform: `translate(${x.offsetLeft}px, ${x.offsetTop}px)`,
      width: x.offsetWidth + 'px',
      height: x.offsetHeight + 'px',
      opacity: 1,
    });
    if (!on) {
      under.offsetWidth;
      under.style.transition = '';
    }
    on = true;
  };
  const off = () => {
    on = false;
    under.style.opacity = 0;
  };
  list.addEventListener('pointerover', go);
  list.addEventListener('focusin', go);
  list.addEventListener('pointerleave', off);
  list.addEventListener('focusout', e => {
    if (!list.contains(e.relatedTarget)) off();
  });
}

// stack(list, nextButton): the top card goes to the back
export function stack(list, button) {
  let order = [...list.children];
  const show = () =>
    order.forEach((c, i) => {
      c.style.setProperty('--n', i);
      c.inert = i > 0;
      c.setAttribute('aria-hidden', i > 0);
    });
  button.addEventListener('click', () => {
    order.push(order.shift());
    show();
  });
  list.setAttribute('aria-live', 'polite');
  show();
}

// expand(button, dialog): the card grows into the dialog where the browser can, and simply opens where it cannot
export function expand(button, dialog) {
  const card = button.closest('[data-card]') || button,
    swap = (from, to, change) => {
      if (!document.startViewTransition || still()) return change();
      from.style.viewTransitionName = 'p-card';
      const t = document.startViewTransition(() => {
        from.style.viewTransitionName = '';
        to.style.viewTransitionName = 'p-card';
        change();
      });
      t.finished.finally(() => {
        to.style.viewTransitionName = '';
      });
    };
  const close = () => swap(dialog, card, () => dialog.close());
  button.addEventListener('click', () => swap(card, dialog, () => dialog.showModal()));
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('[data-close]')) close();
  });
}

// words(el): splits text into words that arrive in turn. Links and bold parts inside keep working
export function words(el) {
  if (still()) return;
  let i = 0;
  const texts = [],
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) texts.push(walk.currentNode);
  for (const t of texts)
    t.replaceWith(
      ...t.data
        .split(/(\s+)/)
        .filter(Boolean)
        .map(w => {
          if (/^\s+$/.test(w)) return w;
          const s = make('span', { className: 'p-word', textContent: w });
          s.style.setProperty('--i', i++);
          return s;
        }),
    );
}

// turn(span, list, { every, rounds }): changes a word in a sentence and stops after a few rounds. Screen readers get the first word once
export async function turn(span, list, { every = 2200, rounds = 2 } = {}) {
  const first = span.textContent.trim(),
    all = [first, ...list.filter(w => w !== first)];
  span.classList.add('p-turn');
  span.setAttribute('role', 'text');
  span.setAttribute('aria-label', first);
  const put = (w, move) => {
    const face = make('span', { textContent: w, className: move ? 'in' : '' }),
      from = span.offsetWidth;
    face.setAttribute('aria-hidden', 'true');
    span.style.width = 'auto';
    span.replaceChildren(face);
    const to = Math.ceil(face.getBoundingClientRect().width);
    if (move) {
      span.style.width = from + 'px';
      span.offsetWidth;
    }
    span.style.width = to + 'px';
  };
  await document.fonts?.ready;
  put(first);
  if (still()) return;
  for (let n = 1; n <= all.length * rounds; n++) {
    await wait(every);
    if (!span.isConnected) return;
    put(all[n % all.length], true);
  }
}

// decode(el): scrambles, then settles into its text. Under a second, once, for something that really was hidden
export function decode(el, { ms = 800, from = '01<>/#%&=+*' } = {}) {
  const text = el.textContent;
  if (still()) return;
  el.setAttribute('aria-label', text);
  if (!el.hasAttribute('role')) el.setAttribute('role', 'text');
  seen(el, () => {
    const t0 = performance.now(),
      tick = now => {
        const k = Math.min(1, (now - t0) / ms),
          cut = Math.floor(text.length * k);
        el.textContent =
          text.slice(0, cut) +
          [...text.slice(cut)].map(c => (/\s/.test(c) ? c : from[(Math.random() * from.length) | 0])).join('');
        if (k < 1) requestAnimationFrame(tick);
        else el.textContent = text;
      };
    requestAnimationFrame(tick);
  });
}

// flap(el, text): a split-flap board. Call again with new text and only the changed letters turn
export function flap(el, text) {
  const set = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-',
    next = [...text.toUpperCase()];
  el.classList.add('p-flap');
  el.setAttribute('role', 'text');
  el.setAttribute('aria-label', text);
  while (el.children.length < next.length) {
    const i = make('i', { textContent: ' ' });
    i.setAttribute('aria-hidden', 'true');
    el.append(i);
  }
  while (el.children.length > next.length) el.lastChild.remove();
  [...el.children].forEach(async (cell, n) => {
    const goal = next[n],
      id = (cell.run = (cell.run || 0) + 1);
    if (still() || !set.includes(goal)) {
      cell.textContent = goal;
      return;
    }
    await wait(n * 28);
    let at = Math.max(0, set.indexOf(cell.textContent));
    for (let k = 0; set[at] !== goal && k < set.length; k++) {
      if (cell.run !== id) return;
      at = (at + 1) % set.length;
      if (set.length - k > 14 && Math.abs(set.indexOf(goal) - at) > 12) at = (at + 3) % set.length;
      cell.textContent = set[at];
      cell.classList.remove('go');
      cell.offsetWidth;
      cell.classList.add('go');
      await wait(38);
    }
    cell.textContent = goal;
  });
}

// dock(list): items swell near the pointer, and one swells when it has focus
export function dock(list, { max = 1.5, reach = 110 } = {}) {
  const all = [...list.querySelectorAll('a,button')],
    set = fn => all.forEach(a => a.style.setProperty('--s', still() ? 1 : fn(a)));
  list.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch')
      set(a => {
        const b = a.getBoundingClientRect();
        return 1 + (max - 1) * Math.max(0, 1 - Math.abs(e.clientX - b.left - b.width / 2) / reach);
      });
  });
  list.addEventListener('pointerleave', () => set(() => 1));
  list.addEventListener('focusin', e => {
    if (e.target.matches(':focus-visible')) set(a => (a === e.target ? max : 1));
  });
  list.addEventListener('focusout', () => set(() => 1));
}

// tip(el, text): waits a little, but not for the next one once the first has shown. Hides on Escape, never holds anything essential
let tipped = 0;
export function tip(el, text) {
  const pop = make('div', {
    className: 'p-tip u-pop',
    id: 'tip-' + Math.random().toString(36).slice(2, 8),
    textContent: text,
  });
  pop.popover = 'manual';
  pop.setAttribute('role', 'tooltip');
  document.body.append(pop);
  el.setAttribute('aria-describedby', pop.id);
  let t;
  const show = ms => {
      clearTimeout(t);
      t = setTimeout(() => {
        pop.style.transitionDuration = Date.now() - tipped < 300 ? '0s' : '';
        if (!pop.matches(':popover-open')) pop.showPopover();
        const a = el.getBoundingClientRect(),
          w = pop.offsetWidth,
          h = pop.offsetHeight,
          up = a.top - h - 8 > 4;
        pop.style.setProperty('--origin', up ? 'bottom' : 'top');
        pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, a.left + a.width / 2 - w / 2)) + 'px';
        pop.style.top = (up ? a.top - h - 8 : a.bottom + 8) + 'px';
      }, ms);
    },
    hide = () => {
      clearTimeout(t);
      if (!pop.matches(':popover-open')) return;
      tipped = Date.now();
      pop.hidePopover();
    };
  el.addEventListener('pointerenter', e => e.pointerType !== 'touch' && show(Date.now() - tipped < 300 ? 0 : 400));
  el.addEventListener('pointerleave', hide);
  el.addEventListener('focus', () => el.matches(':focus-visible') && show(0));
  el.addEventListener('blur', hide);
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') hide();
  });
}

// magnet(button): drifts a few pixels towards the pointer. The clickable area stays where it was
export function magnet(button, { pull = 0.18 } = {}) {
  const face = button.firstElementChild || button;
  face.style.transition = 'transform 260ms cubic-bezier(.23, 1, .32, 1)';
  if (face !== button) face.style.display = 'inline-block';
  button.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || still()) return;
    const b = button.getBoundingClientRect();
    face.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * pull}px, ${(e.clientY - b.top - b.height / 2) * pull}px)`;
  });
  button.addEventListener('pointerleave', () => {
    face.style.transform = '';
  });
}

// outcome(button, work, { busy, done, failed }): waiting, then what happened, then the old label. Width never changes; the result is announced
export async function outcome(
  button,
  work,
  { busy = 'Saving…', done = 'Saved', failed = 'Try again', ms = 1800, onFail } = {},
) {
  // onFail(error): what went wrong, for a message nearby
  if (button.getAttribute('aria-busy') === 'true') return;
  const old = (button.dataset.label ??= button.textContent.trim()),
    draw = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
  const face = (html, text) => {
    button.innerHTML = `<span data-face aria-live="polite">${html}</span>`;
    button.firstChild.append(text);
  };
  button.classList.add('p-out');
  button.style.minWidth = button.offsetWidth + 'px';
  button.setAttribute('aria-busy', 'true');
  face('', busy);
  try {
    const r = await work();
    face(draw('M2.5 8.5 6.5 12.5 13.5 4'), done);
    return r;
  } catch (e) {
    face(draw('M4 4 12 12M12 4 4 12'), failed);
    onFail?.(e);
  } finally {
    button.removeAttribute('aria-busy');
    wait(ms).then(() => {
      if (button.getAttribute('aria-busy') !== 'true') button.textContent = old;
    });
  }
}

// compare(box): the range input drives it, so arrows, touch and screen readers work
export function compare(box) {
  const r = box.querySelector('input');
  r.min = 0;
  r.max = 100;
  const set = () => {
    box.style.setProperty('--x', r.value + '%');
    r.setAttribute('aria-valuetext', `${100 - r.value}%`);
  };
  r.addEventListener('input', set);
  set();
}

// terminal(box, lines, replay): types commands, prints answers, then rests. The full text is there for screen readers from the start
export async function terminal(box, lines, replay) {
  const text = make('div', {
      className: 'p-sr',
      textContent: lines.map(l => (l.run ? `$ ${l.run}` : l.say)).join('\n'),
    }),
    screen = make('div');
  text.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  screen.setAttribute('aria-hidden', 'true');
  box.style.position ||= 'relative';
  box.replaceChildren(text, screen);
  let turnNo = 0;
  const all = () => lines.map(l => make('p', { className: l.run ? 'run' : 'say', textContent: l.run || l.say })),
    size = () => {
      screen.replaceChildren(...all());
      screen.style.minHeight = '';
      screen.style.minHeight = screen.offsetHeight + 'px';
    };
  const play = async () => {
    const me = ++turnNo;
    if (still()) return;
    screen.replaceChildren();
    for (const l of lines) {
      const p = make('p', { className: (l.run ? 'run' : 'say') + ' now' });
      screen.append(p);
      if (l.run)
        for (const c of l.run) {
          if (me !== turnNo) return;
          p.textContent += c;
          await wait(34);
        }
      else p.textContent = l.say;
      await wait(l.wait ?? (l.run ? 380 : 160));
      if (me !== turnNo) return;
      if (l !== lines.at(-1)) p.classList.remove('now');
    }
  };
  await document.fonts?.ready;
  size();
  replay?.addEventListener('click', play);
  if (!still()) seen(box, play);
}

// drop(label, { onFiles, accept(file) => problem }): drag, choose or paste. Lists each file with a way to take it off
export function drop(label, { onFiles, accept = () => '' } = {}) {
  const input = label.querySelector('input'),
    list = label.nextElementSibling;
  let files = [];
  const show = () => {
    list.replaceChildren(
      ...files.map(f => {
        const x = make('button', {
            type: 'button',
            className: 'p-round',
            textContent: '×',
            onclick: () => {
              files = files.filter(g => g !== f);
              show();
              (list.querySelector('button') || input).focus();
            },
          }),
          bad = accept(f);
        x.setAttribute('aria-label', `Remove ${f.name}`);
        return make(
          'li',
          {},
          make('span', { textContent: bad ? `${f.name}: ${bad}` : f.name }),
          make('small', {
            textContent:
              f.size > 1e6 ? (f.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1e3)) + ' KB',
          }),
          x,
        );
      }),
    );
    onFiles?.(files.filter(f => !accept(f)));
  };
  const add = more => {
    files.push(...more);
    show();
  };
  list.setAttribute('aria-live', 'polite');
  input.addEventListener('change', () => {
    add(input.files);
    input.value = '';
  });
  for (const [n, on] of [
    ['dragenter', 1],
    ['dragover', 1],
    ['dragleave', 0],
    ['drop', 0],
  ])
    label.addEventListener(n, e => {
      e.preventDefault();
      label.classList.toggle('is-over', !!on);
      if (n === 'drop') add(e.dataTransfer.files);
    });
}

// waiting(list, i): marks the step a long job has reached. Call with list.children.length when it is finished
export function waiting(list, i) {
  [...list.children].forEach((li, n) => {
    li.className = n < i ? 'is-done' : n === i ? 'is-now' : '';
    n === i ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current');
  });
  list.setAttribute('aria-live', 'polite');
}

/* ask(form, { onSend(text, signal), example, min, max, key, busy, tooLong }): a prompt box as the main thing on a page ("describe your business").
   <form class="p-ask"><label class="p-sr" for="q">Describe your business</label><textarea id="q" placeholder="…"></textarea><div><p role="status"></p><button class="c-btn">Open my website</button></div></form>
   Enter sends and Shift + Enter makes a line; on a touch screen Enter makes a line. Empty says what to write. Too long keeps every word and says how many to cut.
   A round button with only an icon keeps it: give it an aria-label. Sending again while it works does nothing, Escape stops. A failure keeps the text. With `key` the words survive a reload. onSend returns the sentence to show, or nothing.
   Returns { send(text), stop, busy }: send(text) fills the box first, for examples under it. */
export function ask(
  form,
  {
    onSend,
    example = '',
    min = 3,
    max = 600,
    key,
    busy = 'Working on it…',
    failed = 'That did not work. Your words are still here; try again.',
  } = {},
) {
  const box = form.querySelector('textarea'),
    button = form.querySelector('button:not([type=button])'),
    says =
      form.querySelector('[role=status]') ||
      button.parentElement.insertBefore(Object.assign(make('p'), { role: 'status' }), button),
    icon = !button.textContent.trim(),
    name = icon ? button.getAttribute('aria-label') : button.textContent,
    call = t => (icon ? button.setAttribute('aria-label', t) : (button.textContent = t)),
    hint = says.textContent;
  let run = null;
  form.noValidate = true;
  const tell = (text, bad) => {
      says.textContent = text;
      says.classList.toggle('bad', !!bad);
      box.toggleAttribute('aria-invalid', false);
      if (bad) box.setAttribute('aria-invalid', 'true');
    },
    over = () => box.value.trim().length - max;
  const fit = () => {
    box.style.height = 'auto';
    box.style.height = box.scrollHeight + 'px';
    if (key)
      try {
        box.value ? sessionStorage.setItem(key, box.value) : sessionStorage.removeItem(key);
      } catch {
        /* private window */
      }
  };
  async function send(text) {
    if (run) return;
    if (text != null) {
      box.value = text;
      fit();
    }
    const words = box.value.trim();
    if (words.length < min) {
      tell(`Write a few words first${example ? `, for example “${example}”` : ''}.`, true);
      return box.focus();
    }
    if (over() > 0) {
      tell(
        `${over()} ${over() === 1 ? 'letter' : 'letters'} too long. Nothing was cut; shorten it and send again.`,
        true,
      );
      return box.focus();
    }
    const mine = (run = new AbortController());
    button.setAttribute('aria-busy', 'true');
    call(busy);
    tell('');
    try {
      const answer = await onSend(words, mine.signal);
      if (!mine.signal.aborted) tell(answer || hint);
    } catch (e) {
      if (!mine.signal.aborted) {
        tell(e?.message || failed, true);
        box.focus();
      }
    } finally {
      if (run === mine) {
        run = null;
        button.removeAttribute('aria-busy');
        call(name);
      }
    }
  }
  const stop = () => {
    if (!run) return;
    run.abort();
    run = null;
    button.removeAttribute('aria-busy');
    call(name);
    tell('Stopped. Your words are still here.');
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    send();
  });
  box.addEventListener('input', () => {
    fit();
    const n = over();
    if (n > 0) tell(`${n} over the ${max} that fit`, true);
    else if (n > -max * 0.15) tell(`${-n} left`);
    else if (says.textContent !== hint) tell(hint);
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer: coarse)').matches) {
      e.preventDefault();
      send();
    }
  });
  form.addEventListener('keydown', e => {
    if (e.key === 'Escape' && run) {
      e.preventDefault();
      stop();
    }
  });
  form.addEventListener('click', e => {
    if (!e.target.closest('button,a,textarea,label')) box.focus();
  });
  if (key)
    try {
      box.value ||= sessionStorage.getItem(key) || '';
    } catch {
      /* private window */
    }
  fit();
  return {
    send,
    stop,
    get busy() {
      return !!run;
    },
  };
}

/* draft(el, { ms, colour, grid, labels }): the element is drawn up like a plan before it is there: dots, outlines, corner marks and its true sizes, then the real thing.
   Parts inside (fields, buttons, pictures, or whatever has data-draft) are drawn after it. Give it class="p-will-draft" in the HTML, so it does not flash first.
   Once, on the main object of a first screen. Touching or focusing it ends the drawing at once; reduced motion shows it straight away. */
export function draft(el, { ms = 1500, colour, grid = 15, labels = true } = {}) {
  const show = () => el.classList.remove('p-will-draft', 'p-drafting');
  if (still() || el.contains(document.activeElement)) {
    show();
    return { skip() {}, done: Promise.resolve() };
  }
  const home = el.getBoundingClientRect(),
    pad = 28,
    side = Math.max(0, Math.min(pad, home.left, document.documentElement.clientWidth - home.right)),
    c = make('canvas', { className: 'p-draft' }),
    pen = c.getContext('2d'),
    W = home.width + side * 2,
    H = home.height + pad * 2,
    dense = Math.min(2, devicePixelRatio || 1);
  c.setAttribute('aria-hidden', 'true');
  Object.assign(c, { width: W * dense, height: H * dense });
  Object.assign(c.style, {
    left: el.offsetLeft - side + 'px',
    top: el.offsetTop - pad + 'px',
    width: W + 'px',
    height: H + 'px',
  });
  el.after(c);
  el.classList.add('p-drafting');
  pen.scale(dense, dense);
  pen.fillStyle = pen.strokeStyle = colour || getComputedStyle(el.parentElement).color;
  pen.font = '600 9px ui-monospace, Consolas, monospace';
  const found = [...el.querySelectorAll('[data-draft],textarea,input,button,img,svg')]
      .map(e => [e, e.getBoundingClientRect()])
      .filter(([, r]) => r.width > 11 && r.height > 11)
      .slice(0, 8),
    marks = [[el, home], ...found].map(([e, r], i) => {
      // points along each outline, starting at the top left corner and running both ways
      const x = r.x - home.x + side,
        y = r.y - home.y + pad,
        w = r.width,
        h = r.height,
        q = Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, w / 2, h / 2),
        dots = [],
        line = (a, b, u, v) => {
          const n = Math.max(1, Math.round(Math.hypot(u - a, v - b) / 4));
          for (let k = 0; k < n; k++) dots.push([a + ((u - a) * k) / n, b + ((v - b) * k) / n]);
        },
        bow = (a, b, from) => {
          const n = Math.round((q * 1.57) / 4);
          for (let k = 0; k < n; k++) {
            const t = from + ((k / n) * Math.PI) / 2;
            dots.push([a + q * Math.cos(t), b + q * Math.sin(t)]);
          }
        };
      line(x + q, y, x + w - q, y);
      bow(x + w - q, y + q, -Math.PI / 2);
      line(x + w, y + q, x + w, y + h - q);
      bow(x + w - q, y + h - q, 0);
      line(x + w - q, y + h, x + q, y + h);
      bow(x + q, y + h - q, Math.PI / 2);
      line(x, y + h - q, x, y + q);
      bow(x + q, y + q, Math.PI);
      return { x, y, w, h, dots, from: i ? 0.3 + (i - 1) * 0.055 : 0.04, takes: i ? 0.16 : 0.3 };
    });
  let n = 11;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647,
    sparks = Array.from({ length: Math.min(110, Math.round((W * H) / 1300)) }, () => [
      Math.floor((rnd() * W) / grid) * grid + 4,
      Math.floor((rnd() * H) / grid) * grid + 4,
      rnd(),
    ]),
    t0 = performance.now();
  let over, frame;
  const done = new Promise(r => {
    over = r;
  });
  const end = () => {
      cancelAnimationFrame(frame);
      c.remove();
      show();
      el.removeEventListener('focusin', end);
      el.removeEventListener('pointerdown', end);
      over();
    },
    clamp = v => Math.max(0, Math.min(1, v)),
    dot = (x, y, s) => pen.fillRect(x - s / 2, y - s / 2, s, s);
  const draw = now => {
    const t = (now - t0) / ms;
    if (t >= 1.16) return end();
    if (t >= 0.86 && el.classList.contains('p-drafting')) {
      show();
      el.animate({ opacity: [0, 1] }, { duration: ms * 0.26, easing: 'ease-out' });
    }
    const all = clamp(t / 0.1) * (1 - clamp((t - 0.9) / 0.26));
    pen.clearRect(0, 0, W, H);
    pen.globalAlpha = 0.13 * all;
    for (let y = 4; y < H; y += grid) for (let x = 4; x < W; x += grid) dot(x, y, 1.2);
    for (const [x, y, p] of sparks) {
      const v = (t * 1.7 + p) % 1;
      if (v < 0.34) {
        pen.globalAlpha = 0.75 * all * Math.sin((v / 0.34) * Math.PI);
        dot(x, y, 2.4);
      }
    }
    const said = [];
    for (const [i, m] of marks.entries()) {
      const p = clamp((t - m.from) / m.takes);
      if (!p) continue;
      const half = Math.ceil((m.dots.length / 2) * p);
      pen.globalAlpha = (i ? 0.62 : 0.8) * all;
      for (let k = 0; k < half; k++) {
        dot(...m.dots[k], 1.3);
        dot(...m.dots[m.dots.length - 1 - k], 1.3);
      }
      if (p < 1) {
        pen.globalAlpha = all;
        dot(...m.dots[Math.min(half, m.dots.length - 1)], 3.6);
        dot(...m.dots[Math.max(0, m.dots.length - 1 - half)], 3.6);
      }
      if (p > 0.55 && m.w > 20) {
        pen.globalAlpha = all * clamp((p - 0.55) * 4);
        for (const [x, y] of [
          [m.x, m.y],
          [m.x + m.w, m.y],
          [m.x, m.y + m.h],
          [m.x + m.w, m.y + m.h],
        ])
          pen.strokeRect(x - 2.5, y - 2.5, 5, 5);
      }
      if (labels && p > 0.3 && (!i || m.w > 27)) {
        const size = `${Math.round(m.w)} × ${Math.round(m.h)}${i ? '' : `  ${((now - t0) / 1000).toFixed(2)} s`}`,
          wide = pen.measureText(size).width + 6;
        if (!said.some(([x, y, w]) => Math.abs(y - m.y) < 9 && m.x < x + w && m.x + wide > x)) {
          said.push([m.x, m.y, wide]);
          pen.globalAlpha = 0.72 * all;
          pen.fillText(size, m.x, m.y - 8);
        }
      }
    }
    frame = requestAnimationFrame(draw);
  };
  el.addEventListener('focusin', end);
  el.addEventListener('pointerdown', end);
  frame = requestAnimationFrame(draw);
  return { skip: end, done };
}
