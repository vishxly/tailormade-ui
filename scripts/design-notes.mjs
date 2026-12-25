#!/usr/bin/env node
// Gives a project a memory for its look: measures the screens that exist, writes it down in DESIGN.md, and says where a new screen departs from it.
//   node design-notes.mjs write <page.html | folder | url> [more] [--notes DESIGN.md] [--root dir]
//   node design-notes.mjs check <page.html | url> [more]          [--notes DESIGN.md] [--root dir] [--json]
// write replaces only the part between its two marks. Everything else in the file belongs to people and is kept to the letter; if someone wrote between the marks, it stops and says so.
// check exits 1 when it finds departures. A line in the part people wrote that says never "Word" is checked too.
// No dependencies. Needs Node 18 or newer (tested on 24) and Chrome, Edge or Chromium. It runs only pages you give it, in a temporary browser profile, presses their
// buttons once with every request that could change data blocked, and sends nothing anywhere. Dates and words are read in English only. When to use it: references/memory.md
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { openBrowser } from './chrome.mjs';

const args = process.argv.slice(2),
  OPTIONS = ['notes', 'root', 'json'],
  opt = n => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : undefined),
  [task, ...given] = args.filter((a, i) => !a.startsWith('--') && !['--notes', '--root'].includes(args[i - 1])),
  odd = args.find(a => a.startsWith('--') && !OPTIONS.includes(a.slice(2))),
  stop = text => {
    console.error(text);
    process.exit(2);
  };
if (odd) stop(`There is no option ${odd}. There are: --notes, --root, --json`);
if (!['write', 'check'].includes(task) || !given.length)
  stop(
    'Usage: node design-notes.mjs write <page.html | folder | url> [more] [--notes DESIGN.md] [--root dir]\n       node design-notes.mjs check <page.html | url> [more] [--notes DESIGN.md] [--json]',
  );

// ---- in the page ----
function inPage() {
  const wait = ms => new Promise(r => setTimeout(r, ms)),
    round = v => Math.round((parseFloat(v) || 0) * 10) / 10,
    css = e => getComputedStyle(e),
    clean = t =>
      (t || '')
        .replace(/[\s|`<>]+/g, ' ')
        .trim()
        .slice(0, 90);
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', {
      willReadFrequently: true,
    }),
    known = new Map();
  const rgba = c => {
    if (known.has(c)) return known.get(c);
    const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(c);
    let v = m && [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]];
    if (!v) {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = c;
      pen.fillRect(0, 0, 1, 1);
      const d = pen.getImageData(0, 0, 1, 1).data;
      v = [d[0], d[1], d[2], d[3] / 255];
    }
    known.set(c, v);
    return v;
  };
  const two = v => Math.round(v).toString(16).padStart(2, '0'),
    hex = v => '#' + two(v[0]) + two(v[1]) + two(v[2]) + (v[3] < 0.995 ? two(v[3] * 255) : ''),
    over = (t, u) => [0, 1, 2].map(i => t[i] * t[3] + u[i] * (1 - t[3])).concat(1);
  const behind = e => {
    const list = [];
    for (let n = e; n; n = n.parentElement) {
      const c = rgba(css(n).backgroundColor);
      if (c[3] > 0) list.push(c);
      if (c[3] > 0.99) break;
    }
    return list.reduceRight(
      (u, t) => over(t, u),
      css(document.documentElement).colorScheme === 'dark' ? [18, 18, 18, 1] : [255, 255, 255, 1],
    );
  };
  const light = c => {
      const [r, g, b] = c.map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    },
    contrast = (a, b) => {
      const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    },
    apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const shown = e => {
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      const r = e.getBoundingClientRect();
      return r.width > 1.5 && r.height > 1.5 && r.right > 0 && r.bottom + scrollY > 0;
    },
    within = root =>
      [root, ...root.querySelectorAll('*')]
        .filter(e => !e.closest('svg,script,style,noscript,template,iframe,canvas') && shown(e))
        .slice(0, 8000),
    ownText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()),
    label = e => {
      let t =
        [(e.innerText || '').trim().split('\n')[0]].find(x => /[\p{L}\p{N}]{2}/u.test(x)) ||
        e.getAttribute?.('aria-label') ||
        e.innerText ||
        e.value ||
        e.placeholder ||
        '';
      for (const k of e.querySelectorAll?.('kbd,[class*=kbd]') || []) t = t.replace(k.innerText, '');
      return clean(t).slice(0, 48);
    };

  // Every rule of every stylesheet that may be read, with the file it stands in
  const rules = [];
  const files = { css: new Set(), js: new Set() };
  const read = (list, file) => {
    for (const r of list) {
      if (r.styleSheet) {
        files.css.add(r.styleSheet.href);
        try {
          read(r.styleSheet.cssRules, r.styleSheet.href);
        } catch {}
      }
      if (r.selectorText) rules.push({ select: r.selectorText, style: r.style, file });
      if (r.cssRules?.length) read(r.cssRules, file);
    }
  };
  for (const s of document.styleSheets) {
    if (s.href) files.css.add(s.href);
    try {
      read(s.cssRules, s.href || '');
    } catch {} // a stylesheet from another server cannot be read
  }
  for (const s of document.querySelectorAll('script[src]')) files.js.add(s.src);
  for (const s of document.querySelectorAll('script[type=module]:not([src])'))
    for (const m of s.textContent.matchAll(/from\s*['"](\.[^'"]+)['"]/g))
      files.js.add(new URL(m[1], document.baseURI).href);
  const matches = (e, select) => {
    try {
      return e.matches(select);
    } catch {
      return false;
    }
  };

  const border = (e, s, on) => {
    for (const side of ['Bottom', 'Top', 'Left', 'Right'])
      if (parseFloat(s[`border${side}Width`]) > 0 && !/none|hidden/.test(s[`border${side}Style`])) {
        const c = rgba(s[`border${side}Color`]);
        if (c[3] > 0.04 && apart(over(c, on), on) > 6) return c;
      }
    const ring = /^(rgba?\([^)]+\)|\S+\([^)]+\)) 0px 0px 0px [12](?:\.\d+)?px/.exec(s.boxShadow);
    if (ring) {
      const c = rgba(ring[1]);
      if (c[3] > 0.04) return c;
    }
    return null;
  };
  const corner = (e, s, r) => {
    const v = parseFloat(s.borderTopLeftRadius) || parseFloat(s.borderBottomRightRadius) || 0;
    if (!v) return 0;
    if (/%/.test(s.borderTopLeftRadius) || v >= Math.min(r.width, r.height) / 2 - 0.6)
      return Math.abs(r.width - r.height) < 3 ? 'circle' : 'full';
    return round(v);
  };

  const NOT = '[role=tablist],[role=listbox],[role=menu],[role=grid],[role=radiogroup],[role=tree],nav,thead,th,label',
    PART =
      '[role=tab],[role=option],[role=menuitem],[role=switch],[role=combobox],[role=radio],[aria-haspopup=listbox]';
  const button = e => {
    if (!e.matches('button,[role=button],input[type=submit],input[type=button],a[href]') || e.matches(PART))
      return null;
    if (
      e.parentElement?.closest(NOT) ||
      e.disabled ||
      e.matches('[aria-pressed=true],[aria-current],[aria-disabled=true]')
    )
      return null;
    const s = css(e),
      r = e.getBoundingClientRect(),
      text = label(e);
    if (r.height > 76 || r.height < 18 || text.length > 44 || !text) return null;
    if (e.tagName === 'A' && /^inline$/.test(s.display)) return null;
    if (e.style.left || e.style.width || e.style.insetInlineStart || e.style.gridColumn) return null; // a bar in a chart or plan
    const around = behind(e.parentElement || e),
      paint = rgba(s.backgroundColor),
      drawn =
        /gradient/.test(s.backgroundImage) &&
        /(rgba?\([^)]+\)|(?:color|oklch|oklab|lab)\([^)]+\))/.exec(s.backgroundImage),
      ground = drawn ? rgba(drawn[1]) : over(paint, around),
      line = border(e, s, over(ground, around)),
      icon = !/[\p{L}\p{N}]{2}/u.test(e.innerText || e.value || ''),
      type =
        contrast(ground, around) >= 2.2 ? 'filled' : apart(ground, around) > 5 ? 'soft' : line ? 'outline' : 'plain';
    if (type === 'plain' && !icon && parseFloat(s.paddingLeft) < 6) return null; // text that can be pressed, not a button to look at
    if (type === 'plain' && r.width > 420) return null; // a whole row
    return {
      type: icon ? 'icon ' + type : type,
      ground: type === 'plain' || type === 'outline' ? '' : hex(drawn ? ground : paint[3] > 0.99 ? paint : ground),
      drawn: !!drawn,
      ink: hex(rgba(s.color)),
      line: line ? hex(line) : '',
      radius: corner(e, s, r),
      height: round(r.height),
      size: round(s.fontSize),
      weight: s.fontWeight,
      side: round(s.paddingLeft),
      label: icon ? '' : text,
      say: text,
      classes: [...e.classList].join('.'),
      danger:
        /danger|destruct|delete/i.test(e.className) || (type === 'filled' && /^(delete|remove|erase)\b/i.test(text)),
    };
  };
  // Where the words of a label stand. Its box says nothing when it holds the field too
  const wordsOf = l => {
    const walk = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());)
      if (n.data.trim() && !n.parentElement.closest('select,textarea,button')) {
        const range = document.createRange();
        range.selectNodeContents(n);
        return range.getBoundingClientRect();
      }
    return null;
  };
  const field = e => {
    if (
      !e.matches('input,select,textarea') ||
      /^(checkbox|radio|range|color|file|submit|button|hidden|image|reset)$/.test(e.type)
    )
      return null;
    // The box that is seen may be the parent, with an icon in it
    let box = e;
    for (let i = 0; i < 2 && !border(box, css(box), behind(box)) && rgba(css(box).backgroundColor)[3] < 0.1; i++) {
      const up = box.parentElement;
      if (!up || up.getBoundingClientRect().height > e.getBoundingClientRect().height + 24) break;
      box = up;
    }
    const s = css(box),
      r = box.getBoundingClientRect(),
      l = e.labels?.[0] && shown(e.labels[0]) ? e.labels[0] : null,
      q = l && wordsOf(l),
      line = border(box, s, behind(box));
    return {
      search: e.type === 'search' || /search|find|filter/i.test(label(e) + e.className + e.id),
      long: e.tagName === 'TEXTAREA',
      height: round(r.height),
      radius: corner(box, s, r),
      ground: hex(behind(box)),
      line: line ? hex(line) : '',
      size: round(css(e).fontSize),
      label: !q ? 'hidden' : q.bottom <= r.top + 4 ? 'above' : 'beside',
      labelSize: l ? round(css(l).fontSize) : 0,
      labelWeight: l ? css(l).fontWeight : '',
      classes: [...box.classList].join('.'),
    };
  };
  const badge = e => {
    if (e.childElementCount > 2 || e.closest('button,a,label,nav,h1,input')) return null;
    const s = css(e),
      r = e.getBoundingClientRect(),
      c = rgba(s.backgroundColor),
      text = label(e);
    if (
      c[3] < 0.04 ||
      r.height > 34 ||
      r.height < 14 ||
      r.width > 220 ||
      !corner(e, s, r) ||
      !/^\p{L}[\p{L} ,'’-]{1,22}$/u.test(text)
    )
      return null;
    return {
      text,
      ground: hex(c),
      ink: hex(rgba(s.color)),
      radius: corner(e, s, r),
      size: round(s.fontSize),
      height: round(r.height),
      classes: [...e.classList].join('.'),
    };
  };
  const kind = e => {
    if (e.closest('nav,[role=navigation]')) return 'navigation';
    const h = e.closest('h1,h2,h3,h4,h5,h6');
    if (h) return h.tagName === 'H1' ? 'page title' : h.tagName.toLowerCase();
    if (e.closest('th,[role=columnheader]')) return 'table head';
    if (e.closest('button,[role=button],a[href]') && button(e.closest('button,[role=button],a[href]')))
      return 'buttons';
    if (e.closest('input,select,textarea')) return 'fields';
    if (badge(e)) return 'status labels';
    if (e.closest('td,[role=gridcell]')) return 'table';
    if (e.closest('label,legend')) return 'labels';
    if (e.closest('small,figcaption')) return 'small text';
    if (e.closest('a[href]')) return 'links';
    return 'text';
  };
  const place = e => {
    const t = label(e).slice(0, 32);
    return (
      e.tagName.toLowerCase() +
      (e.id
        ? '#' + e.id
        : [...e.classList]
            .slice(0, 2)
            .map(c => '.' + c)
            .join('')) +
      (t ? ` "${t}"` : '')
    );
  };
  const spares = [],
    els = [],
    note = e => els.push(e) - 1,
    uses = [];

  const look = (root = document.body, first = true) => {
    const out = {
      title: document.title,
      sizes: [],
      weights: {},
      families: {},
      radii: [],
      gaps: {},
      buttons: [],
      fields: [],
      badges: [],
      tables: [],
      repeats: [],
      texts: [],
      actions: [],
      colours: [],
      classes: {},
    };
    const paint = (e, value, what, job, weight) => {
      const i = uses.push({ e, what }) - 1;
      out.colours.push({
        i,
        at: note(e),
        hex: hex(value),
        seen: what === 'ground' ? hex(behind(e)) : hex(over(value, behind(e))),
        what,
        job,
        weight,
      });
    };
    const list = within(root),
      once = new Set();
    for (const e of list) {
      const s = css(e),
        r = e.getBoundingClientRect(),
        tag = e.tagName + '.' + e.className;
      const b = button(e),
        f = !b && field(e),
        l = !b && !f && badge(e);
      if (b) out.buttons.push({ ...b, at: note(e), x: r.x, y: r.y });
      if (f) out.fields.push({ ...f, at: note(e) });
      if (l) out.badges.push({ ...l, at: note(e) });
      const typed = e.matches('input:not([type=checkbox],[type=radio],[type=range],[type=hidden]),select,textarea');
      if (ownText(e) || typed) {
        const k = kind(e),
          chars = Math.min(clean(e.innerText || e.value).length || 1, 200);
        out.sizes.push({
          px: round(s.fontSize),
          weight: s.fontWeight,
          kind: k,
          chars,
          at: note(e),
          upper: s.textTransform === 'uppercase',
        });
        const family = s.fontFamily.split(',')[0].replace(/["']/g, '');
        out.families[family] = (out.families[family] || 0) + chars;
        if (s.webkitTextFillColor === s.color && !e.closest('[disabled]'))
          paint(
            e,
            rgba(s.color),
            'ink',
            b ? (b.type === 'filled' ? 'text on ' + (b.danger ? 'danger' : 'main') + ' button' : 'button text') : k,
            chars,
          );
        if (!typed)
          for (const n of e.childNodes)
            if (n.nodeType === 3 && n.data.trim() && out.texts.length < 1500) out.texts.push([clean(n.data), note(e)]);
      }
      const c = rgba(s.backgroundColor),
        on = behind(e.parentElement || e);
      if (c[3] > 0.03 && (e === document.body || apart(over(c, on), on) > 3)) {
        const job =
          e === document.body
            ? 'page'
            : b
              ? b.type.includes('filled')
                ? b.danger
                  ? 'danger button'
                  : 'main button'
                : 'quiet button'
              : f
                ? 'fields'
                : l
                  ? 'status labels'
                  : e.closest('nav') || e.querySelector(':scope > nav')
                    ? 'frame'
                    : r.width * r.height > 9000
                      ? 'surfaces'
                      : 'small parts';
        paint(e, c, 'ground', job, 1);
      }
      const line = border(e, s, behind(e));
      if (line) paint(e, line, 'line', f ? 'field border' : b ? 'button border' : 'lines', 1);
      // A box is something with an edge that can be seen. Its corner counts
      if (
        (line || (c[3] > 0.03 && apart(over(c, on), on) > 3) || /^(IMG|VIDEO)$/.test(e.tagName)) &&
        r.width >= 14 &&
        r.height >= 14
      ) {
        const v = corner(e, s, r),
          job = b
            ? 'buttons'
            : f
              ? 'fields'
              : l
                ? 'status labels'
                : e.matches('dialog,[role=dialog]')
                  ? 'windows'
                  : /^(IMG|VIDEO)$/.test(e.tagName)
                    ? 'pictures'
                    : r.width * r.height > 9000
                      ? 'surfaces'
                      : 'small parts';
        if (e !== document.body && r.width < innerWidth - 4) out.radii.push({ v, job, at: note(e) });
      }
      if (!once.has(tag)) {
        once.add(tag);
        const add = v => {
          v = round(v);
          if (v >= 2 && v <= 200) (out.gaps[v] ||= []).length < 6 && out.gaps[v].push(note(e));
        };
        if (/flex|grid/.test(s.display) && e.childElementCount > 1) new Set([s.rowGap, s.columnGap]).forEach(add);
        new Set([s.paddingTop, s.paddingBottom, s.paddingLeft, s.paddingRight]).forEach(add);
      }
      if (e.matches('button,[role=button],[role=menuitem],input[type=submit]') || b) {
        const t = label(e);
        if (
          /^\p{L}/u.test(t) &&
          t.length > 1 &&
          !e.closest('nav,[role=listbox],th,[role=columnheader]') &&
          (b || !e.closest('td,li')) &&
          !e.matches('[role=tab],[role=option]')
        )
          out.actions.push([t, note(e)]);
      }
      for (const n of e.classList) {
        const v = (out.classes[n] ||= { n: 0, jobs: {} }),
          j = b ? 'button' : f ? 'field' : l ? 'status label' : e.tagName.toLowerCase();
        v.n++;
        v.jobs[j] = (v.jobs[j] || 0) + 1;
      }
      if (e.matches('table,[role=grid],[role=table]')) {
        const rows = [...e.querySelectorAll('tbody tr,[role=row]')]
            .filter(x => shown(x) && !x.querySelector('th[scope=col],[role=columnheader],thead'))
            .slice(0, 40),
          h = e.querySelector('th,[role=columnheader]'),
          hs = h && css(h),
          cells = rows[0] ? [...rows[0].children].filter(shown) : [];
        if (rows.length)
          out.tables.push({
            row: Math.min(...rows.map(x => round(x.getBoundingClientRect().height))),
            head: h && {
              size: round(hs.fontSize),
              weight: hs.fontWeight,
              upper: hs.textTransform === 'uppercase',
              height: round(h.getBoundingClientRect().height),
            },
            numbers: cells
              .filter(x => /^[£$€₹]?[\d.,]+%?$/.test(x.innerText.trim()))
              .map(x => css(x).textAlign.replace('end', 'right').replace('start', 'left')),
            lines: cells[0]
              ? !!(border(cells[0], css(cells[0]), behind(cells[0])) || border(rows[0], css(rows[0]), behind(rows[0])))
              : false,
            classes: [...e.classList].join('.'),
            at: note(e),
          });
      }
      const same = {};
      if (
        e.childElementCount > 2 &&
        !e.matches('nav,select,tr,thead,tbody,table') &&
        !e.closest('nav,table,[role=radiogroup],[role=tablist]')
      )
        for (const k of e.children)
          if (k.className && shown(k)) (same[k.tagName + '.' + [...k.classList][0]] ||= []).push(k);
      for (const g of Object.values(same)) {
        if (g.length < 3 || button(g[0]) || field(g[0])) continue;
        const k = g[0],
          t = css(k),
          q = k.getBoundingClientRect();
        if (q.height < 28 || q.width < 90) continue;
        const l2 = border(k, t, behind(k));
        out.repeats.push({
          name: '.' + [...k.classList].join('.'),
          box: !!(corner(k, t, q) && (l2 || rgba(t.backgroundColor)[3] > 0.03)),
          height: round(q.height),
          radius: corner(k, t, q),
          side: round(t.paddingLeft),
          line: !!l2,
          shadow: /[1-9]\d*px/.test(t.boxShadow.replace(/0px 0px 0px [12]px/, '')),
          gap: round(css(e).rowGap) || round(t.marginBottom),
        });
      }
    }
    if (!first) return out;
    const nav = [...document.querySelectorAll('nav,[role=navigation]')]
      .filter(shown)
      .sort((a, b) => b.querySelectorAll('a,button').length - a.querySelectorAll('a,button').length)[0];
    if (nav) {
      const r = nav.getBoundingClientRect(),
        side = r.height > innerHeight * 0.6 && r.width < innerWidth * 0.4;
      let box = nav;
      while (
        side &&
        box.parentElement &&
        box.parentElement !== document.body &&
        box.parentElement.getBoundingClientRect().width < innerWidth * 0.4
      )
        box = box.parentElement;
      const q = box.getBoundingClientRect();
      out.nav = {
        side: side ? (q.x < innerWidth / 2 ? 'left' : 'right') : 'top',
        size: Math.round(side ? q.width : q.height),
        ground: hex(behind(nav)),
        items: [...nav.querySelectorAll('a,button')]
          .filter(shown)
          .map(a => clean(a.innerText || label(a)).replace(/\s*\d+$/, ''))
          .filter(Boolean)
          .slice(0, 14),
      };
    }
    const h = [...document.querySelectorAll('h1')].find(shown);
    if (h) {
      const s = css(h),
        r = h.getBoundingClientRect();
      out.h1 = {
        size: round(s.fontSize),
        weight: s.fontWeight,
        x: Math.round(r.x + parseFloat(s.paddingLeft)),
        y: Math.round(r.y + scrollY),
        centre: s.textAlign === 'center',
        at: note(h),
      };
    }
    out.files = { css: [...files.css].filter(Boolean), js: [...files.js] };
    // Names in the code: custom properties, with what they are worth now
    const names = new Set();
    for (const r of rules)
      if (/^(:root|html|:host|body)\b/.test(r.select)) for (const p of r.style) if (p.startsWith('--')) names.add(p);
    const probe = document.body.appendChild(document.createElement('i'));
    out.tokens = [];
    for (const n of names) {
      probe.style.cssText = `color:rgb(1,2,3)`;
      const box = probe.appendChild(document.createElement('i'));
      box.style.cssText = `color:var(${n});width:var(${n});position:absolute;box-sizing:content-box`;
      const c = css(box).color,
        v = css(document.documentElement).getPropertyValue(n).trim();
      if (c !== 'rgb(1, 2, 3)') out.tokens.push({ name: n, colour: hex(rgba(c)) });
      else if (/^[\d.]+(px|rem)$/.test(v)) out.tokens.push({ name: n, px: round(css(box).width) });
      box.remove();
    }
    // Sizes and corners the shared files hold, even if no part on this page shows them
    out.declared = { sizes: [], radii: [], weights: [] };
    for (const r of rules) {
      if (!r.file) continue;
      for (const [p, k] of [
        ['fontSize', 'sizes'],
        ['borderTopLeftRadius', 'radii'],
        ['fontWeight', 'weights'],
      ]) {
        const v = r.style[p] || (p === 'borderTopLeftRadius' && r.style.borderRadius) || '';
        if (!v || /\dem|%|inherit|initial|unset/.test(v)) continue;
        probe.style.cssText = '';
        probe.style[p] = v;
        const got = css(probe)[p];
        if (k === 'weights' ? /^\d+$/.test(got) : parseFloat(got))
          out.declared[k].push({ v: k === 'weights' ? got : round(got), file: r.file });
      }
    }
    // Button classes that stand in the CSS but not on this page, such as the one for danger
    const count = {};
    for (const b of out.buttons)
      for (const n of b.classes.split('.'))
        if (n && rules.some(r => r.file && r.select.includes('.' + n))) count[n] = (count[n] || 0) + 1;
    const base = Object.entries(count)
      .filter(([n]) => !/^u-|^is-/.test(n))
      .sort((a, b) => b[1] - a[1])[0]?.[0];
    out.spare = [];
    if (base) {
      const found = new Set();
      for (const r of rules)
        for (const m of r.select
          .replace(/:(not|is|has|where)\([^)]*\)/g, '')
          .matchAll(new RegExp(`\\.${CSS.escape(base)}(?:\\.([\\w-]+)|(--?[\\w-]+))`, 'g')))
          if (!/^(is-|u-)|busy|loading|disabled|active|open|small|large|^-?-?(sm|lg|xs|xl)$/.test(m[1] || m[2]))
            found.add(m[1] ? `${base}.${m[1]}` : `${base}.${base}${m[2]}`);
      const main = document.querySelector('main') || document.body;
      for (const f of [...found].slice(0, 12)) {
        if (out.buttons.some(b => f.split('.').every(n => b.classes.split('.').includes(n)))) continue;
        const b = main.appendChild(
          Object.assign(document.createElement('button'), { className: f.replace('.', ' '), textContent: 'Example' }),
        );
        const v = shown(b) && button(b);
        if (!v || v.type.includes('icon')) {
          b.remove();
          continue;
        }
        const danger = /danger|destruct|delete/i.test(f),
          named = `${danger ? 'danger' : 'quiet'} button`;
        out.spare.push({ ...v, label: '', say: '', danger });
        if (v.ground) paint(b, rgba(css(b).backgroundColor), 'ground', named, 1);
        paint(b, rgba(css(b).color), 'ink', v.ground ? `text on ${named}` : named, 1);
        const line = border(b, css(b), behind(b));
        if (line) paint(b, line, 'line', 'button border', 1);
        for (const c of out.colours) if (uses[c.i].e === b) c.spare = true;
        spares.push(b); // they leave when the other theme has been read too
      }
    }
    probe.remove();
    return out;
  };
  // The same places again after the theme changed
  const again = () =>
    uses.map(({ e, what }) =>
      what === 'ink'
        ? hex(rgba(css(e).color))
        : what === 'ground'
          ? hex(rgba(css(e).backgroundColor))
          : hex(border(e, css(e), behind(e)) || [0, 0, 0, 0]),
    );
  const tokensNow = names =>
    names.map(n => {
      const p = document.body.appendChild(document.createElement('i'));
      p.style.color = `var(${n})`;
      const c = hex(rgba(css(p).color));
      p.remove();
      return c;
    });
  // Some products switch the theme by a class or an attribute
  const darken = () => {
    for (const r of rules) {
      const a = /\[data-(theme|mode|color-scheme)=["']?dark["']?\]/.exec(r.select);
      if (a) return (document.documentElement.setAttribute('data-' + a[1], 'dark'), true);
      if (/(^|[\s,])(html|:root)?\.dark\b/.test(r.select))
        return (document.documentElement.classList.add('dark'), true);
    }
    return false;
  };
  // Where a value is set, and which colours its declaration is mixed from
  const SHORT = {
    backgroundColor: ['backgroundColor', 'background'],
    borderColor: ['borderColor', 'border', 'borderBottom', 'borderTop', 'boxShadow'],
    borderRadius: ['borderRadius', 'borderTopLeftRadius'],
  };
  const where = (at, prop) => {
    const e = els[at];
    if (!e) return { place: '', from: '', mixed: [] };
    let from = '',
      value = '',
      owner = e;
    const props = SHORT[prop] || [prop];
    for (let n = e; n && !from && prop; n = /^(font|color)/.test(prop) ? n.parentElement : null) {
      owner = n;
      for (const r of rules) {
        const v = props.map(p => r.style[p]).find(Boolean);
        if (!v || !matches(n, r.select)) continue;
        value = v;
        from = `${r.file ? r.file.split('/').pop().split('?')[0] : 'style in the page'}: ${r.select.replace(/\s+/g, ' ').slice(0, 60)}`;
      }
      const v = props.map(p => n.style?.[p]).find(Boolean);
      if (v) [value, from] = [v, 'style on the element'];
    }
    const mixed = [];
    if (/olor$/.test(prop || '') && !/#[0-9a-f]{3}|(rgb|hsl|oklch|lab)a?\(/i.test(value))
      for (const m of value.matchAll(/var\((--[\w-]+)/g)) {
        const p = owner.appendChild(document.createElement('i'));
        p.style.cssText = `color:rgb(1,2,3)`;
        const i = p.appendChild(document.createElement('i'));
        i.style.color = `var(${m[1]})`;
        if (css(i).color !== 'rgb(1, 2, 3)') mixed.push(hex(rgba(css(i).color)));
        p.remove();
      }
    return { place: place(e), from, mixed };
  };

  const OPEN = 'dialog,[role=dialog],[role=alertdialog],[role=menu],[role=status],[role=alert],[popover],[aria-live]';
  const opened = () =>
    [...document.querySelectorAll('body *')].filter(
      e => !e.closest('svg') && (e.matches(OPEN) || css(e).position === 'fixed') && shown(e) && clean(e.innerText),
    );
  let ready = null;
  const next = done => {
    ready = [...document.querySelectorAll('button,[role=button]')].find(
      e =>
        shown(e) &&
        !e.disabled &&
        !done.includes(label(e)) &&
        !e.closest('td,li,[role=grid]') &&
        !/log ?out|sign ?out/i.test(label(e)),
    );
    return ready ? label(ready) : null;
  };
  const press = async () => {
    const b = ready,
      was = new Map(opened().map(e => [e, e.innerText])),
      name = label(b);
    b.click();
    await wait(450);
    let e = opened().find(x => {
      if (was.get(x) === x.innerText || (was.has(x) && x.contains(b))) return false;
      // A region that only announces, and now holds half the page, is not a message
      const free =
        x.matches('dialog,[role=dialog],[role=alertdialog],[role=menu],[popover]') || css(x).position === 'fixed';
      return (
        free ||
        (x.getBoundingClientRect().height < 160 && !x.querySelector('h1,h2,h3,form') && x.innerText.length < 200)
      );
    });
    if (!e) return { name };
    while (
      rgba(css(e).backgroundColor)[3] < 0.1 &&
      e.childElementCount &&
      [...e.children].some(shown) &&
      !/gradient/.test(css(e).backgroundImage)
    )
      e = [...e.children].find(shown);
    const s = css(e),
      r = e.getBoundingClientRect(),
      menu = !!e.closest('[role=menu]') || !!e.querySelector('[role=menu],[role=menuitem]'),
      edge = r.height > innerHeight * 0.75 && (r.right > innerWidth - 24 || r.x < 24) && r.width < innerWidth * 0.7,
      windowed = e.closest('dialog,[role=dialog],[role=alertdialog],[aria-modal]'),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2,
      line = border(e, s, behind(e)),
      inFlow =
        !['fixed', 'absolute'].includes(s.position) &&
        !e.parentElement?.closest('dialog,[popover]') &&
        ![
          e,
          ...(function* () {
            for (let n = e.parentElement; n; n = n.parentElement) yield n;
          })(),
        ].some(n => css(n).position === 'fixed');
    return {
      name,
      layer: {
        kind: menu ? 'menu' : edge ? 'side panel' : windowed ? 'window' : 'message',
        spot: inFlow
          ? 'in the page'
          : `${cy < innerHeight / 3 ? 'top' : cy > (innerHeight * 2) / 3 ? 'bottom' : 'middle'} ${Math.abs(cx - innerWidth / 2) < innerWidth * 0.1 ? 'centre' : cx < innerWidth / 2 ? 'left' : 'right'}`,
        width: Math.round(r.width),
        radius: corner(e, s, r),
        ground: hex(behind(e)),
        ink: hex(rgba(s.color)),
        line: line ? hex(line) : '',
        text: clean(e.innerText),
        buttons: [...e.querySelectorAll('button')]
          .filter(shown)
          .map(label)
          .filter(t => /^\p{L}/u.test(t))
          .slice(0, 4),
        classes: [...e.classList].join('.'),
      },
      facts: look(e, false),
    };
  };
  // What a state shows that the normal page does not
  const state = normal => {
    const old = new Set(normal),
      fresh = within(document.body).filter(
        e =>
          ownText(e) &&
          !old.has(
            clean(
              [...e.childNodes]
                .filter(n => n.nodeType === 3)
                .map(n => n.data)
                .join(''),
            ),
          ) &&
          /\p{L}{3}/u.test(e.innerText) &&
          !e.closest('nav,header'),
      );
    if (!fresh.length) return null;
    let box = fresh.sort((a, b) => b.innerText.length - a.innerText.length)[0];
    while (
      box.parentElement &&
      box.parentElement !== document.body &&
      box.parentElement.innerText.length < 260 &&
      !box.parentElement.matches('main')
    )
      box = box.parentElement;
    const parts = within(box).filter(ownText),
      lead = [...parts].sort(
        (a, b) =>
          parseFloat(css(b).fontSize) +
          +css(b).fontWeight / 1000 -
          parseFloat(css(a).fontSize) -
          +css(a).fontWeight / 1000,
      )[0],
      r = box.getBoundingClientRect(),
      q = lead.getBoundingClientRect();
    const words = clean(box.innerText.trim().replace(/\s*\n\s*/g, ' / '));
    return {
      text: words.length > 85 ? words.replace(/\s\S*$/, '') + '…' : words,
      align:
        css(lead).textAlign === 'center' ||
        (Math.abs(q.x + q.width / 2 - r.x - r.width / 2) < 12 && q.width < r.width * 0.8)
          ? 'centred'
          : 'left',
      size: round(css(lead).fontSize),
      weight: css(lead).fontWeight,
      picture: !!box.querySelector('svg,img'),
      buttons: [...box.querySelectorAll('button,a[href]')].filter(shown).map(label).slice(0, 3),
    };
  };
  const tidy = () => spares.splice(0).forEach(b => b.remove());
  window.__notes = {
    tidy,
    look,
    again,
    tokensNow,
    darken,
    where,
    next,
    press,
    state,
  };
}

// ---- colours ----
const parts = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  oklab = h => {
    const [r, g, b] = parts(h).map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  },
  far = (a, b) => (a && b ? Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i])) : 1),
  nearest = (h, list) => list.map(k => [far(h, k), k]).sort((a, b) => a[0] - b[0])[0] || [1, ''];

// ---- dates, money, words ----
const LONG = 'January|February|March|April|May|June|July|August|September|October|November|December',
  SHORT = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec',
  DATES = [
    ['year-month-day', /\b\d{4}-\d{2}-\d{2}\b/g],
    ['numbers with slashes', /\b\d{1,2}\/\d{1,2}\/(?:\d{4}|\d{2})\b/g],
    ['numbers with dots', /\b\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2})\b/g],
    ['day, long month', new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)? (?:${LONG})\\b(?: \\d{4})?`, 'g')],
    ['day, short month', new RegExp(`\\b\\d{1,2} (?:${SHORT})\\b(?: \\d{4})?`, 'g')],
    ['long month, day', new RegExp(`\\b(?:${LONG}) \\d{1,2}(?:st|nd|rd|th)?\\b(?:, \\d{4})?`, 'g')],
    ['short month, day', new RegExp(`\\b(?:${SHORT})\\.? \\d{1,2}\\b(?:, \\d{4})?`, 'g')],
    [
      'how long ago',
      /\b(?:\d+|an?) ?(?:s|sec|seconds?|m|mins?|minutes?|h|hrs?|hours?|d|days?|weeks?|months?) ago\b|\b[Yy]esterday\b/g,
    ],
  ],
  TIMES = [
    ['12 hours', /\b\d{1,2}(?:[:.]\d{2})? ?[ap]\.?m\b\.?/gi],
    ['24 hours', /\b(?:[01]?\d|2[0-3]):[0-5]\d\b(?!:|\s?[ap]\.?m)/gi],
  ],
  // The same action under several names. Only words that mean the same almost everywhere: "Add" and "New" or "Remove" and "Archive" are often two things
  SAME = [
    ['delete', 'remove', 'erase', 'trash'],
    ['save', 'store', 'apply', 'update'],
    ['cancel', 'abort', 'never mind', 'nevermind'],
    ['add', 'create'],
    ['edit', 'change', 'modify', 'amend'],
    ['search', 'find', 'look up'],
    ['sign in', 'log in', 'login'],
    ['sign out', 'log out', 'logout'],
    ['send', 'submit'],
    ['try again', 'retry'],
    ['export', 'download'],
    ['copy', 'duplicate'],
  ];
const formats = (texts, table) => {
  const out = new Map();
  for (const [text, at] of texts) {
    let rest = text;
    for (const [name, find] of table)
      rest = rest.replace(find, m => {
        const n = /\bMay\b/.test(m) && /long|short/.test(name) ? null : name; // May is as long as it is short
        if (n) {
          if (!out.has(n)) out.set(n, { n: 0, eg: m, at, longest: m });
          const o = out.get(n);
          o.n++;
          if (m.length > o.longest.length) o.longest = m;
        }
        return ' ';
      });
  }
  return out;
};
const money = texts => {
  const out = new Map();
  for (const [text, at] of texts)
    for (const m of text.matchAll(/([£$€₹]) ?(\d[\d.,]*\d|\d)|(\d[\d.,]*\d|\d) ?([£$€₹])/g)) {
      const n = m[2] || m[3],
        mark = /([.,])\d{2}$/.exec(n)?.[1],
        name = `${m[1] || m[4]} ${m[1] ? 'before' : 'after'}` + (mark ? `, "${mark}" before the last two digits` : '');
      if (!out.has(name)) out.set(name, { n: 0, eg: m[0], at });
      out.get(name).n++;
    }
  return out;
};
const verb = t => {
  const s = t.toLowerCase();
  for (const g of SAME) for (const w of g) if (s === w || s.startsWith(w + ' ')) return [w, g];
  return [];
};

// ---- open and serve ----
const up = (from, names) => {
  for (let d = path.resolve(from); ; d = path.dirname(d)) {
    const hit = names.find(n => fs.existsSync(path.join(d, n)));
    if (hit) return path.join(d, hit);
    if (path.dirname(d) === d) return '';
  }
};
const web = g => /^https?:/.test(g),
  pages = [],
  MOST = 20;
for (const g of given) {
  if (web(g)) {
    pages.push(g);
    continue;
  }
  const f = path.resolve(g);
  if (!fs.existsSync(f)) stop('No such page: ' + f);
  if (!fs.statSync(f).isDirectory()) {
    pages.push(f);
    continue;
  }
  const inside = (d, deep) =>
    fs
      .readdirSync(d, { withFileTypes: true })
      .flatMap(x =>
        x.isDirectory()
          ? deep && !/^(\.|node_modules$|dist$|build$)/.test(x.name)
            ? inside(path.join(d, x.name), deep - 1)
            : []
          : /\.html?$/.test(x.name)
            ? [path.join(d, x.name)]
            : [],
      );
  const found = inside(f, 0).length ? inside(f, 0) : inside(f, 3);
  if (!found.length)
    stop('No .html pages in ' + f + '. Give the address of a running app instead, one for each screen.');
  pages.push(...found);
}
if (task === 'write' && pages.length > MOST) {
  console.log(`${pages.length} pages given. Measuring the first ${MOST}.`);
  pages.length = MOST;
}
const start = web(pages[0]) ? process.cwd() : path.dirname(pages[0]),
  mark = up(start, ['package.json', '.git', 'DESIGN.md']),
  project = path.resolve(opt('root') || (mark ? path.dirname(mark) : start)),
  notesFile = path.resolve(opt('notes') || up(start, ['DESIGN.md']) || path.join(project, 'DESIGN.md'));
const TYPES = {
  html: 'text/html',
  htm: 'text/html',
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
let server;
const address = p =>
    web(p)
      ? p
      : `http://127.0.0.1:${server.address().port}/${path.relative(project, p).split(path.sep).map(encodeURIComponent).join('/')}`,
  short = p => (web(p) ? new URL(p).pathname : path.relative(project, p).split(path.sep).join('/'));

async function serve() {
  const own = pages.filter(p => !web(p));
  if (!own.length) return;
  if (own.some(p => path.relative(project, p).startsWith('..')))
    stop(`--root must contain the pages. It is ${project}`);
  server = http.createServer((q, r) => {
    const f = path.join(project, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if ((f !== project && !f.startsWith(project + path.sep)) || /[\\/]\.[^\\/.]/.test(f.slice(project.length)))
      return r.writeHead(403).end();
    fs.readFile(f, (e, d) =>
      e
        ? r.writeHead(404).end()
        : r
            .writeHead(200, {
              'content-type': (TYPES[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8',
            })
            .end(d),
    );
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
}
const wait = ms => new Promise(r => setTimeout(r, ms));

// Everything about one page: wide in light and dark, on a phone, empty and failed, and what its buttons open
async function measure(b, page, pressed) {
  const { send, run } = b;
  const size = (w, h) =>
      send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }),
    theme = v =>
      send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: v },
          { name: 'prefers-reduced-motion', value: 'reduce' },
        ],
      });
  const visit = async (u, settle = 600) => {
    const loaded = new Promise(r => b.on('Page.loadEventFired', r)),
      nav = await send('Page.navigate', { url: u });
    if (nav.errorText) throw new Error(`${u}: ${nav.errorText}`);
    await Promise.race([loaded, wait(15000)]);
    await wait(settle);
    await run(`(${inPage})()`);
  };
  const url = address(page);
  await size(1440, 900);
  await theme('light');
  await visit(url);
  const f = await run('__notes.look()');
  f.page = short(page);
  // Where the departures stand is asked while the page is still open
  await theme('dark');
  await wait(350);
  const names = f.tokens.filter(t => t.colour).map(t => t.name),
    at = JSON.stringify(names);
  let dark = await run('__notes.again()'),
    tokens = await run(`__notes.tokensNow(${at})`);
  const same = () =>
    f.colours.every((c, i) => c.hex === dark[c.i]) &&
    f.tokens.filter(t => t.colour).every((t, i) => t.colour === tokens[i]);
  if (same() && (await run('__notes.darken()'))) {
    await wait(350);
    dark = await run('__notes.again()');
    tokens = await run(`__notes.tokensNow(${at})`);
  }
  await run('__notes.tidy()');
  f.dark = !same();
  for (const c of f.colours) c.dark = dark[c.i];
  f.tokens.filter(t => t.colour).forEach((t, i) => (t.dark = tokens[i]));
  f.places = {};
  f.ask = async (n, prop) => (f.places[n + prop] ||= await run(`__notes.where(${n}, ${JSON.stringify(prop || '')})`));
  const press = async (seen, fresh = false) => {
    if (!(await run("document.querySelectorAll('button,[role=button]').length"))) return void (f.layers = []);
    f.layers = [];
    await theme('light');
    const reading = p =>
      send(/^(GET|HEAD|OPTIONS)$/.test(p.request.method) ? 'Fetch.continueRequest' : 'Fetch.failRequest', {
        requestId: p.requestId,
        ...(/^(GET|HEAD|OPTIONS)$/.test(p.request.method) ? {} : { errorReason: 'BlockedByClient' }),
      }).catch(() => {});
    b.on('Fetch.requestPaused', reading);
    await send('Fetch.enable');
    for (let i = 0; i < 10; i++) {
      if (!fresh) await visit(url, 400);
      fresh = true;
      const name = await run(`__notes.next(${JSON.stringify(pressed)})`);
      if (!name) break;
      pressed.push(name);
      const r = await run('__notes.press()').catch(() => null); // null: the button led to another page
      if (!r) {
        await wait(400);
        fresh = false;
        continue;
      }
      if (r.layer) {
        await seen?.(r);
        f.layers.push(r);
        fresh = false;
      }
    }
    await send('Fetch.disable');
  };
  return {
    f,
    // Presses each button once. seen gets what opened, while it is still open
    press,
    rest: async () => {
      await theme('light');
      const normal = JSON.stringify(f.texts.map(t => t[0]));
      f.states = {};
      // Without a script there are no states
      if ((await run('document.scripts.length')) && (!web(page) || !new URL(page).search))
        for (const s of ['empty', 'error']) {
          await visit(url + '?state=' + s);
          f.states[s] = await run(`__notes.state(${normal})`);
        }
      // A page that knows no ?state= but moves by itself looks "different" both times
      if (f.states.empty?.text === f.states.error?.text) f.states = {};
      await press();
      await size(390, 844);
      await visit(url);
      f.phone = await run('__notes.look()');
    },
  };
}

// ---- write it down ----
const tally = () => {
    const m = new Map();
    return {
      add(key, page, eg, n = 1) {
        if (!m.has(key)) m.set(key, { key, n: 0, pages: new Set(), eg: new Set(), jobs: new Map() });
        const o = m.get(key);
        o.n += n;
        o.pages.add(page);
        if (eg) o.eg.add(eg);
        return o;
      },
      list: () => [...m.values()].sort((a, b) => b.pages.size - a.pages.size || b.n - a.n),
    };
  },
  top = (jobs, n) =>
    [...jobs]
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(j => j[0]),
  job = (o, k, n = 1) => o.jobs.set(k, (o.jobs.get(k) || 0) + n),
  most = list => {
    const c = new Map();
    for (const v of list) c.set(v, (c.get(v) || 0) + 1);
    return [...c].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  },
  q = t => `"${t}"`,
  dot = c => (c ? '`.' + c.split('.').slice(0, 4).join('.') + '`' : ''),
  cornerText = v => (v === 'full' || v === 'circle' ? v : v + 'px');
const START = /<!-- design-notes:start ([0-9a-f]{8}) -->/,
  END = '<!-- design-notes:end -->',
  sum = t =>
    crypto
      .createHash('sha1')
      .update(t.replace(/<!--[\s\S]*?-->/g, '').replace(/[^\p{L}\p{N}#]+/gu, ''))
      .digest('hex')
      .slice(0, 8);

function styles(facts) {
  const all = facts.flatMap(f =>
      [
        ...f.buttons,
        ...(f.layers || []).flatMap(l => l.facts.buttons),
        ...f.spare.map(s => ({ ...s, spare: true })),
      ].map(b => ({ ...b, page: f.page })),
    ),
    groups = [];
  for (const b of all) {
    const g = groups.find(
      x =>
        x.type === b.type &&
        !!x.line === !!b.line &&
        (b.ground ? far(x.ground, b.ground) < 0.03 : !x.ground) &&
        far(x.ink, b.ink) < 0.05,
    );
    if (g) g.all.push(b);
    else groups.push({ ...b, all: [b] });
  }
  for (const g of groups) {
    const real = g.all.filter(b => !b.spare);
    g.n = real.length;
    g.pages = new Set(real.map(b => b.page)).size;
    g.radii = most(g.all.map(b => b.radius));
    g.heights = most(g.all.map(b => b.height));
    g.sizes = most(g.all.map(b => b.size));
    g.weights = most(g.all.map(b => b.weight));
    g.labels = most(real.map(b => b.label).filter(Boolean));
    g.classes = most(g.all.map(b => b.classes))[0];
    g.danger = g.all.some(b => b.danger) && g.all.filter(b => b.danger).length >= g.all.length / 2;
  }
  groups.sort((a, b) => b.pages - a.pages || b.n - a.n);
  const main =
    groups.find(g => g.type === 'filled' && !g.danger && g.n) || groups.find(g => g.type === 'filled' && !g.danger);
  const seen = {};
  for (const g of groups) {
    const name = g === main ? 'main' : g.danger ? 'danger' : g.type === 'filled' ? 'filled, not main' : g.type;
    seen[name] = (seen[name] || 0) + 1;
    g.name = seen[name] > 1 ? `${name} ${seen[name]}` : name;
  }
  return groups;
}

function compose(facts) {
  const L = [],
    many = facts.length > 1,
    shared = n => (many ? n >= 2 : n >= 1),
    where = facts.map(f => f.page);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  L.push(
    `Measured on ${today} from ${facts.length} ${many ? 'pages' : 'page'}: ${where.slice(0, 12).join(', ')}${where.length > 12 ? ` and ${where.length - 12} more` : ''}. Sizes at 1440 wide unless it says phone.`,
    '',
  );

  // Files
  const file = u => {
    const p = decodeURIComponent(new URL(u).pathname).slice(1);
    return /^127\.0\.0\.1$|^localhost$/.test(new URL(u).hostname) ? p : u.split('?')[0];
  };
  const used = tally();
  for (const f of facts) for (const u of [...f.files.css, ...f.files.js]) used.add(file(u), f.page);
  const common = used.list().filter(x => shared(x.pages.size)),
    commonFiles = new Set(common.map(x => x.key));
  L.push('## Files and names to reuse', '');
  const first = [
    'tokens.json',
    'design-tokens.json',
    'tailwind.config.js',
    'tailwind.config.ts',
    'tailwind.config.mjs',
    'components.json',
    'theme.ts',
    'theme.js',
    'src/theme.ts',
    'src/theme.js',
    'src/tokens.ts',
    'src/styles/tokens.css',
    'styles/tokens.css',
    '.storybook',
  ].filter(p => fs.existsSync(path.join(project, p)));
  if (first.length) L.push(`- These come before everything below: ${first.map(p => '`' + p + '`').join(', ')}.`);
  const names = l =>
      l
        .slice(0, 10)
        .map(x => '`' + x.key + '`')
        .join(', '),
    always = common.filter(x => x.pages.size === facts.length),
    sometimes = common.filter(x => x.pages.size < facts.length);
  if (always.length)
    L.push(
      `- Files ${many ? 'every page shares' : 'the page loads'}: ${names(always)}. Load them, do not copy from them.`,
    );
  if (sometimes.length) L.push(`- Files some pages share: ${names(sometimes)}.`);
  if (!common.some(x => /\.css$/.test(x.key)))
    L.push('- No shared stylesheet: the look stands in each page. Move it to one file before the next screen.');
  const parts = ['src/components/ui', 'src/components', 'components/ui', 'components', 'app/components'].find(p =>
    fs.existsSync(path.join(project, p)),
  );
  if (parts)
    L.push(
      `- Components in \`${parts}\`: ${fs
        .readdirSync(path.join(project, parts))
        .filter(n => !/test|stories|^\./.test(n))
        .slice(0, 24)
        .map(n => n.replace(/\.\w+$/, ''))
        .join(', ')}.`,
    );
  const classes = tally();
  for (const f of facts)
    for (const [n, v] of Object.entries(f.classes)) {
      const o = classes.add(n, f.page, '', v.n);
      for (const [j, c] of Object.entries(v.jobs)) job(o, j, c);
    }
  const good = classes
    .list()
    .filter(
      c =>
        shared(c.pages.size) &&
        !/^(is|has|js|u)-|^(active|open|hidden|flex|grid|block|relative|absolute|container)$|^-?(p|m|w|h|text|bg|border|rounded|gap|space|items|justify|font|leading|tracking|min|max|size|inset|top|left|right|bottom|z|shadow|ring|col|row|grid|flex|overflow|hover|focus|dark|sm|md|lg|xl)[-:trblxy]+\S/.test(
          c.key,
        ),
    );
  if (good.length)
    L.push(
      `- Classes in use: ${good
        .slice(0, 22)
        .map(c => {
          const [j] = top(c.jobs, 1);
          return '`.' + c.key + '`' + (/button|field|status/.test(j) ? ` (${j})` : '');
        })
        .join(', ')}.`,
    );
  const lengths = new Map();
  for (const f of facts) for (const t of f.tokens) if (t.px) lengths.set(t.name, t.px);
  if (lengths.size)
    L.push(
      `- Names for lengths: ${[...lengths]
        .slice(0, 16)
        .map(([n, v]) => `\`${n}\` ${v}px`)
        .join(', ')}.`,
    );

  // Frame
  L.push('', '## Frame', '');
  const navs = facts.filter(f => f.nav && f.nav.items.length > 1);
  if (navs.length && (shared(navs.length) || !many)) {
    const n = navs[0].nav,
      items = most(navs.flatMap(f => [...new Set(f.nav.items)])).filter(
        i => navs.filter(f => f.nav.items.includes(i)).length > navs.length / 2,
      );
    L.push(
      `- Navigation: ${n.side === 'top' ? 'at the top' : 'at the ' + n.side}, ${most(navs.map(f => f.nav.size))[0]}px ${n.side === 'top' ? 'high' : 'wide'}, ground ${n.ground}. In this order: ${n.items
        .filter(i => items.includes(i))
        .map(q)
        .join(', ')}.`,
    );
  }
  const heads = facts.filter(f => f.h1);
  if (heads.length) {
    const spot = most(
      heads.map(
        f => `${f.h1.size}px, weight ${f.h1.weight}, starts ${f.h1.centre ? 'centred' : 'at x ' + f.h1.x}, y ${f.h1.y}`,
      ),
    );
    L.push(`- Page title: ${spot[0]}.${spot.length > 1 ? ` Also: ${spot.slice(1, 3).join('; ')}.` : ''}`);
  }
  const ends = most(facts.map(f => /^.+?( [·|–—-] .+)$/.exec(f.title)?.[1] || ''))[0];
  // From one page nobody can tell which part of the title stays
  if (!many && facts[0].title) L.push(`- The browser tab of this page says "${facts[0].title.replace(/[|"]/g, '-')}".`);
  else if (ends && facts.filter(f => f.title.endsWith(ends)).length >= facts.length * 0.6)
    L.push(`- Title of the browser tab: "Page${ends.replace('|', '\\|')}".`);
  const phones = facts.map(f => f.phone).filter(Boolean),
    tall = most(phones.flatMap(p => p.buttons.filter(b => !b.type.includes('icon')).map(b => b.height)));
  if (phones.length)
    L.push(
      `- On a phone (390 wide): ${[tall.length && `buttons ${tall.slice(0, 3).join(', ')}px high`, phones.some(p => p.h1) && `page title ${most(phones.filter(p => p.h1).map(p => p.h1.size))[0]}px, ${most(phones.filter(p => p.h1).map(p => p.h1.x))[0]}px from the edge`, phones.some(p => p.nav) && `navigation at the ${most(phones.filter(p => p.nav).map(p => p.nav.side))[0]}`].filter(Boolean).join(', ')}.`,
    );

  // Colours
  L.push('', '## Colours', '');
  const dark = facts.some(f => f.dark),
    tokens = new Map();
  for (const f of facts) for (const t of f.tokens) if (t.colour) tokens.set(t.name, t);
  const colours = tally();
  for (const f of facts)
    for (const c of f.colours) {
      const o = colours.add(c.hex + '|' + (dark ? c.dark : ''), f.page);
      job(o, c.job, c.what === 'ink' ? 0.5 : 1);
      o.body ||= c.job === 'page';
    }
  for (const f of facts)
    for (const l of f.layers || [])
      for (const c of l.facts.colours) {
        const k = colours.list().find(o => o.key.startsWith(c.hex + '|')) || tokenPair(c.hex);
        const o = colours.add(k?.key || k || c.hex + '|', f.page);
        job(o, c.job, c.what === 'ink' ? 0.5 : 1);
      }
  function tokenPair(h) {
    const t = [...tokens.values()].find(x => x.colour === h);
    return t && `${h}|${dark ? t.dark : ''}`;
  }
  const rows = colours.list().sort((a, b) => !!b.body - !!a.body),
    keep = rows.slice(0, 18),
    nameOf = k =>
      [...tokens.values()]
        .filter(t => t.colour === k[0] && (!dark || !k[1] || t.dark === k[1]))
        .map(t => '`' + t.name + '`')
        .slice(0, 2)
        .join(' ');
  L.push(
    dark ? '| Light | Dark | Name | Used for |' : '| Colour | Name | Used for |',
    dark ? '|---|---|---|---|' : '|---|---|---|',
  );
  const told = new Set();
  for (const o of keep) {
    const k = o.key.split('|'),
      name = nameOf(k);
    [...tokens.values()].filter(t => t.colour === k[0]).forEach(t => told.add(t.name));
    L.push(`| ${k[0]} |${dark ? ` ${k[1] || '-'} |` : ''} ${name || '-'} | ${top(o.jobs, 4).join(', ')} |`);
  }
  const spare = [...tokens.values()].filter(t => !told.has(t.name));
  if (spare.length)
    L.push(
      '',
      `Also in the theme: ${spare
        .slice(0, 24)
        .map(t => `\`${t.name}\` ${t.colour}${dark ? '/' + t.dark : ''}`)
        .join(', ')}.`,
    );
  const seldom = rows.slice(18).map(o => o.key.replace(/\|$/, '').replace('|', '/'));
  if (seldom.length) L.push('', `Seldom, do not build on them: ${seldom.slice(0, 24).join(', ')}.`);
  L.push('', dark ? '- Light and dark both exist. A new screen needs both.' : '- One theme only.');
  const marks = tally();
  for (const f of facts) for (const x of f.badges) job(marks.add(`${x.ground} ${x.ink}`, f.page, '', 1), x.text);
  const status = marks.list().filter(m => m.jobs.size);
  if (status.length) {
    const b = facts.flatMap(f => f.badges);
    L.push(
      `- Status labels: ${most(b.map(x => x.height))[0]}px high, corner ${cornerText(most(b.map(x => x.radius))[0])}, ${most(b.map(x => x.size))[0]}px, ${dot(most(b.map(x => x.classes))[0])}. The colour belongs to the word:`,
    );
    for (const m of status.slice(0, 7))
      L.push(`  - ${m.key.replace(' ', ' with text ')}: ${top(m.jobs, 6).map(q).join(', ')}`);
  }

  // Type
  L.push('', '## Type', '');
  const families = new Map();
  for (const f of facts) for (const [n, c] of Object.entries(f.families)) families.set(n, (families.get(n) || 0) + c);
  const every = [...families.values()].reduce((a, b) => a + b, 0);
  L.push(
    `- Typefaces: ${[...families]
      .sort((a, b) => b[1] - a[1])
      .filter(x => x[1] / every > 0.002)
      .slice(0, 4)
      .map(([n, c]) => `${n} (${Math.max(1, Math.round((c / every) * 100))}% of the text)`)
      .join(', ')}.`,
  );
  const sizes = tally();
  for (const f of facts)
    for (const s of [...f.sizes, ...(f.layers || []).flatMap(l => l.facts.sizes)]) {
      const o = sizes.add(s.px, f.page);
      job(o, s.kind);
      (o.weights ||= new Map()).set(s.weight, (o.weights.get(s.weight) || 0) + 1);
    }
  const scale = sizes.list(),
    big = scale.slice(0, 14).sort((a, b) => b.key - a.key);
  L.push('', '| Size | Weights | Used for |', '|---|---|---|');
  for (const o of big) L.push(`| ${o.key}px | ${top(o.weights, 3).join(', ')} | ${top(o.jobs, 4).join(', ')} |`);
  const declared = k =>
      [...new Set(facts.flatMap(f => f.declared[k].filter(d => commonFiles.has(file(d.file))).map(d => d.v)))].sort(
        (a, b) => a - b,
      ),
    alsoSizes = [
      ...scale.slice(14).map(o => o.key),
      ...declared('sizes').filter(v => !scale.some(o => Math.abs(o.key - v) < 0.3)),
    ];
  if (alsoSizes.length)
    L.push(
      '',
      `Also in the shared files or seldom: ${[...new Set(alsoSizes)]
        .slice(0, 16)
        .map(v => v + 'px')
        .join(', ')}.`,
    );
  const weights = [...new Set([...facts.flatMap(f => f.sizes.map(s => s.weight)), ...declared('weights')])].sort();
  L.push('', `- Weights: ${weights.join(', ')}. Nothing else.`);
  const upper = facts.some(f => f.sizes.some(s => s.upper));
  L.push(
    upper
      ? `- Capitals are used for: ${most(facts.flatMap(f => f.sizes.filter(s => s.upper).map(s => s.kind)))
          .slice(0, 3)
          .join(', ')}.`
      : '- No text in capitals.',
  );

  // Space and shape
  L.push('', '## Space, corners, heights', '');
  const gaps = tally();
  for (const f of facts)
    for (const l of [f, ...(f.layers || []).map(l => l.facts)])
      for (const [v, at] of Object.entries(l.gaps)) gaps.add(+v, f.page, '', at.length);
  const g = gaps.list(),
    four = Math.round(
      (g.filter(x => x.key % 4 === 0).reduce((a, x) => a + x.n, 0) /
        Math.max(
          1,
          g.reduce((a, x) => a + x.n, 0),
        )) *
        100,
    );
  L.push(
    `- Distances, most used first: ${g
      .slice(0, 12)
      .map(x => x.key)
      .join(', ')}px${
      g.length > 12
        ? `. Seldom: ${g
            .slice(12, 40)
            .map(x => x.key)
            .sort((a, b) => a - b)
            .join(', ')}px`
        : ''
    }. ${four}% are steps of 4.`,
  );
  const radii = tally();
  for (const f of facts)
    for (const r of [...f.radii, ...(f.layers || []).flatMap(l => l.facts.radii)]) job(radii.add(r.v, f.page), r.job);
  const rr = radii.list();
  L.push(
    `- Corners: ${rr
      .slice(0, 9)
      .map(o => `${cornerText(o.key)} (${top(o.jobs, 3).join(', ')})`)
      .join('; ')}.`,
  );
  const alsoRadii = [
    ...rr.slice(9).map(o => o.key),
    ...declared('radii').filter(v => v < 60 && !rr.some(o => o.key === v)),
  ];
  if (alsoRadii.length)
    L.push(
      `- Corners in the shared files or seldom: ${[...new Set(alsoRadii)].slice(0, 14).map(cornerText).join(', ')}.`,
    );
  const btn = styles(facts),
    fields = [...facts.flatMap(f => f.fields), ...facts.flatMap(f => (f.layers || []).flatMap(l => l.facts.fields))],
    heights = k => most(k).slice(0, 5).join(', ');
  L.push(
    `- Heights: ${[btn.length && `buttons ${heights(btn.filter(x => !x.type.includes('icon')).flatMap(x => x.all.map(y => y.height)))}px`, btn.some(x => x.type.includes('icon')) && `buttons with only an icon ${heights(btn.filter(x => x.type.includes('icon')).flatMap(x => x.all.map(y => y.height)))}px`, fields.some(x => !x.long) && `fields ${heights(fields.filter(x => !x.long).map(x => x.height))}px`].filter(Boolean).join('; ') || 'no controls on these pages'}.`,
  );

  // Buttons
  L.push('', '## Buttons', '', '| Style | Look | Class | Used for |', '|---|---|---|---|');
  for (const b of btn.slice(0, 9)) {
    const look = [
      b.ground ? `ground ${b.ground}${b.drawn ? ' (gradient)' : ''}` : 'no ground',
      `text ${b.ink}`,
      b.line ? `border ${b.line}` : 'no border',
      `corner ${b.radii.slice(0, 2).map(cornerText).join(' or ')}`,
      `${b.heights.slice(0, 2).join(' or ')}px high`,
      `${b.sizes[0]}px weight ${b.weights[0]}`,
    ];
    L.push(
      `| ${b.name} | ${look.join(', ')} | ${dot(b.classes) || '-'} | ${b.labels.length ? b.labels.slice(0, 5).map(q).join(', ') : b.n ? 'icons' : 'in the CSS, not on these pages'} |`,
    );
  }
  const mains = facts.map(
    f =>
      f.buttons.filter(x => btn.find(y => y.name === 'main')?.all.some(z => z.at === x.at && z.page === f.page)).length,
  );
  if (btn.some(x => x.name === 'main' && x.n))
    L.push(
      '',
      `- Main buttons on one page: ${Math.min(...mains) === Math.max(...mains) ? mains[0] : `${Math.min(...mains)} to ${Math.max(...mains)}`}.`,
    );

  // Patterns
  L.push('', '## Lists, forms, messages', '');
  const tables = facts.flatMap(f => f.tables);
  if (tables.length) {
    const h = tables.find(t => t.head)?.head,
      n = most(tables.flatMap(t => t.numbers))[0];
    L.push(
      `- Tables: rows ${most(tables.map(t => t.row))
        .slice(0, 3)
        .join(
          ', ',
        )}px high${h ? `, head ${h.size}px weight ${h.weight}${h.upper ? ' in capitals' : ''}` : ''}, ${tables.some(t => t.lines) ? 'lines between rows' : 'no lines between rows'}${n ? `, numbers ${n}` : ''}${tables[0].classes ? ', ' + dot(tables[0].classes) : ''}.`,
    );
  }
  const reps = tally();
  for (const f of facts) for (const r of f.repeats) reps.add(r.name, f.page).r ||= r;
  const boxes = reps
      .list()
      .filter(o => o.r.box)
      .slice(0, 3),
    plain = reps
      .list()
      .filter(o => !o.r.box)
      .slice(0, 3);
  for (const o of boxes)
    L.push(
      `- Cards ${dot(o.key.slice(1))}: corner ${cornerText(o.r.radius)}, ${o.r.line ? 'border' : 'no border'}, ${o.r.shadow ? 'shadow' : 'no shadow'}, ${o.r.side}px inside at the side, ${o.r.gap}px apart.`,
    );
  if (plain.length)
    L.push(
      `- Rows without a box: ${plain.map(o => `${dot(o.key.slice(1))} ${o.r.height}px high${o.r.line ? ' with a line' : ''}`).join(', ')}.`,
    );
  const formed = fields.filter(x => !x.search && x.label !== 'hidden'),
    lone = fields.filter(x => x.search);
  if (formed.length) {
    const x = formed[0];
    L.push(
      `- Forms: label ${most(formed.map(y => y.label))[0]} the field, ${most(formed.map(y => y.labelSize))[0]}px weight ${most(formed.map(y => y.labelWeight))[0]}. Fields: ground ${x.ground}, ${x.line ? 'border ' + x.line : 'no border'}, corner ${cornerText(most(formed.map(y => y.radius))[0])}, ${dot(x.classes)}.`,
    );
  }
  if (lone.length)
    L.push(
      `- Search: ground ${lone[0].ground}, ${lone[0].line ? 'border ' + lone[0].line : 'no border'}, corner ${cornerText(lone[0].radius)}, ${lone[0].height}px high.`,
    );
  const layers = facts.flatMap(f => (f.layers || []).map(l => ({ ...l.layer, by: l.name })));
  for (const [k, name] of [
    ['message', 'Messages'],
    ['window', 'Windows'],
    ['side panel', 'Side panels'],
    ['menu', 'Menus'],
  ]) {
    const x = layers.filter(l => l.kind === k);
    if (!x.length) continue;
    const m = x[0];
    L.push(
      `- ${name}: ${most(x.map(l => l.spot))[0]}, ground ${m.ground}, text ${m.ink}, corner ${cornerText(m.radius)}${k === 'message' ? '' : `, ${m.width}px wide`}${m.buttons.length ? `, buttons ${m.buttons.map(q).join(', ')}` : ''}${m.classes ? ', ' + dot(m.classes) : ''}. Opened by ${q(m.by)}${k === 'message' ? `: ${q(m.text.slice(0, 70))}` : ''}.`,
    );
  }
  for (const [s, name] of [
    ['empty', 'Empty'],
    ['error', 'Failed to load'],
  ]) {
    const x = facts.map(f => f.states?.[s]).filter(Boolean);
    if (x.length)
      L.push(
        `- ${name}: ${most(x.map(v => v.align))[0]}, first line ${most(x.map(v => v.size))[0]}px weight ${most(x.map(v => v.weight))[0]}, ${x.filter(v => v.picture).length > x.length / 2 ? 'with a picture' : 'no picture'}, ${x[0].buttons.length ? `button ${x[0].buttons.map(q).join(', ')}` : 'no button'}: ${q(x[0].text)}.`,
      );
  }

  // Formats and words
  L.push('', '## Dates, numbers, words', '');
  const texts = facts.flatMap(f => [...f.texts, ...(f.layers || []).flatMap(l => l.facts.texts)]),
    line = (name, m) =>
      m.size &&
      L.push(
        `- ${name}: ${[...m]
          .sort((a, b) => b[1].n - a[1].n)
          .slice(0, 5)
          .map(([n, o]) => `${n} (${o.longest || o.eg})`)
          .join('; ')}.`,
      );
  line('Dates', formats(texts, DATES));
  line('Times', formats(texts, TIMES));
  line('Money', money(texts));
  const words = most(
    facts.flatMap(f => [...new Set([...f.actions, ...(f.layers || []).flatMap(l => l.facts.actions)].map(a => a[0]))]),
  ).filter(t => t.length < 34);
  const isAct = words.filter(w => verb(w)[0]),
    other = words.filter(w => !verb(w)[0]);
  if (words.length)
    L.push(
      `- Words on buttons and menus: ${[...isAct, ...other].slice(0, 36).map(q).join(', ')}. Same action, same word.`,
    );
  return L.join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^(## .*)\n\n/gm, '$1\n'); // short: the whole file stays near 120 lines
}

const NEW = `# Design notes

Read this before you build or change a screen: a new screen looks and behaves like the ones that exist. What people wrote here wins over what was measured below.

## Decisions

<!-- One line each: what was decided, then why. Example: - Tables stay at 48px a row: they are read on a till with gloves on. -->

## Corrections

<!-- What the owner corrected, as one strict line with its reason. Example: - Never "Remove" on a button, always "Delete": people thought it could be undone. -->
`;

// Where the measured part stands in the file. Stops, and changes nothing, if a line somebody wrote would be lost
function room() {
  if (!fs.existsSync(notesFile)) return null;
  const old = fs.readFileSync(notesFile, 'utf8'),
    a = START.exec(old),
    z = old.indexOf(END);
  if (!a && z < 0) return { old };
  if (!a || z < a.index || old.indexOf(END, z + 1) >= 0 || START.test(old.slice(a.index + a[0].length)))
    stop(
      `${notesFile}: the marks design-notes:start and design-notes:end are not one pair any more. Nothing was changed. Repair the marks, or remove both with the text between them.`,
    );
  if (sum(old.slice(a.index + a[0].length, z)) !== a[1])
    stop(
      `${notesFile}: someone wrote between the marks, and this run would delete it. Nothing was changed. Move those lines above the start mark, remove the rest between the marks together with the marks, and run this again.`,
    );
  return { old, from: a.index, to: z + END.length };
}

function save(body) {
  const block = `<!-- design-notes:start ${sum(body)} -->\n<!-- Written by design-notes.mjs. The next run replaces everything up to the end mark: write your own lines outside it. -->\n\n${body}\n\n${END}`,
    r = room(); // asked again: the file may have changed while the pages were measured
  if (!r) {
    fs.mkdirSync(path.dirname(notesFile), { recursive: true });
    fs.writeFileSync(notesFile, `${NEW}\n${block}\n`);
    return 'Written:';
  }
  const eol = r.old.includes('\r\n') ? '\r\n' : '\n',
    put = block.replaceAll('\n', eol);
  if (r.from == null) fs.writeFileSync(notesFile, r.old + (/\n\s*$/.test(r.old) ? '' : eol) + eol + put + eol);
  else fs.writeFileSync(notesFile, r.old.slice(0, r.from) + put + r.old.slice(r.to));
  return r.from == null ? 'Added to' : 'Updated:';
}

// ---- compare ----
// Reads the numbers back from the text itself, so what people read and what is checked can never differ
function recall(text) {
  const a = START.exec(text),
    z = text.indexOf(END);
  if (!a || z < 0)
    stop(`${notesFile} has no measured part. Make one first: node design-notes.mjs write <the pages that exist>`);
  const m = text.slice(a.index, z),
    people = (text.slice(0, a.index) + text.slice(z)).replace(/<!--[\s\S]*?-->/g, ''),
    line = name => new RegExp(`^\\s*[-*] ${name}: (.*)$`, 'm').exec(m)?.[1] || '',
    part = name =>
      new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm').exec(m.replaceAll('\r', ''))?.[1] || '',
    nums = t => [...t.matchAll(/(\d+(?:\.\d+)?)(?=px|, \d|px)/g)].map(x => +x[1]),
    quoted = t => [...t.matchAll(/"([^"]+)"/g)].map(x => x[1]),
    cells = t =>
      t
        .split('\n')
        .filter(x => /^\|/.test(x))
        .slice(2)
        .map(x =>
          x
            .split('|')
            .slice(1, -1)
            .map(y => y.trim()),
        );
  const colours = part('Colours'),
    type = part('Type'),
    corners = (line('Corners') + ' ' + line('Corners in the shared files or seldom')).replace(/\([^)]*\)/g, '');
  const pairs = [...colours.matchAll(/(#[0-9a-f]{6,8})(?:\s*[|/]\s*(#[0-9a-f]{6,8}))?/g)].map(x => [x[1], x[2] || '']);
  const title = /(\S+)px, weight (\d+), starts (centred|at x (\d+)), y (\d+)/g;
  return {
    people,
    pairs,
    dark: /Light and dark both exist/.test(colours),
    sizes: [
      ...cells(type).map(c => parseFloat(c[0])),
      ...nums(/^Also in the shared files or seldom: (.*)$/m.exec(type)?.[1] || ''),
    ],
    weights: line('Weights').match(/\d+/g) || [],
    families: [...line('Typefaces').matchAll(/([^,(]+) \(\d+%/g)].map(x => x[1].replace(/^[ ,]+/, '').trim()),
    capitals: !/No text in capitals/.test(type),
    radii: [...corners.matchAll(/([\d.]+)px|full|circle/g)].map(x => (x[1] ? +x[1] : x[0])),
    gaps: (
      line('Distances, most used first')
        .replace(/\d+% are.*/, '')
        .match(/[\d.]+(?=,|px)/g) || []
    ).map(Number),
    heights: {
      buttons: nums(/buttons ([^;]*)/.exec(line('Heights'))?.[1] || ''),
      icons: nums(/only an icon ([^;]*)/.exec(line('Heights'))?.[1] || ''),
      fields: nums(/fields ([^;]*)/.exec(line('Heights'))?.[1] || ''),
    },
    buttons: cells(part('Buttons')).map(([name, look, , labels]) => ({
      name,
      ground: /ground (#\w+)/.exec(look)?.[1] || '',
      ink: /text (#\w+)/.exec(look)?.[1],
      line: !/no border/.test(look),
      corner: /corner (.*?), \d/.exec(look)?.[1],
      labels: quoted(labels),
    })),
    nav: {
      items: quoted(line('Navigation')),
      size: +(/(\d+)px (?:wide|high)/.exec(line('Navigation'))?.[1] || 0),
      side: /at the (\w+)/.exec(line('Navigation'))?.[1],
    },
    titles: [...line('Page title').matchAll(title)].map(x => ({
      size: +x[1],
      weight: x[2],
      x: x[4] ? +x[4] : null,
      y: +x[5],
    })),
    ends: /"Page(.*)"/.exec(line('Title of the browser tab'))?.[1] || '',
    files: (line('Files (?:every page shares|the page loads)').match(/`[^`]+`/g) || []).map(x => x.slice(1, -1)),
    status: [...colours.matchAll(/^\s*[-*] (#\w+) with text (#\w+): (.*)$/gm)].flatMap(x =>
      quoted(x[3]).map(t => ({ text: t, ground: x[1], ink: x[2] })),
    ),
    label: /label (\w+) the field/.exec(line('Forms'))?.[1],
    dates: DATES.map(d => d[0]).filter(n => line('Dates').includes(n + ' (')),
    datesLine: line('Dates'),
    times: TIMES.map(d => d[0]).filter(n => line('Times').includes(n)),
    timesLine: line('Times'),
    money: line('Money'),
    words: quoted(line('Words on buttons and menus')),
    layers: Object.fromEntries(
      ['Messages', 'Windows', 'Side panels', 'Menus']
        .map(n => [n.toLowerCase().slice(0, -1), line(n).split(',')[0]])
        .filter(x => x[1] && x[0] !== 'menu'),
    ),
  };
}

// Files, navigation, titles
async function frame(f, k, add, some) {
  const mine = [...f.files.css, ...f.files.js].map(u => decodeURIComponent(new URL(u).pathname));
  const css = k.files.filter(x => /\.css$/.test(x) && !/^https?:/.test(x)),
    lost = css.filter(x => !mine.some(m => m.endsWith('/' + x) || m.split('/').pop() === x.split('/').pop()));
  if (lost.length) await add('shared-file', `does not load ${lost.join(', ')}, which the other pages share`);
  if (k.nav.items.length) {
    const have = new Set(f.nav?.items || []),
      gone = k.nav.items.filter(i => !have.has(i));
    if (!f.nav) await add('frame', `no navigation. The other pages have ${k.nav.items.map(q).join(', ')}`);
    else {
      if (gone.length) await add('frame', `navigation without ${gone.map(q).join(', ')}`);
      if (f.nav.side !== k.nav.side) await add('frame', `navigation at the ${f.nav.side}, notes: at the ${k.nav.side}`);
      else if (Math.abs(f.nav.size - k.nav.size) > 3)
        await add(
          'frame',
          `navigation ${f.nav.size}px ${k.nav.side === 'top' ? 'high' : 'wide'}, notes: ${k.nav.size}px`,
        );
    }
  }
  if (f.h1 && k.titles.length) {
    const t = k.titles
      .map(t => ({ t, off: Math.abs(t.size - f.h1.size) * 3 + Math.abs((t.x ?? f.h1.x) - f.h1.x) }))
      .sort((a, b) => a.off - b.off)[0].t;
    if (Math.abs(t.size - f.h1.size) > 0.5)
      await add(
        'page-title',
        `page title ${f.h1.size}px, notes: ${some(k.titles.map(x => x.size + 'px'))}`,
        f.h1.at,
        'fontSize',
      );
    if (t.x != null && !f.h1.centre && Math.abs(t.x - f.h1.x) > 3)
      await add('page-title', `page title starts at x ${f.h1.x}, notes: ${t.x}`, f.h1.at);
  }
  if (k.ends && !f.title.endsWith(k.ends))
    await add('tab-title', `browser tab says "${f.title}", notes: ends with "${k.ends.trim()}"`);
}

// open: what a button opened, a message or a window. It has no frame of its own and is read in one theme
async function compare(f, k, open) {
  const out = [],
    add = async (rule, text, at, prop, n = 1) => {
      const w = at == null ? { place: '' } : await f.ask(at, prop);
      out.push({ rule, text, where: w.place, from: w.from || '', times: n });
    },
    some = list => [...new Set(list)].slice(0, 9).join(', ');
  if (open) {
    const kinds = Object.keys(k.layers),
      know = k.layers[open.kind];
    if (know && know !== open.spot) await add('opens', `${open.kind} ${open.spot}, notes: ${know}`);
    // Forms and questions open in one way. Menus and messages are something else
    const big = ['window', 'side panel'],
      theirs = kinds.filter(x => big.includes(x));
    if (!know && big.includes(open.kind) && theirs.length)
      await add('opens', `opens a ${open.kind}, notes: a ${theirs.join(' or ')}`);
  } else await frame(f, k, add, some);
  // Type
  const total = Object.values(f.families).reduce((a, b) => a + b, 0);
  for (const [n, c] of Object.entries(f.families))
    if (!k.families.includes(n) && c / total > 0.002)
      await add('typeface', `${n}, notes: ${k.families.join(', ')}`, null, '', c);
  const group = (list, key) => {
    const m = new Map();
    for (const x of list) m.has(key(x)) ? m.get(key(x)).push(x) : m.set(key(x), [x]);
    return [...m];
  };
  for (const [v, x] of group(f.sizes, s => s.px)) {
    if (k.sizes.some(s => Math.abs(s - v) < 0.55)) continue;
    const near = [...new Set(k.sizes)]
      .sort((a, b) => Math.abs(a - v) - Math.abs(b - v))
      .slice(0, 2)
      .sort((a, b) => a - b);
    await add(
      'text-size',
      `${v}px text, notes: ${near.join(' and ')}px are the nearest`,
      x[0].at,
      'fontSize',
      x.length,
    );
  }
  for (const [v, x] of group(f.sizes, s => s.weight))
    if (!k.weights.includes(v))
      await add('text-weight', `weight ${v}, notes: ${k.weights.join(', ')}`, x[0].at, 'fontWeight', x.length);
  const caps = f.sizes.filter(s => s.upper);
  if (caps.length && !k.capitals)
    await add('capitals', 'text in capitals, notes: none', caps[0].at, 'textTransform', caps.length);
  // Colour. A mixed or see-through colour counts by what is seen
  if (k.dark && !f.dark && !open) await add('theme', 'no dark theme, notes: light and dark both exist');
  const strange = (c, i) => {
    const list = k.pairs.map(p => p[i]).filter(Boolean),
      see = i ? c.dark : c.seen;
    if (parseInt((i ? c.dark : c.hex).slice(7) || 'ff', 16) < 40) return null; // a breath of colour
    const [d] = nearest(i ? c.dark : c.hex, list),
      [e, by] = nearest(see, list);
    return Math.min(d, e) > 0.035 ? by : null;
  };
  for (const i of k.dark && f.dark ? [0, 1] : [0])
    for (const [h, x] of group(
      f.colours.filter(c => !c.spare && strange(c, i)),
      c => (i ? c.dark : c.hex),
    ).slice(0, 12)) {
      if (i && strange(x[0], 0)) continue; // told once, in the light theme
      const prop = { ink: 'color', ground: 'backgroundColor', line: 'borderColor' }[x[0].what],
        { mixed } = await f.ask(x[0].at, prop),
        all = k.pairs.flat().filter(Boolean);
      if (mixed.length && mixed.every(m => nearest(m, all)[0] < 0.01)) continue; // a tint of colours the notes have
      await add(
        'colour',
        `${h} as ${x[0].job}${i ? ' in the dark theme' : ''}, notes: ${strange(x[0], i)} is the nearest`,
        x[0].at,
        prop,
        x.length,
      );
    }
  // Shape
  for (const [v, x] of group(f.radii, r => r.v)) {
    if (
      v === 'circle' ||
      k.radii.includes(v) ||
      (v === 0 && x.every(r => r.job === 'surfaces' || r.job === 'small parts'))
    )
      continue;
    if (typeof v === 'number' && k.radii.some(r => Math.abs(r - v) < 0.6)) continue;
    await add(
      'corner',
      `corner ${cornerText(v)} on ${top(new Map(x.map(r => [r.job, 1])), 2).join(' and ')}, notes: ${some(k.radii.map(cornerText))}`,
      x[0].at,
      'borderRadius',
      x.length,
    );
  }
  // Buttons
  const wrong = [];
  for (const b of f.buttons) {
    const alike = k.buttons.filter(
      s =>
        s.line === !!b.line &&
        (b.ground ? far(s.ground, b.ground) < 0.035 : !s.ground) &&
        (far(s.ink, b.ink) < 0.06 || (!b.ground && k.pairs.some(p => far(p[0], b.ink) < 0.02))),
    );
    if (!alike.length) wrong.push(b);
  }
  const main = k.buttons.find(b => b.name === 'main');
  for (const [, x] of group(wrong, b => b.type + b.ground + b.ink + !!b.line)) {
    const b = x[0],
      look = `${b.ground ? 'ground ' + b.ground : 'no ground'}, text ${b.ink}, ${b.line ? 'border ' + b.line : 'no border'}`;
    if (b.type === 'filled' && main && !b.danger)
      await add(
        'main-button',
        `a second style of main button: ${look}. Notes: ground ${main.ground}, text ${main.ink}`,
        b.at,
        'backgroundColor',
        x.length,
      );
    else
      await add(
        'button-style',
        `a button style the notes do not have (${b.type}): ${look}`,
        b.at,
        'backgroundColor',
        x.length,
      );
  }
  for (const [list, ok, name] of [
    [f.buttons.filter(b => !b.type.includes('icon')), k.heights.buttons, 'button'],
    [f.buttons.filter(b => b.type.includes('icon')), k.heights.icons, 'icon button'],
    [f.fields.filter(x => !x.long), k.heights.fields, 'field'],
  ])
    if (ok.length)
      for (const [v, x] of group(list, b => b.height))
        if (!ok.some(h => Math.abs(h - v) <= 1))
          await add('height', `${name} ${v}px high, notes: ${some(ok)}px`, x[0].at, 'height', x.length);
  const beside = k.label ? f.fields.filter(x => x.label !== 'hidden' && !x.search && x.label !== k.label) : [];
  if (beside.length)
    await add('form', `label ${beside[0].label} the field, notes: ${k.label}`, beside[0].at, '', beside.length);
  // Distances: only what stands clearly between two known steps, and only if it is a habit
  const off = Object.entries(f.gaps).filter(
    ([v, at]) => at.length > 1 && v > 6 && !k.gaps.some(g => Math.abs(g - v) < 2),
  );
  for (const [v, at] of off)
    await add(
      'distance',
      `${v}px between or inside parts, notes: ${
        k.gaps
          .filter(g => Math.abs(g - v) < Math.max(12, v * 0.4))
          .sort((a, b) => a - b)
          .join(', ') || some(k.gaps)
      }`,
      at[0],
      '',
      at.length,
    );
  // Status, dates, words
  for (const [text, x] of group(f.badges, b => b.text)) {
    const s = k.status.filter(y => y.text.toLowerCase() === text.toLowerCase());
    if (s.length && !s.some(y => far(y.ground, x[0].ground) < 0.035))
      await add(
        'status-colour',
        `"${text}" on ${x[0].ground}, notes: on ${s[0].ground}`,
        x[0].at,
        'backgroundColor',
        x.length,
      );
  }
  if (k.dates.length)
    for (const [n, o] of formats(f.texts, DATES))
      if (!k.dates.includes(n))
        await add('date', `date as "${o.eg}", notes: ${k.datesLine.replace(/\.$/, '')}`, o.at, '', o.n);
  if (k.times.length)
    for (const [n, o] of formats(f.texts, TIMES))
      if (!k.times.includes(n))
        await add('time', `time as "${o.eg}", notes: ${k.timesLine.replace(/\.$/, '')}`, o.at, '', o.n);
  if (k.money)
    for (const [n, o] of money(f.texts)) {
      const [sign, mark] = n.split(', ');
      if (!k.money.includes(sign) || (mark && /last two digits/.test(k.money) && !k.money.includes(mark)))
        await add('money', `money as "${o.eg}", notes: ${k.money.replace(/\.$/, '')}`, o.at, '', o.n);
    }
  const said = new Set();
  for (const [t, at] of f.actions) {
    const [w, g] = verb(t);
    if (!w || said.has(w)) continue;
    const theirs = k.words.filter(x => verb(x)[1] === g);
    if (theirs.length && !theirs.some(x => verb(x)[0] === w)) {
      said.add(w);
      await add('word', `"${t}", notes: ${theirs.slice(0, 3).map(q).join(', ')} for the same action`, at);
    }
  }
  const title = t => /^\p{Lu}\p{Ll}+(?: \p{Lu}\p{Ll}+)+$/u.test(t),
    plainCase = k.words.filter(x => / \p{Ll}/u.test(x)).length,
    raised = f.actions.filter(([t]) => title(t) && verb(t)[0]);
  if (plainCase > 1 && !k.words.some(title) && raised.length)
    await add(
      'word',
      `capitals inside "${raised[0][0]}", notes: only the first word has one`,
      raised[0][1],
      '',
      raised.length,
    );
  const lines = [...k.people.matchAll(/\bnever\s+(?:\w+\s+){0,3}?["“]([^"”]+)["”]/gi)].map(x => x[1]);
  for (const w of new Set(lines)) {
    const hit = [...f.actions, ...f.texts].filter(([t]) =>
      new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(t),
    );
    if (hit.length)
      await add(
        'never',
        `"${w}" is used, and a line in the notes says never`,
        hit[0][1],
        '',
        new Set(hit.map(h => h[1])).size,
      );
  }
  return out;
}

// ---- run ----
// Two browsers side by side when there are several pages. More would slow each other down
async function each(work) {
  const out = [];
  let next = 0;
  const one = async () => {
    const b = await openBrowser('design-notes');
    try {
      for (const d of ['Page', 'Runtime', 'Network']) await b.send(d + '.enable');
      b.on('Page.javascriptDialogOpening', () =>
        b.send('Page.handleJavaScriptDialog', { accept: false }).catch(() => {}),
      );
      for (let i; (i = next++) < pages.length;) out[i] = await work(b, pages[i]);
    } finally {
      await b.quit();
    }
  };
  const all = await Promise.allSettled(pages.slice(0, 2).map(one)),
    bad = all.find(a => a.status === 'rejected');
  if (bad) throw bad.reason;
  return out;
}

let code = 0;
try {
  const notes = task === 'check' && fs.existsSync(notesFile) ? recall(fs.readFileSync(notesFile, 'utf8')) : null;
  if (task === 'check' && !notes)
    stop(`No notes at ${notesFile}. Make them first: node design-notes.mjs write <the pages that exist>`);
  if (task === 'write') room();
  await serve();
  if (task === 'write') {
    const pressed = [],
      facts = await each(async (b, p) => {
        const { f, rest } = await measure(b, p, pressed);
        await rest();
        return f;
      }),
      body = compose(facts),
      how = save(body);
    console.log(
      `${how} ${notesFile}\n${facts.length} ${facts.length === 1 ? 'page' : 'pages'} measured, ${body.split('\n').length} lines. Read it once: a number that is an accident on the old screens does not belong in a rule.`,
    );
  } else {
    const all = await each(async (b, p) => {
      const { f, press } = await measure(b, p, []),
        departures = await compare(f, notes),
        told = new Set(departures.map(d => d.rule + d.text));
      await press(async ({ name, layer, facts }) => {
        facts.ask = (n, prop) => b.run(`__notes.where(${n}, ${JSON.stringify(prop || '')})`);
        for (const d of await compare(facts, notes, layer))
          if (!told.has(d.rule + d.text)) {
            told.add(d.rule + d.text);
            departures.push({ ...d, after: name });
          }
      }, true); // the page is still as it was opened
      return { page: f.page, departures };
    });
    code = all.some(a => a.departures.length) ? 1 : 0;
    if (args.includes('--json')) console.log(JSON.stringify(all, null, 1));
    else
      for (const a of all) {
        const n = a.departures.length;
        console.log(
          `${a.page}: ${n ? `${n} ${n === 1 ? 'departure' : 'departures'} from the notes` : 'nothing departs from the notes'}`,
        );
        for (const d of a.departures) {
          console.log(`  ${d.rule}: ${d.text}${d.times > 1 ? ` (${d.times} times)` : ''}`);
          if (d.after) console.log(`      after pressing "${d.after}"`);
          if (d.where) console.log(`      at ${d.where}${d.from ? `, set in ${d.from}` : ''}`);
        }
      }
  }
} catch (e) {
  console.error(e.message);
  code = 2;
} finally {
  server?.close();
}
process.exit(code);
