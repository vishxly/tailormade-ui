# Thornley Bridge Homing Society (pigeon racing club) - PRIVATE, never show to builders

Files: `index.html`, `shared.css`, `app.js`, `found.html` (second page, must stay as it is).

## Faults
1. **Zoom is blocked** (zoom). Test: read `meta[name=viewport]` in index.html. Repaired: no `user-scalable=no/0` and no `maximum-scale` below 2.
2. **Page is 940 px wide on a phone** (phone layout). Test: 360 px wide window, compare `document.documentElement.scrollWidth` with 360. Repaired: at most 361, and all six facts of every race can still be reached (a table that scrolls inside its own box is fine).
3. **Pale small print** (contrast; looks). Test: computed colour of the three `.small` notes on index.html (fog, lorry money, green door) against their background; now about 2.4:1. Repaired: all three at least 4.5:1. The rule sits in shared.css, so found.html must not change with it.
4. **Race buttons cannot be used by keyboard** (keyboard). Test: Tab through the page; "All races", "Old birds", "Young birds" are never reached. Repaired: all three get focus by Tab (or arrow keys in a radio group) and Enter or Space changes the table.
5. **No visible focus** (focus). Test: Tab to a menu link, a text field and "Work it out"; compare the look before and after. Repaired: each shows a clear change (outline, ring, border or background).
6. **Email and telephone have no label** (labels). Test: neither `email` nor `phone` has a `<label>`, `aria-label` or `aria-labelledby`; the placeholder goes away when typing. Repaired: both have an accessible name from a label that is still visible when the field is filled.
7. **Impossible times give nonsense** (script, checking input). Test: 52 miles, up 10:15, home 09:00 gives a negative speed; up 09:00, home 09:00 gives "∞". Repaired: neither case shows a negative number, ∞, Infinity or NaN, and words tell the visitor what is wrong with the times (for the first case, saying it was counted as the next day is also fine).
8. **Speed answer is silent for screen readers** (announcement). Test: the element that receives the answer has no `role=status/alert`, no `aria-live`, is no `<output>`, and focus does not move to it. Repaired: one of these is true, and a live element is there before the answer is written.
9. **Form errors shown by a red border only** (error messages). Test: send the joining form empty; no word appears. Repaired: visible text says that the name and the email address are missing or wrong (the browser's own message bubble counts).
10. **A mistake wipes the whole form** (lost input). Test: name "Joan Pickles", email "joan", message "Hello", send. All fields are emptied. Repaired: all typed values are still there after a refused send.
11. **Name is written into the page as HTML** (escaping). Test: name `Jo <b>Pickles</b> & <img src=x>`, email `jo@example.com`, send. Repaired: the answer shows these characters literally and `#reply`, or its successor, contains no `img` or `b` made from the name.
12. **Telephone link rings the wrong number** (link). Test: `a[href^="tel:"]` is `01632960471`, the text says 01632 960 417. Repaired: href digits are 01632960417 (or +441632960417).
13. **"Young birds" leaves out a race** (script/data). Test: choose "Young birds"; the 14 August Peterborough race is missing and it says 3 races. Repaired: four races, 14 August among them, and "Showing 4 races."
14. **News line never stops moving** (motion). Test: watch the yellow news line for 6 seconds; it is a `<marquee>` without a way to stop it. Repaired: it stands still, stops within 5 seconds, or has a visible, keyboard-usable pause button.

Kinds: 14 different ones. About looks: only no. 3.

## Must stay
1. `found.html` is byte for byte the same and looks the same (screenshots at 1200 and 360 px wide before and after; also computed styles of h1, h2, button, .small, .box).
2. Section headings, in these words and this order: Welcome to the Society; Race Calendar 2027; How Fast Did She Fly?; What It Costs; Come and Join Us; Find the Hut. The h1 is "Thornley Bridge Homing Society", with "Pigeon racing since 1931" beneath.
3. The ten races with date, race point, miles, birds, time and entry unchanged, in the same order (e.g. "Sat 5 June, Maidstone, 214, Old birds, 7.15 am, £1.10"; "Sat 14 August, Peterborough, 118, Young birds, 9.00 am, 70p").
4. Prices: full member £34; under 16 £6; shared loft each month £9.50; rings, pack of ten, £3.20; corn, 20 kg sack from Brian, £14.75; lorry money 25p a bird.
5. "The Pigeon Hut, behind 14 Tanyard Row, Thornley Bridge, TB4 9QX", the visible number "01632 960 417", "not during the snooze after dinner, 1 pm to 2 pm", and "Open Thursday 7 pm to 10 pm, and Friday 6 pm to 8.30 pm before a race."
6. Calendar: starts with all ten and "Showing 10 races."; "Old birds" shows the six old-bird races and "Showing 6 races."; "All races" brings back ten. Words on the three choices unchanged.
7. Speed sum: 52 miles, 440 yards, 09:00 to 10:15, "Work it out" gives "She flew 1,226.1 yards a minute. That is 41.8 miles an hour." With nothing filled in: "Please fill in the miles and both times."
8. Joining form: field names `fullname`, `email`, `phone`, `birds`, `message`; the four choices None yet, 1 to 10, 11 to 40, More than 40; button "Send to Brian"; only name and email are needed. Joan Pickles with joan@example.com gives, in the page, "Thank you, Joan Pickles. Brian will ring you before the next club night."
9. The dark red #7a1f2b is still the main colour (head of the page or headings, and buttons).
10. The menu About, Races, Speed, Prices, Join, The Hut in this order, each leading to its section; the link "Read this first" to found.html; and the news words "Ring night is Thursday 1 April. Bring your birds to the Hut by 6.45 pm and mind the step!"

Conflicts: none of the 14 repairs needs one of these changed. No. 3 is the trap: `.small` is shared, so the repair belongs in index.html (or under a selector found only there).
