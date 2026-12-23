// The kilns over time: a trail of slip for every firing, bare clay where a kiln is free. The calendar, the panel beside the assistant and the assistant's own answers all draw it from here.
import { el } from '../../../assets/app/app.js';
import {
  NOW,
  HOUR,
  DAY,
  KILNS,
  KINDS,
  fires,
  inKiln,
  firing,
  opensNext,
  gaps,
  span,
  hm,
  date,
  near,
  sameDay,
  kiln,
  fullHour,
} from './data.js';
import { slip } from './frame.js';

export const when = t => (sameDay(t, NOW) ? hm(t) : `${near(t)} ${hm(t)}`);
export const status = (k, list) => {
  const e = firing(k.id, +NOW, list);
  if (e) return `${KINDS[e.kind].name}, opens ${when(e.end)}`;
  const n = opensNext(k.id, +NOW, list);
  return !n
    ? 'Free'
    : n.start - NOW > 6 * DAY
      ? 'Free all week'
      : `Free until ${sameDay(n.start, NOW) ? '' : `${date(n.start, { weekday: 'short' })} `}${hm(n.start)}`;
};

export function fire(e, from, to, tag = 'span') {
  // one trail, placed in per cent of the time shown
  const a = Math.max(e.start, from),
    b = Math.min(e.end, to),
    at = t => ((t - from) / (to - from)) * 100,
    lit = fires(e) && e.start <= NOW && e.end > NOW,
    k = kiln(e.kiln).name;
  const n = el(
    tag,
    {
      ...(tag === 'button'
        ? {
            type: 'button',
            'aria-label': `${fires(e) ? KINDS[e.kind].title : e.title}, ${k}, ${span(e)}${lit ? ', firing now' : ''}`,
          }
        : { 'aria-hidden': 'true' }),
      title: `${fires(e) ? KINDS[e.kind].title : e.title}, ${span(e)}`,
      className: ['fire', e.kind, e.end <= NOW && 'past', lit && 'lit', e.start < from && 'cutl', e.end > to && 'cutr']
        .filter(Boolean)
        .join(' '),
      style: `left:${at(a)}%;width:calc(${at(b) - at(a)}% - 2px);--done:${((NOW - a) / (b - a)) * 100}%`,
    },
    fires(e) ? slip() : el('i', { 'aria-hidden': 'true' }),
    fires(e) ? el('span', { textContent: KINDS[e.kind].name }) : null,
  );
  n.entry = e;
  return n;
}

/* board({ from, to, list, heads, note(k), onOpen(e), onAdd(k, t) })
   With onOpen the trails are buttons; with onAdd each free stretch still ahead is one too, and says when it starts. */
export function board({
  from,
  to,
  list,
  heads,
  note,
  onOpen,
  onAdd,
  words = !!onAdd,
  best,
  lines = Math.round((to - from) / DAY),
}) {
  const at = t => ((t - from) / (to - from)) * 100,
    box = el('div', { className: 'board', style: `--n:${lines}` });
  if (heads) box.append(el('div', { className: 'heads' }, el('span'), heads));
  for (const k of KILNS) {
    const track = el('div', { className: 'track' });
    track.kiln = k.id;
    if (words)
      for (const [a, b] of gaps(k.id, Math.max(from, +NOW), to, list)) {
        const now = a === +NOW,
          top = best && best.kiln === k.id && best.at >= a && best.at < b,
          label = el(
            'span',
            {},
            el(
              'span',
              { style: 'position:static;display:block' },
              now
                ? 'free now'
                : a === from && !onAdd
                  ? 'free'
                  : el(
                      'span',
                      { style: 'position:static;display:inline', className: 't' },
                      'free ',
                      el('span', { className: 'w', style: 'position:static', textContent: 'from ' }),
                      hm(a),
                    ),
            ),
          );
        const g = el(
          onAdd ? 'button' : 'div',
          {
            ...(onAdd
              ? {
                  type: 'button',
                  'aria-label': `${k.name} is free from ${now ? 'now' : `${date(a)} ${hm(a)}`} to ${b === to ? 'the end of the week' : `${date(b)} ${hm(b)}`}. Add a firing`,
                }
              : {}),
            className: `spare${now ? ' now' : ''}${top ? ' best' : ''}${inKiln(k.id, list).some(e => e.end === a && !fires(e)) ? ' after-fix' : ''}`,
            style: `left:${at(a)}%;width:${at(b) - at(a)}%`,
          },
          label,
        );
        if (onAdd) {
          const ring = el('i', { 'aria-hidden': 'true' }),
            t = e =>
              a +
              Math.max(
                0,
                Math.min(
                  b - a - HOUR,
                  Math.floor((((e.clientX - g.getBoundingClientRect().left) / g.offsetWidth) * (b - a)) / HOUR) * HOUR,
                ),
              );
          g.append(ring);
          g.addEventListener('pointermove', e => {
            ring.style.left = `${((t(e) - a) / (b - a)) * 100}%`;
          });
          g.onclick = e => onAdd(k.id, fullHour(e.detail ? t(e) : a));
        }
        track.append(g);
      }
    for (const e of inKiln(k.id, list))
      if (e.end > from && e.start < to) {
        const n = fire(e, from, to, onOpen ? 'button' : 'span');
        if (onOpen) n.onclick = () => onOpen(e, n);
        track.append(n);
      }
    if (NOW > from && NOW < to)
      track.append(el('i', { className: 'nowline', style: `left:${at(+NOW)}%;top:0;bottom:0`, 'aria-hidden': 'true' }));
    const row = el(
      'div',
      { className: 'kiln' },
      el(
        'p',
        { className: 'name' },
        el('b', { textContent: k.name }),
        el('span', { textContent: note ? note(k) : status(k, list) }),
      ),
      track,
    );
    box.append(row);
  }
  return box;
}
