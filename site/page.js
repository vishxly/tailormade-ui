// Live screens on the landing page. The skill's own scripts/check.js runs inside each booking page, and its findings are drawn on it in chalk.
const $ = id => document.getElementById(id),
  all = q => [...document.querySelectorAll(q)];

// The page may move to another account: on <name>.github.io the commands and links follow the address
const home = `${location.hostname.match(/^([\w-]+)\.github\.io$/)?.[1] || 'vishxly'}/tailormade-ui`;
$('cmd').textContent = $('cmd2').textContent = `npx skills add ${home} -g`;
for (const a of all('[data-repo], [data-repo-path]'))
  a.href = `https://github.com/${home}${a.dataset.repoPath ? '/' + a.dataset.repoPath : ''}`;

const press = (group, chosen) => {
  for (const b of group) b.setAttribute('aria-pressed', b === chosen);
};
const tell = text => {
  $('live').textContent = text;
};

for (const b of all('[data-copy]')) {
  const label = b.querySelector('code, span') || b,
    name = () => (label.id === 'cmd' ? $('cmd2').dataset.global || `npx skills add ${home} -g` : b.dataset.name);
  b.dataset.name = label.textContent;
  let back;
  b.addEventListener('click', async () => {
    const from = $(b.dataset.copy),
      text = label === from ? name() : from.textContent;
    let said = 'Copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      getSelection().selectAllChildren($('cmd2'));
      said = 'Press Ctrl C';
    } // no permission: select it instead
    b.style.minWidth = `${b.offsetWidth}px`;
    label.textContent = said;
    tell(said);
    clearTimeout(back);
    back = setTimeout(() => {
      label.textContent = name();
      b.style.minWidth = '';
      tell('');
    }, 1800);
  });
}
for (const b of all('[data-scope]'))
  b.addEventListener('click', () => {
    press(all('[data-scope]'), b);
    $('cmd2').textContent = `npx skills add ${home}${b.dataset.scope}`;
  });

// A page in a frame keeps its own width and is scaled to the room there is
const place = (frame, w = +(innerWidth < 760 && frame.dataset.small ? frame.dataset.small : frame.dataset.w)) => {
  const box = frame.parentElement,
    k = box.clientWidth / w;
  frame.style.cssText = `width:${w}px;height:${box.clientHeight / k}px;transform:scale(${k})`;
  return k;
};
const placeAll = () => all('.pane iframe').forEach(f => place(f));

// A loop as a hand draws it: it wavers, and its end runs past its start
const loop = (x, y, w, h, n) => {
  const at = (t, grow) => {
    const a = -2.2 + t * 6.9,
      r = 1 + grow * t + 0.02 * Math.sin(a * 2.3 + n);
    return [x + w / 2 + (w / 2) * r * Math.cos(a), y + h / 2 + (h / 2) * r * Math.sin(a)];
  };
  return (
    'M' +
    Array.from({ length: 37 }, (_, i) =>
      at(i / 36, 0.05)
        .map(v => v.toFixed(1))
        .join(' '),
    ).join('L')
  );
};
const bright = (e, w) => {
  // is the ground under this element dark?
  for (; e; e = e.parentElement) {
    const c = w.getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
    if (c && (c.length < 4 || +c[3] > 0.5)) return +c[0] * 0.3 + +c[1] * 0.6 + +c[2] * 0.1 > 140;
  }
  return true;
};
const SAY = {
  contrast: m => `${m.text.toFixed(2)} : 1, needs 4.5`,
  target: m => `${m.text} px, too small`,
  mouse: () => 'not for the keyboard',
  label: () => 'no name',
  name: () => 'no name',
  wide: m => `${m.text} px too wide`,
};

// The same findings in words, for the cloth beside the screen
const some = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : '');
const notes = (out, marks) => {
  const wide = marks.find(m => m.kind === 'wide'),
    list = [
      wide && `${wide.text} px wider than the screen`,
      some(out.contrast.count, 'text too pale to read', 'texts too pale to read'),
      some(out.targets.count, 'button too small to hit', 'buttons too small to hit'),
      some(out.mouse.count, 'control only a mouse can reach', 'controls only a mouse can reach'),
      some(out.labels.count + out.names.count, 'field with no name', 'fields with no name'),
      some(out.page.count - (wide ? 1 : 0), 'fault in the page itself', 'faults in the page itself'),
    ].filter(Boolean);
  return list.length ? list : ['Nothing to mark. It fits.'];
};

let source;
async function measure(frame, scale) {
  const w = frame.contentWindow,
    d = w?.document;
  if (!d?.body || !d.querySelector('#rows *')) return null;
  source ??= await (await fetch('scripts/check.js')).text();
  d.querySelector('.chalk')?.remove();
  w.checkMarks = [];
  const out = w.eval(source),
    n = ['contrast', 'targets', 'names', 'labels', 'mouse', 'overlap', 'page'].reduce((s, k) => s + out[k].count, 0);
  chalk(w, d, w.checkMarks, scale);
  return { n, text: `${n} ${n === 1 ? 'fault' : 'faults'}`, notes: notes(out, w.checkMarks) };
}

function chalk(w, d, marks, scale) {
  // Faults of neighbours get one loop round all of them
  const groups = new Map(),
    sx = w.scrollX,
    sy = w.scrollY;
  for (const m of marks) {
    if (marks.some(o => o !== m && o.kind === m.kind && o.e !== m.e && m.e.contains(o.e)) && m.kind !== 'wide')
      continue; // the inner one says it better
    if (m.kind === 'wide') {
      groups.set('wide', { wide: m });
      continue;
    }
    const cell = m.e.closest('td'),
      key = cell ? 'column' + cell.cellIndex : m.e.parentElement,
      g = groups.get(key) || { e: m.e, x: 1e9, y: 1e9, r: 0, b: 0, say: new Map() },
      box = m.e.getBoundingClientRect();
    Object.assign(g, {
      x: Math.min(g.x, box.left + sx),
      y: Math.min(g.y, box.top + sy),
      r: Math.max(g.r, box.right + sx),
      b: Math.max(g.b, box.bottom + sy),
    });
    if (!g.say.has(m.kind)) g.say.set(m.kind, SAY[m.kind](m));
    groups.set(key, g);
  }
  const vw = d.documentElement.clientWidth,
    spoken = vw >= 700 && scale > 0.6,
    line = 1.6 / scale,
    big = Math.max(13, 12.5 / scale),
    parts = [];
  let i = 0;
  for (const g of groups.values()) {
    const late = `style="--i:${i++}"`;
    if (g.wide) {
      const y = w.innerHeight - 90;
      parts.push(
        `<g ${late}><path pathLength="1" d="M${vw - 4} 60V${d.documentElement.scrollHeight - 20}"/><path pathLength="1" d="M${vw - 60} ${y + 8}h46m-12 -8l12 8l-12 8"/>${spoken ? `<text x="${vw - 66}" y="${y + 8 + big / 3}" text-anchor="end">${SAY.wide(g.wide)}</text>` : ''}</g>`,
      );
      continue;
    }
    if (g.x > vw) continue;
    const pad = 5,
      x = g.x - pad,
      y = g.y - pad,
      W = Math.min(g.r, vw - 6) - g.x + pad * 2,
      H = g.b - g.y + pad * 2,
      words = [...g.say.values()].join(', '),
      long = words.length * big * 0.53,
      right = x + W + 10 + long < vw;
    const [tx, ty] = right
      ? [x + W + 10, y + H / 2 + big / 3]
      : [Math.max(6, Math.min(x, vw - long - 6)), y + H + big + 1];
    parts.push(
      `<g ${late} class="${bright(g.e, w) ? '' : 'white'}"><path pathLength="1" d="${loop(x, y, W, H, i)}"/>${spoken ? `<text x="${tx.toFixed(0)}" y="${ty.toFixed(0)}">${words}</text>` : ''}</g>`,
    );
  }
  const holder = d.createElement('div');
  holder.className = 'chalk';
  holder.innerHTML = `<style>.chalk{position:absolute;left:0;top:0;width:${vw}px;height:${d.documentElement.scrollHeight}px;overflow:hidden;pointer-events:none;z-index:9}.chalk svg{width:100%;height:100%;filter:url(#grain)}.chalk path{fill:none;stroke:#c8281e;stroke-width:${line * 1.5};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;animation:draw .5s calc(var(--i)*90ms) both ease-out}.chalk text{fill:#b3170e;font:700 ${big}px 'Hanken Grotesk',sans-serif;paint-order:stroke;stroke:#fff;stroke-width:${big * 0.3}px;stroke-linejoin:round;animation:come .2s calc(var(--i)*90ms + .3s) both}.chalk .white path{stroke:#fff}.chalk .white text{fill:#fff;stroke:#0f7a68}@keyframes draw{from{stroke-dashoffset:1}}@keyframes come{from{opacity:0}}@media(prefers-reduced-motion:reduce){.chalk *{animation:none!important}}</style><svg aria-hidden="true"><filter id="grain" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${(1.6 / scale).toFixed(1)}"/></filter>${parts.join('')}</svg>`;
  d.body.append(holder);
}

// The first screen: the same page on a desktop and on a phone, before and after
const pair = [
  [$('desk'), $('deskfound')],
  [$('hand'), $('handfound')],
];
for (const [frame, out] of pair)
  frame.addEventListener('load', () =>
    setTimeout(async () => {
      const r = await measure(frame, place(frame));
      if (r) out.textContent = r.n ? r.text : 'No faults';
    }, 80),
  );
for (const b of all('[data-which]'))
  b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    press(all('[data-which]'), b);
    for (const [frame] of pair) frame.src = `site/fitting/${b.dataset.which}/bookings.html`;
    tell(b.dataset.which === 'after' ? 'After the fitting: no faults left, and nothing has moved' : 'As it came in');
  });

// The tape
const cloth = $('cloth'),
  range = $('width'),
  table = $('table'),
  MAX = 1100;
let scale = 1,
  timer,
  drawn;
const size = () => {
  const room = table.clientWidth,
    wide = room > 560,
    w = +range.value,
    px = room / MAX;
  scale = wide ? px : Math.min(1, room / w); // on a phone the page fills the width, and the tape only says how wide it is
  const h = wide ? table.clientHeight - 52 : 330;
  $('screen').style.cssText = `width:${w * scale}px;height:${h}px`;
  cloth.style.cssText = `width:${w}px;height:${h / scale}px;transform:scale(${scale})`;
  table.style.setProperty('--end', `${w * px}px`);
  table.classList.toggle('room', wide && room - w * px > 290);
  range.style.left = `${320 * px - 26}px`;
  range.style.width = `${(MAX - 320) * px + 52}px`;
  if (drawn === room) return;
  drawn = room;
  let lines = '',
    words = '';
  for (let v = 10; v <= MAX; v += 10) {
    if (px * 10 < 5 && v % 50) continue;
    lines += `M${(v * px).toFixed(1)} 0V${v % 100 ? (v % 50 ? 8 : 14) : 21}`;
    if (v % (px * 100 < 44 ? 200 : 100) === 0 && v < MAX)
      words += `<text x="${(v * px - 5).toFixed(1)}" y="41" text-anchor="end">${v}</text>`;
  }
  $('ticks').setAttribute('viewBox', `0 0 ${room} 52`);
  $('ticks').innerHTML = `<path d="${lines}"/>${words}`;
};
const again = (ms = 160) => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const r = await measure(cloth, scale);
    if (!r) return;
    $('count').textContent = r.n;
    $('found').textContent = `${r.n === 1 ? 'fault' : 'faults'} at ${(+range.value).toLocaleString('en')} px`;
    $('notes').replaceChildren(...r.notes.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    if (document.activeElement === range) tell(`${r.text} at ${range.value} pixels`);
  }, ms);
};
cloth.addEventListener('load', () => again(80));
range.addEventListener('input', () => {
  size();
  again();
});

for (const b of all('[data-state]'))
  b.addEventListener('click', () => {
    press(all('[data-state]'), b);
    $('orders').src = $('openorders').href =
      `examples/app/orders.html${b.dataset.state ? '?state=' + b.dataset.state : ''}`;
  });

if (table.clientWidth <= 560) range.value = 390;
placeAll();
size();
let resized;
addEventListener('resize', () => {
  placeAll();
  size();
  clearTimeout(resized);
  resized = setTimeout(() => {
    again(0);
    for (const [frame] of pair) frame.dispatchEvent(new Event('load'));
  }, 200);
});
for (const [frame] of pair)
  if (frame.contentDocument?.readyState === 'complete' && frame.contentDocument.querySelector('#rows *'))
    frame.dispatchEvent(new Event('load'));
