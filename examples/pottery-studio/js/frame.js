// What the three pages share: light and dark, the example states, and the cracked slab that stands in when something failed.
import { el } from '../../../assets/app/app.js';
export const $ = id => document.getElementById(id);
export const wanted = new URLSearchParams(location.search).get('state'); // ?state=loading | empty | error shows that state
export const plain = () => location.assign(location.pathname);

const root = document.documentElement,
  system = matchMedia('(prefers-color-scheme: dark)'),
  button = $('theme');
const isDark = () => (root.style.colorScheme || (system.matches ? 'dark' : 'light')) === 'dark';
const show = () => {
  root.toggleAttribute('data-dark', isDark());
  button.setAttribute('aria-label', isDark() ? 'Change to light' : 'Change to dark');
  button.title = button.getAttribute('aria-label');
};
button.onclick = () => {
  root.style.colorScheme = isDark() ? 'light' : 'dark';
  try {
    localStorage.setItem('slipware-theme', root.style.colorScheme);
  } catch {
    /* private window */
  }
  show();
};
system.addEventListener('change', show);
show();

export const svg = (box, ...paths) => {
  const NS = 'http://www.w3.org/2000/svg',
    s = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: box, preserveAspectRatio: 'none', 'aria-hidden': 'true' }))
    s.setAttribute(k, v);
  for (const [d, cls] of paths) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    if (cls) p.setAttribute('class', cls);
    s.append(p);
  }
  return s;
};
export const crack = () => {
  const d =
      'M0 62 74 58 118 74 190 40 262 52 318 92 402 70 470 82 520 46 610 60 688 30 742 58 830 50 880 84 962 66 1040 76 1112 38 1190 56 1262 46 1340 66 1400 58M318 92 300 128 338 160M688 30 706 8M880 84 918 118 902 160M190 40 170 12',
    s = svg('0 0 1400 160', [d], [d, 'lit']);
  s.classList.add('crack');
  return s;
};
export const slip = (cls = '', style = '') => el('i', { className: `slip ${cls}`, style, 'aria-hidden': 'true' });
export const sr = text => el('span', { className: 'a-sr', textContent: text });
