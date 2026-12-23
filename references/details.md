# Small details that make it feel finished

Go through this in the last pass. Skip what does not apply.

## Optical

- Buttons with an icon: 2-4px less padding on the icon side. Play triangles move slightly right.
- Icons match the text: similar stroke weight, 1.0-1.25 times the font size, one icon set.
- Centre by eye: capitals and numbers can sit high in their line box; shift 1px if needed.
- Nested corners: inner radius = outer radius minus the gap.
- Borders: semi-transparent dark or light rather than solid grey, so they work on any ground.
- Images get a faint 1px inner outline so pale edges do not vanish.
- List dividers start at the text edge; section dividers run full width.
- Shadow light comes from one direction across the product.

## Text

- Dates: "2 min ago" when recent, exact date on request or after a week. Show the time zone if people
  span several.
- Numbers: local format, unit joined by a fixed space. 1.2k in tight places with the exact value
  available.
- Plurals: "1 task", "2 tasks", and a real sentence for zero.
- Truncate the end of names, but the middle of file names and IDs.
- No single word alone on the last line of a heading. No sentences in capitals.
- `::selection` fits the palette and stays readable.

## Interaction

- No dead gap between a label and its control, or between menu items.
- Submenus tolerate a diagonal pointer path.
- Double click does not submit twice or select a button's text (`user-select: none` on controls only).
- Escape closes the top layer only. Closing returns focus and scroll to where they were.
- Opening a dialog does not shift the page. Native `<dialog>` keeps the scrollbar, so it needs nothing; if
  you lock scrolling, use `scrollbar-gutter: stable` and check the strip it leaves beside the panel.
- Sticky parts show an edge only once something is under them.
- Links can open in a new tab. Content text can be selected and copied.
- Typed input survives a failed request, a tab change and an expired session.
- Destructive items sit apart from common ones.

## Surfaces people forget

404 and 500 pages, offline, session expired, no permission, first use, trial ended, print, email,
favicon, share image, browser autofill colour, scrollbars in dark mode, Windows high contrast
(`forced-colors`), 200% zoom, very wide screens, right-to-left, long German words, names in one word
or five.

## Restraint

After all this, remove something: a border that space already explains, an icon beside an obvious word,
a label that repeats the heading, a shadow on something that does not float.
