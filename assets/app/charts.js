// Charts beyond the line and the bars in app.js. Drawn as SVG at the size of their box, redrawn when it changes. No dependencies.
// Every one has: a tooltip on the pointer, one Tab stop with arrow keys that read each value, and its numbers as a table.
// Series colours are --c1 to --c5 in app.css, checked for colour-blind readers in that order: do not reorder or add a sixth, fold the rest
// into "Other". Pass { tone } only when a colour has a meaning. Which chart for which question: references/charts.md.
import { el } from './app.js';

const NS = 'http://www.w3.org/2000/svg',
  num = n => n.toLocaleString(),
  safe = f => v => (v == null || !Number.isFinite(+v) ? '–' : f(v)),
  hue = (d, i) => d.tone || `var(--c${(i % 5) + 1})`,
  sum = a => a.reduce((x, y) => x + y, 0),
  pct = v => (!Number.isFinite(v) ? '–' : v > 0 && v < 0.01 ? '<1%' : Math.round(v * 100) + '%');
const s = (t, a = {}, ...kids) => {
  const e = document.createElementNS(NS, t);
  for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]);
  e.append(...kids.filter(k => k || k === 0));
  return e;
};
// whole: things people count have no half steps
const ticks = (top, whole) => {
  const pow = 10 ** Math.floor(Math.log10(top / 4 || 1)),
    step = [1, 2, 2.5, 5, 10].map(n => n * pow).find(n => n * 4 >= top - 1e-9 && (!whole || Number.isInteger(n))) || 1;
  return Array.from({ length: Math.ceil(top / step - 1e-9) + 1 || 1 }, (_, i) => +(i * step).toFixed(6));
};
const span = (lo, hi) => {
  if (lo < hi * 0.4) return ticks(hi);
  const step = ticks(hi - lo || 1)[1];
  const a = Math.floor(lo / step) * step;
  return Array.from(
    { length: Math.max(1, Math.ceil((hi - a) / step - 1e-9)) + 1 },
    (_, i) => +(a + i * step).toFixed(6),
  );
}; // for dots only: columns and areas must start at zero
const wide = (t, size = 12) => String(t).length * size * 0.56; // close enough to leave room before the text is drawn
export const legend = series =>
  el(
    'ul',
    { className: 'a-legend' },
    ...series.map((d, i) => {
      const k = el('i', { 'aria-hidden': 'true', className: d.line ? 'line' : '' });
      k.style.background = hue(d, i);
      return el('li', {}, k, d.name);
    }),
  );

// The shared frame. draw(W, H) returns { nodes, marks: [{ node, x, y, head, lines }] }; table is { head, rows }
function plot(root, { label, height, table, series, beside, draw, none = 'No figures yet' }) {
  const svg = s('svg', { role: 'slider', tabindex: 0, 'aria-label': label, 'aria-valuemin': 0, height }),
    tip = el('div', { className: 'a-tip', hidden: true }),
    body = el('div', { className: 'a-plot' }, svg, tip);
  let marks = [],
    at = -1,
    W = 0;
  root.classList.add('a-chart');
  root.replaceChildren(
    ...[
      series?.length > 1 && legend(series),
      beside ? el('div', { className: 'a-beside' }, body, beside) : body,
      el(
        'details',
        {},
        el('summary', { textContent: 'Show as table' }),
        el(
          'div',
          { className: 'a-mini', tabIndex: 0, role: 'region', 'aria-label': `${label}, table` },
          el(
            'table',
            {},
            el('thead', {}, el('tr', {}, ...table.head.map(h => el('th', { scope: 'col', textContent: h })))),
            el(
              'tbody',
              {},
              ...table.rows.map(r =>
                el(
                  'tr',
                  {},
                  ...r.map((c, i) => el(i ? 'td' : 'th', i ? { textContent: c } : { scope: 'row', textContent: c })),
                ),
              ),
            ),
          ),
        ),
      ),
    ].filter(Boolean),
  );
  const text = m => `${m.head}: ${m.lines.join(', ')}`;
  const show = i => {
    if (!marks.length) return;
    at = Math.max(0, Math.min(marks.length - 1, i));
    const m = marks[at];
    body.classList.add('on');
    marks.forEach((q, n) => [q.node].flat().forEach(e => e.classList.toggle('at', n === at)));
    svg.setAttribute('aria-valuenow', at);
    svg.setAttribute('aria-valuetext', text(m));
    tip.hidden = false;
    tip.replaceChildren(el('strong', { textContent: m.head }), ...m.lines.map(t => el('div', { textContent: t })));
    tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, m.x - tip.offsetWidth / 2)) + 'px';
    const up = m.y - tip.offsetHeight - 10;
    tip.style.top = (up < -8 ? Math.min(height - tip.offsetHeight, m.y + 14) : up) + 'px';
  };
  const hide = () => {
    tip.hidden = true;
    body.classList.remove('on');
    marks.forEach(m => [m.node].flat().forEach(e => e.classList.remove('at')));
  };
  const render = () => {
    const w = Math.floor(body.clientWidth);
    if (!w) return;
    W = w;
    svg.setAttribute('viewBox', `0 0 ${W} ${height}`);
    const out = draw(W, height);
    marks = out.marks;
    if (!marks.length) out.nodes = [s('text', { x: W / 2, y: height / 2, 'text-anchor': 'middle' }, none)];
    svg.replaceChildren(...out.nodes);
    marks.forEach((m, i) =>
      [m.node].flat().forEach(e => {
        e.dataset.i = i;
      }),
    );
    svg.setAttribute('aria-valuemax', Math.max(0, marks.length - 1));
    if (at < 0 && marks.length) {
      svg.setAttribute('aria-valuenow', 0);
      svg.setAttribute('aria-valuetext', text(marks[0]));
    }
    hide();
  };
  svg.addEventListener('pointermove', e => {
    const h = e.target.closest('[data-i]');
    h ? show(+h.dataset.i) : hide();
  });
  svg.addEventListener('pointerleave', hide);
  svg.addEventListener('blur', hide);
  svg.addEventListener('pointerdown', e => {
    const h = e.target.closest('[data-i]');
    if (h) show(+h.dataset.i);
  });
  svg.addEventListener('focus', () => svg.matches(':focus-visible') && show(Math.max(0, at)));
  svg.addEventListener('keydown', e => {
    const n = {
      ArrowRight: at + 1,
      ArrowDown: at + 1,
      ArrowLeft: at - 1,
      ArrowUp: at - 1,
      Home: 0,
      End: marks.length - 1,
    }[e.key];
    if (n !== undefined) {
      e.preventDefault();
      show(n);
    } else if (e.key === 'Escape') hide();
  });
  new ResizeObserver(() => {
    if (Math.floor(body.clientWidth) !== W) render();
  }).observe(body);
  render();
  return { draw: render };
}
const grid = (vals, y, L, R, format) =>
  vals.flatMap(v => [
    s('line', { class: 'tick', x1: L, x2: R, y1: y(v), y2: y(v) }),
    s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, format(v)),
  ]);
const names = (x, at, W, y) => {
  const every = Math.ceil(x.length / Math.max(2, W / Math.max(44, ...x.map(n => wide(n) + 14))));
  return x.map((n, i) => (i % every ? null : s('text', { x: at(i), y, 'text-anchor': 'middle' }, n))).filter(Boolean);
};
const trace = (values, x, y) =>
  values.map((v, i) => (v == null ? '' : `${values[i - 1] == null ? 'M' : 'L'}${x(i)} ${y(v)}`)).join(''); // a line breaks where a figure is missing
const top4 = (x, y, w, h, r = 4) => {
  r = Math.min(r, h, w / 2);
  return `M${x} ${y + h}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}z`;
};

// columns(root, { label, x, series: [{ name, values }], kind: 'stacked' | 'grouped' | 'area', line: { name, values }, target: { name, value }, format, height })
// `line` is drawn over the columns and must be in the same unit: a chart has one scale. `target` is a dashed line with its name.
export function columns(root, { label, x, series, kind = 'stacked', line, target, format = num, height = 240 }) {
  format = safe(format);
  const total = x.map((_, i) => sum(series.map(d => d.values[i] || 0))),
    under = i => sum(series.map(d => Math.min(0, d.values[i] || 0))),
    over = i => sum(series.map(d => Math.max(0, d.values[i] || 0))),
    stacked = kind !== 'grouped',
    key = line ? [...series, { ...line, line: true, tone: line.tone || 'var(--text)' }] : series,
    all = [
      ...(stacked ? x.flatMap((_, i) => [over(i), under(i)]) : series.flatMap(d => d.values)),
      ...(line?.values || []),
      target?.value,
    ].filter(v => Number.isFinite(v)),
    low = Math.min(0, ...all),
    step = ticks(
      Math.max(...all, 0) - low || 1,
      series.every(d => d.values.every(v => !v || Number.isInteger(v))),
    )[1],
    vals = Array.from(
      { length: Math.ceil(Math.max(...all, 0) / step - 1e-9) + Math.ceil(-low / step - 1e-9) + 1 },
      (_, i) => +((i - Math.ceil(-low / step - 1e-9)) * step).toFixed(6),
    );
  if (vals.length < 2) vals.push(step);
  const max = vals.at(-1),
    min = vals[0];
  return plot(root, {
    label,
    height,
    series: key,
    table: {
      head: ['Period', ...key.map(d => d.name), ...(stacked && series.length > 1 ? ['Total'] : [])],
      rows: x.map((n, i) => [
        n,
        ...key.map(d => format(d.values[i])),
        ...(stacked && series.length > 1 ? [format(total[i])] : []),
      ]),
    },
    draw(W, H) {
      const L = 10 + Math.max(...vals.map(v => wide(format(v)))),
        slot = (W - L) / x.length,
        cx = i => L + slot * (i + 0.5),
        y = v => H - 26 - (((v || 0) - min) / (max - min)) * (H - 44),
        nodes = grid(vals, y, L, W, format),
        marks = [],
        w = Math.min(34, slot * 0.62),
        base = x.map(() => 0);
      if (kind === 'area') {
        const X = i => L + (i / Math.max(1, x.length - 1)) * (W - L);
        series.forEach((d, n) => {
          const lo = [...base];
          d.values.forEach((v, i) => {
            base[i] += v || 0;
          });
          const up = base.map((v, i) => `${X(i)} ${y(v)}`).join('L');
          nodes.push(
            s('path', {
              d: `M${up}L${lo
                .map((v, i) => `${X(i)} ${y(v)}`)
                .reverse()
                .join('L')}z`,
              fill: hue(d, n),
              class: 'wash',
            }),
            s('path', { d: `M${up}`, class: 'edge', stroke: hue(d, n) }),
          );
        });
      }
      x.forEach((n, i) => {
        const parts = [],
          g = s('g', { class: 'mark' }),
          turned = d => ({ d, transform: `rotate(180 ${cx(i)} ${y(0)})` });
        let low = 0,
          deep = 0; // a column below zero is the same column, turned round
        if (kind === 'stacked')
          series.forEach((d, k) => {
            const v = d.values[i] || 0;
            if (v < 0) {
              const h = y(deep + v) - y(deep),
                last = series.slice(k + 1).every(q => !(q.values[i] < 0));
              parts.push(
                last
                  ? s('path', { ...turned(top4(cx(i) - w / 2, y(0) - (y(deep + v) - y(0)), w, h)), fill: hue(d, k) })
                  : s('rect', {
                      x: cx(i) - w / 2,
                      y: y(deep),
                      width: w,
                      height: Math.max(0.5, h - 2),
                      fill: hue(d, k),
                    }),
              );
              deep += v;
              return;
            }
            const h = y(low) - y(low + v),
              end = series.slice(k + 1).every(q => !(q.values[i] > 0));
            if (h > 0)
              parts.push(
                end
                  ? s('path', { d: top4(cx(i) - w / 2, y(low + v), w, h), fill: hue(d, k) })
                  : s('rect', {
                      x: cx(i) - w / 2,
                      y: y(low + v) + 2,
                      width: w,
                      height: Math.max(0.5, h - 2),
                      fill: hue(d, k),
                    }),
              );
            low += v;
          });
        if (kind === 'grouped') {
          const b = Math.max(2, (w + 8) / series.length - 2);
          series.forEach((d, k) => {
            const v = d.values[i],
              left = cx(i) - (w + 8) / 2 + k * (b + 2),
              h = Math.abs(y(v) - y(0));
            if (v && h)
              parts.push(
                v > 0
                  ? s('path', { d: top4(left, y(v), b, h), fill: hue(d, k) })
                  : s('path', {
                      d: top4(left, y(0) - h, b, h),
                      transform: `rotate(180 ${left + b / 2} ${y(0)})`,
                      fill: hue(d, k),
                    }),
              );
          });
        }
        const mid = kind === 'area' ? L + (i / Math.max(1, x.length - 1)) * (W - L) : cx(i),
          hit = s('rect', {
            x: Math.max(L, mid - slot / 2),
            y: 0,
            width: Math.min(slot, W - Math.max(L, mid - slot / 2)),
            height: H - 26,
            fill: 'transparent',
          });
        if (kind === 'area') parts.push(s('line', { class: 'cross', x1: mid, x2: mid, y1: 8, y2: y(0) }));
        g.append(hit, ...parts);
        nodes.push(g);
        marks.push({
          node: g,
          x: mid,
          y: y(stacked ? over(i) : Math.max(0, ...series.map(d => d.values[i] || 0))),
          head: n,
          lines: [
            ...key.map(d => `${d.name} ${format(d.values[i])}`),
            ...(stacked && series.length > 1 ? [`Total ${format(total[i])}`] : []),
          ],
        });
      });
      if (min < 0) nodes.push(s('line', { class: 'zero', x1: L, x2: W, y1: y(0), y2: y(0) })); // where gain turns into loss
      if (line)
        nodes.push(
          s('path', { d: trace(line.values, cx, y), class: 'over', stroke: line.tone || 'var(--text)' }),
          ...line.values
            .map((v, i) =>
              v == null
                ? null
                : s('circle', { cx: cx(i), cy: y(v), r: 4, fill: line.tone || 'var(--text)', class: 'dot' }),
            )
            .filter(Boolean),
        );
      if (target) {
        const t = `${target.name} ${format(target.value)}`;
        nodes.push(
          s('line', { class: 'goal', x1: L, x2: W, y1: y(target.value), y2: y(target.value) }),
          s('text', { class: 'halo', x: W, y: y(target.value) - 7, 'text-anchor': 'end' }, t),
        );
      }
      nodes.push(
        ...(kind === 'area'
          ? names(
              x,
              i =>
                Math.max(
                  L + wide(x[0]) / 2,
                  Math.min(W - wide(x.at(-1)) / 2, L + (i / Math.max(1, x.length - 1)) * (W - L)),
                ),
              W - L,
              H - 6,
            )
          : names(x, cx, W - L, H - 6)),
      );
      return { nodes, marks };
    },
  });
}

const arc = (cx, cy, R, r, a, b) => {
  const p = (q, t) => `${cx + q * Math.sin(t)} ${cy - q * Math.cos(t)}`,
    big = b - a > Math.PI ? 1 : 0;
  return `M${p(R, a)}A${R} ${R} 0 ${big} 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 ${big} 0 ${p(r, a)}z`;
};
const list = (rows, format, side) =>
  el(
    'ul',
    { className: 'a-key' },
    ...rows.map((d, i) => {
      const k = el('i', { 'aria-hidden': 'true' });
      k.style.background = hue(d, i);
      return el(
        'li',
        {},
        k,
        el('span', { textContent: d.name }),
        el('b', { textContent: format(d.value) }),
        side && el('small', { textContent: side(d) }),
      );
    }),
  );

// share(root, { label, parts: [{ name, value }], centre: { value, note }, half, format }): parts of one whole, five at most. Close values: use bars
export function share(root, { label, parts, centre, half = false, format = num, height = half ? 104 : 200 }) {
  format = safe(format);
  parts = parts.filter(p => p.value > 0);
  const all = sum(parts.map(p => p.value)) || 1;
  return plot(root, {
    label,
    height,
    beside: list(parts, format, d => pct(d.value / all)),
    table: { head: ['Part', 'Value', 'Share'], rows: parts.map(p => [p.name, format(p.value), pct(p.value / all)]) },
    draw(W, H) {
      const R = Math.min(W / 2, half ? H - 6 : H / 2) - 2,
        r = R * 0.72,
        cx = W / 2,
        cy = half ? H - 4 : H / 2,
        from = half ? -Math.PI / 2 : 0,
        turn = half ? Math.PI : 2 * Math.PI,
        gap = parts.length > 1 ? 2 / R : 0;
      let a = from;
      const marks = parts.map((p, i) => {
        const span = (p.value / all) * turn,
          b = a + span,
          m = (a + b) / 2,
          node = s('path', {
            d: arc(cx, cy, R, r, a + gap / 2, Math.max(a + gap / 2 + 0.004, Math.min(b, a + turn - 0.0005) - gap / 2)),
            fill: hue(p, i),
            class: 'mark',
          });
        a = b;
        return {
          node,
          x: cx + R * Math.sin(m),
          y: cy - R * Math.cos(m),
          head: p.name,
          lines: [`${format(p.value)}, ${pct(p.value / all)}`],
        };
      });
      return {
        marks,
        nodes: [
          ...marks.map(m => m.node),
          centre &&
            s(
              'text',
              { x: cx, y: cy + (half ? -18 : centre.note ? 2 : 9), 'text-anchor': 'middle', class: 'big' },
              centre.value,
            ),
          centre?.note && s('text', { x: cx, y: cy + (half ? 0 : 22), 'text-anchor': 'middle' }, centre.note),
        ].filter(Boolean),
      };
    },
  });
}

// rings(root, { label, rows: [{ name, value, goal }], format }): progress towards three or four goals, one ring each
export function rings(root, { label, rows, format = num, height = 200 }) {
  format = safe(format);
  const share = d => (d.goal > 0 ? Math.max(0, d.value || 0) / d.goal : 0);
  return plot(root, {
    label,
    height,
    beside: list(rows, format, d => (d.goal > 0 ? `of ${format(d.goal)}` : 'no goal')),
    table: { head: ['Goal', 'Now', 'Goal'], rows: rows.map(d => [d.name, format(d.value), format(d.goal)]) },
    draw(W, H) {
      const R = Math.min(W, H) / 2 - 2,
        t = Math.min(16, R / (rows.length + 1.5)),
        nodes = [];
      const marks = rows.map((d, i) => {
        const o = R - i * (t + 4),
          v = Math.min(1, share(d)),
          mid = o - t / 2,
          len = 2 * Math.PI * mid,
          at = { cx: W / 2, cy: H / 2, r: mid, fill: 'none', 'stroke-width': t };
        const node = s(
          'g',
          { class: 'mark' },
          s('circle', { ...at, stroke: hue(d, i), opacity: 0.16 }),
          v &&
            s('circle', {
              ...at,
              stroke: hue(d, i),
              'stroke-linecap': 'round',
              'stroke-dasharray': `${v * len} ${len}`,
              transform: `rotate(-90 ${W / 2} ${H / 2})`,
            }),
        );
        nodes.push(node);
        return {
          node,
          x: W / 2,
          y: H / 2 - o,
          head: d.name,
          lines: [`${format(d.value)} of ${format(d.goal)}, ${pct(share(d))}`],
        };
      });
      return { nodes, marks };
    },
  });
}

// radar(root, { label, axes: ['Speed', …], series: [{ name, values }], max, format }): the shape of one or two things over 5 to 8 measures on one scale
export function radar(root, { label, axes, series, max = 100, format = num, height = 280 }) {
  format = safe(format);
  const part = v => Math.max(0, Math.min(1, (v || 0) / max));
  return plot(root, {
    label,
    height,
    series,
    table: {
      head: ['Measure', ...series.map(d => d.name)],
      rows: axes.map((a, i) => [a, ...series.map(d => format(d.values[i]))]),
    },
    draw(W, H) {
      const side = Math.min(120, Math.max(...axes.map(a => wide(a)))) + 12,
        R = Math.min(H / 2 - 24, W / 2 - side),
        cx = W / 2,
        cy = H / 2 + 2,
        p = (i, v) => {
          const a = (i / axes.length) * 2 * Math.PI;
          return [cx + R * v * Math.sin(a), cy - R * v * Math.cos(a)];
        },
        web = v => axes.map((_, i) => p(i, v).join()).join(' ');
      const nodes = [
        ...[0.25, 0.5, 0.75, 1].map(v => s('polygon', { points: web(v), class: 'web' })),
        ...axes.map((_, i) => {
          const [x, y] = p(i, 1);
          return s('line', { class: 'tick', x1: cx, y1: cy, x2: x, y2: y });
        }),
        ...series.map((d, k) =>
          s('polygon', {
            points: d.values.map((v, i) => p(i, part(v)).join()).join(' '),
            fill: hue(d, k),
            stroke: hue(d, k),
            class: 'shape',
          }),
        ),
      ];
      const marks = axes.map((a, i) => {
        const [x, y] = p(i, 1 + 14 / R),
          sin = Math.sin((i / axes.length) * 2 * Math.PI),
          node = s(
            'g',
            { class: 'mark' },
            s(
              'text',
              {
                x,
                y: y + (Math.abs(sin) > 0.2 ? 4 : y < cy ? 0 : 9),
                'text-anchor': Math.abs(sin) < 0.1 ? 'middle' : sin > 0 ? 'start' : 'end',
              },
              a,
            ),
            ...series.map((d, k) => {
              const [u, v] = p(i, part(d.values[i]));
              return s('circle', { cx: u, cy: v, r: 4, fill: hue(d, k), class: 'dot' });
            }),
            s('circle', { cx: p(i, 0.8)[0], cy: p(i, 0.8)[1], r: Math.max(14, R * 0.3), fill: 'transparent' }),
          );
        const far = Math.max(...series.map(d => part(d.values[i])));
        return {
          node,
          x: p(i, far)[0],
          y: p(i, far)[1],
          head: a,
          lines: series.map(d => `${d.name} ${format(d.values[i])}`),
        };
      });
      return { nodes: [...nodes, ...marks.map(m => m.node)], marks };
    },
  });
}

// funnel(root, { label, steps: [{ name, value }], format }): how many are left after each step. The largest loss is named, because that is the question
export function funnel(root, { label, steps, format = num, row = 58 }) {
  format = safe(format);
  steps = steps.map(d => ({ ...d, value: Math.max(0, d.value || 0) }));
  const most = steps[0]?.value || 1,
    loss = steps.map((d, i) => (i ? 1 - d.value / (steps[i - 1].value || 1) : 0)),
    worst = loss.indexOf(Math.max(...loss)),
    height = Math.max(60, steps.length * row - (row - 34));
  return plot(root, {
    label,
    height,
    table: {
      head: ['Step', 'Count', 'Of the first', 'Lost since the last'],
      rows: steps.map((d, i) => [d.name, format(d.value), pct(d.value / most), i ? pct(loss[i]) : '']),
    },
    draw(W) {
      const L = Math.min(W * 0.42, 16 + Math.max(...steps.map(d => wide(d.name, 13)), 60)),
        room = W - L - 4,
        w = i => Math.max(3, Math.min(1, steps[i].value / most) * room),
        nodes = [],
        marks = steps.map((d, i) => {
          const y = i * row,
            node = s(
              'g',
              { class: 'mark' },
              s('rect', { x: 0, y, width: W, height: 34, fill: 'transparent' }),
              s('text', { class: 'name', x: 0, y: y + 14 }, d.name),
              s('text', { x: 0, y: y + 30 }, format(d.value), i ? s('tspan', { dx: 7 }, pct(d.value / most)) : null),
              s('path', {
                d: `M${L} ${y}h${w(i) - 4}q4 0 4 4v26q0 4 -4 4h${4 - w(i)}z`,
                fill: i === worst ? 'var(--c2)' : 'var(--c1)',
              }),
            );
          if (i < steps.length - 1)
            nodes.push(
              s('path', {
                d: `M${L} ${y + 36}H${L + w(i)}L${L + w(i + 1)} ${y + row - 2}H${L}z`,
                class: 'fall',
                fill: i + 1 === worst ? 'var(--c2)' : 'var(--c1)',
              }),
            );
          if (i === worst && loss[i] > 0) {
            const t = `${pct(loss[i])} lost here`,
              tw = wide(t) + 8,
              free = L + w(i) + 10;
            nodes.push(
              s(
                'text',
                {
                  class: 'name',
                  x: free + tw < W ? free : W,
                  y: y + 21,
                  'text-anchor': free + tw < W ? 'start' : 'end',
                },
                t,
              ),
            );
          }
          return {
            node,
            x: L + w(i) / 2,
            y,
            head: d.name,
            lines: [
              format(d.value),
              ...(i ? [`${pct(d.value / most)} of the first step`, `${pct(loss[i])} lost since the last`] : []),
            ],
          };
        });
      return { nodes: [...marks.map(m => m.node), ...nodes], marks };
    },
  });
}

// sankey(root, { label, links: [[from, to, value]], answer, format }): where an amount comes from and goes to. Two to four stages, about twelve names.
// answer: the name people look for. It takes the accent colour and stands last
export function sankey(root, { label, links, answer, format = num, height = 340 }) {
  format = safe(format);
  const told = links;
  links = links.filter(l => l[2] > 0);
  if (!links.length)
    return plot(root, {
      label,
      height,
      table: { head: ['From', 'To', 'Amount'], rows: [] },
      draw: () => ({ nodes: [], marks: [] }),
    });
  const names = [...new Set(links.flatMap(l => l.slice(0, 2)))],
    node = new Map(names.map(name => [name, { name, in: [], out: [], at: 0 }]));
  for (const [a, b, v] of links) {
    const l = { a: node.get(a), b: node.get(b), v };
    l.a.out.push(l);
    l.b.in.push(l);
  }
  const seen = new Map(),
    walk = n => {
      seen.set(n, 1);
      for (const l of [...n.out])
        if (seen.get(l.b) === 1) {
          n.out.splice(n.out.indexOf(l), 1);
          l.b.in.splice(l.b.in.indexOf(l), 1);
        } else if (!seen.has(l.b)) walk(l.b);
      seen.set(n, 2);
    };
  for (const n of node.values()) if (!seen.has(n)) walk(n); // what flows back to where it came from is in the table, not in the picture
  for (let g = 0; g < names.length; g++)
    for (const n of node.values()) for (const l of n.out) l.b.at = Math.max(l.b.at, n.at + 1); // a loop stops at the number of names
  const all = [...node.values()],
    last = Math.max(...all.map(n => n.at));
  all.forEach(n => {
    n.v = Math.max(sum(n.in.map(l => l.v)), sum(n.out.map(l => l.v)));
    if (!n.out.length) n.at = last;
  });
  all
    .filter(n => !n.at)
    .forEach((n, i) => {
      n.tone = `var(--c${(i % 5) + 1})`;
    });
  const stages = Array.from({ length: last + 1 }, (_, i) => all.filter(n => n.at === i)),
    whole = sum(stages[0].map(n => n.v)) || 1;
  return plot(root, {
    label,
    height,
    table: { head: ['From', 'To', 'Amount'], rows: told.map(([a, b, v]) => [a, b, format(v)]) },
    draw(W, H) {
      const tight = W < 480,
        gap = 14,
        bar = 8,
        room = stage =>
          Math.min(
            W * (tight ? 0.27 : 0.24),
            Math.max(
              ...stage.map(n => wide(n.name, 13)),
              ...stage.map(
                n => wide((n.v * (H - 60)) / whole > 18 ? format(n.v) : `${n.name} ${format(n.v)}`, 13) + 14,
              ),
            ) + 12,
          ),
        L = room(stages[0]),
        R = room(stages[last]),
        k = Math.min(...stages.map(g => (H - 4 - gap * (g.length - 1)) / sum(g.map(n => n.v))));
      stages.forEach((g, i) => {
        if (i) {
          g.forEach(n => {
            n.mid = sum(n.in.map(l => (l.a.y + l.a.h / 2) * l.v)) / (sum(n.in.map(l => l.v)) || 1);
          });
          g.sort((a, b) => (a.name === answer) - (b.name === answer) || a.mid - b.mid);
        }
        let y = (H - sum(g.map(n => n.v * k)) - gap * (g.length - 1)) / 2;
        g.forEach(n => {
          n.h = Math.max(2, n.v * k);
          n.y = y;
          n.x = L + (i / last) * (W - L - R - bar);
          y += n.h + gap;
        });
      });
      all.forEach(n => {
        let y = n.y;
        n.out
          .sort((p, q) => p.b.y - q.b.y)
          .forEach(l => {
            l.y0 = y;
            y += l.v * k;
          });
        y = n.y;
        n.in
          .sort((p, q) => p.a.y - q.a.y)
          .forEach(l => {
            l.y1 = y;
            y += l.v * k;
          });
      });
      const tone = n => n.tone || (n.in.length ? tone(n.in.reduce((p, q) => (q.v > p.v ? q : p)).a) : 'var(--c1)'),
        marks = [];
      const bands = stages
        .flat()
        .flatMap(n => n.out)
        .map(l => {
          const x0 = l.a.x + bar + 1,
            x1 = l.b.x - 1,
            m = (x0 + x1) / 2,
            h = Math.max(1, l.v * k),
            p = s('path', {
              d: `M${x0} ${l.y0}C${m} ${l.y0} ${m} ${l.y1} ${x1} ${l.y1}v${h}C${m} ${l.y1 + h} ${m} ${l.y0 + h} ${x0} ${l.y0 + h}z`,
              fill: tone(l.a),
              class: 'band mark',
            });
          marks.push({ node: p, x: m, y: (l.y0 + l.y1) / 2, head: `${l.a.name} to ${l.b.name}`, lines: [format(l.v)] });
          return p;
        });
      const nodes = stages.flat().map(n => {
        const first = !n.at,
          end = n.at === last,
          two = n.h + gap > 32,
          x = first ? n.x - 8 : n.x + bar + 8,
          y = n.y + n.h / 2,
          side = first ? 'end' : 'start',
          cls = first || end ? 'name' : 'name halo';
        const g = s(
          'g',
          { class: 'mark' },
          s('rect', {
            x: n.x,
            y: n.y,
            width: bar,
            height: n.h,
            rx: 2,
            fill: n.name === answer ? 'var(--accent)' : n.at === last ? 'var(--control)' : tone(n),
          }),
          s('rect', {
            x: first ? 0 : n.x - 4,
            y: n.y - gap / 2,
            width: first ? L + bar : end ? W - n.x + 4 : bar + 8,
            height: n.h + gap,
            fill: 'transparent',
          }),
          s(
            'text',
            {
              class: cls,
              x,
              y: y + (two ? -2 : 4),
              'text-anchor': side,
              style: n.name === answer ? 'fill:var(--accent)' : null,
            },
            n.name,
            two ? null : s('tspan', { dx: 6, class: 'soft' }, format(n.v)),
          ),
          two
            ? s(
                'text',
                { class: first || end ? '' : 'halo', x, y: y + 14, 'text-anchor': side },
                format(n.v),
                tight ? null : s('tspan', { dx: 7 }, pct(n.v / whole)),
              )
            : null,
        );
        marks.push({ node: g, x: n.x, y: n.y, head: n.name, lines: [`${format(n.v)}, ${pct(n.v / whole)}`] });
        return g;
      });
      return { nodes: [...bands, ...nodes], marks };
    },
  });
}

const level = (v, max) => (v > 0 ? Math.min(4, Math.ceil((v / max) * 4)) : 0),
  scaleKey = () =>
    el(
      'div',
      { className: 'a-scale', 'aria-hidden': 'true' },
      'Less',
      ...[0, 1, 2, 3, 4].map(n => el('i', { className: 'a-l' + n })),
      'More',
    );
// heat(root, { label, rows: ['Mon', …], cols: ['9', …], values: [[row], …], format }): when something happens. One colour, light to dark
export function heat(root, { label, rows, cols, values, format = num, cell = 26 }) {
  format = safe(format);
  const max = Math.max(...values.flat().map(v => v || 0), 1),
    height = rows.length * cell + 22;
  const out = plot(root, {
    label,
    height,
    table: { head: ['', ...cols], rows: rows.map((r, i) => [r, ...values[i].map(format)]) },
    draw(W) {
      const L = Math.max(...rows.map(r => wide(r))) + 10,
        w = (W - L) / cols.length,
        marks = [];
      rows.forEach((r, i) =>
        cols.forEach((c, j) =>
          marks.push({
            node: s('rect', {
              x: L + j * w + 1,
              y: i * cell + 1,
              width: Math.max(1, w - 2),
              height: cell - 2,
              rx: 3,
              class: `a-cell a-l${level(values[i][j], max)} mark`,
            }),
            x: L + (j + 0.5) * w,
            y: i * cell,
            head: `${r}, ${c}`,
            lines: [format(values[i][j])],
          }),
        ),
      );
      return {
        marks,
        nodes: [
          ...marks.map(m => m.node),
          ...rows.map((r, i) => s('text', { x: 0, y: (i + 0.5) * cell + 4 }, r)),
          ...names(cols, j => L + (j + 0.5) * w, W - L, height - 4),
        ],
      };
    },
  });
  root.querySelector('.a-plot').after(scaleKey());
  return out;
}

// year(root, { label, end: Date, values: [one number per day, oldest first], noun: ['commit', 'commits'] }): a square per day. Shows as many weeks as fit
export function year(root, { label, end = new Date(), values, noun = ['', ''] }) {
  const lang = document.documentElement.lang || undefined,
    day = i => new Date(end.getFullYear(), end.getMonth(), end.getDate() - values.length + 1 + i),
    max = [...values].sort((a, b) => a - b)[Math.floor(values.length * 0.97)] || 1,
    say = n => `${safe(num)(n)} ${noun[n === 1 ? 0 : 1]}`.trim(),
    months = new Map();
  values.forEach((v, i) => {
    const k = day(i).toLocaleDateString(lang, { month: 'long', year: 'numeric' });
    months.set(k, (months.get(k) || 0) + (v || 0));
  });
  const out = plot(root, {
    label,
    height: 7 * 15 + 20,
    table: { head: ['Month', 'Total'], rows: [...months].map(([k, v]) => [k, num(v)]) },
    draw(W, H) {
      const L = 32,
        lead = (day(0).getDay() + 6) % 7,
        weeks = Math.ceil((lead + values.length) / 7),
        c = Math.min(18, Math.max(13, (W - L) / weeks)),
        fit = Math.min(weeks, Math.floor((W - L) / c)),
        skip = weeks - fit,
        h = 15,
        marks = [],
        heads = [];
      let was = '',
        edge = -99;
      values.forEach((v, i) => {
        const q = Math.floor((lead + i) / 7) - skip,
          d = day(i);
        if (q < 0) return;
        const x = L + q * c,
          y = 20 + ((lead + i) % 7) * h;
        marks.push({
          node: s('rect', { x, y, width: c - 2.5, height: h - 2.5, rx: 2.5, class: `a-cell a-l${level(v, max)} mark` }),
          x: x + c / 2,
          y,
          head: d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'long' }),
          lines: [say(v)],
        });
        const m = d.toLocaleDateString(lang, { month: 'short' });
        if (m !== was) {
          if ((was && d.getDate() < 8 && x - edge > 30 && x < W - 24) || (!was && d.getDate() < 15)) {
            heads.push(s('text', { x, y: 11 }, m));
            edge = x;
          }
          was = m;
        }
      });
      return {
        marks,
        nodes: [
          ...marks.map(m => m.node),
          ...heads,
          ...[0, 2, 4].map(i =>
            s(
              'text',
              { x: 0, y: 20 + i * h + 11 },
              new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: 'short' }),
            ),
          ),
        ],
      };
    },
  });
  root.querySelector('.a-plot').after(scaleKey());
  return out;
}

// scatter(root, { label, points: [{ name, x, y, group, named }], x: { name, format }, y: { name, format } }): do two measures move together, and who stands apart
export function scatter(root, { label, points, x, y, height = 280 }) {
  points = points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  const fx = safe(x.format || num),
    fy = safe(y.format || num),
    groups = [...new Set(points.map(p => p.group).filter(Boolean))],
    axis = k => (points.length ? span(Math.min(...points.map(p => p[k])), Math.max(...points.map(p => p[k]))) : [0, 1]),
    vx = axis('x'),
    vy = axis('y');
  return plot(root, {
    label,
    height,
    series: groups.map(name => ({ name })),
    table: { head: ['Name', x.name, y.name], rows: points.map(p => [p.name, fx(p.x), fy(p.y)]) },
    draw(W, H) {
      const L = 10 + Math.max(...vy.map(v => wide(fy(v)))),
        X = v => L + ((v - vx[0]) / (vx.at(-1) - vx[0])) * (W - L - 14),
        Y = v => H - 42 - ((v - vy[0]) / (vy.at(-1) - vy[0])) * (H - 70),
        nodes = [
          ...grid(vy, Y, L, W, fy),
          s('text', { x: 0, y: 10 }, y.name),
          s('text', { x: W, y: H - 4, 'text-anchor': 'end' }, x.name),
          ...names(vx.map(fx), i => X(vx[i]), W - L, H - 24),
        ];
      const marks = [...points]
        .sort((a, b) => a.x - b.x)
        .map(p => {
          const tone = hue({}, Math.max(0, groups.indexOf(p.group))),
            left = X(p.x) + wide(p.name) + 14 > W;
          return {
            node: s(
              'g',
              { class: 'mark' },
              s('circle', { cx: X(p.x), cy: Y(p.y), r: 12, fill: 'transparent' }),
              s('circle', { cx: X(p.x), cy: Y(p.y), r: 5, fill: tone, class: 'dot' }),
              p.named
                ? s(
                    'text',
                    {
                      class: 'name halo',
                      x: X(p.x) + (left ? -10 : 10),
                      y: Y(p.y) + 4,
                      'text-anchor': left ? 'end' : 'start',
                    },
                    p.name,
                  )
                : null,
            ),
            x: X(p.x),
            y: Y(p.y) - 4,
            head: p.name,
            lines: [`${x.name} ${fx(p.x)}`, `${y.name} ${fy(p.y)}`],
          };
        });
      return { nodes: [...nodes, ...marks.map(m => m.node)], marks };
    },
  });
}

// spark(values, { label, tone, width, height }): a small line beside a number or in a table cell. Returns the svg
export function spark(values, { label, tone = 'var(--c1)', width = 96, height = 28 } = {}) {
  const real = values.filter(v => v != null),
    lo = Math.min(...real),
    hi = Math.max(...real),
    X = i => 2 + (i / (values.length - 1 || 1)) * (width - 8),
    Y = v => height - 4 - ((v - lo) / (hi - lo || 1)) * (height - 8);
  return s(
    'svg',
    {
      class: 'a-spark',
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }),
    },
    s('path', {
      d: trace(
        values,
        i => X(i).toFixed(1),
        v => Y(v).toFixed(1),
      ),
      fill: 'none',
      stroke: tone,
      'stroke-width': 1.75,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
    }),
    values.at(-1) == null ? null : s('circle', { cx: X(values.length - 1), cy: Y(values.at(-1)), r: 2.75, fill: tone }),
  );
}
