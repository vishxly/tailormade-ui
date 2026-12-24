// Chat with an assistant: transcript, answers that arrive bit by bit, steps, sources, questions, permission, files, composer. Use with app.css and chat.css.
// Nothing the assistant writes is ever treated as HTML: rich() builds the nodes itself, opens only http(s) and mail links, and never loads a picture an answer names.
import { el, announce, menu } from './app.js';

const svg = d => {
  const NS = 'http://www.w3.org/2000/svg',
    e = document.createElementNS(NS, 'svg'),
    p = document.createElementNS(NS, 'path');
  for (const [k, v] of Object.entries({
    viewBox: '0 0 20 20',
    width: 18,
    height: 18,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }))
    e.setAttribute(k, v);
  p.setAttribute('d', d);
  e.append(p);
  return e;
};
const ICON = {
  up: 'M10 16V4M4.5 9.5 10 4l5.5 5.5',
  stop: 'M6 6h8v8H6z',
  clip: 'M15.5 9.5 10 15a3.5 3.5 0 0 1-5-5l6-6a2.4 2.4 0 0 1 3.4 3.4l-6 6a1.2 1.2 0 0 1-1.7-1.7l5.3-5.3',
  copy: 'M7.5 7.5h8v8h-8zM12.5 7.5v-3h-8v8h3',
  again: 'M15.5 8A6 6 0 1 0 16 11.5M15.8 4v4h-4',
  edit: 'M4 16l.8-3.2L13 4.6l2.4 2.4-8.2 8.2z',
  down: 'M10 4v12M4.5 10.5 10 16l5.5-5.5',
};
const act = (icon, label, onclick) =>
  el(
    'button',
    { type: 'button', className: 'a-btn icon u-press', 'aria-label': label, title: label, onclick },
    svg(ICON[icon]),
  );
const size = n => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`);

// A colour for comments, strings and numbers. Enough to read by; for an editor use a real highlighter
const code = text => {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(
    /(\/\/[^\n]*|(?<=^|\s)#[^\n]*|--\s[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|import|from|export|default|async|await|class|new|def|in|not|and|or|select|where|group by|order by|join|on|as|true|false|null|None|True|False)\b|\b(\d[\d_.]*)\b/gi,
  )) {
    out.push(
      text.slice(at, m.index),
      el('span', { className: m[1] ? 'rem' : m[2] ? 'str' : m[3] ? 'key' : 'num', textContent: m[0] }),
    );
    at = m.index + m[0].length;
  }
  return [...out, text.slice(at)];
};
export const codeBlock = (text, lang = '') => {
  const b = el('button', {
    type: 'button',
    className: 'a-btn plain u-press',
    textContent: 'Copy',
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = 'Copied';
      } catch {
        b.textContent = 'Could not copy';
      }
      setTimeout(() => {
        b.textContent = 'Copy';
      }, 1600);
    },
  });
  return el(
    'figure',
    { className: 'a-code-block' },
    el('figcaption', {}, el('span', { textContent: lang || 'Text' }), b),
    el('pre', { tabIndex: 0, role: 'region', 'aria-label': `${lang || 'Text'}, code` }, el('code', {}, ...code(text))),
  );
};

const goes = url => {
  let own = true;
  try {
    own = new URL(url || '#', location.href).origin === location.origin;
  } catch {}
  return { href: url || '#', ...(own ? {} : { target: '_blank', rel: 'noopener noreferrer' }) };
}; // the app's own pages open here, others in a new tab
const inline = (text, sources) => {
  // `code`, **bold**, *italic*, [words](https://…), [1] for a source
  const out = [];
  let at = 0;
  for (const m of text.matchAll(
    /`([^`]+)`|\*\*([^*]+)\*\*|(?<![\w*])\*([^*\s][^*]*)\*|\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^)\s]+)\)|\[(\d{1,2})\]/g,
  )) {
    const src = m[6] && sources?.[m[6] - 1];
    if (m[6] && !src) continue;
    out.push(m[6] ? text.slice(at, m.index).trimEnd() : text.slice(at, m.index));
    at = m.index + m[0].length;
    out.push(
      m[1]
        ? el('code', { textContent: m[1] })
        : m[2]
          ? el('strong', {}, ...inline(m[2], sources))
          : m[3]
            ? el('em', { textContent: m[3] })
            : m[4]
              ? el('a', { href: m[5], target: '_blank', rel: 'noopener noreferrer', textContent: m[4] })
              : el('a', {
                  className: 'a-cite',
                  ...goes(src.url),
                  title: src.title,
                  'aria-label': `Source ${m[6]}: ${src.title}`,
                  onclick:
                    src.open &&
                    (e => {
                      e.preventDefault();
                      src.open();
                    }),
                  textContent: m[6],
                }),
    );
  }
  return [...out, text.slice(at)];
};
const split = text => {
  const out = [];
  let fence = false,
    now = [];
  const put = () => {
    if (now.length) out.push(now.join('\n'));
    now = [];
  };
  for (const l of text.split('\n')) {
    if (/^\s*```/.test(l)) {
      if (!fence) put();
      now.push(l);
      if (fence) put();
      fence = !fence;
    } else if (!fence && !l.trim()) put();
    else now.push(l);
  }
  put();
  return out;
};
const block = (b, sources) => {
  if (/^\s*```/.test(b)) {
    const [head, ...rest] = b.split('\n');
    if (/^\s*```\s*$/.test(rest.at(-1) || '')) rest.pop();
    return codeBlock(rest.join('\n'), head.replace(/[\s`]/g, ''));
  }
  const lines = b.split('\n'),
    h = /^#{1,4}\s+(.*)/.exec(b);
  if (h && lines.length === 1) return el('h2', {}, ...inline(h[1], sources));
  if (lines.length > 1 && /^\s*\|/.test(lines[0]) && /^[\s|:-]+$/.test(lines[1])) {
    const cells = l =>
        l
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map(c => c.trim()),
      head = cells(lines[0]),
      right = head.map((_, i) => lines.slice(2).every(l => /^[^a-z]*\d[^a-z]*$/i.test(cells(l)[i] || ''))),
      cls = i => (right[i] ? 'num' : '');
    return el(
      'div',
      { className: 'a-mini', tabIndex: 0, role: 'region', 'aria-label': `Table: ${head.join(', ')}` },
      el(
        'table',
        {},
        el(
          'thead',
          {},
          el('tr', {}, ...head.map((c, i) => el('th', { scope: 'col', className: cls(i) }, ...inline(c, sources)))),
        ),
        el(
          'tbody',
          {},
          ...lines
            .slice(2)
            .map(l => el('tr', {}, ...cells(l).map((c, i) => el('td', { className: cls(i) }, ...inline(c, sources))))),
        ),
      ),
    );
  }
  if (lines.every(l => /^\s*([-*•]|\d+[.)])\s+|^\s{2,}\S/.test(l))) {
    const items = [];
    for (const l of lines)
      /^\s*([-*•]|\d+[.)])\s+/.test(l)
        ? items.push(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))
        : items.push((items.pop() || '') + ' ' + l.trim());
    return el(/^\s*\d/.test(lines[0]) ? 'ol' : 'ul', {}, ...items.map(t => el('li', {}, ...inline(t, sources))));
  }
  return el('p', {}, ...lines.flatMap((l, i) => [i ? el('br') : null, ...inline(l, sources)]));
};
// rich(box, text, sources): draws a plain Markdown subset. Called again with more text it redraws only what changed, so a selection above survives
export function rich(box, text, sources) {
  const was = box.blocks || [],
    now = split(text);
  now.forEach((b, i) => {
    if (b === was[i] && box.sourced === sources) return;
    const n = block(b, sources);
    box.children[i] ? box.children[i].replaceWith(n) : box.append(n);
  });
  while (box.children.length > now.length) box.lastChild.remove();
  box.blocks = now;
  box.sourced = sources;
}

const stopped = () => new DOMException('Stopped', 'AbortError');
/* chat(root, { onSend({ text, files, model, history, signal, reply }), past, intro, suggestions, placeholder, models, files, tool, accept(file), upload(file, progress), key, note })
   past: an earlier conversation, drawn at once: [{ text }, { answer(reply) }, …]. answer uses the same reply as below, without waiting.
   files: false takes the paperclip away. Do that unless the assistant really reads files. tool: a control of your own in the composer, such as a microphone.
   In onSend, build the answer with `reply`, in any order:
     reply.write(text)                         more of the answer
     const s = reply.step('Reading 3 orders'); s.done('3 found') or s.fail('Not found')
     reply.sources([{ title, url or open() }]) then [1] in the text links to the first
     reply.show(node)                          a chart, table or card of your own, in place
     await reply.ask({ question, options, many })     returns the chosen option, or a list
     await reply.allow({ title, detail, yes, no })    returns true or false. Use it before anything that changes data, spends or sends
   While it waits for ask or allow, people may ask something else instead: the open question then counts as not answered, and nothing is done.
   Throw to show the error with "Try again". Pass `signal` to fetch, so Stop really stops. */
export function chat(
  root,
  {
    onSend,
    past = [],
    files: takes = true,
    tool,
    intro,
    suggestions = [],
    placeholder = 'Ask a question',
    models,
    accept = () => '',
    upload,
    key,
    note,
  } = {},
) {
  const log = el('div', {
      className: 'a-log',
      tabIndex: 0,
      role: 'log',
      'aria-live': 'off',
      'aria-label': 'Conversation',
    }),
    inner = el('div', { className: 'in' }),
    text = el('textarea', { rows: 1, placeholder, 'aria-label': placeholder, name: 'message' }),
    chips = el('ul', { className: 'a-files', 'aria-label': 'Attached files', hidden: true }),
    picker = el('input', { type: 'file', multiple: true, hidden: true, tabIndex: -1, 'aria-label': 'Choose files' }),
    warn = el('p', { className: 'a-err', role: 'alert', hidden: true }, el('span'));
  const go = el(
      'button',
      { type: 'submit', className: 'a-send u-press', 'aria-label': 'Send', title: 'Send' },
      svg(ICON.up),
    ),
    latest = el(
      'button',
      {
        type: 'button',
        className: 'a-btn a-latest',
        hidden: true,
        onclick: () => {
          end(true);
          log.focus({ preventScroll: true });
        },
      },
      svg(ICON.down),
      'Latest',
    ),
    model =
      models &&
      el('button', { type: 'button', className: 'a-btn plain a-model' }, el('span', { textContent: models[0].label })),
    editing = el(
      'div',
      { className: 'a-editing', hidden: true },
      el('span', { textContent: 'Changing an earlier message. What came after it is replaced.' }),
      el('button', {
        type: 'button',
        className: 'a-btn plain',
        textContent: 'Cancel',
        onclick: () => {
          change = null;
          editing.hidden = true;
          text.value = '';
          fit();
          text.focus();
        },
      }),
    );
  const form = el(
    'form',
    { className: 'a-composer' },
    editing,
    chips,
    text,
    el(
      'div',
      { className: 'row' },
      takes ? act('clip', 'Attach files', () => picker.click()) : null,
      takes ? picker : null,
      model,
      tool,
      el('span', { className: 'a-gap' }),
      go,
    ),
  );
  let files = [],
    run = null,
    stick = true,
    change = null,
    waiting = false,
    next = null,
    using = models?.[0];
  const history = [];
  root.classList.add('a-chat');
  log.append(inner);
  root.replaceChildren(
    log,
    el('div', { className: 'a-dock' }, latest, warn, form, note && el('p', { className: 'a-note', textContent: note })),
  );
  if (model)
    menu(model, () =>
      models.map(m => ({
        label: m.label,
        hint: m === using ? 'In use' : m.hint,
        run: () => {
          using = m;
          model.firstChild.textContent = m.label;
        },
      })),
    );
  // A new question goes to the top and stays there while its answer grows below, so nothing moves under the reader. It follows the end only if you go there
  let pinned = null,
    put = 0,
    hand = 0; // hand: until when a scroll counts as the person's own; the browser also scrolls by itself when the box changes size
  for (const n of ['wheel', 'touchmove', 'keydown', 'pointerdown'])
    log.addEventListener(
      n,
      () => {
        hand = performance.now() + (n === 'pointerdown' ? 5000 : 700);
      },
      { passive: true },
    );
  const to = y => {
      log.scrollTop = y;
      put = log.scrollTop;
    },
    below = () => log.scrollHeight - log.scrollTop - log.clientHeight,
    look = () => {
      latest.hidden = below() < 40;
    };
  const end = force => {
    if (force) {
      stick = true;
      pinned = null;
    }
    if (pinned) {
      const out = pinned.nextElementSibling;
      if (out)
        out.style.minHeight =
          Math.max(
            0,
            log.clientHeight - pinned.offsetHeight - 28 - 20 - parseFloat(getComputedStyle(inner).paddingBottom),
          ) + 'px';
      to(log.scrollTop + pinned.getBoundingClientRect().top - log.getBoundingClientRect().top - 20);
    } else if (stick) to(log.scrollHeight);
    look();
  };
  const pin = m => {
    inner.querySelectorAll('.a-msg').forEach(x => {
      x.style.minHeight = '';
    });
    pinned = m;
    end();
  };
  log.addEventListener(
    'scroll',
    () => {
      if (pinned && Math.abs(log.scrollTop - put) > 2) {
        if (performance.now() < hand) pinned = null;
        else return end();
      }
      if (!pinned) stick = below() < 4;
      look();
    },
    { passive: true },
  );
  new ResizeObserver(() => end()).observe(inner);
  new ResizeObserver(() => end()).observe(log);
  const fit = () => {
      text.style.height = 'auto';
      text.style.height = text.scrollHeight + 'px';
      if (key)
        try {
          text.value ? sessionStorage.setItem(key, text.value) : sessionStorage.removeItem(key);
        } catch {}
      ready();
    },
    ready = () => {
      const stop = !!run && !(waiting && text.value.trim()),
        name = stop ? 'Stop' : 'Send';
      const none = !run && !text.value.trim() && !files.length;
      go.toggleAttribute('data-empty', none);
      go.setAttribute('aria-disabled', none);
      if (go.title === name) return;
      go.title = name;
      go.setAttribute('aria-label', name);
      go.classList.toggle('stop', stop);
      go.replaceChildren(svg(stop ? ICON.stop : ICON.up));
    };
  const complain = t => {
    warn.firstChild.textContent = t;
    warn.hidden = !t;
  };

  const add = list => {
    if (!takes) return;
    complain('');
    for (const file of list) {
      const why = accept(file);
      if (why) {
        complain(why);
        continue;
      }
      const pic = file.type.startsWith('image/') && el('img', { src: URL.createObjectURL(file), alt: '' }),
        state = el('small', { textContent: size(file.size) }),
        item = { file, ok: !upload };
      const li = el(
        'li',
        {},
        pic ||
          el('span', {
            className: 'kind',
            'aria-hidden': 'true',
            textContent: (file.name.split('.').pop() || 'file').slice(0, 4),
          }),
        el('span', { className: 'name' }, el('span', { textContent: file.name }), state),
        el('button', {
          type: 'button',
          'aria-label': `Remove ${file.name}`,
          textContent: '×',
          onclick: () => {
            files = files.filter(f => f !== item);
            li.remove();
            if (pic) URL.revokeObjectURL(pic.src);
            chips.hidden = !files.length;
            ready();
            text.focus();
          },
        }),
      );
      files.push(item);
      chips.append(li);
      if (upload) {
        li.classList.add('busy');
        upload(file, v => {
          li.style.setProperty('--v', v);
          state.textContent = `${Math.round(v * 100)}% of ${size(file.size)}`;
        }).then(
          r => {
            item.ok = true;
            item.result = r;
            li.classList.remove('busy');
            state.textContent = size(file.size);
            ready();
          },
          () => {
            li.classList.replace('busy', 'bad');
            state.textContent = 'Did not upload. Remove and add it again';
          },
        );
      }
    }
    chips.hidden = !files.length;
    ready();
  };
  picker.addEventListener('change', () => {
    add(picker.files);
    picker.value = '';
    text.focus();
  });
  text.addEventListener('paste', e => {
    if (e.clipboardData?.files.length) {
      e.preventDefault();
      add(e.clipboardData.files);
    }
  });
  let deep = 0;
  const carries = e => takes && e.dataTransfer?.types.includes('Files');
  root.addEventListener('dragenter', e => {
    if (carries(e)) {
      deep++;
      root.classList.add('drop');
    }
  });
  root.addEventListener('dragleave', e => {
    if (carries(e) && --deep <= 0) {
      deep = 0;
      root.classList.remove('drop');
    }
  });
  root.addEventListener('dragover', e => {
    if (carries(e)) e.preventDefault();
  });
  root.addEventListener('drop', e => {
    if (carries(e)) {
      e.preventDefault();
      deep = 0;
      root.classList.remove('drop');
      add(e.dataTransfer.files);
    }
  });

  const mine = (words, held) => {
    const m = el(
      'article',
      { className: 'a-msg me', 'aria-label': 'You' },
      held.length ? el('ul', { className: 'a-sent' }, ...held.map(f => el('li', { textContent: f.name }))) : null,
      el('p', { textContent: words }),
      el(
        'div',
        { className: 'acts' },
        act('edit', 'Change this message', () => {
          if (run) return;
          change = m;
          text.value = words;
          editing.hidden = false;
          fit();
          text.focus();
        }),
      ),
    );
    m.words = words;
    m.held = held;
    return m;
  };
  async function answer(from, told) {
    // told: an earlier answer, drawn without waiting
    const out = el('article', { className: 'a-msg', 'aria-label': 'Assistant' }),
      stop = (run = new AbortController()),
      began = performance.now(),
      wait = el('p', { className: 'a-wait' }, el('span', { textContent: 'Thinking' }), el('small'));
    let said = '',
      body = null,
      src = null,
      steps = null,
      count = 0,
      broke = 0,
      frame = 0;
    if (!told) out.append(wait);
    inner.append(out);
    ready();
    if (!told) pin(from);
    const secs = () => (performance.now() - began) / 1000,
      clock = setInterval(() => {
        if (secs() > 3) wait.lastChild.textContent = `${Math.round(secs())} s`;
      }, 1000),
      live = () => {
        if (stop.signal.aborted) throw stopped();
      };
    const paint = () => {
        frame = 0;
        if (body) rich(body, said, src);
      },
      idle = () => wait.remove(),
      flush = () => {
        if (frame) {
          cancelAnimationFrame(frame);
          paint();
        }
        if (said) reply.all += (reply.all && '\n\n') + said;
        said = '';
        body = null;
      };
    const hold = make =>
      new Promise((yes, no) => {
        idle();
        waiting = true;
        ready();
        const box = make(v => {
            stop.signal.removeEventListener('abort', off);
            waiting = false;
            ready();
            yes(v);
          }),
          off = () => {
            waiting = false;
            box.inert = true;
            box.classList.add('over');
            no(stopped());
          };
        stop.signal.addEventListener('abort', off, { once: true });
        flush();
        out.append(box);
        end();
        if (!told) box.scrollIntoView({ block: 'nearest' });
      });
    const reply = {
      all: '',
      write(t) {
        live();
        idle();
        if (!body) {
          body = el('div', { className: 'a-rich' });
          out.append(body);
          said = '';
          if (steps) steps.open = false;
        }
        said += t;
        frame ||= requestAnimationFrame(paint);
      },
      step(label) {
        live();
        idle();
        if (!steps) {
          steps = el('details', { className: 'a-steps', open: true }, el('summary', {}, el('span')), el('ol'));
          out.append(steps);
        }
        const t0 = performance.now(),
          li = el('li', { className: 'now' }, el('span', { textContent: label }), el('small'));
        steps.lastChild.append(li);
        count++;
        steps.firstChild.firstChild.textContent = label;
        steps.classList.add('now');
        const close = (cls, why) => {
          li.className = cls;
          li.lastChild.textContent = why || '';
          if (cls === 'bad') broke++;
          if (!steps.querySelector('.now')) {
            steps.classList.remove('now');
            steps.firstChild.firstChild.textContent = `${count} ${count === 1 ? 'step' : 'steps'}${broke ? `, ${broke} failed` : ''}${told ? '' : `, ${Math.max(0.1, secs()).toFixed(secs() < 10 ? 1 : 0)} s`}`;
          }
        };
        return { done: why => close('ok', why), fail: why => close('bad', why), ms: () => performance.now() - t0 };
      },
      sources(list) {
        live();
        src = list;
        const old = out.querySelector('.a-sources'),
          box = el(
            'ol',
            { className: 'a-sources', 'aria-label': 'Sources' },
            ...list.map((x, i) =>
              el(
                'li',
                {},
                el(
                  'a',
                  {
                    ...goes(x.url),
                    onclick:
                      x.open &&
                      (e => {
                        e.preventDefault();
                        x.open();
                      }),
                  },
                  el('b', { textContent: i + 1 }),
                  el('span', { textContent: x.title }),
                  x.note ? el('small', { textContent: x.note }) : null,
                ),
              ),
            ),
          );
        old ? old.replaceWith(box) : (out.box = box);
        if (body) paint();
      },
      show(node) {
        live();
        idle();
        flush();
        out.append(node);
        end();
      },
      ask: ({ question, options, many = false }) =>
        hold(done => {
          const name = `ask-${Math.random().toString(36).slice(2)}`,
            f = el(
              'form',
              {
                className: 'a-ask',
                onsubmit: e => {
                  e.preventDefault();
                  const got = [...new FormData(f).getAll(name)];
                  if (!got.length) {
                    f.querySelector('input').focus();
                    return;
                  }
                  f.replaceWith(
                    el('p', { className: 'a-chose' }, `${question} `, el('strong', { textContent: got.join(', ') })),
                  );
                  text.focus();
                  done(many ? got : got[0]);
                },
              },
              el(
                'fieldset',
                {},
                el('legend', { textContent: question }),
                ...options.map((o, i) =>
                  el(
                    'label',
                    { className: 'a-choice' },
                    el('input', {
                      type: many ? 'checkbox' : 'radio',
                      name,
                      value: o.label || o,
                      defaultChecked: !many && !i,
                    }),
                    el(
                      'span',
                      {},
                      o.label || o,
                      o.hint ? el('small', { className: 'a-muted', textContent: o.hint }) : null,
                    ),
                  ),
                ),
              ),
              el('button', { type: 'submit', className: 'a-btn', textContent: 'Continue' }),
            );
          announce(`Question: ${question}`);
          return f;
        }),
      allow: ({ title, detail, yes = 'Allow', no = 'Not now' }) =>
        hold(done => {
          const pick = v => {
              box.replaceWith(
                el('p', { className: 'a-chose' }, `${title} `, el('strong', { textContent: v ? yes : no })),
              );
              text.focus();
              done(v);
            },
            box = el(
              'section',
              { className: 'a-allow', 'aria-label': 'Permission needed' },
              el('strong', { textContent: title }),
              detail instanceof Node ? detail : detail ? el('p', { textContent: detail }) : null,
              el(
                'div',
                {},
                el('button', {
                  type: 'button',
                  className: 'a-btn primary u-press',
                  textContent: yes,
                  onclick: () => pick(true),
                }),
                el('button', {
                  type: 'button',
                  className: 'a-btn u-press',
                  textContent: no,
                  onclick: () => pick(false),
                }),
              ),
            );
          announce(`Permission needed: ${title}`);
          return box;
        }),
    };
    const again = () => {
      if (run) return;
      history.splice(from.turn + 1);
      while (from.nextSibling) from.nextSibling.remove();
      answer(from);
    };
    try {
      if (told) await told(reply);
      else
        await onSend({
          text: from.words,
          files: from.held,
          model: using?.value ?? using?.label,
          history: history.slice(),
          signal: stop.signal,
          reply,
        });
      if (stop.signal.aborted) throw stopped();
      if (!told) announce('Answer ready');
    } catch (e) {
      out.querySelectorAll('.now').forEach(x => x.classList.remove('now'));
      if (stop.signal.aborted) out.append(el('p', { className: 'a-stopped', textContent: 'Stopped' }));
      else {
        out.append(
          el(
            'div',
            { className: 'a-failed', role: 'alert' },
            el('p', { textContent: e?.message || 'The connection was lost. Your message is safe.' }),
            el('button', { type: 'button', className: 'a-btn', textContent: 'Try again', onclick: again }),
          ),
        );
      }
    }
    clearInterval(clock);
    idle();
    flush();
    if (out.box) {
      const last = [...out.querySelectorAll('.a-rich')].at(-1);
      last ? last.after(out.box) : out.append(out.box);
    }
    history.push({ role: 'assistant', text: reply.all });
    if (reply.all)
      out.append(
        el(
          'div',
          { className: 'acts' },
          act('copy', 'Copy the answer', async e => {
            const b = e.currentTarget;
            try {
              await navigator.clipboard.writeText(reply.all);
              announce('Copied');
              b.classList.add('did');
              setTimeout(() => b.classList.remove('did'), 1400);
            } catch {
              announce('Could not copy');
            }
          }),
          act('again', 'Answer again', again),
        ),
      );
    run = null;
    waiting = false;
    ready();
    end();
    if (next != null) {
      const words = next;
      next = null;
      send(words);
    }
  }
  const send = (words = text.value.trim()) => {
    if (run && waiting && words) {
      next = words;
      text.value = '';
      fit();
      run.abort();
      return;
    }
    if (run || (!words && !files.length)) return;
    const late = files.find(f => !f.ok);
    if (late) return complain(`${late.file.name} has not finished uploading.`);
    complain('');
    root.classList.remove('empty');
    inner.querySelector('.a-hello')?.remove();
    if (change) {
      history.splice(change.turn);
      while (change.nextSibling) change.nextSibling.remove();
      change.remove();
      change = null;
      editing.hidden = true;
    }
    const m = mine(
      words,
      files.map(f => Object.assign(f.file, { result: f.result })),
    );
    m.turn = history.length;
    history.push({ role: 'user', text: words });
    inner.append(m);
    files = [];
    chips.replaceChildren();
    chips.hidden = true;
    text.value = '';
    fit();
    return answer(m);
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (run && !(waiting && text.value.trim())) {
      run.abort();
      text.focus();
    } else send();
  });
  text.addEventListener('input', fit);
  text.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer: coarse)').matches) {
      e.preventDefault();
      if (!run || waiting) send();
    }
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && run && !e.defaultPrevented) {
      e.preventDefault();
      run.abort();
      text.focus();
    }
  });
  if (past.length)
    (async () => {
      let from;
      for (const p of past) {
        if (p.text != null) {
          from = mine(p.text, []);
          from.turn = history.length;
          history.push({ role: 'user', text: p.text });
          inner.append(from);
        } else await answer(from, p.answer);
      }
      if (from) pin(from);
    })();
  else if (intro || suggestions.length) {
    root.classList.add('empty');
    inner.append(
      el(
        'div',
        { className: 'a-hello' },
        intro ? el('h2', { textContent: intro }) : null,
        el(
          'ul',
          {},
          ...suggestions.map(q =>
            el(
              'li',
              {},
              el(
                'button',
                { type: 'button', className: 'u-press', onclick: () => {
                  send(q.text || q.label || q);
                  if (!matchMedia('(pointer: coarse)').matches) text.focus(); // the button is gone now
                } },
                el('span', { textContent: q.label || q }),
                q.hint ? el('small', { textContent: q.hint }) : null,
              ),
            ),
          ),
        ),
      ),
    );
  }
  if (key)
    try {
      text.value = sessionStorage.getItem(key) || '';
    } catch {}
  fit();
  requestAnimationFrame(fit);
  return {
    send,
    stop: () => run?.abort(),
    focus: () => text.focus(),
    get busy() {
      return !!run;
    },
    history,
  };
}
