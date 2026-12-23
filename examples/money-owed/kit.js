// Shared behaviour: element helper, announcer, menu, form checks and toast. Plain script, so the page also opens straight from disk.
const el = (tag, props = {}, ...kids) => {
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
let live; // one polite announcer for the page
function announce(text) {
  live ??= document.body.appendChild(el('div', { className: 'a-sr', role: 'status' }));
  live.textContent = '';
  setTimeout(() => {
    live.textContent = text;
  }, 30);
}

const place = (pop, at) => {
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
function menu(button, items, { signal } = {}) {
  const pop = el('div', { className: 'a-menu u-pop', popover: 'auto', role: 'menu', id: uid('menu') });
  let typed = '',
    timer;
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', pop.id);
  const live = () => [...pop.querySelectorAll('button:not(:disabled)')];
  pop.addEventListener('toggle', e => {
    const open = e.newState === 'open';
    button.setAttribute('aria-expanded', open);
    if (!open) {
      if (document.activeElement === document.body || pop.contains(document.activeElement)) button.focus();
      pop.remove();
    }
  });
  const open = last => {
    pop.replaceChildren(
      ...(typeof items === 'function' ? items() : items).map(i =>
        i === '-'
          ? el('hr')
          : el(
              'button',
              {
                type: 'button',
                role: 'menuitem',
                tabIndex: -1,
                className: i.danger ? 'danger' : '',
                disabled: i.disabled,
                onclick: () => {
                  pop.hidePopover();
                  i.run();
                },
              },
              i.label,
              i.hint ? el('span', { className: 'a-muted', textContent: i.hint }) : null,
            ),
      ),
    );
    document.body.append(pop);
    pop.setAttribute('aria-label', button.getAttribute('aria-label') || button.textContent.trim());
    pop.showPopover();
    place(pop, button);
    live()
      .at(last ? -1 : 0)
      ?.focus();
  };
  let wasOpen = false;
  button.addEventListener(
    'pointerdown',
    () => {
      wasOpen = pop.isConnected && pop.matches(':popover-open');
    },
    { signal },
  );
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

// form(element, { check: { name(value, data) => message }, save(data) }): checks on leaving a field, clears at once when fixed
function form(f, { check = {}, save, status, signal }) {
  f.noValidate = true;
  let dirty = false,
    start = '';
  const snap = () => JSON.stringify([...new FormData(f)].map(([k, v]) => [k, v instanceof File ? v.name : v]));
  const fields = () => [...f.elements].filter(x => x.name && x.willValidate && x.type !== 'submit'),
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
    const own = check[x.name]?.(x.value.trim(), new FormData(f));
    if (own) return own;
    if (v.typeMismatch && x.type === 'email') return 'Enter a full email address, such as name@company.com.';
    if (v.typeMismatch) return 'Enter a full address that starts with https://.';
    if (v.tooShort) return `Use at least ${x.minLength} characters.`;
    if (v.rangeUnderflow) return `Enter ${x.min} or more.`;
    if (v.rangeOverflow) return `Enter ${x.max} or less.`;
    if (v.patternMismatch) return x.title || 'Check the format.';
    if (!v.valid) return x.validationMessage;
    return '';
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
      if (status) status.textContent = dirty ? 'Unsaved changes' : '';
      if (e.target.getAttribute?.('aria-invalid')) tell(e.target);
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
      if (status) status.textContent = 'Saving…';
      try {
        await save(Object.fromEntries(new FormData(f)));
        for (const x of f.elements) {
          if ('defaultValue' in x) x.defaultValue = x.value;
          if ('defaultChecked' in x) x.defaultChecked = x.checked;
          for (const o of x.options || []) o.defaultSelected = o.selected;
        }
        start = snap();
        dirty = false;
        if (status) status.textContent = 'Saved';
      } catch (err) {
        if (status) status.textContent = '';
        f.prepend(
          el(
            'div',
            { className: 'a-summary', role: 'alert' },
            el('strong', { textContent: 'Not saved' }),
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

// Toast with an optional action such as Undo. Pauses on hover and focus. Returns a close function.
let region;
function toast(text, { action, onAction, ms = 6000 } = {}) {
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
