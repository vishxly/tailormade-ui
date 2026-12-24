#!/usr/bin/env node
// Makes one colour set for light and dark from a brand colour or a hue, with contrast worked out rather than guessed. No dependencies.
//   node palette.mjs "#b4532a" [--tint 0-3] [--shadcn] [--check]      or a hue: node palette.mjs 155
//   node palette.mjs "#5b1a3a" --like ref/reference.json      the colours of a measured page (match.mjs) in your hue: every light and dark stays where it was
//   node palette.mjs --series "#1d5fa8,#d9762b,#b04a8f" [--on "#ffffff"]      chart colours in their order: can red-blind and green-blind readers tell neighbours apart?
// Prints the tokens app.css uses, or with --shadcn the ones a shadcn/ui project keeps in globals.css (paste over :root and .dark). --tint: how much of the brand hue the greys carry (0 none, 1 usual, 3 strong).
const args = process.argv.slice(2);
if (args.includes('--series')) series();
const ti = args.indexOf('--tint'),
  tint = ti < 0 ? 1 : Number(args[ti + 1]) || 0,
  given = args.find((a, i) => /^#?[0-9a-f]{6}$|^\d{1,3}$/i.test(a) && (ti < 0 || i !== ti + 1)); // the hue or colour, not the number after --tint
if (!given) {
  console.error(
    'Usage: node palette.mjs "#b4532a" | <hue 0-360> [--tint 0-3] [--shadcn] [--like ref/reference.json] [--check]',
  );
  process.exit(2);
}

// Seen by a red-blind and a green-blind reader (Machado, Oliveira, Fernandes 2009), distance in OKLab x 100
function series() {
  const at = n => args[args.indexOf(n) + 1] || '',
    list = at('--series').match(/#[0-9a-f]{6}\b/gi) || [],
    on = args.includes('--on') ? at('--on') : '#ffffff';
  if (list.length < 2 || !/^#[0-9a-f]{6}$/i.test(on)) {
    console.error('Usage: node palette.mjs --series "#1d5fa8,#d9762b,#b04a8f" [--on "#ffffff"]   two or more colours, six digits each');
    process.exit(2);
  }
  const lin = h => h.match(/[0-9a-f]{2}/gi).map(x => ((x = parseInt(x, 16) / 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)),
    lab = ([r, g, b]) => {
      const [l, m, s] = [
        0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
        0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
        0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
      ].map(Math.cbrt);
      return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
      ];
    },
    eyes = {
      everyone: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
      'red-blind': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
      'green-blind': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
    },
    seen = (h, m) => lab(m.map(r => Math.min(1, Math.max(0, r.reduce((n, k, i) => n + k * lin(h)[i], 0))))),
    light = h => lin(h).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0),
    bad = [];
  for (const h of list) {
    const [a, b] = [light(h), light(on)].sort((x, y) => y - x),
      r = (a + 0.05) / (b + 0.05);
    if (r < 3) bad.push(`${h} has ${r.toFixed(1)}:1 on ${on}, needs 3:1`);
  }
  for (let i = 1; i < list.length; i++)
    for (const [who, m] of Object.entries(eyes)) {
      const d = 100 * Math.hypot(...seen(list[i], m).map((v, k) => v - seen(list[i - 1], m)[k])),
        need = who === 'everyone' ? 15 : 8;
      if (d < need) bad.push(`${list[i - 1]} and ${list[i]} look alike to ${who} readers: ${d.toFixed(1)}, needs ${need}`);
    }
  console.log(bad.length ? bad.map(b => 'FAIL  ' + b).join('\n') : `PASS  ${list.length} chart colours, neighbours apart for all readers, 3:1 on ${on}`);
  process.exit(bad.length ? 1 : 0);
}
const toLin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  toByte = v => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
function toLch(hex) {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(x => toLin(parseInt(x, 16)));
  const [l, m, s] = [
    0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
  ].map(Math.cbrt);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function toLinear(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180),
    b = C * Math.sin((H * Math.PI) / 180),
    [l, m, s] = [
      L + 0.3963377774 * a + 0.2158037573 * b,
      L - 0.1055613458 * a - 0.0638541728 * b,
      L - 0.0894841775 * a - 1.291485548 * b,
    ].map(v => v ** 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const colour = (L, C, H) => {
  let rgb;
  for (let c = C; ; c -= 0.004) {
    rgb = toLinear(L, Math.max(0, c), H);
    if (c <= 0 || rgb.every(v => v > -0.0005 && v < 1.0005)) break;
  }
  return (
    '#' +
    rgb
      .map(v =>
        toByte(Math.min(1, Math.max(0, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}; // too vivid for a screen: less colour, same lightness
const lum = hex => {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(x => toLin(parseInt(x, 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
// the lightness nearest to `L` that reaches `need` against every ground, walking away from the grounds
const reach = (L, C, H, grounds, need, dir) => {
  for (let l = L; l > 0 && l < 1; l += dir * 0.005) {
    const c = colour(l, C, H);
    if (grounds.every(g => ratio(c, g) >= need)) return c;
  }
  return dir > 0 ? '#ffffff' : '#000000';
};

const odd = args.find(a => a.startsWith('--') && !['tint', 'shadcn', 'check', 'like'].includes(a.slice(2)));
if (odd) {
  console.error(`There is no option ${odd}. There are: --tint, --shadcn, --check, --like, --series`);
  process.exit(2);
}
const li = args.indexOf('--like');
if (li >= 0) {
  // same lightness, same step from colour to colour, another hue
  const { readFileSync, existsSync } = await import('node:fs');
  if (!args[li + 1] || !existsSync(args[li + 1])) {
    console.error(
      `No such file: ${args[li + 1] || '(none given)'}. Measure the page first: node match.mjs measure <url> --out ref`,
    );
    process.exit(2);
  }
  const all = JSON.parse(readFileSync(args[li + 1], 'utf8')),
    m = all[1440] || Object.values(all)[0],
    mine = /^\d{1,3}$/.test(given) ? [0.5, 0.14, +given % 360] : toLch(given),
    seen = new Map(),
    add = (c, n) => {
      if (/^#[0-9a-f]{6}/.test(c || '')) seen.set(c.slice(0, 7), (seen.get(c.slice(0, 7)) || 0) + n);
    };
  for (const [, a, , b] of m.ground || []) {
    add(a, 6);
    add(b, 6);
  }
  for (const t of m.items) {
    add(t.colour, 1);
    add(t.fill, 2);
    for (const c of (t.art || '').match(/#[0-9a-f]{6}/g) || []) add(c, 1);
  }
  let x = 0,
    y = 0,
    sum = 0,
    weight = 0;
  for (const [c, n] of seen) {
    const [, C, h] = toLch(c);
    if (C < 0.03) continue;
    x += Math.cos((h * Math.PI) / 180) * C * n;
    y += Math.sin((h * Math.PI) / 180) * C * n;
    sum += C * n;
    weight += n;
  }
  if (!weight) {
    console.log('The reference has no colour to turn: use your own accent and keep its greys.');
    process.exit(0);
  }
  const main = (Math.atan2(y, x) * 180) / Math.PI,
    power = Math.min(1.25, Math.max(0.35, mine[1] / (sum / weight))),
    turn = c => {
      const [l, C, h] = toLch(c),
        away = ((h - main + 540) % 360) - 180;
      return colour(l, C * power, (mine[2] + (Math.abs(away) > 60 ? away : away * 0.5) + 360) % 360);
    };
  console.log(
    `/* ${args[li + 1]} in the hue of ${given}. Lightness is kept, so what could be read still can. Check the text all the same */`,
  );
  if (m.ground)
    console.log(
      '\nThe ground, from top to bottom (y: left edge | right edge):\n' +
        m.ground.map(([at, a, , b]) => `  ${at}: ${turn(a)} | ${turn(b)}`).join('\n') +
        `\n\n  linear-gradient(in oklab, ${m.ground.map(([at, a]) => `${turn(a)} ${Math.round((at / m.ground.at(-1)[0]) * 100)}%`).join(', ')})`,
    );
  console.log(
    '\nThe parts (theirs: yours):\n' +
      [...seen]
        .filter(([c]) => toLch(c)[1] >= 0.015)
        .sort((a, b) => toLch(a[0])[0] - toLch(b[0])[0])
        .slice(0, 40)
        .map(([c]) => `  ${c}: ${turn(c)}`)
        .join('\n'),
  );
  process.exit(0);
}
const [L0, C0, H] = /^\d{1,3}$/.test(given) ? [0.5, 0.12, +given % 360] : toLch(given),
  grey = Math.min(C0, 0.02) * 0.45 * tint,
  set = {};
for (const dark of [false, true]) {
  const n = (l, k = 1) => colour(l, grey * k, H),
    dir = dark ? 1 : -1,
    t = {};
  [t.bg, t.surface, t.raised, t.soft, t.border] = dark
    ? [n(0.17), n(0.205), n(0.245), n(0.27), n(0.32)]
    : [n(0.965), n(0.995, 0.3), '#ffffff', n(0.94), n(0.91)];
  const grounds = [t.bg, t.surface, t.raised, t.soft];
  t.text = reach(dark ? 0.93 : 0.24, grey * 1.5, H, grounds, 10, dir);
  t.muted = reach(dark ? 0.66 : 0.52, grey * 2, H, grounds, 4.6, dir);
  t.control = reach(dark ? 0.5 : 0.66, grey * 2, H, [t.surface, t.raised], 3.1, dir);
  t.tint = colour(dark ? 0.285 : 0.95, Math.min(C0, 0.16) * (dark ? 0.3 : 0.16), H);
  t.accent = reach(
    dark ? Math.max(L0, 0.72) : Math.min(L0, 0.56),
    dark ? Math.min(C0, 0.14) : C0,
    H,
    [...grounds, t.tint],
    4.6,
    dir,
  );
  t['on-accent'] =
    ratio('#ffffff', t.accent) >= 4.6 ? '#ffffff' : reach(0.24, Math.min(C0, 0.05), H, [t.accent], 4.6, -1);
  for (const [k, h, c] of [
    ['danger', 27, 0.19],
    ['warn', 70, 0.13],
    ['ok', 150, 0.13],
  ])
    t[k] = reach(dark ? 0.72 : 0.55, c, h, grounds, 4.6, dir);
  t['danger-bg'] = colour(dark ? 0.25 : 0.955, 0.035, 27);
  for (const [k, v] of Object.entries(t)) (set[k] ??= [])[+dark] = v;
}
const CHART = [
  ['#1d5fa8', '#4f95e0'],
  ['#d2701f', '#d9772f'],
  ['#b04a8f', '#cc6bab'],
  ['#ab8607', '#b89a20'],
  ['#23896b', '#1f9a8a'],
]; // the same checked series as app.css
if (args.includes('--shadcn')) {
  const names = {
    background: 'surface',
    foreground: 'text',
    card: 'raised',
    'card-foreground': 'text',
    popover: 'raised',
    'popover-foreground': 'text',
    primary: 'accent',
    'primary-foreground': 'on-accent',
    secondary: 'soft',
    'secondary-foreground': 'text',
    muted: 'soft',
    'muted-foreground': 'muted',
    accent: 'tint',
    'accent-foreground': 'text',
    destructive: 'danger',
    border: 'border',
    input: 'control',
    ring: 'accent',
    sidebar: 'bg',
    'sidebar-foreground': 'muted',
    'sidebar-primary': 'accent',
    'sidebar-primary-foreground': 'on-accent',
    'sidebar-accent': 'soft',
    'sidebar-accent-foreground': 'text',
    'sidebar-border': 'border',
    'sidebar-ring': 'accent',
  };
  console.log(
    `/* from ${given}, for shadcn/ui. Text and status 4.6:1 or more, input borders 3.1:1 (the default ones are too pale to see) */\n` +
      [':root', '.dark']
        .map(
          (s, d) =>
            `${s} {\n${d ? '' : '  --radius: 0.5rem;\n'}${[...Object.entries(names).map(([k, v]) => [k, set[v][d]]), ...CHART.map((c, i) => [`chart-${i + 1}`, c[d]])].map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n}`,
        )
        .join('\n'),
  );
} else
  console.log(
    `/* from ${given}. Contrast: text 10:1, muted, accent and status 4.6:1, control borders 3.1:1, on every ground, in both themes */\n:root {\n  color-scheme: light dark;\n${Object.entries(
      set,
    )
      .map(([k, [a, b]]) => `  --${k}: light-dark(${a}, ${b});`)
      .join('\n')}\n}`,
  );
const near = [27, 70, 150]
  .map((h, i) => [Math.abs(((H - h + 540) % 360) - 180), ['danger', 'warn', 'ok'][i]])
  .filter(([d]) => d < 18 && C0 > 0.06); // an accent that looks like a status
if (near.length)
  console.error(
    `Note: this accent is close to the "${near[0][1]}" colour. Give status an icon or a word, or let buttons use --text instead.`,
  );
if (args.includes('--check')) {
  // proves the promise above
  let bad = 0;
  const need = (k, on, min) =>
      [0, 1].forEach(d =>
        on.forEach(g => {
          const r = ratio(set[k][d], set[g][d]);
          if (r < min) {
            bad++;
            console.error(`${d ? 'dark' : 'light'} ${k} on ${g}: ${r.toFixed(2)}, needs ${min}`);
          }
        }),
      ),
    all = ['bg', 'surface', 'raised', 'soft'];
  need('text', all, 7);
  for (const k of ['muted', 'danger', 'warn', 'ok']) need(k, all, 4.5);
  need('accent', [...all, 'tint'], 4.5);
  need('on-accent', ['accent'], 4.5);
  need('control', ['surface', 'raised'], 3);
  process.exit(bad ? 1 : 0);
}
