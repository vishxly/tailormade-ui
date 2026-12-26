#!/usr/bin/env node
// Strict checks for app screens in a real browser. No dependencies. Needs Node 18 or newer (tested on 24) and Chrome, Edge or Chromium.
//   node app-check.mjs <page.html | http://localhost:3000/orders> [--root dir] [--states loading,empty,error | none] [--site] [--shots dir] [--json] [--before old.json]
// Improving a page that exists? Save its state first with --json > old.json, then check with --before old.json: only what is new counts.
// --site is for websites: no loading, empty or error state is asked for, and a 40-letter word that breaks fixed text is a warning, not a failure.
// Tests phone, tablet and desktop in light and dark: contrast, targets, labels, overflow, text over text, mouse-only controls,
// script errors, very long text, keyboard focus, windows and menus, sending forms, loading / empty / error states, reduced motion and page weight.
// Exits 1 if anything fails. It presses the buttons on the page once, with every request that could change data blocked.
// States: the page must show each state at ?state=loading, ?state=empty and ?state=error (or name others with --states).
// It runs only pages you give it, in a temporary browser profile, and sends nothing anywhere.
import { openBrowser } from './chrome.mjs';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2),
  opt = n => {
    const i = args.indexOf('--' + n);
    return i < 0 ? undefined : args[i + 1]?.startsWith('--') || args[i + 1] == null ? true : args[i + 1];
  };
const target = args.find(
  (a, i) => !a.startsWith('--') && !(args[i - 1]?.startsWith('--') && !['--json', '--site'].includes(args[i - 1])),
);
if (!target) {
  console.error(
    'Usage: node app-check.mjs <page.html | url> [--root dir] [--states a,b | none] [--site] [--shots dir] [--json] [--before old.json]',
  );
  process.exit(2);
}
const odd = args.find(
  a => a.startsWith('--') && !['root', 'states', 'site', 'shots', 'json', 'before'].includes(a.slice(2)),
);
if (odd) {
  console.error(`There is no option ${odd}. There are: --root, --states, --site, --shots, --json, --before`);
  process.exit(2);
}
const here = path.dirname(fileURLToPath(import.meta.url)),
  base = fs.readFileSync(path.join(here, 'check.js'), 'utf8'),
  wait = ms => new Promise(r => setTimeout(r, ms));
const site = args.includes('--site'),
  findings = new Map(),
  add = (level, rule, text, where) => {
    const k = `${level}|${rule}|${text}`;
    if (!findings.has(k)) findings.set(k, { level, rule, text, where: new Set() });
    findings.get(k).where.add(where);
  };

// A local page is served over http, so modules and fetch work
let url = target,
  server;
if (!/^https?:/.test(target)) {
  const given = path.resolve(target),
    file = fs.existsSync(given) && fs.statSync(given).isDirectory() ? path.join(given, 'index.html') : given,
    root = path.resolve(opt('root') || path.dirname(file)),
    type = {
      html: 'text/html',
      css: 'text/css',
      js: 'text/javascript',
      mjs: 'text/javascript',
      json: 'application/json',
      svg: 'image/svg+xml',
      png: 'image/png',
      jpg: 'image/jpeg',
      webp: 'image/webp',
      woff2: 'font/woff2',
    };
  if (!fs.existsSync(file)) {
    console.error('No such page: ' + file);
    process.exit(2);
  }
  if (path.relative(root, file).startsWith('..')) {
    console.error('--root must contain the page.');
    process.exit(2);
  }
  server = http.createServer((q, r) => {
    const f = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (f !== root && !f.startsWith(root + path.sep)) return r.writeHead(403).end();
    fs.readFile(f, (e, d) =>
      e
        ? r.writeHead(404).end()
        : r
            .writeHead(200, {
              'content-type': (type[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8',
            })
            .end(d),
    );
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/${path.relative(root, file).split(path.sep).map(encodeURIComponent).join('/')}`;
}

let code = 2,
  b;
try {
  b = await openBrowser('app-check');
  const { send, run } = b,
    on = { set: b.on };
  let at = '';
  let blocked = false;
  on.set(
    'Runtime.exceptionThrown',
    p =>
      blocked ||
      add(
        'FAIL',
        'script-error',
        (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0],
        at,
      ),
  );
  on.set('Runtime.consoleAPICalled', p => {
    if (p.type === 'error' && !blocked)
      add(
        'FAIL',
        'console-error',
        p.args
          .map(a => a.value ?? a.description ?? '')
          .join(' ')
          .slice(0, 160),
        at,
      );
  });
  on.set('Network.responseReceived', p => {
    if (p.response.status >= 400 && !/favicon/.test(p.response.url))
      add('FAIL', 'missing-file', `${p.response.status} ${p.response.url.slice(-80)}`, at);
  });
  on.set('Page.javascriptDialogOpening', () => send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}));
  for (const d of ['Page', 'Runtime', 'Network']) await send(d + '.enable');
  const size = async (w, h) => {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      await send('Emulation.setTouchEmulationEnabled', { enabled: w < 600 });
    },
    media = (scheme, motion = 'no-preference') =>
      send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: scheme },
          { name: 'prefers-reduced-motion', value: motion },
        ],
      });
  const visit = async (u, settle = 700) => {
    const loaded = new Promise(r => on.set('Page.loadEventFired', r));
    let nav = await send('Page.navigate', { url: u });
    if (/ABORTED/.test(nav.errorText)) {
      await wait(600); // the page before was still going somewhere
      nav = await send('Page.navigate', { url: u });
    }
    if (nav.errorText) throw new Error(`${u}: ${nav.errorText}`);
    if (!nav.loaderId) await send('Page.reload'); // only the part after # changed, which loads nothing
    await Promise.race([loaded, wait(15000)]);
    await wait(settle);
  };
  const withState = s => {
    const u = new URL(url);
    u.searchParams.set('state', s);
    return u.href;
  };
  const shot = async name => {
    const dir = opt('shots');
    if (typeof dir !== 'string') return;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, name + '.png'),
      Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'),
    );
  };
  // Words on a picture, a gradient or glass: take the words away, look at what is left behind them, and compare it with their colour, piece by piece
  const onPictures = async () => {
    const area = await run(`(async () => {
      for (const i of document.querySelectorAll('img[loading=lazy]')) i.loading = 'eager';
      await Promise.race([Promise.all([...document.images].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 4000))]);
      const px = getComputedStyle, cv = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const inSight = (e, b) => { // scrolled away inside a box, or past the edge of the page: nothing to see there
        if (b.left < -1 || b.right > document.documentElement.clientWidth + 1) return false;
        for (let p = e; p && p !== document.body; p = p.parentElement) {
          if (px(p).overflowX === 'visible' && px(p).overflowY === 'visible') continue;
          const o = p.getBoundingClientRect();
          if (b.left < o.left - 1 || b.right > o.right + 1 || b.top < o.top - 1 || b.bottom > o.bottom + 1) return false;
        }
        return true;
      };
      const covered = e => { // something else lies on it
        e.scrollIntoView({ block: 'center', behavior: 'instant' });
        const n = e.getBoundingClientRect();
        let over = false;
        for (const o of document.elementsFromPoint(n.left + n.width / 2, n.top + n.height / 2)) {
          if (o.contains(e) || e.contains(o)) break;
          if (rgba(px(o).backgroundColor)[3] > 0.9 || o.type === 'range') over = true;
        }
        scrollTo({ top: 0, behavior: 'instant' });
        return over;
      };
      window.wasAt = scrollY;
      scrollTo({ top: 0, behavior: 'instant' });
      window.onPic = [];
      for (const m of new Map((window.checkMarks || []).filter(m => m.kind === 'unknown').map(m => [m.e, m])).values()) {
        const s = px(m.e), c = rgba(s.color), size = parseFloat(s.fontSize);
        let clear = c[3];
        for (let p = m.e; p; p = p.parentElement) clear *= +px(p).opacity;
        if (clear < 0.95 || s.backgroundClip === 'text' || s.mixBlendMode !== 'normal' || [m.e, m.e.parentElement].some(x => x?.getAnimations?.().some(q => q.playState === 'running')) || covered(m.e)) continue; // see-through words: not this simple
        const boxes = [...m.e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).flatMap(n => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; })
          .filter(b => b.width > 2 && b.height > 2 && inSight(m.e, b)).map(b => [b.left + scrollX, b.top + scrollY, b.width, b.height]);
        if (boxes.length) window.onPic.push({ text: m.text, c, size, need: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5, shadow: s.textShadow !== 'none', boxes });
      }
      // words inside a drawing, on websites. Charts have layers of their own
      for (const t of ${site} ? document.querySelectorAll('svg text') : []) {
        const s = px(t), c = rgba(s.fill), r = t.getBoundingClientRect(), size = parseFloat(s.fontSize) * (t.getScreenCTM()?.a || 1);
        if (t.closest('[aria-hidden=true]') && size < 12) continue;
        if (!t.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || r.width < 3 || c[3] < 0.95 || size < 5 || t.querySelector('textPath') || !inSight(t, r)) continue;
        if (covered(t)) continue;
        window.onPic.push({ text: '<text> ' + t.textContent.trim().slice(0, 40), c, size, need: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5, shadow: s.paintOrder.startsWith('stroke') && s.stroke !== 'none', boxes: [[r.left + scrollX, r.top + scrollY, r.width, r.height]] });
      }
      if (!window.onPic.length) { scrollTo({ top: window.wasAt, behavior: 'instant' }); return null; }
      const top = Math.max(0, Math.min(...window.onPic.flatMap(p => p.boxes.map(b => b[1]))) - 4), end = Math.max(...window.onPic.flatMap(p => p.boxes.map(b => b[1] + b[3]))) + 4;
      const st = document.createElement('style'); st.id = 'no-words';
      st.textContent = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:none!important;animation-play-state:paused!important}svg text,svg text *{fill:transparent!important;stroke:transparent!important}';
      document.head.append(st);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { x: 0, y: Math.floor(top), width: document.documentElement.clientWidth, height: Math.min(9000, Math.ceil(end - top)), scale: 1 };
    })()`);
    if (!area) return new Set();
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92, captureBeyondViewport: true, clip: area });
    const seen = await run(`(async () => {
      document.getElementById('no-words')?.remove();
      scrollTo({ top: window.wasAt, behavior: 'instant' });
      const i = new Image(); i.src = 'data:image/jpeg;base64,${data}'; await i.decode();
      const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0);
      const lum = v => { const [r, g, b] = v.map(x => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return window.onPic.map(p => {
        const cells = [], w = Math.max(4, Math.round(p.size * 0.6)), own = lum(p.c.slice(0, 3));
        for (const [x, y, bw, bh] of p.boxes) for (let q = x; q < x + bw - 2; q += w) {
          const a = Math.round(q), b = Math.round(y - ${area.y} + bh * 0.15), cw = Math.min(w, i.width - a), ch = Math.round(bh * 0.7);
          if (a < 0 || b < 0 || cw < 2 || ch < 2 || b + ch > i.height) continue;
          const d = c.getImageData(a, b, cw, ch).data, m = [0, 0, 0];
          for (let k = 0; k < d.length; k += 4) for (let n = 0; n < 3; n++) m[n] += d[k + n];
          const under = lum(m.map(v => v / (d.length / 4)));
          cells.push((Math.max(own, under) + 0.05) / (Math.min(own, under) + 0.05));
        }
        cells.sort((a, b) => a - b);
        return { text: p.text, need: p.need, shadow: p.shadow || p.size > 120, worst: cells.length ? cells[Math.floor(cells.length * 0.1)] : null };
      });
    })()`);
    for (const p of seen) // with a shadow behind them, or as tall as a picture, words may still be easy to read: ask
      if (p.worst != null && p.worst < p.need - 0.1)
        add(p.shadow ? 'LOOK' : 'FAIL', 'contrast-on-picture', `Words on a picture or gradient: ${p.text}: ${p.worst.toFixed(1)} at the worst spot, needs ${p.need}. A calmer or darker ground there, or another place`, at);
    return new Set(seen.filter(p => p.worst != null).map(p => p.text));
  };
  const basics = async () => {
    await run('window.checkMarks = []; 0');
    const r = await run(base);
    const measured = await onPictures();
    r.unknown.first = r.unknown.first.filter(t => !measured.has(t)); // what was measured needs no eye
    const rule = {
        contrast: 'contrast',
        targets: 'target-size',
        names: 'missing-name',
        labels: 'missing-label',
        mouse: 'mouse-only',
        overlap: 'text-overlap',
        page: 'page',
        fit: 'text-fit',
        look: 'generic-look',
        craft: 'craft',
      },
      say = {
        unknown: 'Text over an image or see-through layer: ',
        mouse: 'Clickable, but the keyboard cannot reach it. Use a button or a link: ',
      };
    for (const [k, v] of Object.entries(r))
      for (const t of v.first)
        add(
          /unknown|fit|look|craft/.test(k) ? 'LOOK' : 'FAIL',
          /^Colour alone/.test(t) ? 'colour-only' : /^Empty area/.test(t) ? 'empty-area' : rule[k] || 'check-by-eye',
          (say[k] || '') + t,
          at,
        );
    return r;
  };

  // 1. Sizes and themes
  for (const [name, w, h] of [
    ['phone', 390, 844],
    ['tablet', 820, 1180],
    ['desktop', 1440, 900],
  ])
    for (const scheme of ['light', 'dark']) {
      at = `${name} ${scheme}`;
      await size(w, h);
      await media(scheme);
      await visit(url);
      await basics();
      await shot(`${name}-${scheme}`);
    }
  const dark = await run(
    `(() => { const s = getComputedStyle(document.documentElement).colorScheme; return /dark/.test(s); })()`,
  );
  if (!dark)
    add(
      'WARN',
      'dark-mode',
      'No dark theme declared with color-scheme. Fine if the product has only a light theme.',
      'all',
    );
  at = '320 wide';
  await size(320, 640);
  await media('light');
  await visit(url);
  for (const t of (await run(base)).page.first)
    if (/^Sideways/.test(t)) add('FAIL', 'reflow', `${t} (320 wide is the same as 400% zoom)`, at);
  // A phone on its side: nothing may cover most of what is left. Then lines, words and letters set wider, as readers may do (WCAG 1.4.12)
  at = 'phone on its side';
  await size(812, 375);
  await visit(url);
  for (const t of (await run(base)).page.first) if (/^Sideways/.test(t)) add('FAIL', 'reflow', t, at);
  const covered =
    await run(`(() => { scrollTo(0, 600); let h = 0; for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (/fixed|sticky/.test(s.position) && !e.matches('dialog,[popover]') && !e.parentElement.closest('[data-seen]') && s.pointerEvents !== 'none' && r.width > innerWidth * .6 && r.height > 8 && r.height < innerHeight * .95 && (r.top < 4 || r.bottom > innerHeight - 4) && r.bottom > 0 && r.top < innerHeight) { e.dataset.seen = 1; h += r.height; } }
    return h / innerHeight; })()`);
  if (covered > 0.4)
    add(
      'LOOK',
      'fit-height',
      `Fixed bars take ${Math.round(covered * 100)}% of the height. Let them scroll away when it is low`,
      at,
    );
  at = 'wider text';
  await size(390, 844);
  await visit(url);
  const before = new Set((await run(base)).overlap.first);
  await run(
    `document.head.append(Object.assign(document.createElement('style'), { textContent: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }' }))`,
  );
  await wait(200);
  const wider = await run(base);
  for (const t of wider.overlap.first)
    if (!before.has(t)) add('LOOK', 'text-spacing', `Text over text when letters are set wider: ${t}`, at);
  for (const t of wider.page.first) if (/^Sideways/.test(t)) add('LOOK', 'text-spacing', t, at);
  // A common small phone, and one step to either side of every width where the page's own styles change
  const turns = await run(
    `(() => {
        const all = new Set(),
          dig = rules => {
            for (const r of rules) {
              if (r.media)
                for (const [, n, u] of r.media.mediaText.matchAll(/(?:width[^\\d]*|)([\\d.]+)(px|em|rem)/g)) {
                  const v = Math.round(n * (u === 'px' ? 1 : 16));
                  if (v > 330 && v < 1600) {
                    all.add(v);
                    all.add(v + 1);
                  }
                }
              if (r.containerQuery && /width|inline-size/.test(r.containerQuery)) for (const v of [480, 600, 700, 800, 900, 1000, 1150, 1300]) all.add(v); // parts that follow their own width: walk through
              if (r.cssRules) dig(r.cssRules);
            }
          };
        for (const s of document.styleSheets)
          try {
            dig(s.cssRules);
          } catch {
            /* another site's file */
          }
        return [...all]
          .filter(v => ![390, 820, 1440].includes(v))
          .sort((a, b) => a - b)
          .slice(0, 18);
      })()`,
  );
  await visit(url); // without the wider text
  for (const w of [...new Set([360, ...turns])]) {
    at = `${w} wide`;
    await size(w, 800);
    await wait(130);
    for (const t of (await run(base)).page.first) if (/^Sideways/.test(t)) add('FAIL', 'reflow', t, at);
  }

  // 2. Very long text in every short label, cell, heading and button. Names in an app can be any length; the words on a website are chosen
  const tone = site ? 'WARN' : 'FAIL';
  for (const [name, w, h] of [
    ['phone', 390, 844],
    ['desktop', 1440, 900],
  ]) {
    at = `${name}, long text`;
    await size(w, h);
    await visit(url);
    const spill = await run(
      `(async () => {
          const long = ' Donaudampfschifffahrtsgesellschaft and Sons International Holdings';
          const kids = e => [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim());
          const list = [
            ...document.querySelectorAll('h1,h2,h3,td,th,li,dd,label,legend,button,a,p,strong,small,span'),
          ].filter(
            e =>
              kids(e).length &&
              e.checkVisibility() &&
              !e.closest('svg,[aria-hidden=true],[data-fixed]') &&
              !/^(mon|tues?|wed(nes)?|thu(rs)?|fri|sat(ur)?|sun)(day)?$|^(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sept?(ember)?|oct(ober)?|nov(ember)?|dec(ember)?)$/i.test(
                e.textContent.trim(),
              ),
          );
          list.forEach(e => {
            const t = kids(e)[0];
            const said = t.data.trim();
            if (said.length >= 60 || !/[a-z]{2}/i.test(said)) return;
            // Words of the product itself (buttons, labels, headings of columns, "2 days", "Wed 4") grow by two fifths in another language.
            // What people type, such as a name, may be one word of any length
            const own = !${site} && (e.closest('button,label,legend,th,nav,[role=tab],[role=columnheader]') || (/\\d/.test(said) && said.length < 16));
            t.data = t.data.trimEnd() + (own ? ' ' + 'mehrwortig'.repeat(4).slice(0, Math.max(3, Math.ceil(said.length * 0.4))) : long);
          });
          await new Promise(r => setTimeout(r, 250));
          const id = e => '<' + e.tagName.toLowerCase() + '> ' + e.textContent.trim().slice(0, 32),
            out = [],
            root = document.documentElement;
          for (const e of list) {
            const s = getComputedStyle(e),
              scroller = (() => {
                for (let p = e; p && p !== document.body; p = p.parentElement)
                  if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true;
                return false;
              })();
            if (!scroller && s.display !== 'inline' && e.scrollWidth > e.clientWidth + 2)
              out.push(id(e) + ' runs out of its box');
            if (
              /hidden|clip/.test(s.overflowX) &&
              s.textOverflow !== 'ellipsis' &&
              s.whiteSpace === 'nowrap' &&
              e.scrollWidth > e.clientWidth + 2 &&
              e.clientWidth > 2
            )
              out.push(id(e) + ' is cut off with no … mark');
          }
          const all = [...new Set(out)];
          const most = 9;
          if (${site}) return all.length ? [all.length + ' fixed texts have no room for a longer language, such as ' + all[0]] : []; // the words on a website are chosen: one line is enough
          return all.length > most ? [...all.slice(0, most - 1), 'and ' + (all.length - most + 1) + ' more texts like these'] : all;
        })()`,
    );
    spill.forEach(t => add(tone, 'long-text', t, at));
    if (!site) for (const t of (await run(base)).page.first) if (/^Sideways/.test(t)) add(tone, 'long-text', t, at);
    await shot(`${name}-long-text`);
    // One word nobody can break, typed into every field and standing in every sentence of the content
    at = `${name}, one very long word`;
    await visit(url);
    for (const t of await run(
      `(async () => {
          const word = 'Rindfleischetikettierungsueberwachungsaufgabenuebertragungsgesetz' + 'e'.repeat(15),
            root = document.documentElement, out = [], was = root.scrollWidth,
            id = e => '<' + e.tagName.toLowerCase() + '> ' + (e.labels?.[0]?.innerText || e.placeholder || e.name || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 32),
            rest = () => new Promise(r => setTimeout(r, 60));
          for (const e of [...document.querySelectorAll('textarea,input:not([type]),input[type=text],input[type=search]')].filter(e => e.checkVisibility() && !e.readOnly && !e.disabled).slice(0, 12)) {
            const before = e.getBoundingClientRect().width, old = e.value;
            if (e.maxLength > 19 && e.maxLength < 400 && !e.getAttribute('aria-describedby') && !/\\d/.test(e.labels?.[0]?.innerText || '')) out.push(id(e) + ' silently stops at ' + e.maxLength + ' letters while someone types. Take the limit off or say it beside the field');
            Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, word + ' ' + word);
            if (!e.closest('form') || e.tagName === 'TEXTAREA') e.dispatchEvent(new Event('input', { bubbles: true }));
            await rest();
            if (e.isConnected && e.getBoundingClientRect().width > before + 24) out.push(id(e) + ' grows to ' + Math.round(e.getBoundingClientRect().width) + 'px while someone types. Give it max-inline-size: 100% and min-inline-size: 0, and its grid column minmax(0, 1fr)');
            if (e.isConnected) { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, old); e.dispatchEvent(new Event('input', { bubbles: true })); await rest(); }
          }
          const texts = ${site} ? [] : [...document.querySelectorAll('main p,main li,main dd,main td,main h2,main h3,main a,main span,main strong')].filter(e => e.checkVisibility() && !e.children.length && e.textContent.trim().split(/\\s+/).length > 2 && !e.closest('button,nav,label,[aria-hidden=true],[data-fixed]')).slice(0, 200);
          for (const e of texts) e.textContent += ' ' + word;
          await new Promise(r => setTimeout(r, 250));
          for (const e of texts) {
            const r = e.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(e); const w = t.getBoundingClientRect();
            let clip = null; for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/hidden|clip|auto|scroll/.test(s.overflowX)) { clip = [p, s]; break; } }
            if (clip && (clip[1].textOverflow === 'ellipsis' || (/auto|scroll/.test(clip[1].overflowX) && !clip[0].querySelector('h1')))) continue; // a table may scroll in its own box, the page's main part may not
            const edge = clip ? clip[0].getBoundingClientRect().right : innerWidth;
            if (w.right > edge + 2) out.push(id(e) + (clip ? ' is cut off by its box' : ' runs off the page'));
          }
          return out.length > 5 ? [...out.slice(0, 4), 'and ' + (out.length - 4) + ' more texts like these'] : out;
        })()`,
    ))
      add(/silently stops/.test(t) ? 'LOOK' : 'FAIL', 'long-word', t + (/^and |max-inline|silently stops/.test(t) ? '' : '. overflow-wrap: anywhere; min-width: 0'), at);
  }

  // 3. Keyboard: every stop must be visible, uncovered and leave the page able to move on
  at = 'keyboard';
  await size(1440, 900);
  await visit(url);
  await run(
    'document.activeElement?.blur(); document.head.append(Object.assign(document.createElement("style"), { textContent: "* { scroll-behavior: auto !important; transition: none !important }" }))',
  ); // so a smooth scroll is not measured halfway
  await run('Promise.race([Promise.allSettled(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished)), new Promise(r => setTimeout(r, 2500))]).then(() => 0)'); // and the entrance is over
  const seen = [];
  let stuck = 0;
  for (let i = 0; i < 80; i++) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await wait(25);
    const f = await run(
      `(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          window.__n ??= new WeakMap();
          if (!__n.has(e)) __n.set(e, (window.__c = (window.__c || 0) + 1));
          const r = e.getBoundingClientRect(),
            look = x => {
              const s = getComputedStyle(x),
                a = getComputedStyle(x, '::after');
              return (
                (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) ||
                s.boxShadow !== 'none' ||
                (a.outlineStyle !== 'none' && parseFloat(a.outlineWidth) > 0)
              );
            };
          const ring =
            look(e) ||
            [e.parentElement, e.parentElement?.parentElement, e.parentElement?.parentElement?.parentElement].some(
              p => p && p !== document.body && p.offsetHeight < 400 && p.matches(':has(:focus-visible)') && look(p),
            );
          const x = Math.min(innerWidth - 1, Math.max(0, r.x + r.width / 2)),
            y = Math.min(innerHeight - 1, Math.max(0, r.y + r.height / 2)),
            top = document.elementFromPoint(x, y),
            l = e.closest('label') || e.labels?.[0];
          window.__f = e;
          return {
            n: __n.get(e),
            box: [r.x + scrollX - 10, r.y + scrollY - 10, r.width + 20, r.height + 20],
            caret: e.matches(
              'textarea,[contenteditable],input:not([type=range],[type=checkbox],[type=radio],[type=button],[type=submit],[type=color],[type=file])',
            ),
            own: /^(date|time|month|week|datetime-local)$/.test(e.type)
              ? 8
              : /^(IFRAME|VIDEO|AUDIO)$/.test(e.tagName)
                ? 30
                : 2,
            id:
              '<' +
              e.tagName.toLowerCase() +
              '> ' +
              (e.getAttribute('aria-label') || e.textContent || e.name || '').trim().slice(0, 40),
            ring,
            off: r.bottom < 1 || r.top > innerHeight - 1 || r.right < 1 || r.left > innerWidth - 1,
            hidden: !!top && !e.contains(top) && !top.contains(e) && !(l && l.contains(top)),
          };
        })()`,
    );
    if (!f) break;
    if (f.n !== seen.at(-1)) stuck = 0;
    if (seen.includes(f.n)) {
      if (f.n === seen.at(-1) && ++stuck > f.own) {
        add('FAIL', 'keyboard-trap', `${f.id} does not let Tab move on`, at);
        break;
      }
      if (f.n === seen[0]) break;
      continue;
    }
    seen.push(f.n);
    if (!f.ring && !f.caret) {
      // the ring may be drawn where styles cannot be read, such as a slider's handle: compare pictures with and without focus
      const [x, y, width, height] = f.box,
        look = async () =>
          (
            await send('Page.captureScreenshot', {
              format: 'png',
              clip: { x: Math.max(0, x), y: Math.max(0, y), width, height, scale: 1 },
            })
          ).data;
      for (const pause of [0, 400]) {
        await wait(pause); // a heavy page may still be drawing: look again before saying so
        const on = await look(),
          still = on === (await look());
        await run('__f.blur()');
        await wait(40);
        const off = await look();
        await run('__f.focus({ preventScroll: true })');
        await wait(40);
        f.ring = still && on !== off && on === (await look()); // it must come back with the focus, or something else on the page moved
        if (f.ring) break;
      }
    }
    if (!f.ring) add('FAIL', 'focus-ring', `${f.id} shows no focus ring`, at);
    if (f.off) {
      // a heavy page scrolls a moment later: look again before saying so
      await wait(500);
      f.off = await run(
        '(r => r.bottom < 1 || r.top > innerHeight - 1 || r.right < 1 || r.left > innerWidth - 1)(__f.getBoundingClientRect())',
      );
    }
    if (f.off) add('FAIL', 'focus-hidden', `${f.id} takes focus off screen`, at);
    else if (f.hidden) add('FAIL', 'focus-hidden', `${f.id} is covered by something else while focused`, at);
  }
  if (!seen.length) add('FAIL', 'keyboard', 'Nothing can be reached with Tab', at);
  if (seen.length > 60)
    add(
      'WARN',
      'tab-stops',
      `${seen.length}+ Tab stops. Let arrow keys move inside lists and tables, and add a skip link`,
      at,
    );

  // Opening something with Enter moves the focus: it must land where people can see it
  if (!site) {
    at = 'keyboard, after opening';
    for (let i = 0; i < 4; i++) {
      await visit(url);
      const name = await run(
        `(() => {
            const seen = new Set(),
              all = [...document.querySelectorAll('main a[href], main button')].filter(e => {
                if (!e.checkVisibility() || e.disabled || e.form || e.getAttribute('aria-haspopup') || (e.href && (e.target || e.href.split('#')[0] !== location.href.split('#')[0]))) return false;
                const k = e.closest('li,tr,article') ? 'row ' + e.getAttribute('class') : (e.getAttribute('aria-label') || e.textContent).trim();
                return !seen.has(k) && seen.add(k);
              }),
              e = all[${i}];
            if (!e) return null;
            e.focus();
            window.__head = [...document.querySelectorAll('h1,h2')].filter(h => h.checkVisibility()).map(h => h.textContent).join('|');
            return '<' + e.tagName.toLowerCase() + '> ' + (e.getAttribute('aria-label') || e.textContent).trim().replace(/\\s+/g, ' ').slice(0, 40);
          })()`,
      );
      if (!name) break;
      for (const type of ['keyDown', 'keyUp'])
        await send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r' } : {}) });
      await wait(700);
      const f = await run(
        `(() => {
            const e = document.activeElement,
              now = [...document.querySelectorAll('h1,h2')].filter(h => h.checkVisibility()).map(h => h.textContent).join('|');
            if (now === __head || document.querySelector('dialog[open],[role=dialog]')?.checkVisibility()) return null;
            if (!e || e === document.body) return 'nowhere';
            const s = getComputedStyle(e), a = getComputedStyle(e, '::after');
            return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' || (a.outlineStyle !== 'none' && parseFloat(a.outlineWidth) > 0) || e.matches('input,textarea') ? null : '<' + e.tagName.toLowerCase() + '> ' + e.textContent.trim().slice(0, 30);
          })()`,
      ).catch(() => null);
      if (f === 'nowhere') add('FAIL', 'focus-lost', `${name} opens another view and the focus is nowhere. Put it on the new heading (tabindex="-1") or its first control`, at);
      else if (f) add('FAIL', 'focus-lost', `${name} moves the focus to ${f}, where nothing shows it. Do not take the outline off a focused heading`, at);
    }
  }

  // 4. Windows and menus: press each button once. What opens must have a role and a name, take focus, close with Escape and give focus back.
  // Only reading requests pass here, so a pressed button cannot change saved data. Buttons that differ only in the row they sit in count as one.
  at = 'windows';
  on.set('Fetch.requestPaused', p => {
    const ok = /^(GET|HEAD|OPTIONS)$/.test(p.request.method);
    if (!ok) blocked = true;
    send(ok ? 'Fetch.continueRequest' : 'Fetch.failRequest', {
      requestId: p.requestId,
      ...(ok ? {} : { errorReason: 'BlockedByClient' }),
    }).catch(() => {});
  });
  await send('Fetch.enable');
  const press = async (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }),
    kinds = `'dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true],[role=menu]'`;
  const mark = async () => {
    await visit(url);
    return run(
      `(() => {
          const seen = new Set();
          window.__b = [...document.querySelectorAll('button,[role=button]')]
            .filter(e => {
              if (
                !e.checkVisibility({ visibilityProperty: true }) ||
                e.disabled ||
                (e.form && e.type === 'submit') ||
                /log ?out|sign ?out/i.test(e.textContent)
              )
                return false;
              const k = e.closest('li,tr,article')
                ? 'row ' + e.className
                : e.className + (e.getAttribute('aria-label') || e.textContent).trim();
              return !seen.has(k) && seen.add(k);
            })
            .slice(0, 16);
          return __b.length;
        })()`,
    );
  };
  const opened = [];
  for (let i = 0, count = await mark(), fresh = true; i < count; i++) {
    const p = await run(
      `(() => {
          const e = __b[${i}];
          if (!e?.isConnected || !e.checkVisibility()) return null;
          e.scrollIntoView({ block: 'nearest' });
          const r = e.getBoundingClientRect(),
            x = r.x + r.width / 2,
            y = r.y + r.height / 2,
            t = document.elementFromPoint(x, y);
          if (!t || !(e.contains(t) || t.contains(e))) return null;
          window.__from = e;
          window.__was = new Set(
            [...document.querySelectorAll('*')].filter(
              x => x.checkVisibility() && (x.matches(${kinds}) || getComputedStyle(x).position === 'fixed'),
            ),
          );
          return { x, y, id: '<button> ' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40) };
        })()`,
    );
    if (!p) {
      if (!fresh) {
        fresh = true;
        await mark();
        i--;
      }
      continue;
    }
    fresh = false;
    const here = await run('location.href');
    await press('mousePressed', p.x, p.y);
    await press('mouseReleased', p.x, p.y);
    await wait(350);
    if ((await run('location.href.split("#")[0]').catch(() => '')) !== here.split('#')[0]) {
      fresh = true;
      await mark();
      continue;
    }
    const w = await run(
      `(() => {
          const own = [...document.querySelectorAll(${kinds})].filter(e => e.checkVisibility() && !__was.has(e)).at(-1);
          let layer = own;
          if (!own) {
            for (
              let t = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
              t && t !== document.body;
              t = t.parentElement
            )
              if (getComputedStyle(t).position === 'fixed' && !__was.has(t) && !t.querySelector(${kinds})) {
                const r = t.getBoundingClientRect();
                if (r.width > 200 && r.height > 100) layer = t;
              }
          }
          if (!layer) return null;
          window.__w = layer;
          return {
            role: !!own,
            menu: layer.matches('[role=menu]'),
            named: !!(
              layer.getAttribute('aria-label') ||
              document.getElementById(layer.getAttribute('aria-labelledby') || '')?.textContent.trim()
            ),
            focus: layer.contains(document.activeElement),
          };
        })()`,
    );
    if (!w) continue;
    opened.push(i);
    const what = w.menu ? 'menu' : 'window';
    if (!w.role) add('FAIL', 'window', `${p.id} opens a window with no role. Use <dialog>, or role="dialog"`, at);
    else if (!w.named) add('FAIL', 'window', `${p.id} opens a ${what} with no name (aria-labelledby)`, at);
    if (!w.focus) add('FAIL', 'window', `${p.id} opens a ${what} but focus stays behind it`, at);
    for (const type of ['keyDown', 'keyUp'])
      await send('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await wait(350);
    const after = await run(
      '({ open: __w.isConnected && __w.checkVisibility(), lost: !document.activeElement || document.activeElement === document.body })',
    );
    if (after.open) add('FAIL', 'window', `Escape does not close the ${what} from ${p.id}`, at);
    else if (after.lost)
      add('FAIL', 'window', `Closing the ${what} from ${p.id} loses focus. Return it to the button`, at);
    if (after.open) {
      fresh = true;
      await mark();
    }
  }

  at = 'windows, phone';
  await size(390, 844);
  for (const i of opened.slice(0, 6)) {
    // the same windows on a phone: all of each must be within reach
    await mark();
    const p = await run(
      `(() => {
          const e = __b[${i}];
          if (!e?.isConnected || !e.checkVisibility()) return null;
          e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          const r = e.getBoundingClientRect();
          window.__was = new Set(
            [...document.querySelectorAll('*')].filter(x => x.checkVisibility() && x.matches(${kinds})),
          );
          return {
            x: r.x + r.width / 2,
            y: r.y + r.height / 2,
            id: '<button> ' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40),
          };
        })()`,
    );
    if (!p) continue;
    await press('mousePressed', p.x, p.y);
    await press('mouseReleased', p.x, p.y);
    await wait(400);
    const cut = await run(
      `(() => {
          const w = [...document.querySelectorAll(${kinds})].filter(e => e.checkVisibility() && !__was.has(e)).at(-1);
          if (!w) return '';
          const r = w.getBoundingClientRect(),
            s = getComputedStyle(w);
          return r.left < -1 || r.right > innerWidth + 1
            ? Math.round(r.width) + ' wide on a screen of ' + innerWidth
            : (r.top < -1 || r.bottom > innerHeight + 1) && !/auto|scroll/.test(s.overflowY)
              ? Math.round(r.height) + ' high and cannot be scrolled on a screen of ' + innerHeight
              : '';
        })()`,
    ).catch(() => '');
    if (cut) add('FAIL', 'window', `${p.id} opens a window ${cut}`, at);
  }

  // 5. Forms: send each one empty, then filled in, and look at what comes of it. The same guard holds: nothing that changes data gets out
  const sign = `(document.body.innerText.replace(/\\s+/g, ' ').trim() + '|' + document.querySelectorAll('[aria-invalid=true],iframe,dialog[open]').length)`;
  const form = async i => {
    blocked = false;
    await visit(url);
    return run(`(() => {
        const text = e =>
          e.matches(
            'textarea,input:not([type]),input[type=text],input[type=email],input[type=tel],input[type=url],input[type=number]',
          ) &&
          !e.readOnly &&
          !e.disabled &&
          e.checkVisibility();
        const f = [...document.querySelectorAll('form')].filter(
          f =>
            f.checkVisibility() &&
            !f.matches('[role=search]') &&
            !f.closest('[role=search]') &&
            [...f.elements].some(text),
        )[${i}];
        if (!f) return null;
        const b = [...f.elements].find(
          e => e.matches('button:not([type=button],[type=reset]),input[type=submit]') && e.checkVisibility(),
        );
        window.__f = f;
        window.__send = b;
        window.__fill = () => {
          for (const e of f.elements) {
            if (
              !e.matches('input,textarea,select') ||
              e.disabled ||
              e.readOnly ||
              !e.checkVisibility() ||
              e.type === 'submit' ||
              e.type === 'button' ||
              e.type === 'file'
            )
              continue;
            if (e.type === 'checkbox') {
              if (e.required && !e.checked) e.click();
              continue;
            }
            if (e.type === 'radio') {
              if (e.required && !f.elements[e.name].value) e.click();
              continue;
            }
            if (e.tagName === 'SELECT') {
              if (!e.value && e.options[1]) {
                e.selectedIndex = 1;
                e.dispatchEvent(new Event('change', { bubbles: true }));
              }
              continue;
            }
            if (e.value) continue;
            const v =
              {
                email: 'ann@example.com',
                tel: '020 7946 0018',
                url: 'https://example.com',
                number: e.min || '2',
                password: 'Correct-horse-9',
                date: '2027-03-15',
                time: '10:30',
              }[e.type] ||
              (/numeric|decimal/.test(e.inputMode) && '24') ||
              (e.inputMode === 'tel' && '020 7946 0018') ||
              (/mail/i.test(e.inputMode + e.autocomplete + e.name + e.id + (e.labels?.[0]?.innerText || '')) && 'ann@example.com') ||
              (/phone|mobile/i.test(e.name + e.id + (e.labels?.[0]?.innerText || '')) && '020 7946 0018') ||
              (e.tagName === 'TEXTAREA'
                ? 'I repair vintage bicycles in Leeds. Open Tuesday to Saturday, 9 to 5. A full service is £85.'
                : 'Ann Example');
            Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, v);
            for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true }));
          }
        };
        document.head.append(
          Object.assign(document.createElement('style'), { textContent: '* { scroll-behavior: auto !important }' }),
        ); // so the button is where it says it is
        window.__at = () => {
          const e = b || [...f.elements].find(text);
          e.scrollIntoView({ block: 'center' });
          const r = e.getBoundingClientRect();
          return [r.x + r.width / 2, r.y + r.height / 2];
        };
        return {
          id:
            '<form> ' +
            (
              f.getAttribute('aria-label') || (b?.getAttribute('aria-label') || b?.textContent || f.id || '').trim()
            ).slice(0, 40),
          off: !!b && (b.disabled || b.getAttribute('aria-disabled') === 'true'),
          empty: [...f.elements].filter(text).every(e => !e.value.trim()),
        };
      })()`);
  };
  const go = async () => {
    const [x, y] = await run('__at()');
    await press('mousePressed', x, y);
    await press('mouseReleased', x, y);
    if (!(await run('!!window.__send').catch(() => true)))
      for (const type of ['keyDown', 'keyUp'])
        await send('Input.dispatchKeyEvent', {
          type,
          key: 'Enter',
          code: 'Enter',
          windowsVirtualKeyCode: 13,
          ...(type === 'keyDown' ? { text: '\r' } : {}),
        });
  };
  for (let i = 0; i < 3; i++) {
    at = 'forms';
    await size(1440, 900);
    const f = await form(i);
    if (!f) break;
    const here = (await run('location.href')).split('#')[0];
    if (f.empty && !f.off) {
      const was = await run(sign);
      await go();
      await wait(600);
      const told = await run(
        `${sign} !== ${JSON.stringify(was)} || !!document.querySelector(':focus:invalid') && !__f.noValidate`,
      ).catch(() => true);
      if (!told)
        add(
          'LOOK',
          'form',
          `${f.id} sent with nothing written gives no answer. Say what to write, or mark the button aria-disabled until there is something`,
          at,
        );
      await form(i);
    }
    await run('__fill()');
    await wait(150);
    const was = await run(sign);
    await go();
    at = 'after sending';
    let now = was;
    for (let t = 0, same = 0; t < 12 && same < 3; t++) {
      await wait(400);
      const next = await run(sign).catch(() => '');
      same = next === now && t > 2 ? same + 1 : 0;
      now = next;
    }
    if (blocked) continue;
    const there = await run('location.href'); // it went to a server, which this check does not let happen
    if (there.split('#')[0] !== here) {
      if (new URL(there).pathname === new URL(here).pathname && now === was)
        add(
          'FAIL',
          'form',
          `${f.id} only loads the page again: what was written is gone. Handle the submit event, or send it to a page that answers`,
          at,
        );
      continue;
    }
    if (now === was) {
      // a field that says it is wrong is an answer, and so is a calculator that has worked it out already
      if (await run('!window.__send || !!__f.querySelector("[aria-invalid=true]")')) continue;
      add('FAIL', 'form', `${f.id} does nothing anyone can see when it is sent`, at);
      continue;
    }
    (
      await run(
        `(async () => {
            const out = [];
            for (const f of document.querySelectorAll('iframe')) {
              let d;
              try {
                d = f.contentDocument;
              } catch {}
              if (!d || !f.checkVisibility()) continue;
              const id = '<iframe> ' + (f.title || 'without a title'),
                home = location.href.split('#')[0];
              if (!d.body?.innerText.trim() && !d.querySelector('img,svg,canvas,video')) {
                out.push(id + ' is still blank after sending. Show the words before fonts and pictures arrive');
                continue;
              }
              const l = [...d.querySelectorAll('a[href]')].find(
                a => a.href.split('#')[0] === home || a.getAttribute('href').startsWith('#'),
              );
              if (!l) continue;
              l.click();
              await new Promise(r => setTimeout(r, 600));
              let to = '';
              try {
                to = f.contentWindow.location.href;
              } catch {}
              if (to.split('#')[0] === home)
                out.push('a link in ' + id + ' loads this whole page into the frame. Handle links inside it yourself');
            }
            return out;
          })()`,
      )
    ).forEach(t => add('FAIL', 'form', t, at));
    if (await run('!document.activeElement || document.activeElement === document.body'))
      add(
        'WARN',
        'form',
        `${f.id} loses the focus when it is sent. Put it on the result, or leave it in the field`,
        at,
      );
    await basics();
    await shot(`sent-${i + 1}`);
    at = 'after sending, phone';
    await size(390, 844);
    await wait(300);
    await basics();
    await shot(`sent-${i + 1}-phone`);
  }
  await run('sessionStorage.clear(); localStorage.clear()').catch(() => {});
  await send('Fetch.disable');
  blocked = false;
  await size(1440, 900); // this browser profile is thrown away; a kept draft must not colour what follows

  // 6. States
  const states = String(
    opt('states') === true || opt('states') == null ? (site ? 'none' : 'loading,empty,error') : opt('states'),
  )
    .split(',')
    .filter(s => s && s !== 'none');
  const words = `(document.body.innerText.trim() + [...document.querySelectorAll('input,select,textarea')].map(e => e.value).join('|'))`,
    normal = {},
    count =
      '[...document.querySelectorAll("a[href],button,input,select")].filter(e => e.checkVisibility() && !e.closest("tr,li,[role=row]") && (e.closest("nav,header,aside,form") || [...e.parentElement.children].filter(x => x.tagName === e.tagName && x.className === e.className).length < 4)).length',
    full = {}; // rows may go, the frame may not
  if (states.length)
    for (const [name, w, h] of [
      ['phone', 390, 844],
      ['desktop', 1440, 900],
    ]) {
      await size(w, h);
      await visit(url);
      full[name] = await run(count);
      normal[name] = await run(words);
    } // each size against itself: a phone may show other words
  for (const s of states)
    for (const [name, w, h] of [
      ['phone', 390, 844],
      ['desktop', 1440, 900],
    ]) {
      at = `${s} state, ${name}`;
      await size(w, h);
      await visit(withState(s), 500);
      const r = await run(
        `(() => {
            const t = document.body.innerText.trim(),
              m = document.querySelector('main') || document.body;
            return {
              t,
              all: ${words},
              busy: !!document.querySelector('[aria-busy=true]'),
              act: [...m.querySelectorAll('button,a[href]')].some(
                b => b.checkVisibility() && /again|retry|reload|refresh/i.test(b.textContent),
              ),
              bad: /undefined|NaN|\\[object|null\\b/.exec(t)?.[0],
            };
          })()`,
      );
      if (r.all === normal[name]) {
        add(
          'FAIL',
          'state',
          `?state=${s} looks the same as the normal page. Build the ${s} state and show it at that address`,
          at,
        );
        continue;
      }
      const left = await run(count);
      if (full[name] > 5 && left < full[name] / 2.5)
        add(
          'LOOK',
          'state-frame',
          `The ${s} state removes almost everything else (${left} of ${full[name]} controls left). Keep the header, navigation and search in place`,
          at,
        );
      if (s === 'loading' && !r.busy)
        add('FAIL', 'state', 'The loading state has no aria-busy="true", so screen readers are not told', at);
      if (s === 'loading' && /\bno (results|\w+ (yet|match|found))/i.test(r.t))
        add('FAIL', 'state', 'It says there is nothing while still loading', at);
      if (s === 'error' && !r.act)
        add('FAIL', 'state', 'The error state has no way to try again inside <main>, where the message is', at);
      if (r.bad) add('FAIL', 'state', `Raw value on screen: ${r.bad}`, at);
      await basics();
      await shot(`${s}-${name}`);
    }

  // 7. What jumps while the page arrives on a slow line, with nothing saved from before
  await media('light');
  const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `window.__moved = []; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput)
      for (const s of e.sources) { const n = s.node?.nodeType === 1 ? s.node : s.node?.parentElement;
        if (n) __moved.push([Math.round(Math.hypot(s.currentRect.x - s.previousRect.x, s.currentRect.y - s.previousRect.y)), e.value,
          '<' + n.tagName.toLowerCase() + '> ' + (n.innerText || n.getAttribute('class') || '').toString().trim().slice(0, 40)]); } }).observe({ type: 'layout-shift', buffered: true });`,
  });
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 400000,
    uploadThroughput: 90000,
  });
  for (const [name, w, h] of [
    ['phone', 390, 844],
    ['desktop', 1440, 900],
  ]) {
    at = `${name}, slow line`;
    await size(w, h);
    await visit(url, 1200);
    const moved = (await run('window.__moved')).filter(m => m[0] > 3 && m[1] > 0.005).sort((a, b) => b[0] - a[0]);
    if (moved.length)
      add(
        'LOOK',
        'layout-shift',
        `Moved ${moved[0][0]}px by itself while loading: ${moved[0][2]}. Reserve its room`,
        at,
      );
  }
  await send('Network.setCacheDisabled', { cacheDisabled: false });
  await send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });

  // 8. Reduced motion and weight
  at = 'reduced motion';
  await size(1440, 900);
  await media('light', 'reduce');
  for (const u of [url, ...(states.includes('loading') ? [withState('loading')] : [])]) {
    await visit(u, 900);
    (
      await run(
        `document
            .getAnimations()
            .filter(
              a =>
                a.playState === 'running' &&
                a.effect?.getTiming().iterations === Infinity &&
                !/spin/i.test(a.animationName || ''),
            )
            .map(
              a => (a.animationName || 'animation') + ' on ' + (a.effect.target?.getAttribute?.('class') || a.effect.target?.tagName),
            )
            .slice(0, 4)`,
      )
    ).forEach(t => add('FAIL', 'reduced-motion', `Keeps moving: ${t}`, at));
  }
  at = 'weight';
  const files = new Map(),
    heavy = new Map();
  on.set('Network.requestWillBeSent', p => files.set(p.requestId, p.request.url));
  on.set('Network.loadingFinished', p => heavy.set(files.get(p.requestId), p.encodedDataLength));
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await visit(url);
  await run(
    '(async () => { for (let y = 0; y < document.documentElement.scrollHeight && y < 16000; y += 700) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: "instant" }); })()',
  );
  await wait(1200);
  await send('Network.setCacheDisabled', { cacheDisabled: false });
  const total = [...heavy.values()].reduce((a, n) => a + n, 0) / 1048576;
  if (total > 2.2)
    add(
      'LOOK',
      'page-weight',
      `The page loads ${total.toFixed(1)} MB, a phone on the road waits for that. Largest: ${[...heavy]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([u, n]) => `${String(u).split('?')[0].split('/').pop().slice(-40)} ${Math.round(n / 1024)} KB`)
        .join(', ')}`,
      at,
    );
  const nodes = await run('document.querySelectorAll("*").length');
  if (nodes > 4000) add('FAIL', 'too-many-nodes', `${nodes} elements on the page. Draw only the rows on screen`, at);
  else if (nodes > 2000) add('WARN', 'many-nodes', `${nodes} elements on the page`, at);

  const list = [...findings.values()].map(f => ({ ...f, where: [...f.where] }));
  if (opt('before')) {
    const old = new Set(
        JSON.parse(fs.readFileSync(opt('before'), 'utf8').replace(/^\uFEFF/, '')).findings.map(f => f.rule + f.text),
      ),
      seenBefore = list.filter(f => old.has(f.rule + f.text));
    console.log(
      `${seenBefore.filter(f => f.level === 'FAIL').length} faults were there before and still are; ${old.size - seenBefore.length} findings are gone. New ones:\n`,
    );
    list.splice(0, Infinity, ...list.filter(f => !old.has(f.rule + f.text)));
  }
  const fails = list.filter(f => f.level === 'FAIL');
  code = fails.length ? 1 : 0;
  if (opt('json')) console.log(JSON.stringify({ page: target, pass: !code, findings: list }, null, 1));
  else {
    const eye = list.filter(f => f.rule === 'check-by-eye');
    if (eye.length > 3)
      list.splice(0, Infinity, ...list.filter(f => f.rule !== 'check-by-eye'), {
        ...eye[0],
        text: `${eye.length} texts over an image or see-through layer, such as ${eye
          .slice(0, 4)
          .map(f => f.text.split(': ').slice(1).join(': '))
          .join(' | ')}`,
        where: [...new Set(eye.flatMap(f => f.where))],
      });
    for (const lv of ['FAIL', 'WARN', 'LOOK'])
      for (const f of list.filter(x => x.level === lv))
        console.log(
          `${lv}  ${f.rule}: ${f.text}  [${f.where.slice(0, 3).join('; ')}${f.where.length > 3 ? ` +${f.where.length - 3}` : ''}]`,
        );
    console.log(
      `\n${code ? 'FAIL' : 'PASS'}  ${fails.length} to fix, ${list.length - fails.length} to look at, ${seen.length} Tab stops, ${nodes} elements`,
    );
    console.log('It cannot judge beauty, wording or whether the right thing comes first. Look at the screen too.');
  }
} catch (e) {
  console.error('The check could not finish: ' + e.message);
  code = 2;
} finally {
  server?.close();
  await b?.quit();
}
process.exit(code);
