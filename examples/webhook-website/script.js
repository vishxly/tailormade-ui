const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const SCALE = $('.upper').innerHTML; // the engraving, reused on every smaller rule
const icon = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;

/* 1. The rule. On a wide screen the glass moves; on a narrow one the rule slides under it. */
{
  const X = [0, 52, 120, 206, 310, 430, 572.8, 715.6, 858.4, 1001.2, 1144];
  const T = [
    ['Monday 14:02:10', '503 Service Unavailable', '84 ms', 'The endpoint was down. Next try in 5 seconds.'],
    ['Monday 14:02:15', '503 Service Unavailable', '79 ms', 'Still down. Next try in 1 minute.'],
    ['Monday 14:03:15', '503 Service Unavailable', '91 ms', 'Still down. Next try in 10 minutes.'],
    ['Monday 14:13:15', '502 Bad Gateway', '1,204 ms', 'Still down. Next try in 1 hour.'],
    ['Monday 15:13:15', '500 Server Error', '88 ms', 'It answered, with an error. Next try in 6 hours.'],
    ['Monday 21:13:15', '503 Service Unavailable', '76 ms', 'Down again. Next try in 12 hours.'],
    ['Tuesday 09:13:15', '200 OK', '131 ms', 'Delivered. The other tries were not needed.'],
    ['Tuesday 21:13:15'],
    ['Wednesday 09:13:15'],
    ['Wednesday 21:13:15'],
    ['Thursday 09:13:15'],
  ];
  const bench = $('#bench'),
    view = $('#view'),
    rule = $('#rule'),
    glass = $('#glass'),
    marks = $$('#marks li');
  const slides = matchMedia('(max-width: 1271px)');
  const code = $('#rCode');
  let now = 6,
    timer;
  const nearest = x => X.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(X[b] - x) ? i : b), 0);
  const read = i => {
    now = i;
    const [when, status = 'Not sent', ms = 'None', say = 'Kept in reserve. It was delivered on attempt 7.'] = T[i];
    $('#gNo').textContent = `Attempt ${i + 1}`;
    $('#rWhen').textContent = when;
    code.textContent = status;
    code.className = i === 6 ? 'ok' : i < 6 ? 'bad' : '';
    $('#rMs').textContent = ms;
    $('#rSay').textContent = say;
    glass.setAttribute('aria-valuenow', i + 1);
    glass.setAttribute('aria-valuetext', `Attempt ${i + 1}, ${when}, ${status}. ${say}`);
    marks.forEach((m, j) => m.classList.toggle('ahead', j > i));
  };
  const go = (i, jump) => {
    i = Math.max(0, Math.min(10, i));
    if (slides.matches) view.scrollTo({ left: X[i], behavior: jump || calm ? 'instant' : 'smooth' });
    else glass.style.setProperty('--gx', X[i]);
    read(i);
  };
  const halt = () => {
    clearInterval(timer);
    bench.classList.remove('playing');
  };

  let grab = null;
  const drag = e => {
    const x = Math.max(0, Math.min(X[10], e.clientX - rule.getBoundingClientRect().left - 20 - grab));
    glass.style.setProperty('--gx', x);
    const i = nearest(x);
    if (i !== now) read(i);
  };
  glass.addEventListener('pointerdown', e => {
    if (e.button) return;
    halt();
    const g = glass.getBoundingClientRect();
    grab = e.clientX - (g.left + g.width / 2);
    glass.setPointerCapture(e.pointerId);
    glass.classList.add('held');
  });
  glass.addEventListener('pointermove', e => {
    if (grab !== null) drag(e);
  });
  const drop = () => {
    if (grab === null) return;
    grab = null;
    glass.classList.remove('held');
    go(now);
  };
  glass.addEventListener('pointerup', drop);
  glass.addEventListener('pointercancel', drop);
  rule.addEventListener('click', e => {
    halt();
    go(nearest(e.clientX - rule.getBoundingClientRect().left - 20));
  });
  glass.addEventListener('keydown', e => {
    const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: 10 }[
      e.key
    ];
    if (to === undefined) return;
    e.preventDefault();
    halt();
    go(to);
  });
  view.addEventListener(
    'scroll',
    () => {
      if (slides.matches) {
        const i = nearest(view.scrollLeft);
        if (i !== now) read(i);
      }
    },
    { passive: true },
  );
  slides.addEventListener('change', () => {
    halt();
    go(now, true);
  });

  go(6, true);
  // Once: walk through the tries until one lands, then rest.
  if (!calm)
    new IntersectionObserver(
      ([e], io) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (slides.matches) {
          go(5, true);
          timer = setTimeout(() => go(6), 700);
          view.addEventListener('pointerdown', () => clearTimeout(timer), { once: true });
          return;
        }
        bench.classList.add('playing');
        go(0);
        timer = setInterval(() => {
          go(now + 1);
          if (now === 6) (setTimeout(halt, 260), clearInterval(timer));
        }, 230);
      },
      { threshold: 0.6 },
    ).observe(bench);
}

/* 2. One call, every endpoint that subscribed */
{
  const lanes = $$('#lanes > li');
  $$('.mini .scale').forEach(s => {
    s.innerHTML = SCALE;
    s.setAttribute('aria-hidden', 'true');
  });
  const X = [0, 52, 120, 206],
    word = ['on the first try', 'after 5 s, second try', 'after 1 min, third try', 'after 11 min, fourth try'];
  const tries = { 'order.paid': [1, 2, 4], 'order.refunded': [2, 1, 0], 'invoice.due': [0, 3, 0] }; // 0 = not subscribed
  const ids = { 'order.paid': 4821, 'order.refunded': 4790, 'invoice.due': 1187 };
  $('#pick').addEventListener('change', e => {
    const ev = e.target.value;
    $('#evName').textContent = `"${ev}"`;
    $('#evId').textContent = ids[ev];
    lanes.forEach((li, l) => {
      const n = tries[ev][l],
        say = li.querySelector('.say');
      li.classList.toggle('quiet', !n);
      say.className = n ? 'say ok' : 'say off';
      say.textContent = n ? `Delivered ${word[n - 1]}` : `Not subscribed, so nothing is sent`;
      li.querySelector('.mini ol').innerHTML = X.slice(0, n)
        .map((x, i) => `<li style="--x:${x};--i:${i}">${icon(i === n - 1 ? 'ok' : 'bad')}</li>`)
        .join('');
    });
  });
}

/* 3. The record */
{
  const ok = '{\n  "received": true\n}';
  const down = 'Service Unavailable';
  const body = (type, id, extra) =>
    `POST /hooks\ncontent-type: application/json\nsendwell-signature: v1,8fK2…\n\n{ "event": "${type}",\n  "id": ${id}, ${extra} }`;
  const D = [
    {
      id: 'msg_7Qd2',
      type: 'invoice.due',
      who: 'Customer 311',
      url: 'books.example.com/in',
      at: '10:41',
      req: body('invoice.due', 1187, '"amount": 420'),
      t: [
        ['10:41:07', 422, 'Unprocessable', 64, '{\n  "error": "unknown account 311"\n}'],
        ['10:41:12', 422, 'Unprocessable', 58, '{\n  "error": "unknown account 311"\n}'],
        ['10:42:12', 422, 'Unprocessable', 61, '{\n  "error": "unknown account 311"\n}'],
      ],
    },
    {
      id: 'msg_7Qb9',
      type: 'order.paid',
      who: 'Customer 204',
      url: 'stock.example.com/hooks',
      at: '10:38',
      req: body('order.paid', 4821, '"total": 129'),
      t: [['10:38:51', 200, 'OK', 96, ok]],
    },
    {
      id: 'msg_7Pz4',
      type: 'order.refunded',
      who: 'Customer 204',
      url: 'stock.example.com/hooks',
      at: '10:20',
      req: body('order.refunded', 4790, '"total": 35'),
      t: [
        ['10:20:33', 503, 'Service Unavailable', 80, down],
        ['10:20:38', 200, 'OK', 112, ok],
      ],
    },
    {
      id: 'msg_7Pk1',
      type: 'order.paid',
      who: 'Customer 118',
      url: 'chat.example.com/orders',
      at: '09:56',
      req: body('order.paid', 4817, '"total": 64'),
      t: [['09:56:02', 200, 'OK', 71, ok]],
    },
    {
      id: 'msg_7Ph6',
      type: 'invoice.due',
      who: 'Customer 087',
      url: 'books.example.com/in',
      at: '09:13',
      req: body('invoice.due', 1180, '"amount": 96'),
      t: [
        ['09:12:10', 502, 'Bad Gateway', 1204, 'Bad Gateway'],
        ['09:12:15', 502, 'Bad Gateway', 1190, 'Bad Gateway'],
        ['09:13:15', 200, 'OK', 131, ok],
      ],
    },
  ];
  const rows = $('#rows'),
    detail = $('#detail'),
    q = $('#q'),
    none = $('#none');
  let cur = D[0],
    n = 2,
    fresh = false;
  const good = d => d.t.some(a => a[1] < 300);
  const list = () => {
    const s = q.value.trim().toLowerCase();
    const hit = D.filter(d => [d.id, d.type, d.who, d.url].join(' ').toLowerCase().includes(s));
    rows.innerHTML = hit
      .map(
        d =>
          `<li><button type="button" data-id="${d.id}" aria-current="${d === cur}">${icon(good(d) ? 'ok' : 'bad')}<b>${d.type}</b><time>${d.at}</time><small>${d.who}. ${good(d) ? 'Delivered' : 'Still failing'}</small></button></li>`,
      )
      .join('');
    none.hidden = !!hit.length;
    none.textContent = `Nothing matches “${q.value.trim()}” in the last 30 days.`;
  };
  const show = () => {
    const a = cur.t[n];
    detail.innerHTML = `<header><div><h3>${cur.type} to ${cur.url}</h3><p>${cur.who}, ${cur.id}</p></div><button class="btn" type="button" id="again">Send again</button></header>
      <div class="tries" role="group" aria-label="Attempts"><div class="mini onrule"><div class="scale upper" aria-hidden="true">${SCALE}</div><div class="strip">${cur.t.map((t, i) => (t[5] ? '' : `<button type="button" data-n="${i}" style="--x:${[0, 52, 120, 206][i]}" aria-pressed="${i === n}" aria-label="Try ${i + 1}: ${t[1]}">${icon(t[1] < 300 ? 'ok' : 'bad')}<span>${t[1]}</span></button>`)).join('')}</div></div><div class="hand">${cur.t.map((t, i) => (t[5] ? `<button type="button" data-n="${i}" aria-pressed="${i === n}" class="${fresh && i === n ? 'fresh' : ''}">${icon('ok')}<span>${t[1]}</span><small>by hand</small></button>` : '')).join('')}</div></div>
      <dl class="facts"><div><dt>Sent</dt><dd>${a[0]}${a[5] ? ', by hand' : ''}</dd></div><div><dt>Status</dt><dd class="${a[1] < 300 ? 'ok' : 'bad'}">${a[1]} ${a[2]}</dd></div><div><dt>Time taken</dt><dd>${a[3].toLocaleString('en')} ms</dd></div></dl>
      <div class="both"><div><h4>Request</h4><pre tabindex="0" aria-label="Request"><code>${esc(cur.req)}</code></pre></div><div><h4>Response</h4><pre tabindex="0" aria-label="Response"><code>${esc(`${a[1]} ${a[2]}\ncontent-type: ${a[4][0] === '{' ? 'application/json' : 'text/plain'}\n\n${a[4]}`)}</code></pre></div></div>`;
    fresh = false;
  };
  q.addEventListener('input', list);
  rows.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    cur = D.find(d => d.id === b.dataset.id);
    n = cur.t.length - 1;
    rows.querySelectorAll('button').forEach(x => x.setAttribute('aria-current', x === b));
    show();
  });
  detail.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'again') {
      const hand = cur.t.findIndex(t => t[5]);
      if (cur.t.filter(t => t[5]).length > 2) cur.t.splice(hand, 1); // ponytail: example data, so the row stays short
      cur.t.push([new Date().toLocaleTimeString('en-GB'), 200, 'OK', 90 + Math.round(Math.random() * 40), ok, true]);
      n = cur.t.length - 1;
      fresh = true;
      show();
      list();
      $('#again').focus({ preventScroll: true });
    } else {
      n = +b.dataset.n;
      show();
      detail.querySelector(`[data-n="${n}"]`).focus({ preventScroll: true });
    }
  });
  list();
  show();
}

/* 4. Your customers' page */
{
  const band = $('#customers');
  const lum = h =>
    [1, 3, 5]
      .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
      .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const dye = c => {
    band.style.setProperty('--brand', c);
    band.style.setProperty('--on-brand', 1.05 / (lum(c) + 0.05) >= 4.5 ? '#fff' : '#1b1a14');
  };
  $('#dyes').addEventListener('input', e => {
    if (e.target.type === 'color')
      $$('#dyes [type=radio]').forEach(r => {
        r.checked = false;
      });
    dye(e.target.value);
  });

  const url = $('#newUrl'),
    err = $('#urlErr'),
    ends = $('#ends');
  const fault = msg => {
    err.hidden = !msg;
    err.textContent = msg;
    url.setAttribute('aria-invalid', !!msg);
    return msg;
  };
  const wrong = () => {
    try {
      const u = new URL(url.value.trim());
      if (u.protocol !== 'https:' || !u.hostname.includes('.')) throw 0;
    } catch {
      return 'Enter a full address that starts with https://';
    }
    return '';
  };
  url.addEventListener('input', () => {
    if (!err.hidden) fault(wrong());
  });
  $('#addForm').addEventListener('submit', e => {
    e.preventDefault();
    if (fault(wrong())) return url.focus();
    const ev = $$('#addForm [name=e]:checked').map(c => c.value);
    if (!ev.length) {
      err.hidden = false;
      err.textContent = 'Choose at least one event.';
      return;
    }
    const li = document.createElement('li');
    li.className = 'fresh';
    li.innerHTML = `<span><b>${esc(url.value.trim().replace(/^https:\/\//, ''))}</b><small>${ev.join(', ')}</small></span><em>${icon('idle')}No deliveries yet</em>`;
    ends.prepend(li);
    while (ends.children.length > 4) ends.lastElementChild.remove();
    url.value = 'https://';
    url.focus();
  });
}

/* 6. Docs */
{
  const L = [
    [
      'app.post("/hooks", (req, res) => {',
      '  const event = sendwell.verify(req, secret)',
      '  // event is real, use it\n  res.sendStatus(200)\n})',
    ],
    [
      '@app.post("/hooks")\ndef hooks():',
      '    event = sendwell.verify(request, secret)',
      '    # event is real, use it\n    return "", 200',
    ],
    [
      'func hooks(w http.ResponseWriter, r *http.Request) {',
      '  event, err := sendwell.Verify(r, secret)',
      '  if err != nil { w.WriteHeader(400); return }\n  // event is real, use it\n}',
    ],
    ['post "/hooks" do', '  event = Sendwell.verify(request, secret)', '  # event is real, use it\n  status 200\nend'],
    [
      '$app->post("/hooks", function ($req, $res) {',
      '  $event = Sendwell::verify($req, $secret);',
      '  // $event is real, use it\n  return $res->withStatus(200);\n});',
    ],
  ];
  const bar = $('#langs'),
    tabs = [...bar.children],
    panel = $('#lang');
  const pick = (i, focus) => {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', i === j);
      t.tabIndex = i === j ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    const [a, b, c] = L[i].map(esc);
    panel.innerHTML = `<code>${a}\n<mark>${b}</mark>\n${c}</code>`;
    place(i);
    if (focus) tabs[i].focus();
  };
  const place = i => {
    bar.style.setProperty('--tab-x', tabs[i].offsetLeft + 12 + 'px');
    bar.style.setProperty('--tab-w', (tabs[i].offsetWidth - 24) / 100);
  }; // the word, not its padding
  tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
  bar.addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement),
      to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 4 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick((to + 5) % 5, true);
  });
  new ResizeObserver(() => place(tabs.findIndex(t => t.tabIndex === 0))).observe(bar);
  pick(0);

  const label = $('#copy [data-label]');
  let t;
  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#cmd').textContent);
      label.textContent = 'Copied';
    } catch {
      label.textContent = 'Not copied';
    }
    clearTimeout(t);
    t = setTimeout(() => {
      label.textContent = 'Copy';
    }, 1500);
  });
}

/* 7. Price. Free to 10,000; then $29 with 100,000 included; then $0.20 per extra 1,000. */
const price = n => (n <= 1e4 ? 0 : 29 + Math.max(0, Math.ceil((n - 1e5) / 1000)) * 0.2);
console.assert(
  price(1e4) === 0 && price(11000) === 29 && price(1e5) === 29 && price(1e6) === 209,
  'price rule is wrong',
);
{
  const vol = $('#vol');
  const messages = v => {
    const raw = 10 ** (3 + v / 100),
      unit = Math.max(1000, 10 ** (Math.floor(Math.log10(raw)) - 1));
    return Math.round(raw / unit) * unit;
  };
  const draw = () => {
    const n = messages(+vol.value),
      p = price(n),
      money = '$' + p.toLocaleString('en', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 });
    $('#cost').textContent = money;
    $('#count').textContent = n.toLocaleString('en');
    vol.setAttribute('aria-valuetext', `${n.toLocaleString('en')} messages, ${money} a month`);
    $$('#plans > div').forEach(d => d.classList.toggle('on', d.dataset.plan === (p ? 'paid' : 'free')));
  };
  vol.addEventListener('input', draw);
  draw();
  vol.addEventListener('keydown', e => {
    // the amount is rounded, so one press goes to the next amount, not the next step
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    let v = +vol.value;
    const was = messages(v);
    do v += d;
    while (v > 0 && v < 400 && messages(v) === was);
    vol.value = v;
    draw();
  });
}

/* 8. Start. No sign-up address was supplied: send the form to it where marked. */
{
  const form = $('#join'),
    mail = $('#mail'),
    err = $('#mailErr'),
    btn = $('#joinBtn'),
    note = $('#mailNote'),
    done = $('#done');
  const talk = () => form.want.value === 'talk';
  const label = () => {
    btn.textContent = talk() ? 'Talk to us' : 'Start free';
    note.textContent = talk()
      ? 'We will ask what you run and where.'
      : '10,000 messages a month, free. $29 a month when you need more.';
  };
  form.addEventListener('change', label);
  $$('a[href="#start"]').forEach(a =>
    a.addEventListener('click', () => {
      form.want.value = 'talk' in a.dataset ? 'talk' : 'free';
      label();
      if (!form.hidden) setTimeout(() => mail.focus({ preventScroll: true }), calm ? 0 : 500);
    }),
  );
  const fault = () => {
    const bad = !mail.value.trim()
      ? 'Enter your work email.'
      : mail.validity.valid
        ? ''
        : 'That email does not look complete. Check the part after the @.';
    err.hidden = !bad;
    err.textContent = bad;
    mail.setAttribute('aria-invalid', !!bad);
    return bad;
  };
  mail.addEventListener('input', () => {
    if (!err.hidden) fault();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (fault()) return mail.focus();
    // Post { email, want } to the sign-up service here, then show this.
    done.innerHTML = `<h3>${icon('ok')}200 OK, on the first try</h3><p>We have <b>${esc(mail.value.trim())}</b>. ${talk() ? 'Next, we talk about running Sendwell on your servers.' : 'While you wait, get your machine ready with <code>sendwell listen 3000</code>.'}</p>`;
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
  });
}
