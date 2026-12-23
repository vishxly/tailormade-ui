// Paste into the browser console or JavaScript tool. Read-only; returns a short report.
// Text over images, gradients or translucent layers is listed as "unknown": check it by eye.
(() => {
  const out = {
    contrast: [],
    unknown: [],
    targets: [],
    names: [],
    labels: [],
    mouse: [],
    overlap: [],
    page: [],
    fit: [],
    look: [],
  };
  // Set window.checkMarks = [] first to get the elements too, for example to draw a mark on each: { kind, e, text }
  const mark = (kind, e, text) => window.checkMarks?.push({ kind, e, text });
  const cv = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = c => {
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const lum = c => {
    const [r, g, b] = c.map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const shown = e =>
    e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    e.getBoundingClientRect().width > 1 &&
    e.getBoundingClientRect().height > 1;
  const id = e =>
    `<${e.tagName.toLowerCase()}> ${(e.innerText || e.getAttribute('aria-label') || e.name || e.id || e.className || '').toString().trim().slice(0, 40)}`;
  const ground = e => {
    for (; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' || +s.opacity < 1) return null;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0.99) return Object.assign(c.slice(0, 3), { by: e });
      if (c[3] > 0.01) return null;
    }
    return rgba(
      matchMedia('(prefers-color-scheme: dark)').matches &&
        /dark/.test(getComputedStyle(document.documentElement).colorScheme)
        ? '#121212'
        : '#fff',
    ).slice(0, 3);
  };
  // Something painted between that ground and the text, which only an eye can judge: a picture, a placed layer, or whatever lies under text that floats
  const placed = e => /absolute|fixed|sticky/.test(getComputedStyle(e).position),
    media = e => /^(svg|img|canvas|video)$/i.test(e.tagName);
  const painted = [...document.body.querySelectorAll('*')].filter(
    e =>
      !e.parentElement.closest('svg') &&
      (media(e) ||
        getComputedStyle(e).backgroundImage !== 'none' ||
        rgba(getComputedStyle(e).backgroundColor)[3] > 0.01) &&
      shown(e),
  );
  const drawn = (e, by) => {
    for (let p = e; p; p = p.parentElement) {
      for (const at of ['::before', '::after']) {
        const s = getComputedStyle(p, at);
        if (
          s.content !== 'none' &&
          /absolute|fixed/.test(s.position) &&
          (s.backgroundImage !== 'none' || rgba(s.backgroundColor)[3] > 0.5) &&
          parseFloat(s.width) >= p.clientWidth * 0.9 &&
          parseFloat(s.height) >= p.clientHeight * 0.6
        )
          return true;
      }
      if (p === by) return false;
    }
    return false;
  }; // a ground laid by a pseudo-element
  const over = (e, by) => {
    if (drawn(e, by)) return true;
    const t = document.createRange();
    t.selectNodeContents(e);
    const r = t.getBoundingClientRect(),
      x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    let floats = false;
    for (let p = e; p && p !== by; p = p.parentElement) floats ||= placed(p);
    return painted.some(p => {
      const q = p.getBoundingClientRect();
      return (
        (floats || media(p) || placed(p)) &&
        !p.contains(e) &&
        !e.contains(p) &&
        (!by || by.contains(p)) &&
        x > q.left &&
        x < q.right &&
        y > q.top &&
        y < q.bottom
      );
    });
  };
  const name = e =>
    (
      e.getAttribute('aria-label') ||
      (e.getAttribute('aria-labelledby') || '')
        .split(/\s+/)
        .map(i => i && document.getElementById(i)?.textContent)
        .join('') ||
      e.textContent ||
      e.title ||
      [...e.querySelectorAll('img[alt],svg title')].map(x => x.alt || x.textContent).join('') ||
      (e.tagName === 'INPUT' ? e.value || e.alt : '') ||
      ''
    ).trim();

  // A state shown by the colour of an empty dot: nobody who mixes up red and green can read it
  const dots = [...document.body.querySelectorAll('i,b,span,div')].filter(e => {
      const r = e.getBoundingClientRect();
      return (
        r.width >= 5 &&
        r.width <= 18 &&
        Math.abs(r.width - r.height) < 3 &&
        !e.childElementCount &&
        !e.textContent.trim() &&
        !e.title &&
        !e.getAttribute('aria-label') &&
        shown(e) &&
        rgba(getComputedStyle(e).backgroundColor)[3] > 0.5 &&
        !(e.parentElement.innerText || '').trim() &&
        !e.parentElement.title &&
        !e.parentElement.getAttribute('aria-label') &&
        !e.closest('svg,.a-scale,.a-cell,[role=img]')
      );
    }),
    shades = new Set(dots.map(e => getComputedStyle(e).backgroundColor));
  if (dots.length > 2 && shades.size > 1)
    out.look.push(
      `Colour alone: ${dots.length} empty dots in ${shades.size} colours, such as in "${(dots[0].closest('tr,li,article') || dots[0].parentElement.parentElement).innerText.trim().replace(/\s+/g, ' ').slice(0, 40)}". Put the word beside them`,
    );

  for (const e of document.body.querySelectorAll('*')) {
    if (
      ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) ||
      /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) ||
      e.closest(':disabled,[aria-disabled=true],svg') ||
      !shown(e)
    )
      continue;
    const s = getComputedStyle(e),
      bg = ground(e),
      fg = rgba(s.color);
    if (!bg) {
      out.unknown.push(id(e));
      continue;
    }
    const mix = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
    const px = parseFloat(s.fontSize),
      need = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5,
      r = ratio(mix, bg);
    if (r < need && over(e, bg.by)) out.unknown.push(id(e));
    else if (r < need) {
      out.contrast.push(`${id(e)}: ${r.toFixed(2)}, needs ${need}`);
      mark('contrast', e, r);
    }
  }
  const min = matchMedia('(pointer: coarse)').matches || innerWidth < 600 ? 44 : 24;
  for (const e of document.querySelectorAll(
    'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch],[role=checkbox],[role=menuitem]',
  )) {
    if (!shown(e)) continue;
    const l = e.labels?.[0],
      b = (/checkbox|radio/.test(e.type) && l ? l : e).getBoundingClientRect(),
      more = ['::before', '::after']
        .map(p => getComputedStyle(e, p))
        .filter(p => p.content !== 'none' && p.position === 'absolute' && p.pointerEvents !== 'none'); // a stretched hit area counts
    const wide = Math.max(b.width, ...more.map(p => parseFloat(p.width) || 0)),
      tall = Math.max(b.height, ...more.map(p => parseFloat(p.height) || 0));
    const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline';
    if (!inline && (wide < min - 0.5 || tall < min - 0.5)) {
      out.targets.push(`${id(e)}: ${Math.round(wide)}x${Math.round(tall)}, aim for ${min}`);
      mark('target', e, `${Math.round(wide)} × ${Math.round(tall)}`);
    }
    const field = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !/^(submit|button|reset|image)$/.test(e.type);
    if (field) {
      if (!e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')) {
        out.labels.push(id(e));
        mark('label', e);
      }
    } else if (!name(e)) {
      out.names.push(id(e));
      mark('name', e);
    }
  }
  for (const i of document.images) if (!i.hasAttribute('alt')) out.names.push(`<img> no alt: ${i.src.slice(-40)}`);
  const root = document.documentElement,
    all = [...document.body.querySelectorAll('*')].filter(shown),
    hasText = e =>
      [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) &&
      !/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName);

  // Works with a mouse only: a clickable box that Tab never reaches, with no real control inside or around it
  const real =
    'a[href],button,input,select,textarea,summary,label,iframe,video,audio,[tabindex],[contenteditable],[role=option],[role=menuitem],[role=tab],[role=gridcell],[role=row],[role=treeitem]';
  for (const e of all) {
    if (e.closest(real) || e.querySelector(real) || e.parentElement.closest('svg')) continue;
    const r = e.getBoundingClientRect(),
      points = getComputedStyle(e).cursor === 'pointer' && getComputedStyle(e.parentElement).cursor !== 'pointer';
    if ((points || e.onclick) && !(r.width > innerWidth * 0.9 && r.height > innerHeight * 0.9)) {
      out.mouse.push(id(e)); // a full-screen backdrop is fine
      mark('mouse', e);
    }
  }

  // Text drawn over text. Compares the middle band of each line, so tight headings do not count. A layer with its own ground may cover text.
  const solid = e => {
      const s = getComputedStyle(e);
      return s.backgroundImage !== 'none' || rgba(s.backgroundColor)[3] > 0.9;
    },
    bands = [];
  for (const e of all.filter(hasText)) {
    let L = -1e9,
      T = -1e9,
      R = 1e9,
      B = 1e9; // what scrolling and clipping parents leave visible
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX !== 'visible') {
        const r = p.getBoundingClientRect();
        L = Math.max(L, r.left);
        T = Math.max(T, r.top);
        R = Math.min(R, r.right);
        B = Math.min(B, r.bottom);
      }
      if (s.position === 'fixed') break;
    }
    const px = parseFloat(getComputedStyle(e).fontSize),
      range = document.createRange();
    for (const n of e.childNodes)
      if (n.nodeType === 3 && n.data.trim()) {
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          const y = (r.top + r.bottom) / 2,
            b = {
              e,
              l: Math.max(L, r.left),
              r: Math.min(R, r.right),
              t: Math.max(T, y - px * 0.35),
              b: Math.min(B, y + px * 0.35),
            };
          if (b.r > b.l && b.b > b.t) bands.push(b);
        }
      }
  }
  bands.sort((a, b) => a.t - b.t);
  const meant = (e, top) => {
    for (; e && e !== top; e = e.parentElement)
      if (getComputedStyle(e).mixBlendMode !== 'normal' || e.getAttribute('aria-hidden') === 'true') return true;
    return false;
  }; // blended or decorative: overprinted on purpose
  const covered = (e, top) => {
    for (; e && e !== top; e = e.parentElement) if (solid(e)) return true;
    return false;
  };
  for (let i = 0; i < bands.length; i++)
    for (let j = i + 1; j < bands.length && bands[j].t < bands[i].b - 1; j++) {
      const a = bands[i],
        b = bands[j];
      if (Math.min(a.r, b.r) - Math.max(a.l, b.l) < 4 || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      let top = a.e;
      while (!top.contains(b.e)) top = top.parentElement;
      if (meant(a.e, top) || meant(b.e, top)) out.unknown.push(id(a.e));
      else if (!covered(a.e, top) && !covered(b.e, top)) out.overlap.push(`${id(a.e)} and ${id(b.e)}`);
    }

  // Text that does not fit: many lines ending in …, or a line sliced by the bottom of its box
  const short = all.filter(
    e =>
      hasText(e) &&
      getComputedStyle(e).textOverflow === 'ellipsis' &&
      getComputedStyle(e).overflowX !== 'visible' &&
      e.scrollWidth > e.clientWidth + 1,
  );
  if (short.length > 3)
    out.fit.push(
      `${short.length} texts are cut to …, such as ${short.slice(0, 3).map(id).join(' | ')}. Show fewer things in full`,
    );
  for (const e of all.filter(hasText)) {
    let p = e;
    while (p && !/hidden|clip/.test(getComputedStyle(p).overflowY))
      p = /auto|scroll/.test(getComputedStyle(p).overflowY) ? null : p.parentElement;
    if (!p || p === document.body || p === document.documentElement || p.getBoundingClientRect().height < 9) continue;
    const t = document.createRange();
    t.selectNodeContents(e);
    const px = parseFloat(getComputedStyle(e).fontSize),
      floor = p.getBoundingClientRect().bottom;
    if (
      [...t.getClientRects()].some(r => {
        const y = (r.top + r.bottom) / 2;
        return y - px * 0.35 < floor && y + px * 0.45 > floor;
      })
    )
      out.fit.push(`Sliced by the bottom of its box: ${id(e)}`);
  }

  // Words or controls that lie past the side of a box that hides its overflow. Nobody can scroll to them
  for (const e of all.filter(
    x => (hasText(x) || x.matches('button,input,select,textarea')) && !x.closest('[aria-hidden=true],[inert],svg'),
  )) {
    let p = e.parentElement,
      moves = false;
    while (p && !/hidden|clip/.test(getComputedStyle(p).overflowX))
      ((moves ||= p.getAnimations().some(a => a.effect?.getTiming().iterations === Infinity)),
        (p = /auto|scroll/.test(getComputedStyle(p).overflowX) ? null : p.parentElement));
    if (
      moves ||
      !p ||
      p === document.body ||
      p === root ||
      p.getBoundingClientRect().width < 9 ||
      getComputedStyle(p).textOverflow === 'ellipsis'
    )
      continue;
    const t = document.createRange();
    t.selectNodeContents(e);
    const r = hasText(e) ? t.getBoundingClientRect() : e.getBoundingClientRect(),
      b = p.getBoundingClientRect();
    const mid = (r.left + r.right) / 2;
    if (e.matches('button,input,select,textarea') && (mid > b.right || mid < b.left))
      out.page.push(`A control nobody can reach, past the side of its box: ${id(e)}`);
    else if (r.right > b.right + 2 || r.left < b.left - 2) out.fit.push(`Cut off by the side of its box: ${id(e)}`);
  }

  // Sideways overflow: of the page, and of a main area that scrolls on its own, which the page itself never reports
  const view = getComputedStyle(root).overflowX === 'visible' ? document.body : root;
  const inner = (e, box) => {
    for (let p = e.parentElement; p && p !== box; p = p.parentElement)
      if (p !== document.body && getComputedStyle(p).overflowX !== 'visible') return true;
    return false;
  };
  const mains = [...document.querySelectorAll('main,[role=main],body *:has(h1)')].filter(
    e =>
      shown(e) &&
      getComputedStyle(e).overflowX !== 'visible' &&
      (e.matches('main,[role=main]') || /auto|scroll/.test(getComputedStyle(e).overflowY)),
  );
  for (const box of [root, ...mains]) {
    if (box.scrollWidth <= box.clientWidth + 1) continue;
    const edge = box === root ? root.clientWidth : box.getBoundingClientRect().left + box.clientLeft + box.clientWidth,
      cut = /hidden|clip/.test(getComputedStyle(box === root ? view : box).overflowX);
    const wide = all.filter(
      e =>
        box.contains(e) &&
        e.getBoundingClientRect().right > edge + 1 &&
        !inner(e, box) &&
        (!cut || hasText(e) || e.matches('button,input,select,textarea,img')),
    ); // hidden overflow matters only if it cuts something off
    const far = e => e.getBoundingClientRect().right,
      own = wide.filter(e => {
        if (/^(TABLE|THEAD|TBODY|TR|MAIN|BODY)$/.test(e.tagName)) return false;
        for (let p = e; p && p !== box; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return false;
        return !(e.offsetWidth >= box.scrollWidth - 1);
      });
    if (own.length) wide.splice(0, wide.length, ...own.sort((a, b) => far(b) - far(a))); // name what pushes, not the bars that only follow the page's width
    if (wide.length || !cut) {
      mark('wide', box, box.scrollWidth - box.clientWidth);
      out.page.push(
        `Sideways overflow${box === root ? '' : ` inside <${box.tagName.toLowerCase()}>`}: ${box.scrollWidth} in ${box.clientWidth}. Look at: ${wide.slice(0, 3).map(id).join(' | ')}`,
      );
    }
  }

  // Signs of a look nobody chose (SKILL.md, section 4). Each can be right for a product, so these are questions, not faults.
  const tint = c => {
    const [r, g, b, a] = rgba(c),
      hi = Math.max(r, g, b),
      d = hi - Math.min(r, g, b);
    return a < 0.15 || d < 60
      ? null
      : ((hi === r ? (g - b) / d + 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360;
  };
  const colours = s =>
      (s.match(/(?:rgba?|hsla?|okl(?:ab|ch)|la[bc]|lch|color)\([^()]*\)/g) || []).map(tint).filter(h => h != null),
    sign = (t, e) => out.look.push(`${t}: ${id(e)}`),
    boxed = [];
  for (const e of all) {
    const s = getComputedStyle(e),
      r = e.getBoundingClientRect(),
      big = r.width > 120 && r.height > 60,
      round = parseFloat(s.borderTopLeftRadius) > 0;
    if (/gradient/.test(s.backgroundImage)) {
      const h = colours(s.backgroundImage);
      if (s.backgroundClip === 'text') sign('Gradient text', e);
      else if (big && h.length > 1 && h.every(x => x > 205 && x < 320) && h.some(x => x > 245))
        sign('Purple-blue gradient', e);
    }
    if (/(^|\) )0px 0px (1[6-9]|[2-9]\d|\d{3,})px/.test(s.boxShadow) && colours(s.boxShadow).length)
      sign('Coloured glow', e);
    const w = ['Left', 'Top', 'Right', 'Bottom'].map(k => parseFloat(s[`border${k}Width`]));
    if (big && round && w[0] >= 3 && Math.max(...w.slice(1)) <= 1 && tint(s.borderLeftColor) != null)
      sign('Coloured stripe on one card edge', e);
    if (hasText(e) && /^\p{Emoji_Presentation}/u.test(e.textContent.trim())) sign('Emoji as an icon', e);
    if (
      big &&
      round &&
      !/^(BUTTON|INPUT|TEXTAREA|IMG|VIDEO|CANVAS)$/.test(e.tagName) &&
      (Math.min(...w) > 0 || s.boxShadow !== 'none')
    )
      boxed.push(e);
  }
  const deep = boxed.filter(e => boxed.some(p => p !== e && p.contains(e)));
  if (deep.length > 2) sign(`${deep.length} boxes inside boxes`, deep[0]);
  const eyebrows = [...document.querySelectorAll('h1,h2,h3')]
    .map(h => h.previousElementSibling)
    .filter(
      e =>
        e &&
        shown(e) &&
        e.textContent.trim() &&
        getComputedStyle(e).textTransform === 'uppercase' &&
        parseFloat(getComputedStyle(e).fontSize) < 15,
    );
  if (eyebrows.length > 2) sign(`Small capitals above ${eyebrows.length} headings`, eyebrows[0]);
  for (const e of all)
    if (
      e.children.length === 3 &&
      [...e.children].every(
        c =>
          c.querySelector('h2,h3,h4') &&
          c.querySelector('svg,img,i') &&
          c.querySelector('p') &&
          !c.querySelector('button,input'),
      ) &&
      new Set([...e.children].map(c => Math.round(c.getBoundingClientRect().top))).size === 1
    )
      sign('Three equal icon cards', e);

  const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
    .filter(e => e.checkVisibility({ visibilityProperty: true }))
    .map(h => +h.tagName[1]);
  const framed = [...document.querySelectorAll('iframe[title]')].some(
    f => shown(f) && f.offsetWidth * f.offsetHeight > (innerWidth * innerHeight) / 2,
  ); // a page shown in a frame has its own h1
  if (heads.filter(h => h === 1).length !== 1 && !(framed && !heads.length))
    out.page.push(`h1 count: ${heads.filter(h => h === 1).length}, expected 1`);
  heads.forEach((h, i) => {
    if (i && h > heads[i - 1] + 1) out.page.push(`Heading jumps h${heads[i - 1]} to h${h}`);
  });
  if (!root.lang) out.page.push('Missing <html lang>');
  if (!document.title) out.page.push('Missing <title>');
  if (
    /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\D|$)/.test(
      document.querySelector('meta[name=viewport]')?.content || '',
    )
  )
    out.page.push('Zoom is disabled');
  return Object.fromEntries(
    Object.entries(out).map(([k, v]) => {
      const u = [...new Set(v)];
      return [k, { count: u.length, first: u.slice(0, 12) }];
    }),
  );
})();
