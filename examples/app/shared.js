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
const here = location.pathname.split('/').pop().replace('.html', '');
document
  .querySelector('.a-side')
  .append(
    el('strong', { textContent: 'Harrow Coffee' }),
    ...PAGES.map(([f, n]) =>
      el('a', { href: f + '.html', textContent: n, 'aria-current': f === here ? 'page' : null }),
    ),
  );
const current = document.querySelector('.a-side [aria-current]'), row = current?.closest('.a-side');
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
