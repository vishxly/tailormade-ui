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
    craft: [],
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
    `<${e.tagName.toLowerCase()}> ${(e.innerText || e.getAttribute('aria-label') || e.name || e.id || e.getAttribute('class') || '').toString().trim().slice(0, 40)}`;
  const ground = e => {
    const t = e.getBoundingClientRect(),
      x = t.x + t.width / 2,
      y = t.y + t.height / 2;
    let placed = false;
    for (; e; e = e.parentElement) {
      const s = getComputedStyle(e),
        r = e.getBoundingClientRect();
      if (placed && (x < r.left || x > r.right || y < r.top || y > r.bottom)) continue; // a label placed outside this box: this is not what lies behind it
      placed ||= s.position === 'absolute';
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
      mark('unknown', e, id(e));
      continue;
    }
    const mix = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
    const px = parseFloat(s.fontSize),
      need = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5,
      r = ratio(mix, bg);
    if (r < need && over(e, bg.by)) {
      out.unknown.push(id(e));
      mark('unknown', e, id(e));
    }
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
  // A form with a field called "children" answers form.children with that field
  const under = Object.getOwnPropertyDescriptor(Element.prototype, 'children').get,
    inside = e => [...under.call(e)];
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
  let gradientText = 0;
  for (const e of all) {
    const s = getComputedStyle(e),
      r = e.getBoundingClientRect(),
      big = r.width > 120 && r.height > 60,
      round = parseFloat(s.borderTopLeftRadius) > 0;
    if (/gradient/.test(s.backgroundImage)) {
      const h = colours(s.backgroundImage);
      if (s.backgroundClip === 'text') {
        if (h.length > 1 && Math.max(...h) - Math.min(...h) > 25 && !gradientText++) sign('Gradient text', e); // one colour family is a material, and once is enough
      }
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
  // Clutter: what a tidy screen would leave out until it is needed
  for (const e of all) {
    const s = getComputedStyle(e),
      down = /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1,
      over = /auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1,
      bar = down
        ? e.offsetWidth - e.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth)
        : over
          ? e.offsetHeight - e.clientHeight - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth)
          : 0;
    if (e !== root && e !== document.body && bar > 12) sign(`Wide grey scrollbar, ${Math.round(bar)}px`, e);
  }
  const words = {};
  for (const e of document.querySelectorAll('button,a[href],[role=button]')) {
    const t = e.innerText?.trim();
    const cell = e.closest('td,[role=gridcell]');
    if (
      t &&
      /\p{L}/u.test(t) &&
      t.length < 24 &&
      shown(e) &&
      (!cell ||
        inside(cell.parentElement).findIndex(c => c.innerText.trim()) <
          inside(cell.parentElement).indexOf(cell)) &&
      !e.closest('nav,th,[role=rowheader],[role=tablist],[aria-hidden=true]')
    )
      (words[t] ??= []).push(e);
  }
  for (const [t, same] of Object.entries(words))
    if (same.length > 4)
      sign(`"${t}" is printed ${same.length} times. Show it when a row is pointed at or focused`, same[0]);
  const hues = new Map();
  for (const e of all) {
    if (e.closest('svg,canvas,video,img,figure,[role=img]')) continue;
    const s = getComputedStyle(e);
    for (const c of [
      s.backgroundColor,
      hasText(e) ? s.color : '',
      s.borderTopWidth !== '0px' ? s.borderTopColor : '',
    ]) {
      const h = c && tint(c);
      if (h != null && c !== '') hues.set(Math.round(h / 36) % 10, e);
    }
  }
  if (hues.size > 4)
    sign(
      `${hues.size} different colours. Keep one for actions and those that report a status`,
      [...hues.values()].at(-1),
    );
  for (const e of document.querySelectorAll(
    'button,a[href],input,select,[role=button],[role=menu],[role=tab],[popover]',
  )) {
    const s = getComputedStyle(e),
      ms = s.transitionDuration.split(',').map(t => parseFloat(t) * 1000);
    if (Math.max(...ms) > 0 && s.transitionProperty === 'all') sign('Every property is animated (transition: all)', e);
    else if (Math.max(...ms) > 400) sign(`Slow to answer, ${Math.max(...ms)}ms`, e);
    if (Math.max(...ms) > 0 && /ease-in(?!-)|cubic-bezier\(0\.42, 0, 1, 1\)/.test(s.transitionTimingFunction))
      sign('Starts slowly (ease-in)', e);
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
      inside(e).length === 3 &&
      inside(e).every(
        c =>
          c.querySelector('h2,h3,h4') &&
          c.querySelector('svg,img,i') &&
          c.querySelector('p') &&
          !c.querySelector('button,input'),
      ) &&
      new Set(inside(e).map(c => Math.round(c.getBoundingClientRect().top))).size === 1
    )
      sign('Three equal icon cards', e);

  // Craft: small misses that read as mistakes. Measured, so each names its number
  const fine = (t, e) => out.craft.push(`${t}: ${id(e)}`),
    firstLine = e => {
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        if (!n.data.trim() || !shown(n.parentElement) || n.parentElement.closest('svg,select,option')) continue;
        if (/center|right|end/.test(getComputedStyle(n.parentElement).textAlign)) return; // where it starts is chance
        const r = document.createRange();
        r.selectNodeContents(n);
        return r.getClientRects()[0];
      }
    };
  const faces = {};
  for (const f of document.fonts) (faces[f.family.replace(/["']/g, '')] ??= []).push(f);
  const used = new Set();
  for (const e of all.filter(hasText)) {
    if (e.closest('svg,[aria-hidden=true]')) continue;
    const s = getComputedStyle(e),
      px = parseFloat(s.fontSize),
      own = faces[s.fontFamily.split(',')[0].replace(/["']/g, '').trim()],
      tall = parseFloat(s.lineHeight) / px;
    if (own) {
      const most = Math.max(...own.map(f => +f.weight.replace('normal', 400).replace('bold', 700).split(' ').at(-1)));
      const key = s.fontFamily + s.fontWeight + s.fontStyle;
      if (!used.has(key)) {
        used.add(key);
        if (+s.fontWeight >= 600 && most < 600) fine(`Bold faked by the browser, only ${most} is loaded`, e);
        if (s.fontStyle === 'italic' && !own.some(f => f.style !== 'normal'))
          fine('Slanted by the browser, no italic is loaded', e);
      }
    }
    if (+s.fontWeight < 400 && px < 18) fine(`Thin letters at ${px}px (weight ${s.fontWeight})`, e);
    const text = e.textContent.trim();
    if (text.length < 120 || inside(e).length > 6) continue;
    const r = document.createRange();
    r.selectNodeContents(e);
    const lines = new Set([...r.getClientRects()].map(b => Math.round(b.bottom / (px * 0.6)))).size;
    if (lines < 3) continue;
    if (text.length / lines > 95)
      fine(`Lines of about ${Math.round(text.length / lines)} letters, aim for 60 to 75`, e);
    if (tall < 1.3) fine(`${lines} lines set tight (${tall.toFixed(2)}), aim for 1.4 or more`, e);
    if (s.textAlign === 'justify') fine('Stretched lines (text-align: justify)', e);
  }
  if (innerWidth < 600 && matchMedia('(pointer: coarse)').matches)
    for (const e of document.querySelectorAll('input,textarea,select'))
      if (
        shown(e) &&
        !/^(checkbox|radio|range|color|file|button|submit)$/.test(e.type) &&
        parseFloat(getComputedStyle(e).fontSize) < 16
      )
        fine(`iPhones zoom the page at a field of ${getComputedStyle(e).fontSize}, needs 16px`, e);
  // Neighbours that stand under one another and start 1 to 3px apart, and gaps in a row of equals that differ by as little
  const edged = s =>
    s.backgroundColor !== 'rgba(0, 0, 0, 0)' || (s.borderLeftWidth !== '0px' && s.borderLeftStyle !== 'none');
  const starts = e => {
    const s = getComputedStyle(e),
      l =
        /^(center|right|end|-webkit-center)$/.test(s.textAlign) || /center|end/.test(s.justifyContent)
          ? null
          : firstLine(e);
    return [
      edged(s) || e.matches('img,video,input,textarea,select') ? e.getBoundingClientRect().left : null,
      l ? l.left : null,
    ].filter(x => x != null);
  };
  for (const box of all) {
    if (box.closest('svg,[aria-hidden=true]')) continue;
    let turned = false;
    for (let p = box; p && !turned; p = p.parentElement)
      turned = getComputedStyle(p).transform !== 'none' || getComputedStyle(p).rotate !== 'none';
    const own = getComputedStyle(box);
    if (
      turned ||
      /center|end/.test(own.justifyItems) ||
      own.textAlign === 'center' ||
      (/flex/.test(own.display) && own.flexWrap !== 'nowrap') ||
      (/flex/.test(own.display) && /column/.test(own.flexDirection) && /center|end/.test(own.alignItems))
    )
      continue; // turned, centred or wrapped on purpose
    const kids = inside(box).filter(
      k =>
        shown(k) &&
        !/absolute|fixed/.test(getComputedStyle(k).position) &&
        getComputedStyle(k).transform === 'none' &&
        !k.matches('svg,br'),
    );
    if (kids.length < 2 || kids.length > 60) continue;
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1],
        b = kids[i];
      if (b.getBoundingClientRect().top < a.getBoundingClientRect().bottom - 1) continue;
      const d = starts(a).flatMap(x => starts(b).map(y => Math.abs(x - y)));
      const miss = Math.min(...d);
      const type = Math.max(parseFloat(getComputedStyle(a).fontSize), parseFloat(getComputedStyle(b).fontSize)); // very large letters are pulled left on purpose
      if (d.length && miss > 0.9 && miss < 3.6 && !(type >= 44 && miss < type * 0.06)) fine(`Starts ${miss.toFixed(1)}px off the line above it`, b);
    }
    if (kids.length > 3 && kids.every(k => k.className === kids[0].className && k.tagName === kids[0].tagName)) {
      const r = kids.map(k => k.getBoundingClientRect()),
        down = r.every((x, i) => !i || x.top >= r[i - 1].bottom - 0.5),
        across = r.every((x, i) => !i || x.left >= r[i - 1].right - 0.5);
      if (down || across) {
        const g = r.slice(1).map((x, i) => (down ? x.top - r[i].bottom : x.left - r[i].right)),
          usual = [...g].sort((a, b) => a - b)[g.length >> 1],
          odd = g.findIndex(x => Math.abs(x - usual) > 0.9 && Math.abs(x - usual) < 3.6);
        if (odd >= 0) fine(`Gap of ${g[odd].toFixed(1)}px where the others are ${usual.toFixed(1)}px`, kids[odd + 1]);
      }
    }
  }
  for (const b of document.querySelectorAll('button,a[href]')) {
    const icon = b.querySelector('svg,img');
    if (!icon || !shown(b) || b.innerText?.trim() || b.childElementCount > 1) continue;
    const x = b.getBoundingClientRect(),
      y = icon.getBoundingClientRect();
    if (x.width > 64 || y.width > x.width) continue;
    const off =
      Math.max(Math.abs(x.left + x.right - y.left - y.right), Math.abs(x.top + x.bottom - y.top - y.bottom)) / 2;
    if (off > 1.4 && off < 12) fine(`Icon sits ${off.toFixed(1)}px off the middle of its button`, b);
  }
  for (const e of boxed) {
    const p = e.parentElement,
      a = getComputedStyle(p),
      o = parseFloat(a.borderTopLeftRadius),
      i = parseFloat(getComputedStyle(e).borderTopLeftRadius),
      x = p.getBoundingClientRect(),
      y = e.getBoundingClientRect(),
      gap = y.left - x.left;
    if (
      boxed.includes(p) &&
      gap > 1 &&
      gap <= 16 &&
      Math.abs(gap - (y.top - x.top)) < 2 &&
      i > Math.max(2, o - gap) + 2.5
    )
      fine(
        `Corner of ${i}px inside one of ${o}px, ${Math.round(gap)}px in: ${Math.max(2, Math.round(o - gap))}px would run even`,
        e,
      );
  }

  // What reviewers of finished pages named again and again, and a ruler can find
  const often = [],
    seen = (t, e) => often.push(`${t}: ${id(e).replace(/\s+/g, ' ')}`),
    wide = root.clientWidth,
    small = wide < 600,
    rect = e => e.getBoundingClientRect(),
    still = e => !/absolute|fixed|sticky/.test(getComputedStyle(e).position),
    called = e => (e.innerText || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30),
    // the lines of text one can see: what a box cuts off does not count
    lines = e => {
      const found = [],
        w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        if (!n.data.trim() || !shown(n.parentElement)) continue;
        const r = document.createRange();
        r.selectNodeContents(n);
        let floor = Infinity;
        for (let p = n.parentElement; p && p !== e.parentElement; p = p.parentElement)
          if (getComputedStyle(p).overflowY !== 'visible') floor = Math.min(floor, rect(p).bottom);
        found.push(...[...r.getClientRects()].filter(b => b.width > 1 && b.height > 1 && (b.top + b.bottom) / 2 < floor));
      }
      return found;
    };
  const tiny = [];
  for (const e of all.filter(hasText)) {
    if (e.closest('svg,[aria-hidden=true],sup,sub') || e.matches('option,textarea')) continue;
    let out = e; // only for screen readers: a parent of one pixel
    while (out && rect(out).width > 2 && rect(out).height > 2) out = out.parentElement;
    if (out) continue;
    const s = getComputedStyle(e),
      px = parseFloat(s.fontSize);
    if (small && px < 12) tiny.push([px, e]);
    // a name broken in the middle: "Clothbou / nd"
    if (rect(e).width > 260 || rect(e).width < px * 2) continue;
    for (const n of e.childNodes) {
      if (n.nodeType !== 3) continue;
      for (const m of n.data.matchAll(/[\p{L}\p{N}]{5,20}/gu)) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        let floor = Infinity;
        for (let p = e, up = 0; p && up < 4; p = p.parentElement, up++) if (getComputedStyle(p).overflowY !== 'visible') floor = Math.min(floor, rect(p).bottom);
        const tops = [...r.getClientRects()].filter(b => b.width > 1 && (b.top + b.bottom) / 2 < floor).map(b => b.top);
        if (tops.length > 1 && Math.max(...tops) - Math.min(...tops) > px * 0.6) {
          seen(`"${m[0]}" is broken in the middle of the word`, e);
          break;
        }
      }
    }
  }
  if (tiny.length) {
    tiny.sort((x, y) => x[0] - y[0]);
    seen(`${tiny.length} texts under 12px on a phone, the smallest ${tiny[0][0]}px. Aim for 14px`, tiny[0][1]);
  }
  const press = [...document.querySelectorAll('button,select,[role=button],input[type=submit],input[type=button]')].filter(e => shown(e) && !e.disabled);
  if (small) {
    for (const d of press) {
      if (!/^(del|delete|remove|erase|löschen|entfernen)\b/i.test(called(d) || d.getAttribute('aria-label') || '')) continue;
      const x = rect(d);
      const near = press.find(o => {
        const y = rect(o);
        return o !== d && y.top < x.bottom && y.bottom > x.top && Math.max(x.left - y.right, y.left - x.right) < 14;
      });
      if (near) {
        seen(`"${called(d)}" lies ${Math.max(0, Math.round(Math.max(x.left - rect(near).right, rect(near).left - x.right)))}px from "${called(near)}": a thumb slips. Move it away from the others`, d);
        break;
      }
    }
  }
  // Fields side by side that do not start at one height, because one label takes two lines
  const fields = [...document.querySelectorAll('input,select,textarea')].filter(e => shown(e) && !/^(checkbox|radio|range|color|file|submit|button|hidden)$/.test(e.type));
  for (let i = 1; i < fields.length; i++) {
    const x = rect(fields[i - 1]),
      y = rect(fields[i]),
      off = Math.abs(x.top - y.top);
    if (fields[i].form === fields[i - 1].form && x.top < y.bottom && x.bottom > y.top && Math.abs(x.height - y.height) < 6 && off > 3 && y.left - x.right < 80 && y.left >= x.right)
      seen(`Two fields side by side stand ${Math.round(off)}px apart in height. One label is longer: line them up at the bottom`, fields[i]);
  }
  // A box that sticks out past the text above it, or a stack of boxes whose right edges nearly meet
  for (const box of all) {
    if (box.closest('svg,[aria-hidden=true],table') || box.childElementCount < 2 || box.childElementCount > 40) continue;
    const kids = inside(box).filter(k => shown(k) && still(k) && getComputedStyle(k).transform === 'none');
    for (let i = 1; i < kids.length; i++) {
      const [a, c] = [kids[i - 1], kids[i]],
        [x, y] = [rect(a), rect(c)];
      if (y.top < x.bottom - 1 || y.top - x.bottom > 120) continue;
      const isBox = e => edged(getComputedStyle(e)) && rect(e).height > 24,
        text = !isBox(a) && a.matches('h1,h2,h3,h4,p,header,div') && !/center/.test(getComputedStyle(a).textAlign) ? firstLine(a) : null;
      if (text && isBox(c) && !c.matches('a,button') && y.left > 2 && text.left - y.left > 3.6 && text.left - y.left < 14 && y.width > wide * 0.5)
        seen(`Box sticks out ${Math.round(text.left - y.left)}px past the text above it`, c);
      if (isBox(a) && isBox(c) && Math.abs(x.left - y.left) < 1 && x.width > 280 && y.width > 280) {
        const d = Math.abs(x.right - y.right);
        if (d > 3 && d < 32) seen(`Two boxes one above the other end ${Math.round(d)}px apart at the right`, c);
      }
    }
  }
  if (!small) {
    // Not in the middle: 24px on the left, 64px on the right
    const boxes = all.filter(e => still(e) && !e.closest('svg,[aria-hidden=true]') && (edged(getComputedStyle(e)) || e.matches('img,video')) && rect(e).height > 24 && rect(e).width > 40 && rect(e).left > 2 && rect(e).right < wide - 2);
    const main = boxes.filter(e => rect(e).width > wide * 0.45 && rect(e).left <= 80).sort((x, y) => rect(y).width * rect(y).height - rect(x).width * rect(x).height)[0];
    if (main) {
      const x = rect(main),
        beside = all.some(e => rect(e).right <= x.left && rect(e).width > 30 && rect(e).bottom > x.top && rect(e).top < x.bottom),
        end = Math.max(...boxes.filter(e => rect(e).top < x.bottom && rect(e).bottom > x.top).map(e => rect(e).right)),
        gap = wide - end;
      if (!beside && Math.abs(gap - x.left) > 8 && gap < 140)
        seen(`The page begins ${Math.round(x.left)}px from the left and ends ${Math.round(gap)}px from the right`, main);
    }
  }
  // One column runs to many lines while its neighbour has room to spare in every row
  for (const t of document.querySelectorAll('table')) {
    if (!shown(t) || t.rows.length < 4 || getComputedStyle(t.rows[1]).display !== 'table-row') continue;
    const across = [...t.rows[1].cells].slice(1).map(c => rect(c).width);
    if (Math.max(...across) - Math.min(...across) < 3) continue; // a plan: its columns are equal on purpose
    const rows = [...t.rows].filter(r => shown(r) && r.cells.length === t.rows[1].cells.length && r.cells.length < 20).slice(0, 40),
      need = [...rows[0]?.cells || []].map((_, i) =>
        Math.min(...rows.map(r => {
          const b = lines(r.cells[i]);
          return b.length ? r.cells[i].clientWidth - (Math.max(...b.map(q => q.right)) - Math.min(...b.map(q => q.left))) : 1e4;
        })),
      );
    for (const r of rows) {
      const tall = [...r.cells].findIndex(c => new Set(lines(c).map(b => Math.round(b.top / 8))).size > 4);
      if (tall < 0) continue;
      const spare = need.findIndex((n, i) => i !== tall && n > 70 && n < 9e3);
      if (spare >= 0) {
        seen(`A text runs to ${new Set(lines(r.cells[tall]).map(b => Math.round(b.top / 8))).size} lines while "${called(rows[0].cells[spare])}" has ${Math.round(need[spare])}px to spare in every row`, r.cells[tall]);
        break;
      }
    }
  }
  // Words pressed against the lower edge of their box
  for (const e of all) {
    const s = getComputedStyle(e),
      x = rect(e);
    if (!edged(s) || x.height < 28 || x.height > 220 || x.width < 40 || e.closest('svg,[aria-hidden=true],pre') || /auto|scroll/.test(s.overflowY) || e.matches('tr,td,th,tbody,thead')) continue;
    const b = lines(e);
    if (!b.length || [...e.querySelectorAll('*')].some(k => edged(getComputedStyle(k)) || k.matches('img,video,canvas,input'))) continue;
    const over = Math.min(...b.map(q => q.top)) - x.top,
      under = x.bottom - Math.max(...b.map(q => q.bottom));
    if (under < 2 && over - under > 5) seen(`Words touch the lower edge of their box (${Math.round(over)}px above, ${Math.round(under)}px below)`, e);
  }
  // A bar that stays at the top hides the field or heading one jumps to
  if (root.scrollHeight > innerHeight * 1.3) {
    const bar = all.find(e => !e.matches('a,button') && /fixed|sticky/.test(getComputedStyle(e).position) && parseFloat(getComputedStyle(e).top) < 12 && rect(e).height > 30 && rect(e).height < innerHeight / 2 && rect(e).width > wide * 0.4 && !e.closest('dialog,[role=dialog]') && !(getComputedStyle(e).position === 'sticky' && getComputedStyle(e.parentElement).overflowY !== 'visible' && e.parentElement !== document.body));
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    if (bar && pad < rect(bar).height - 2 && document.querySelector('main input,main select,main textarea,main button,main a[href],form'))
      seen(`A bar of ${Math.round(rect(bar).height)}px stays at the top and hides what one jumps to. html { scroll-padding-top: ${Math.round(rect(bar).height) + 12}px }`, bar);
  }

  // A hole: a large area with nothing in it beside something tall. The remark reviewers make most often
  if (!small) {
    const step = 20,
      cols = Math.floor(wide / step),
      rows = Math.min(700, Math.ceil(root.scrollHeight / step)),
      grid = new Uint8Array(cols * rows),
      put = b => {
        const x0 = Math.max(0, Math.floor((b.left + scrollX) / step)),
          x1 = Math.min(cols, Math.ceil((b.right + scrollX) / step)),
          y0 = Math.max(0, Math.floor((b.top + scrollY) / step)),
          y1 = Math.min(rows, Math.ceil((b.bottom + scrollY) / step));
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) grid[y * cols + x] = 1;
      };
    const ends = [];
    for (const e of all) {
      const s = getComputedStyle(e);
      if (s.position === 'fixed' || e.closest('[aria-hidden=true]:not(svg,img,canvas)')) continue;
      const pic = e.matches('img,video,canvas,iframe,svg,input,select,textarea,button,meter,progress,hr') || /url\(/.test(s.backgroundImage);
      // rows of a table and small coloured bars are filled too
      if ((pic || e.matches('tr,[role=row]') || (edged(s) && rect(e).height <= 60)) && rect(e).width > 6 && rect(e).height > 6) {
        put(rect(e));
        if (rect(e).width < wide * 0.95) ends.push([rect(e).left, rect(e).right]);
      }
      if (hasText(e) && !e.closest('svg'))
        for (const n of e.childNodes)
          if (n.nodeType === 3 && n.data.trim()) {
            const r = document.createRange();
            r.selectNodeContents(n);
            for (const b of r.getClientRects()) if (b.width > 1) (put(b), ends.push([b.left, b.right]));
          }
    }
    if (ends.length > 8) {
      // the width the page itself uses, without the margins
      const l = ends.map(x => x[0]).sort((a, b) => a - b)[Math.floor(ends.length * 0.05)],
        r = ends.map(x => x[1]).sort((a, b) => b - a)[Math.floor(ends.length * 0.05)],
        c0 = Math.ceil(l / step),
        c1 = Math.floor(r / step),
        need = Math.max(14, Math.ceil((c1 - c0) * 0.28)), // 280px, or over a quarter of the page
        high = new Array(cols).fill(0);
      // sum[y][x]: how many filled cells lie left of x in row y
      const sum = new Uint16Array((cols + 1) * rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) sum[y * (cols + 1) + x + 1] = sum[y * (cols + 1) + x] + grid[y * cols + x];
      const filled = (y, a, b) => sum[y * (cols + 1) + b] - sum[y * (cols + 1) + a];
      let best = null;
      for (let y = 0; y < rows; y++) {
        for (let x = c0; x < c1; x++) high[x] = grid[y * cols + x] ? 0 : high[x] + 1;
        for (let x = c0; x < c1; x++) {
          let h = high[x];
          for (let q = x; q < c1 && h >= 14; q++) {
            h = Math.min(h, high[q]);
            const w = q - x + 1;
            if (h < 14 || w < need || w > (c1 - c0) * 0.85 || (best && w * h <= best.w * best.h)) continue;
            if (y + 1 < rows && !filled(y + 1, x, q + 1)) continue; // it goes on further down: look at it there
            // something tall has to stand beside it, otherwise it is only the space between two sections
            let beside = 0,
              twin = 0; // as empty on the other side: something stands in the middle on purpose
            for (let k = y - h + 1; k <= y; k++) {
              beside += filled(k, c0, x) + filled(k, q + 1, c1) > 0;
              twin += !filled(k, c0 + c1 - 1 - q, c0 + c1 - x);
            }
            if (beside > h * 0.55 && twin < h * 0.6) best = { x, y: y - h + 1, w, h };
          }
        }
      }
      if (best) {
        const near = all.filter(e => /^H[1-4]$|^LEGEND$|^CAPTION$/.test(e.tagName) && rect(e).top + scrollY < best.y * step + 60).sort((a, b) => rect(b).top - rect(a).top)[0];
        seen(`Empty area of ${best.w * step}x${best.h * step}px at ${best.x * step}, ${best.y * step}, with content only beside it. Widen what stands there, put something true into it, or close it up`, near || document.body);
      }
    }
  }
  out.craft.unshift(...often); // first, because people see these before the rest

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
      return [k, { count: u.length, first: u.slice(0, k === 'craft' ? 20 : 12) }];
    }),
  );
})();
