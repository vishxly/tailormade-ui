# App kit: working parts for real app screens

Read `app.md` first for the decisions. This file is the parts and the check.

## Which way to build

| Project | Do this |
|---|---|
| Has its own components | Use those. Take only the behaviour below that they lack |
| React, nothing yet | Copy `assets/app/` and `assets/micro.*`, use the components in `react.js` (below). If the user wants shadcn/ui or the like, use that and match the behaviour (`libraries.md`) |
| Vue, Svelte or another framework | A proven library of that framework, or mount a part of `app.js` on an element the framework leaves empty. Pass `{ signal }` and abort it on unmount |
| Plain HTML, server-rendered pages, a prototype | Copy `assets/app/` and `assets/micro.*` and build with them |

**React** (18 and newer, types included, works in Next.js as a client component):

```jsx
import { DataTable, SidePanel, Board, Gantt, LineChart, Bars, Combobox, MenuButton, Form, State, useCommand, el } from './app/react.js';

const COLUMNS = [{ key: 'name', label: 'Customer' }, { key: 'ship', label: 'Ship by', type: 'number', format: date, width: '88px' }];
<DataTable api={table} rows={orders} status={status} columns={COLUMNS} label="Orders" noun={['order', 'orders']} query={q}
  filter={onlyLate ? isLate : undefined} current={openId} onOpen={o => setOpenId(o.id)} onClear={clearFilters} error={{ onAction: reload }} />
<SidePanel open={!!order} title={order?.name ?? ''} behind={[list]} onClose={() => { setOpenId(null); table.current.focus(); }}>
  <OrderDetails order={order} />
</SidePanel>
<Board columns={STAGES} cards={cards} onChange={(next, { before }) => { setCards(next); toast('Moved', { action: 'Undo', onAction: () => setCards(before) }); }} />
```

The parent needs a height for the table (`display: flex` or a fixed height). Table cells and board cards are drawn by
the kit, so `render`, `sub` and `body` return text or `el('span', { className }, text)`, not JSX. The panel takes any JSX.

## Parts in `assets/app/app.js`

| Part | Behaviour worth matching anywhere |
|---|---|
| `dataTable` | Draws only rows on screen. One row is in the Tab order; arrows, Page and Home/End move; `x` or Shift-click selects. Header box means every row that matches. Bulk bar floats, so nothing jumps. Loading, empty, no match and error built in. Hidden columns on phones become a second line (`sub`) |
| `panel` | Opens beside the list, which stays usable. Next and previous. Escape closes and focus returns. Covers the page on narrow screens, with the rest made inert |
| `menu` | Arrows, type-ahead, flips at edges, focus returns. `checked` on an item makes it a choice and ticks the present one |
| `command` | Ctrl K or Cmd K. Loose matching, so "gorep" finds "Go to Reports". No animation |
| `combobox` | Typing filters, Escape restores the old value, leaving keeps a valid choice |
| `form` | Checks on leaving a field, clears at once when fixed, summary for three or more, focus to the first, keeps input when the server fails, warns before leaving. `words` for a form that sends or books, so it never says "Not saved" about a message |
| `board` | Mouse drag with a slot; the same moves from each card's menu for touch, keyboard and screen readers; Alt + arrows; undo |
| `lineChart`, `bars` | Labels on the lines, pointer and arrow keys read values, data as a table |
| `gantt` | Drag or arrows move, the end resizes, Shift + arrows too. Later tasks follow in working days. One undo restores everything |
| `state` | Title, reason, one way forward |
| `hold`, `swap`, `segments`, `drag`, `settle`, `resist` in `micro.js`; `.u-tools` and scrollbars in `micro.css` | Hold to confirm, a word that changes softly, a marker whose colours split at its edge, a finger with real speed, tools that wait, thin scrollbars. Why and when: `quiet.md`, `feel.md` |
| `menu` with `{ context: true }` | Opens at the pointer on right-click and with Shift + F10. The same actions also need a button |

More parts, each in its own file, so a page loads only what it uses. All on `examples/parts.html`:

| File | Parts | Asked for as |
|---|---|---|
| `charts.js` | `columns`, `share`, `rings`, `radar`, `funnel`, `sankey`, `heat`, `year`, `scatter`, `spark` | Bar, area, combo, donut, gauge, radial, activity rings, cash flow, heatmap, contributions, sparkline. Which one: `charts.md` |
| `chat.js`, `chat.css` | `chat`, `rich`, `codeBlock` | AI chat, copilot, composer, attachments, thinking, trace, sources, approval, questionnaire. How: `chat.md` |
| `calendar.js`, `inputs.css` | `calendar`, `timeline`, `dateRange` | Event calendar, date picker, booking dates. Rooms, machines, vehicles or people as rows, also overnight, "what is free now": `timeline` |
| `inputs.js`, `inputs.css` | `tags`, `oneTimeCode`, `stepper`, `tree`, `panes`, `pager`, `sheet` | Multi-select, token input, OTP, number field, tree view, resizable, pagination, drawer, bottom sheet |

Not made, because the browser's own is better: single date, time, colour, plain select, slider, switch (style the checkbox), accordion
(`<details>`), hover card and tooltip (`popover`; `tip` in `pieces.js`).

The kit's own class names start with `a-`, but inside its parts it also uses short ones: `row`, `in`, `on`, `now`, `name`, `track`, `mark`, `open`, `more`, `end`.
Do not style those names on their own in your page; write `.my-list .row`.

In React, any of these: `<Part draw={root => sankey(root, { label, links })} data={links} />`.

Each function has its options in the comment above it. Complete screens: `examples/app/`.

**Undo** takes back one action. Putting an old copy of everything back is only safe while nothing else has changed: a new message with Undo therefore replaces the one before.
Messages stand at the lower left; if the next control is there, raise them with `--below`.

```js
import { dataTable } from './assets/app/app.js';
const table = dataTable(box, { label: 'Orders', noun: ['order', 'orders'], sort: { key: 'ship' },
  columns: [{ key: 'name', label: 'Customer', width: '28%' }, { key: 'ship', label: 'Ship by', type: 'number', format: date, width: '88px' }],
  sub: row => row.status, bulk: [{ label: 'Mark packed', run: rows => {} }], onOpen: row => {}, error: { onAction: load },
  picker: true, onColumns: keys => save(keys) }); // the button "Columns"; the part itself stores nothing
table.set(rows); // or table.status('error')
table.query('zoe late'); // finds "Zoé" with status "Late": every word, in any column, without accents
table.columns(saved); // the keys to show; null shows all, the first always stays
```

**What these parts cannot do,** so that you find out now: the table does not edit in its cells, and nobody can drag its columns to another place or width; a search also finds what stands in a hidden column; an action on chosen rows touches only those that are shown. The Gantt counts in days and cannot refuse a move. The calendar's week has no row for each person, `timeline` has.
Pages with modules need a server, not a double click on the file. In our one test of a large app a largest-class model wrote its own table, calendar and plan instead of taking these, and ended level: all 24 hidden tasks for both, one judge each. If the rules of the app are unusual, write the part yourself.

## Make it this product's

`node <skill>/scripts/palette.mjs "#b4532a"` makes a light and dark set from one brand colour; add `--shadcn` for a shadcn/ui project's
`globals.css`. Or override the tokens at the top of `app.css` by hand, as `examples/app/theme.css` does: neutrals with a tint, one
accent, a typeface. That is the least; the kit is plain on purpose, and a plain kit left plain loses to a design with an
idea (`idea.md`). Then decide what this screen answers first. The kit gives behaviour, not a design: an
orders screen that opens on late orders is design; a table of everything is not.

## The check: `scripts/app-check.mjs`

Needs Node 18 or newer (tested on 24) and Chrome, Edge or Chromium. One run takes 20 to 40 seconds.

```bash
node <skill>/scripts/app-check.mjs http://localhost:3000/orders --shots shots
node <skill>/scripts/app-check.mjs page.html --root . --states loading,empty,error
node <skill>/scripts/app-check.mjs index.html --site          # a website: no states, long words only warn
```

It opens the page on phone, tablet and desktop, in light and dark, at 360 wide and at both sides of every breakpoint, and fails it for low contrast, small targets, missing names,
sideways scrolling, text over text, boxes only a mouse can use, script errors, missing files, long names and one unbreakable word in texts and fields, invisible, covered or lost focus
(also after Enter opens another view), keyboard traps, windows and menus that ignore Escape or lose focus, forms that do nothing, missing states, motion that ignores reduced motion.
It asks (LOOK) about wide scrollbars, one word on every row, more than four colours, things that jump while loading, pages over 2.2 MB, cut texts, and measures craft: lines 1 to 3px off, uneven
gaps, icons off the middle, faked bold. Treat a LOOK as a fault unless you can say why not.

It presses up to 16 buttons and sends up to three forms, first empty, then filled in. Requests that could change data are blocked meanwhile, so what your server answers is still yours to test.

**States:** show each one at `?state=loading`, `?state=empty` and `?state=error` in development builds. If a
screen truly lacks one, pass the rest with `--states`, and say so. The check runs your page's code, so use
it on a local or test address, never on live data.

**Rules for using it**

1. Run it when the screen is built, fix every FAIL at its cause, run it again. On a page that existed before, `--states none --before old.json` counts only what is new.
2. Never hide text, add empty labels or special-case the checker to pass. One exception: `data-fixed` on a word that can never be longer in
   any language you ship (a unit, a code). Names, headings, buttons and menu items are not that.
3. If a FAIL is wrong for this screen, say which and why.
4. Judge each LOOK by eye from the screenshots.
5. A pass means nothing is broken. It does not mean the screen is good. A screen can pass and still be dull, cramped
   and slow to read. Do the second look in SKILL.md section 4 every time.
6. It does not drag, send twice or press Stop, and it writes only one plain sentence. Test those by hand; a real mouse finds bugs that scripted events miss.
7. Changed the check itself? Run `node <skill>/scripts/app-check.test.mjs`, which breaks a good screen in over 60 ways.
