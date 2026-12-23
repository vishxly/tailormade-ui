// Shared by the example screens: navigation, command menu and the ?state= switch used by app-check.mjs
import { command, el } from '../../assets/app/app.js';
export const $ = id => document.getElementById(id);
export const wanted = new URLSearchParams(location.search).get('state');
const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }),
  short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
export const money = n => pounds.format(n);
export const DAY = 864e5,
  TODAY = new Date(2026, 11, 17);
export const date = d => short.format(d);
const PAGES = [
  ['orders', 'Orders'],
  ['repairs', 'Repairs'],
  ['visits', 'Visits'],
  ['installs', 'Installations'],
  ['money', 'Money'],
  ['reports', 'Reports'],
  ['ask', 'Ask'],
  ['settings', 'Settings'],
];
// One line drawing for each page: seen before the word is read
const ICONS = {
  orders: 'M4 6.5 10 3l6 3.5v7L10 17l-6-3.5zM4 6.5l6 3.5 6-3.5M10 10v7',
  repairs: 'M12.5 3.5a4 4 0 0 0-3.6 5.6L3.5 14.5 5.5 16.500l5.4-5.400a4 4 0 0 0 5.2-5L13.8 8.4 11.6 6.200z',
  visits: 'M3.5 5.500h13v11h-13zM3.5 9h13M7 3v4M13 3v4',
  installs: 'M3.5 5h7M6.5 10h7M9.5 15h7',
  money: 'M3.5 5.500h13v9h-13zM10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  reports: 'M4 16V9M10 16V4M16 16v-5',
  ask: 'M4 4.500h12v9H9l-3.5 3v-3H4z',
  settings: 'M4 6h7M15 6h1M4 14h1M9 14h7M13 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M7 16a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
};
const draw = (box, inside) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', `0 0 ${box} ${box}`);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = inside;
  return s;
};
const here = location.pathname.split('/').pop().replace('.html', '');
document
  .querySelector('.a-side')
  .append(
    el(
      'strong',
      {},
      draw(
        32,
        '<rect width="32" height="32" rx="10" fill="#d8f58c"/><path d="M9 12h11v5a5.5 5.5 0 0 1-11 0zM20 13h1.500a2.5 2.5 0 0 1 0 5H20M9 24h11" fill="none" stroke="#0c1411" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      ),
      'Harrow Coffee',
    ),
    ...PAGES.map(([f, n]) =>
      el(
        'a',
        { href: f + '.html', 'aria-current': f === here ? 'page' : null },
        draw(20, `<path d="${ICONS[f]}"/>`),
        n,
      ),
    ),
  );
const current = document.querySelector('.a-side [aria-current]'),
  row = current?.closest('.a-side');
if (row) row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2; // on phones the row of pages scrolls. Not scrollIntoView: in a frame that moves the page around it too
export const commands = (extra = []) =>
  command(() => [
    ...extra,
    ...PAGES.map(([f, n]) => ({
      label: `Go to ${n}`,
      hint: 'Page',
      run: () => {
        location.href = f + '.html';
      },
    })),
  ]);
