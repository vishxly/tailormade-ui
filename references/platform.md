# The browser already does it

New CSS and HTML replace a lot of script and look better. Every line here either works in all current browsers or does no harm where it is missing;
where the result matters, look the support up. Most of it is in `assets/micro.css` and `assets/app/app.css`.

## Page

| For | Write | Because |
|---|---|---|
| First paint in the right theme | `color-scheme: light dark` on the root, and the same meta tag | No white flash; bars and native controls follow |
| One value for both themes | `light-dark(#fff, #111)` | One source, also when the user picks a theme |
| Changing theme | Transitions off for one frame | Otherwise every colour crawls |
| Full height on a phone | `100dvh` for an app, `min-height: 100svh` for a first screen | `100vh` hides the bottom behind the address bar |
| The phone's keyboard | `interactive-widget=resizes-content` in the viewport tag | The writing field stays above it |
| Edges and notch | `viewport-fit=cover`, `padding: max(12px, env(safe-area-inset-bottom))` | |
| Fixed header | `scroll-padding-top` of its height | Links and focus do not land under it |
| A list in a panel | `overscroll-behavior: contain` | The page behind stays still |
| No jump when a window opens | `scrollbar-gutter: stable` | |
| Part follows its own width | `container-type: inline-size`, `@container` | The same card in a side panel and in a wide page |

## Text

- `text-wrap: balance` for headings, `pretty` for paragraphs. `font-variant-numeric: tabular-nums` where numbers change or stand in columns.
- `text-box: trim-both cap alphabetic` centres words in buttons by their letters, not by their line.
- Web fonts: `scripts/fonts.mjs` brings them to your own server, `scripts/font-fallback.mjs` gives each a stand-in of the same size, so nothing jumps when it arrives.
- Load every weight you use. A browser that lacks 600 fakes it, and it looks smeared. The check tells you.
- Numbers, dates, plurals and lists through `Intl`. Whole sentences with places to fill in, never pieces glued together: word order changes per language.
- Names people typed: `dir="auto"`. Brand names and code: `translate="no"`.
- `margin-inline`, `inset-inline`, `text-align: start`, so that right-to-left works by itself. Arrows and "back" turn over; clocks, ticks and play do not.
- Phones: writing fields at 16px or more, or iPhones zoom the page.

## Colour

- Mix hover from the colour itself: `color-mix(in oklab, var(--accent), var(--text) 12%)`; it is right in both themes.
- Gradients `in oklab`: no grey middle. A fade to nothing needs five or six stops along a curve; with two you see where it ends.
- Lines and hover grounds are see-through black or white, so they work on any ground.
- Dark: higher things are lighter, since shadows do not show. Text is off-white, about 93%. Accent and status colours get their own dark values.
- `prefers-contrast: more`: grey text darker, lines solid. `prefers-reduced-transparency: reduce`: no see-through panels.
- `forced-colors: active` throws away shadows and grounds. A chosen item needs an outline too, a ring made of shadow needs `border: 1px solid transparent`, and focus is an `outline`.

## Layers

- Windows are `<dialog>` with `showModal()`; menus and tips are `popover`. They are above everything without a z-index, and the page behind is out of reach by itself.
- `closedby="any"` closes on a click outside. Leave it out when something was typed; the first Escape then asks.
- One layer of menus below another at the most. Never a window on a window. Never a window when the page opens.
- Position with `anchor-name` and `position-area`, `position-try-fallbacks: flip-block`; keep the script for browsers without it.
- A tip holds a short label and nothing to press, opens on focus too, and is never the only place for a fact. A button that is off says why beside it, not in a tip.
- On phones a form in a window is a sheet from below. A short question stays in the middle.
- A message with a button (Undo) stays much longer than one without. Three at the most; the same one again replaces itself.

## Small things with large effect

- A busy or unavailable button keeps its place in the Tab order: `aria-disabled="true"` and ignore the press. `disabled` throws the focus away.
- Changes of data happen on `click`, never on `pointerdown`; the pressed look is `:active`. People slide off a button to change their mind.
- News for screen readers goes into a `role="status"` that is already there and empty. `alert` only for what stops them.
- Answers in `<details>` or `hidden="until-found"` can be found with the browser's search.
- Shortcuts sleep while someone types. Those of one letter can be switched off.
- Small targets grow with an invisible `::before { inset: -8px }`, not with padding. Neighbours in a row leave no dead strip between them.
- Hover looks only inside `@media (hover: hover) and (pointer: fine)`; on touch they stick.
- A scroller fades at the ends it hides: `.u-fade`. Leave room inside for the shadows of its children.
- Filters, tab, page and open panel in the address. Back returns to the same place in the list.
