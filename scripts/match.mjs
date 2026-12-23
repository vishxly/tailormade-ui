#!/usr/bin/env node
// Measures a page someone wants to match, and says how far another page is from it. No dependencies. Needs Node 18 or newer (tested on 24) and Chrome, Edge or Chromium.
//   node match.mjs measure <url | page.html> [--out dir] [--own] [--film "340,450,760,180"]
//   node match.mjs compare <that dir | url | page.html | picture.png> <our url | page.html> [--out dir] [--exact] [--json]
// Both: [--hide ".cookie-bar, #chat"] [--wait 3000] [--root dir] [--scheme dark] [--height 2400]
// measure writes reference-1440.png, reference-390.png and reference.json, and prints sizes, spacing, corners, shadows and movement from top to bottom.
// start-1440.png shows how the page arrives; --film x,y,width,height shows one part of that at full size, frame by frame, in film.png.
// It records how long a text is, never what it says, and no code, picture or logo: those belong to whoever made them. Of a drawn ground it gives the kind and
// the colours; --own adds how it is built, for a page that is yours.
// compare pairs the parts by place and size. Other words are fine. Other colours are fine unless --exact, but light must stay light and dark dark.
// A row of logos, a longer headline pushing the rest down and boxes nested another way are not held against you. Exits 1 below 90%, or when the grounds differ. What the number cannot see (pictures, movement, feel) is in side-1440.png. How to use it: references/match.md.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { openBrowser } from './chrome.mjs';

const args = process.argv.slice(2),
  flags = ['--exact', '--json', '--own'],
  wait = ms => new Promise(r => setTimeout(r, ms));
const opt = n => {
  const i = args.indexOf('--' + n);
  return i < 0 ? undefined : args[i + 1];
};
const [task, ...pages] = args.filter(
  (a, i) => !a.startsWith('--') && !(args[i - 1]?.startsWith('--') && !flags.includes(args[i - 1])),
);
if (!((task === 'measure' && pages.length === 1) || (task === 'compare' && pages.length === 2))) {
  console.error(
    'Usage: node match.mjs measure <url | page.html> [--out dir]\n       node match.mjs compare <dir | url | page.html | picture> <ours> [--out dir] [--exact]',
  );
  process.exit(2);
}
const odd = args.find(
  a =>
    a.startsWith('--') &&
    !['out', 'own', 'film', 'exact', 'json', 'hide', 'wait', 'root', 'scheme', 'height'].includes(a.slice(2)),
);
if (odd) {
  console.error(
    `There is no option ${odd}. There are: --out, --own, --film, --exact, --json, --hide, --wait, --root, --scheme, --height`,
  );
  process.exit(2);
}
const exact = args.includes('--exact'),
  WIDTHS = [1440, 390],
  tall = +(opt('height') || 2400),
  out = path.resolve(opt('out') || 'match');

// ---- in the page ----
const look = `(hide, tall) => {
    if (hide) document.querySelectorAll(hide).forEach(e => e.style.setProperty('display', 'none', 'important'));
    const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', {
      willReadFrequently: true,
    });
    const rgba = c => {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = c;
      pen.fillRect(0, 0, 1, 1);
      const d = pen.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], +(d[3] / 255).toFixed(2)];
    };
    const hex = c => {
      const [r, g, b, a] = rgba(c);
      return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('') + (a < 1 ? '/' + a : '');
    };
    const n = v => Math.round((parseFloat(v) || 0) * 10) / 10,
      parts = v => v.split(/,(?![^(]*\\))/).map(p => p.trim()),
      items = [],
      fonts = {};
    const plain = v =>
        v
          .replace(/url\\([^)]*\\)/g, 'picture')
          .replace(/(?:rgba?|oklab|oklch|color|lab|lch|hsla?)\\((?:[^()]|\\([^()]*\\))*\\)/g, c => hex(c)),
      clean = v => plain(v).slice(0, 320);
    const cast = v =>
      parts(plain(v))
        .filter(p => !/#[0-9a-f]{6}\\/0(?![.\\d])/.test(p))
        .slice(0, 5)
        .join(', '); // a shadow drawn in nothing is no shadow
    const at = r => ({ x: n(r.x + scrollX), y: n(r.y + scrollY), w: n(r.width), h: n(r.height) });
    const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const words = (s, more) => ({
      kind: 'text',
      size: n(s.fontSize),
      weight: +s.fontWeight || 400,
      line: n(s.lineHeight),
      track: +((parseFloat(s.letterSpacing) || 0) / parseFloat(s.fontSize)).toFixed(3),
      font: s.fontFamily.split(',')[0].replace(/["']/g, ''),
      colour: s.backgroundClip === 'text' ? 'gradient' : hex(s.color),
      ...more,
    });
    for (const e of [document.body, ...document.body.querySelectorAll('*')]) {
      if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|BR|OPTION)$/.test(e.tagName) || !seen(e)) continue;
      const s = getComputedStyle(e),
        r = e.getBoundingClientRect(),
        tag = e.tagName.toLowerCase();
      if (r.y + scrollY > tall || r.right < 0 || r.x > innerWidth) continue;
      if (e.parentElement?.closest('svg')) continue;
      if (/^(svg|img|canvas|video|iframe)$/.test(tag)) {
        if (r.width > 5 && r.height > 5) items.push({ kind: 'picture', tag, ...at(r) });
        continue;
      }
      if (e.matches('input,textarea') && e.placeholder && !e.value) {
        const p = getComputedStyle(e, '::placeholder');
        items.push(
          words(p, {
            tag: 'placeholder',
            x: n(r.x + scrollX + parseFloat(s.paddingLeft)),
            y: n(r.y + scrollY + parseFloat(s.paddingTop)),
            w: 0,
            h: n(s.lineHeight),
            align: 'left',
            letters: e.placeholder.length,
            lines: 1,
            size: n(s.fontSize),
            line: n(s.lineHeight),
          }),
        );
      }
      const own = [...e.childNodes].filter(t => t.nodeType === 3 && t.data.trim());
      if (own.length && r.width > 1 && r.height > 1) {
        const rects = own
          .flatMap(t => {
            const g = document.createRange();
            g.selectNodeContents(t);
            return [...g.getClientRects()];
          })
          .filter(q => q.width > 1);
        if (!rects.length) continue;
        const x = Math.min(...rects.map(q => q.left)),
          y = Math.min(...rects.map(q => q.top)),
          right = Math.max(...rects.map(q => q.right)),
          low = Math.max(...rects.map(q => q.bottom)),
          mid = (x + right) / 2;
        const align =
          /center/.test(s.textAlign) || Math.abs(mid - innerWidth / 2) < 3
            ? 'centre'
            : /right|end/.test(s.textAlign)
              ? 'right'
              : 'left';
        const face = s.fontFamily.split(',')[0].replace(/["']/g, '');
        if (!(face in fonts)) {
          fonts[face] = Object.keys(fonts).length;
          e.setAttribute('data-match-font', fonts[face]);
        }
        items.push(
          words(s, {
            tag,
            x: n(x + scrollX),
            y: n(y + scrollY),
            w: n(right - x),
            h: n(low - y),
            align,
            letters: own.map(t => t.data.trim()).join(' ').length,
            lines: new Set(rects.map(q => Math.round(q.top / 6))).size,
            ...(s.textTransform === 'uppercase' ? { capitals: true } : {}),
          }),
        );
      }
      const fill = rgba(s.backgroundColor)[3] > 0.02,
        art = s.backgroundImage !== 'none' && s.backgroundClip !== 'text',
        side = ['Top', 'Right', 'Bottom', 'Left'].filter(
          k => parseFloat(s['border' + k + 'Width']) > 0 && rgba(s['border' + k + 'Color'])[3] > 0.02,
        ),
        shadow = s.boxShadow === 'none' ? '' : cast(s.boxShadow);
      if (
        (fill || art || side.length || shadow || s.backdropFilter !== 'none') &&
        r.width >= 8 &&
        r.height >= 1
      )
        items.push({
          kind: 'box',
          tag,
          ...at(r),
          radius: Math.min(n(s.borderTopLeftRadius), n(r.height / 2), n(r.width / 2)),
          ...(fill ? { fill: hex(s.backgroundColor) } : {}),
          ...(art ? { art: clean(s.backgroundImage) } : {}),
          ...(side.length
            ? {
                border:
                  side.length === 4
                    ? n(s.borderTopWidth) + 'px ' + hex(s.borderTopColor)
                    : side
                        .map(
                          k =>
                            k.toLowerCase() +
                            ' ' +
                            n(s['border' + k + 'Width']) +
                            'px ' +
                            hex(s['border' + k + 'Color']),
                        )
                        .join(', '),
              }
            : {}),
          ...(shadow ? { shadow } : {}),
          ...(s.backdropFilter !== 'none' ? { glass: s.backdropFilter } : {}),
          pad: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(n).join(' '),
        });
      for (const k of ['::before', '::after']) {
        const p = getComputedStyle(e, k);
        if (p.content !== 'none' && p.backgroundImage !== 'none' && parseFloat(p.width) > 16)
          items.push({
            kind: 'drawn',
            tag: tag + k,
            ...at(r),
            radius: Math.min(
              n(p.borderTopLeftRadius) || n(s.borderTopLeftRadius),
              n(r.height / 2),
              n(r.width / 2),
            ),
            art: clean(p.backgroundImage),
            size: n(p.width) + ' x ' + n(p.height),
            ...(p.filter !== 'none' ? { filter: p.filter } : {}),
            ...(p.boxShadow !== 'none' && cast(p.boxShadow) ? { shadow: cast(p.boxShadow) } : {}),
          });
      }
    }
    const moves = document
      .getAnimations()
      .slice(0, 24)
      .map(a => {
        const t = a.effect?.getTiming?.() || {},
          k = a.effect?.getKeyframes?.() || [];
        return {
          what: [...new Set(k.flatMap(f => Object.keys(f)))]
            .filter(p => !/offset|easing|composite/i.test(p))
            .join(', '),
          ms: Math.round(+t.duration || 0),
          times: t.iterations === Infinity ? 'for ever' : t.iterations,
          easing: t.easing === 'linear' ? k[0]?.easing || 'linear' : t.easing,
          on: a.effect?.target?.tagName?.toLowerCase(),
        };
      });
    const press = [
      ...new Set(
        [...document.querySelectorAll('a,button,input,textarea')].filter(seen).map(e => {
          const s = getComputedStyle(e);
          return s.transitionDuration.split(',').some(d => parseFloat(d) > 0)
            ? s.transitionProperty.slice(0, 60) +
                ' ' +
                s.transitionDuration.split(',')[0] +
                ' ' +
                s.transitionTimingFunction.split(/,(?![^(]*\\))/)[0]
            : '';
        }),
      ),
    ]
      .filter(Boolean)
      .slice(0, 5);
    const path = e => {
      if (e.id) return '#' + CSS.escape(e.id);
      for (const c of e.classList)
        if (document.getElementsByClassName(c).length === 1) return '.' + CSS.escape(c);
      const p = e.parentElement;
      return p && p !== document.body
        ? path(p) + ' > :nth-child(' + ([...p.children].indexOf(e) + 1) + ')'
        : 'body > :nth-child(' + ([...document.body.children].indexOf(e) + 1) + ')';
    };
    const fixed = [...document.body.querySelectorAll('*')]
      .filter(
        e =>
          /fixed|sticky/.test(getComputedStyle(e).position) &&
          seen(e) &&
          e.offsetWidth > 30 &&
          e.offsetHeight > 20 &&
          !e.parentElement.closest('[data-match-fixed]') &&
          (e.setAttribute('data-match-fixed', ''), true),
      )
      .slice(0, 6)
      .map(e => ({ ...at(e.getBoundingClientRect()), path: path(e) }));
    const root = getComputedStyle(document.documentElement).backgroundColor,
      body = getComputedStyle(document.body),
      paper = rgba(body.backgroundColor)[3] ? body.backgroundColor : rgba(root)[3] ? root : '#fff';
    items.sort((a, b) => a.y - b.y || a.x - b.x);
    return {
      width: innerWidth,
      height: document.documentElement.scrollHeight,
      paper: hex(paper),
      items,
      fonts,
      moves,
      press,
      fixed,
    };
  }`;

// Three pictures in a row: theirs, ours, and what differs
const sheet = `async (a, b, tall) => {
    const load = s =>
        new Promise((y, n) => {
          const i = new Image();
          i.onload = () => y(i);
          i.onerror = n;
          i.src = s;
        }),
      [p, q] = [await load(a), await load(b)],
      w = p.width,
      k = w / q.width,
      h = Math.min(tall, Math.max(p.height, Math.round(q.height * k))),
      c = Object.assign(document.createElement('canvas'), { width: w * 3 + 40, height: h }),
      x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#808080';
    x.fillRect(0, 0, c.width, h);
    x.drawImage(p, 0, 0);
    x.drawImage(q, w + 20, 0, w, q.height * k);
    const u = x.getImageData(0, 0, w, h),
      v = x.getImageData(w + 20, 0, w, h),
      light = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    let far = 0;
    for (let i = 0; i < u.data.length; i += 4) {
      const d = Math.abs(light(u.data, i) - light(v.data, i));
      if (d > 40) far++;
      const g = 255 - Math.min(255, d * 1.6);
      u.data[i] = 255;
      u.data[i + 1] = u.data[i + 2] = g;
      u.data[i + 3] = 255;
    }
    x.putImageData(u, w * 2 + 40, 0);
    return { png: c.toDataURL('image/png').split(',')[1], far: Math.round((far / (w * h)) * 1000) / 10 };
  }`;

// The colours of the ground, where no code gives them away, and what moves without the browser knowing: from two pictures taken a moment apart
const watch = `async (a, b, items) => {
    const load = async s => {
        const i = new Image();
        await new Promise((y, n) => {
          i.onload = y;
          i.onerror = n;
          i.src = 'data:image/png;base64,' + s;
        });
        const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }),
          x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(i, 0, 0);
        return x.getImageData(0, 0, i.width, i.height);
      },
      [p, q] = [await load(a), await load(b)],
      W = p.width,
      H = p.height;
    const hex = (x, y) => {
        const i = (Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x))) * 4;
        return '#' + [0, 1, 2].map(k => p.data[i + k].toString(16).padStart(2, '0')).join('');
      },
      rows = Math.min(16, Math.ceil(H / 75));
    const ground = Array.from({ length: rows + 1 }, (_, r) => {
      const y = Math.min(H - 1, (r / rows) * H);
      return [Math.round(y), hex(W * 0.015, y), hex(W * 0.5, y), hex(W * 0.985, y)];
    });
    const live = items
      .filter(t => t.w * t.h > 60 && t.w * t.h < W * H * 0.5)
      .filter(t => {
        let far = 0,
          all = 0;
        const step = Math.max(2, Math.ceil(Math.sqrt((t.w * t.h) / 4000)));
        for (let y = Math.max(0, t.y | 0); y < Math.min(H, t.y + t.h); y += step)
          for (let x = Math.max(0, t.x | 0); x < Math.min(W, t.x + t.w); x += step) {
            const i = (y * W + x) * 4;
            all++;
            if (
              Math.abs(p.data[i] - q.data[i]) +
                Math.abs(p.data[i + 1] - q.data[i + 1]) +
                Math.abs(p.data[i + 2] - q.data[i + 2]) >
              36
            )
              far++;
          }
        return all && far / all > 0.012;
      });
    return {
      ground,
      live: live.slice(0, 14).map(t => ({ x: t.x, y: t.y, w: t.w, h: t.h, kind: t.kind, tag: t.tag })),
    };
  }`;

const under = `async (a, b, on, all) => {
    const load = async s => {
        const i = new Image();
        await new Promise((y, n) => {
          i.onload = y;
          i.onerror = n;
          i.src = 'data:image/png;base64,' + s;
        });
        const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }),
          x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(i, 0, 0);
        return x.getImageData(0, 0, i.width, i.height);
      },
      [p, q] = [await load(a), await load(b)],
      W = Math.min(p.width, q.width),
      H = Math.min(p.height, q.height),
      px = (d, x, y) => {
        const i = (y * d.width + x) * 4;
        return [d.data[i], d.data[i + 1], d.data[i + 2]];
      };
    let sum = 0,
      n = 0,
      most = 0,
      at = 0;
    for (let r = 0; r <= 24; r++)
      for (let c = 0; c <= 10; c++) {
        const x = Math.min(W - 1, Math.round((0.01 + c * 0.098) * W)),
          y = Math.min(H - 1, Math.round((r / 24) * (H - 1)));
        if (on.some(t => x > t.x - 10 && x < t.x + t.w + 10 && y > t.y - 10 && y < t.y + t.h + 10)) continue;
        const [u, v] = [px(p, x, y), px(q, x, y)],
          light = v => 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2],
          d = all ? Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / 1.73 : Math.abs(light(u) - light(v));
        sum += d;
        n++;
        if (d > most) {
          most = d;
          at = y;
        }
      }
    return n ? { mean: Math.round(sum / n), most: Math.round(most), at } : null;
  }`;
// How a page arrives: the first seconds as a row of small pictures
const strip = `async list => {
    const all = await Promise.all(
        list.map(async s => {
          const i = new Image();
          await new Promise((y, n) => {
            i.onload = y;
            i.onerror = n;
            i.src = 'data:image/jpeg;base64,' + s;
          });
          return i;
        }),
      ),
      w = all[0].width,
      h = all[0].height,
      c = Object.assign(document.createElement('canvas'), { width: (w + 8) * all.length, height: h }),
      x = c.getContext('2d');
    x.fillStyle = '#808080';
    x.fillRect(0, 0, c.width, h);
    all.forEach((i, n) => x.drawImage(i, n * (w + 8), 0));
    const steps = all.slice(1).map((_, n) => {
      const p = x.getImageData(n * (w + 8), 0, w, h).data,
        q = x.getImageData((n + 1) * (w + 8), 0, w, h).data;
      let l = w,
        r = 0,
        u = h,
        d = 0,
        far = 0;
      for (let k = 0; k < p.length; k += 4)
        if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 60) {
          const a = (k / 4) % w,
            b = Math.floor(k / 4 / w);
          far++;
          l = Math.min(l, a);
          r = Math.max(r, a);
          u = Math.min(u, b);
          d = Math.max(d, b);
        }
      return far > 12 ? [l, u, r - l, d - u].map(v => Math.round(v / 0.3)) : null;
    });
    return { png: c.toDataURL('image/png').split(',')[1], steps };
  }`,
  BEATS = [100, 500, 1000, 1700, 2600];

const tiles = `async list => {
    const all = await Promise.all(
        list.map(async s => {
          const i = new Image();
          await new Promise((y, n) => {
            i.onload = y;
            i.onerror = n;
            i.src = 'data:image/png;base64,' + s;
          });
          return i;
        }),
      ),
      w = all[0].width,
      h = all[0].height,
      n = Math.max(1, Math.floor(1560 / (w + 8))),
      c = Object.assign(document.createElement('canvas'), {
        width: n * (w + 8),
        height: Math.ceil(all.length / n) * (h + 8),
      }),
      x = c.getContext('2d');
    x.fillStyle = '#808080';
    x.fillRect(0, 0, c.width, c.height);
    all.forEach((i, k) => x.drawImage(i, (k % n) * (w + 8), Math.floor(k / n) * (h + 8)));
    return c.toDataURL('image/png').split(',')[1];
  }`;

// ---- the browser ----
const TYPE = {
    html: 'text/html',
    css: 'text/css',
    js: 'text/javascript',
    mjs: 'text/javascript',
    json: 'application/json',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    avif: 'image/avif',
    woff2: 'font/woff2',
    mp4: 'video/mp4',
  },
  servers = [];
async function address(page) {
  if (/^https?:/.test(page)) return page;
  const file = path.resolve(page),
    root = path.resolve(
      opt('root') && file.startsWith(path.resolve(opt('root')) + path.sep) ? opt('root') : path.dirname(file),
    );
  if (!fs.existsSync(file)) throw new Error('No such page: ' + file);
  const server = http.createServer((q, r) => {
    const f = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (!f.startsWith(root)) return r.writeHead(403).end();
    fs.readFile(f, (e, d) =>
      e
        ? r.writeHead(404).end()
        : r
            .writeHead(200, {
              'content-type': (TYPE[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8',
            })
            .end(d),
    );
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}/${path.relative(root, file).split(path.sep).map(encodeURIComponent).join('/')}`;
}
async function browser(desk) {
  // desk: a second one for working on the pictures, where no site's rules apply
  const site = await openBrowser('match'),
    { send, run } = site;
  let loaded = () => {};
  site.on('Page.loadEventFired', () => loaded());
  await send('Page.enable');
  return {
    run,
    work: desk?.run,
    async visit(url, width, film) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height: width < 600 ? 844 : 900,
        deviceScaleFactor: 1,
        mobile: width < 600,
      });
      await send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-color-scheme', value: opt('scheme') || 'light' }],
      });
      const l = new Promise(r => {
          loaded = r;
        }),
        nav = await send('Page.navigate', { url });
      if (nav.errorText) throw new Error(`${url}: ${nav.errorText}`);
      await Promise.race([l, wait(20000)]);
      const t0 = Date.now(),
        frames = [];
      if (film)
        for (const beat of BEATS) {
          await wait(Math.max(0, beat - (Date.now() - t0)));
          frames.push(
            (
              await send('Page.captureScreenshot', {
                format: 'jpeg',
                quality: 70,
                clip: { x: 0, y: 0, width, height: 900, scale: 0.3 },
              })
            ).data,
          );
        }
      await wait(
        Math.max(200, +(opt('wait') || (/127\.0\.0\.1|localhost/.test(url) ? 1200 : 4000)) - (Date.now() - t0)),
      );
      await run(
        `(async () => {
            const h = Math.min(document.documentElement.scrollHeight, ${tall});
            for (let y = 0; y < h; y += 500) {
              scrollTo({ top: y, behavior: 'instant' });
              await new Promise(r => setTimeout(r, 110));
            }
            scrollTo({ top: 0, behavior: 'instant' });
            await new Promise(r => setTimeout(r, 350));
          })()`,
      );
      return frames;
    }, // once through, so what waits for a scroll is there
    async film(url, [x, y, width, height]) {
      const nav = send('Page.navigate', { url }),
        t0 = Date.now(),
        list = [];
      await nav;
      let last = '';
      while (Date.now() - t0 < 5000 && list.length < 36) {
        const { data } = await send('Page.captureScreenshot', {
          format: 'png',
          clip: { x, y, width, height, scale: 1 },
        }).catch(() => ({}));
        if (data && data !== last) list.push([Date.now() - t0, data]);
        last = data;
        await wait(60);
      }
      return list;
    },
    // Short pages in one go. Long ones, and pages full of moving pictures, screen by screen as a visitor sees them. Twice, a moment apart, to see what moves
    async shot(twice) {
      const [w, h, high] = await run(
          `[innerWidth, Math.min(document.documentElement.scrollHeight, ${tall}), innerHeight]`,
        ),
        take = clip =>
          send(
            'Page.captureScreenshot',
            {
              format: 'png',
              ...(clip ? { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } } : {}),
            },
            12000,
          ).then(d => d.data);
      if (h <= 2600)
        try {
          const one = await take(true);
          if (!twice) return { w, h, tiles: [[0, one]] };
          await wait(900);
          return { w, h, tiles: [[0, one, await take(true)]] };
        } catch {
          /* then piece by piece */
        }
      const tiles = [];
      for (let y = 0; y < h; y += high) {
        const at = await run(
          `(async () => {
              scrollTo({ top: ${y}, behavior: 'instant' });
              if (${y})
                document.querySelectorAll('[data-match-fixed]').forEach(e => {
                  if (getComputedStyle(e).position === 'fixed') e.style.setProperty('visibility', 'hidden', 'important');
                });
              await new Promise(r => setTimeout(r, 420));
              return scrollY;
            })()`,
        );
        const one = await take().catch(() => null),
          two = twice && one ? (await wait(420), await take().catch(() => one)) : one;
        tiles.push([at, one, two]);
      }
      return { w, h, tiles };
    },
    develop: ({ w, h, tiles }) =>
      tiles.length === 1
        ? tiles[0].slice(1)
        : desk.run(
            `(async (w, h, tiles) => {
                const out = [];
                for (const k of [1, 2]) {
                  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }),
                    x = c.getContext('2d');
                  x.fillStyle = '#808080';
                  x.fillRect(0, 0, w, h);
                  for (const t of tiles) {
                    if (!t[k]) continue;
                    const i = new Image();
                    await new Promise((y, n) => {
                      i.onload = y;
                      i.onerror = n;
                      i.src = 'data:image/png;base64,' + t[k];
                    });
                    x.drawImage(i, 0, t[0]);
                  }
                  out.push(c.toDataURL('image/png').split(',')[1]);
                }
                return out;
              })(${w}, ${h}, ${JSON.stringify(tiles)})`,
          ),
    async faces(fonts) {
      // the font really drawn, when the page only gives it a code name
      await send('DOM.enable');
      await send('CSS.enable');
      const { root } = await send('DOM.getDocument'),
        names = {};
      for (const [face, i] of Object.entries(fonts)) {
        try {
          const { nodeId } = await send('DOM.querySelector', {
              nodeId: root.nodeId,
              selector: `[data-match-font="${i}"]`,
            }),
            { fonts: used } = await send('CSS.getPlatformFontsForNode', { nodeId });
          names[face] = used.sort((a, b) => b.glyphCount - a.glyphCount)[0]?.familyName || face;
        } catch {
          names[face] = face;
        }
      }
      return names;
    },
    quit: site.quit,
  };
}
const sum = art => {
  const kinds = [...art.matchAll(/(repeating-)?(linear|radial|conic)-gradient/g)].map(k => k[2]),
    colours = [...new Set(art.match(/#[0-9a-f]{6}/g) || [])];
  return kinds.length
    ? `${count(kinds)
        .map(([k, c]) => (c > 1 ? c + ' ' : '') + k)
        .join(' and ')} gradient${kinds.length > 1 ? 's' : ''} in ${colours.slice(0, 6).join(', ')}`
    : 'picture';
};
const say = t => process.stderr.write(`${t}\n`); // progress, apart from the report
const read = async (b, page) => {
  const url = await address(page),
    all = {};
  for (const w of WIDTHS) {
    say(`${page.slice(0, 60)} at ${w}: opening`);
    const frames = await b.visit(url, w, task === 'measure' && w === WIDTHS[0]),
      m = await b.run(`(${look})(${JSON.stringify(opt('hide') || '')}, ${tall})`),
      names = (say(`  ${m.items.length} parts, ${m.height} high`), await b.faces(m.fonts));
    m.items.forEach(t => {
      if (t.font) t.font = names[t.font] || t.font;
      if (t.art && !args.includes('--own')) t.art = sum(t.art);
    });
    delete m.fonts;
    say('  taking the picture');
    const raw = await b.shot(task === 'measure');
    const [png, again] = await b.develop(raw);
    let more = {};
    if (task === 'measure') {
      more = await b.work(
        `(${watch})(${JSON.stringify(png)}, ${JSON.stringify(again || png)}, ${JSON.stringify(m.items.map(({ x, y, w, h, kind, tag }) => ({ x, y, w, h, kind, tag })))})`,
      );
    }
    if (frames.length) all.start = await b.work(`(${strip})(${JSON.stringify(frames)})`);
    all[w] = { ...m, ...more, png };
  }
  return all;
};

// ---- in words ----
const seenAs = t =>
  t.kind === 'text'
    ? `${t.tag === 'placeholder' ? 'placeholder' : 'text'} ${t.size}/${t.line} weight ${t.weight}${t.track ? ` tracking ${t.track}em` : ''} ${t.font} ${t.colour}${t.capitals ? ' capitals' : ''}, ${t.align}, ${t.letters} letters${t.lines > 1 ? ` on ${t.lines} lines` : ''}`
    : t.kind === 'picture'
      ? `picture (${t.tag})`
      : t.kind === 'drawn'
        ? `drawn behind ${t.tag}, ${t.size}: ${t.art}${t.filter ? ` filter ${t.filter}` : ''}`
        : `${/button|input|textarea/.test(t.tag) ? t.tag : 'box'} radius ${t.radius}${t.fill ? ` fill ${t.fill}` : ''}${t.border ? ` border ${t.border}` : ''}${t.shadow ? ` shadow ${t.shadow}` : ''}${t.glass ? ` glass ${t.glass}` : ''}${t.pad !== '0 0 0 0' ? ` padding ${t.pad}` : ''}${t.art ? ` ground ${t.art}` : ''}`;
const count = list => [...list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
function tell(w, m) {
  const text = m.items.filter(t => t.kind === 'text'),
    left = count(m.items.filter(t => t.w && t.kind !== 'drawn').map(t => Math.round(t.x))).slice(0, 4);
  return [
    `## ${w} wide, ${m.height} high, page ${m.paper}`,
    `Type: ${count(text.map(t => `${t.size}/${t.weight}`))
      .slice(0, 8)
      .map(([k, c]) => `${k}${c > 1 ? ` x${c}` : ''}`)
      .join(', ')}   Corners: ${
      count(m.items.filter(t => t.kind === 'box').map(t => t.radius))
        .slice(0, 6)
        .map(([k]) => k)
        .join(', ') || 'none'
    }   Left edges: ${left.map(([k]) => k).join(', ')}`,
    '',
    ...m.items.map(t => `y ${t.y}  x ${t.x}  ${t.w} x ${t.h}  ${seenAs(t)}`),
    ...(m.moves.length
      ? [
          '',
          'Moving now:',
          ...m.moves.map(a => `  ${a.on}: ${a.what || 'by script'}, ${a.ms} ms, ${a.times}, ${a.easing}`),
        ]
      : []),
    ...(m.live?.length
      ? [
          '',
          'Moves by script: ' +
            m.live
              .map(
                t =>
                  `${t.kind} (${t.tag}) at ${Math.round(t.x)},${Math.round(t.y)} ${Math.round(t.w)} x ${Math.round(t.h)}`,
              )
              .join('; '),
        ]
      : []),
    ...(m.fixed?.length
      ? [
          '',
          'Fixed on the screen. Hide what is not part of the design and measure again:',
          ...m.fixed.map(
            f =>
              `  --hide "${f.path}"   ${Math.round(f.w)} x ${Math.round(f.h)} at ${Math.round(f.x)},${Math.round(f.y)}`,
          ),
        ]
      : []),
    ...(m.ground
      ? [
          '',
          'Ground, sampled from the picture (y: left edge, middle, right edge; the middle may hit a word):',
          ...m.ground.map(([y, ...c]) => `  ${y}: ${c.join('  ')}`),
        ]
      : []),
    ...(m.press.length ? ['', 'Answers to the pointer: ' + m.press.join(' | ')] : []),
    '',
  ].join('\n');
}

// ---- how far apart ----
const rgb = c => (/^#[0-9a-f]{6}/i.test(c || '') ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : null),
  bright = c => {
    const v = rgb(c);
    return v && (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255;
  };
const anchor = t => (t.kind !== 'text' || t.align === 'centre' ? t.x + t.w / 2 : t.align === 'right' ? t.x + t.w : t.x);
function differ(a, b, W) {
  const d = [],
    say = (k, ours, theirs) => d.push(`${k} ${ours}, reference ${theirs}`),
    off = (x, y, px, part = 0.03) => Math.abs(x - y) > Math.max(px, Math.abs(x) * part);
  if (a.kind === 'text') {
    if (off(a.size, b.size, 0.6, 0.04)) say('size', b.size, a.size);
    if (Math.abs(a.weight - b.weight) >= 90) say('weight', b.weight, a.weight);
    if (Math.abs(a.track - b.track) > 0.007) say('tracking', b.track + 'em', a.track + 'em');
    if (off(a.line, b.line, 2, 0.05)) say('line height', b.line, a.line);
    if (a.lines !== b.lines && Math.abs(a.letters - b.letters) / a.letters < 0.1) say('lines', b.lines, a.lines);
    if (exact && a.font !== b.font) say('font', b.font, a.font);
  }
  if (a.kind !== 'text') {
    const fits = !exact && a.kind === 'box' && a.h < 70 && a.w < W * 0.8;
    if (off(a.w, b.w, 6, fits ? 0.15 : 0.03)) say('width', b.w, a.w);
    if (off(a.h, b.h, 6)) say('height', b.h, a.h);
  }
  if (a.kind === 'box') {
    if (Math.abs(a.radius - b.radius) > 2.5) say('radius', b.radius, a.radius);
    if (!!a.shadow !== !!b.shadow)
      d.push(a.shadow ? 'no shadow, the reference has one' : 'a shadow the reference has not');
    if (!!a.border !== !!b.border && !a.shadow && !b.shadow)
      d.push(a.border ? 'no border, the reference has one' : 'a border the reference has not');
  }
  if (off(anchor(a), anchor(b), Math.max(exact ? 6 : 14, W * 0.011), 0))
    say(
      a.kind === 'text' && a.align !== 'centre' ? 'edge at' : 'centre at',
      Math.round(anchor(b)),
      Math.round(anchor(a)),
    );
  const [p, q] = a.kind === 'text' ? [a.colour, b.colour] : [a.fill, b.fill],
    [l, m] = [bright(p), bright(q)];
  if (l != null && m != null && Math.abs(l - m) > 0.3)
    d.push(m < l ? 'much darker than the reference' : 'much lighter than the reference');
  if (exact && rgb(p) && rgb(q) && Math.hypot(...rgb(p).map((v, i) => v - rgb(q)[i])) > 14) say('colour', q, p);
  return d;
}
const near = (a, b, px) => ['x', 'y', 'w', 'h'].every(k => Math.abs(a[k] - b[k]) <= px);
function parts(m, W) {
  // what people see, not how it was nested: boxes on the same rectangle are one, and what fills the screen is the ground
  const list = [];
  for (let t of m.items) {
    if (t.kind === 'drawn') t = { ...t, kind: 'box', tag: t.tag.split('::')[0] };
    if (t.tag === 'body' || (t.kind !== 'text' && t.w >= W * 0.97 && t.h >= (W < 600 ? 844 : 900) * 0.6)) continue;
    const twin = t.kind === 'box' && list.find(p => p.kind === 'box' && near(p, t, 3));
    if (!twin) {
      list.push({ ...t });
      continue;
    }
    twin.radius = Math.max(twin.radius, t.radius);
    for (const k of ['shadow', 'border']) twin[k] ||= t[k];
    if (t.art) {
      twin.art = t.art;
      delete twin.fill;
    } else if (t.fill && !twin.art && !/\//.test(t.fill)) twin.fill = t.fill;
    if (/button|input|textarea/.test(t.tag)) twin.tag = t.tag;
  }
  return list;
}
function weigh(a, b, W) {
  // pairs each part of the reference with the nearest part of ours of the same kind
  const A = parts(a, W).filter(t => t.w * t.h > 90 || t.kind === 'text'),
    B = parts(b, W),
    all = [],
    lines = [];
  A.forEach((p, i) =>
    B.forEach((q, j) => {
      if (p.kind !== q.kind) return;
      const far = Math.hypot(((anchor(p) - anchor(q)) / W) * 3, (p.y - q.y) / 260),
        size =
          p.kind === 'text'
            ? Math.abs(Math.log((p.size || 1) / (q.size || 1))) * 1.6
            : Math.abs(Math.log((p.w + 4) / (q.w + 4))) * 0.6 + Math.abs(Math.log((p.h + 4) / (q.h + 4))) * 0.6;
      const cost = far + size + (p.tag === q.tag ? 0 : 0.06);
      if (cost < 1.25) all.push([cost, i, j]);
    }),
  );
  const mine = new Map(),
    used = new Set();
  for (const [, i, j] of all.sort((x, y) => x[0] - y[0]))
    if (!mine.has(i) && !used.has(j)) {
      mine.set(i, j);
      used.add(j);
    }
  const pairs = [...mine]
    .map(([i, j]) => ({ a: A[i], b: B[j], dy: Math.round(B[j].y - A[i].y), d: differ(A[i], B[j], W) }))
    .sort((x, y) => x.a.y - y.a.y);
  let base = 0;
  pairs.forEach((p, i) => {
    const off = p.dy - base;
    if (Math.abs(off) <= 8) return;
    p.moved = true;
    const next = pairs.slice(i + 1, i + 5),
      stays = next.length > 1 && next.filter(q => Math.abs(q.dy - p.dy) <= 8).length * 2 >= next.length,
      how = `${Math.abs(off)}px ${off > 0 ? 'lower' : 'higher'}`;
    if (stays) base = p.dy;
    lines.push([
      p.a.y,
      stays
        ? `From y ${Math.round(p.a.y)} on, everything sits ${how}. Counted once`
        : `${name(p.a)} at y ${Math.round(p.a.y)} sits ${how}`,
    ]);
  }); // one longer text pushes the rest down: that is one difference
  for (const p of pairs)
    if (p.d.length) lines.push([p.a.y, `${name(p.a)} at y ${Math.round(p.a.y)}: ${p.d.join('; ')}`]);
  let gone = A.filter((_, i) => !mine.has(i)),
    more = B.filter((q, j) => !used.has(j) && (q.w * q.h > 400 || q.kind === 'text'));
  const mark = t => t.kind === 'picture' && t.h <= 90 && t.w <= 280,
    rows = [];
  for (const t of A.filter(mark)) {
    const y = t.y + t.h / 2,
      row = rows.find(r => Math.abs(r.y - y) < 14);
    row ? row.list.push(t) : rows.push({ y, list: [t] });
  }
  let whole = A.length;
  for (const row of rows.filter(r => r.list.length > 1 && r.list.some(t => gone.includes(t)))) {
    // a row of logos is content: what stands there now is the user's business
    const here = more.filter(t => (t.kind === 'text' || mark(t)) && Math.abs(t.y + t.h / 2 - row.y - base) < 40);
    whole -= row.list.filter(t => gone.includes(t)).length;
    gone = gone.filter(t => !row.list.includes(t));
    more = more.filter(t => !here.includes(t));
    lines.push([
      row.y,
      `The row of ${row.list.length} small pictures at y ${Math.round(row.y)} ${here.length ? `has ${here.length} ${here.every(t => t.kind === 'text') ? 'words' : 'parts'} here` : 'is left out'}: not counted, right if that is the user's content`,
    ]);
  }
  gone.forEach(t =>
    lines.push([
      t.y,
      `Missing: ${name(t)} at y ${Math.round(t.y)}, x ${Math.round(t.x)}, ${Math.round(t.w)} x ${Math.round(t.h)}`,
    ]),
  );
  more
    .slice(0, 12)
    .forEach(t =>
      lines.push([
        t.y,
        `Not in the reference: ${name(t)} at y ${Math.round(t.y)}, x ${Math.round(t.x)}, ${Math.round(t.w)} x ${Math.round(t.h)}`,
      ]),
    );
  const good = pairs.filter(p => !p.d.length && !p.moved).length;
  return {
    score: Math.floor((good / (whole + more.length || 1)) * 100),
    good,
    whole: whole + more.length,
    lines: lines.sort((x, y) => x[0] - y[0]).map(l => l[1]),
  };
}
const name = t =>
  t.kind === 'text'
    ? `${t.tag === 'placeholder' ? 'Placeholder' : 'Text'} ${t.size}px`
    : t.kind === 'picture'
      ? `Picture (${t.tag})`
      : /button|input|textarea/.test(t.tag)
        ? t.tag[0].toUpperCase() + t.tag.slice(1)
        : `Box ${Math.round(t.w)} x ${Math.round(t.h)}`;

let b,
  code = 2;
try {
  const desk = await browser();
  b = await browser(desk);
  b.desk = desk;
  const save = (f, data, how) => {
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, f), data, how);
  };
  if (task === 'measure') {
    const m = await read(b, pages[0]);
    const start = m.start;
    delete m.start;
    if (start) save('start-1440.png', start.png, 'base64');
    for (const w of WIDTHS) {
      save(`reference-${w}.png`, m[w].png, 'base64');
      delete m[w].png;
      console.log(tell(w, m[w]));
    }
    save('reference.json', JSON.stringify(m));
    code = 0;
    const late =
      start?.steps
        .map((r, i) => r && `${BEATS[i]} to ${BEATS[i + 1]} ms: ${r[2]} x ${r[3]} at ${r[0]},${r[1]}`)
        .filter(Boolean) || [];
    if (late.length)
      console.log(
        `It arrives in steps:\n${late.map(l => '  ' + l).join('\n')}\nSomething that comes late is usually an entrance, not a delay. Film it before you call it one: --film "x,y,width,height"\n`,
      );
    if (opt('film')) {
      const url = await address(pages[0]);
      await b.visit(url, 1440);
      const seen = await b.film(url, opt('film').split(',').map(Number));
      await b.visit(url, 1440);
      save('film.png', await b.work(`(${tiles})(${JSON.stringify(seen.map(f => f[1]))})`), 'base64');
      console.log(`film.png: ${seen.length} frames, left to right, at ${seen.map(f => f[0]).join(', ')} ms\n`);
    }
    console.log(
      `Pictures and numbers are in ${out}. start-1440.png shows how it arrives, ${BEATS.join(', ')} ms after loading. They are for measuring only: do not put them in the product.`,
    );
  } else {
    const [ref, ours] = pages,
      picture = /\.(png|jpe?g|webp)$/i.test(ref),
      kept = !picture && fs.existsSync(path.join(ref, 'reference.json'));
    let theirs;
    if (picture) {
      const data = fs.readFileSync(ref).toString('base64'),
        type = TYPE[ref.split('.').pop().toLowerCase()],
        w = await b.work(
          `new Promise((y, n) => { const i = new Image(); i.onload = () => y(i.width); i.onerror = n; i.src = 'data:${type};base64,${data}'; })`,
        );
      WIDTHS.splice(0, 9, w > 1900 ? Math.round(w / 2) : w);
      theirs = { [WIDTHS[0]]: { png: data, type } };
    } // a very wide picture is usually a screenshot at double density
    else if (kept) {
      theirs = JSON.parse(fs.readFileSync(path.join(ref, 'reference.json'), 'utf8'));
      for (const w of WIDTHS) theirs[w].png = fs.readFileSync(path.join(ref, `reference-${w}.png`)).toString('base64');
    } else theirs = await read(b, ref);
    const mine = await read(b, ours),
      report = {};
    await b.run('0');
    for (const w of WIDTHS) {
      const s = await b.work(
        `(${sheet})(${JSON.stringify(`data:${theirs[w].type || 'image/png'};base64,${theirs[w].png}`)}, ${JSON.stringify('data:image/png;base64,' + mine[w].png)}, ${tall})`,
      );
      save(`side-${w}.png`, s.png, 'base64');
      const on = picture
        ? []
        : [...parts(theirs[w], w), ...parts(mine[w], w)].map(({ x, y, w: wide, h }) => ({
            x,
            y,
            w: Math.max(wide, 20),
            h,
          }));
      report[w] = {
        ...(picture ? {} : weigh(theirs[w], mine[w], w)),
        ...(picture
          ? {}
          : {
              ground: await b.work(
                `(${under})(${JSON.stringify(theirs[w].png)}, ${JSON.stringify(mine[w].png)}, ${JSON.stringify(on)}, ${exact})`,
              ),
            }),
        differs: s.far,
      };
    }
    code = WIDTHS.every(w => (report[w].score ?? 100) >= 90 && (report[w].ground?.mean ?? 0) <= 12) ? 0 : 1;
    if (args.includes('--json')) console.log(JSON.stringify(report, null, 1));
    else
      for (const w of WIDTHS) {
        const r = report[w];
        console.log(
          picture
            ? `## ${w} wide: compared as a picture only, ${r.differs}% of it is clearly lighter or darker. Judge it by eye.`
            : `## ${w} wide\nMatch: ${r.score}%   ${r.good} of ${r.whole} parts sit and look the same\n${r.ground ? `Ground: ${exact ? 'colour' : 'brightness'} differs by ${r.ground.mean} of 255 on average, ${r.ground.most} at most (y ${r.ground.at})${r.ground.mean > 12 ? '. Match it first: it is most of what people see' : ''}\n` : ''}${r.lines
                .slice(0, 40)
                .map(l => '- ' + l)
                .join('\n')}${r.lines.length > 40 ? `\n- and ${r.lines.length - 40} more` : ''}`,
        );
      }
    if (!args.includes('--json'))
      console.log(
        `\nLook at side-${WIDTHS.join('.png and side-')}.png in ${out}: theirs, ours, and in red what differs. The number knows nothing of pictures, movement or feel.`,
      );
  }
} catch (e) {
  console.error('Could not finish: ' + e.message);
  code = 2;
} finally {
  servers.forEach(s => s.close());
  await Promise.all([b?.quit(), b?.desk?.quit()]);
}
process.exit(code);
