# Feel: fingers, interruptions, jumps and hard content

`motion.md` says what moves and how long. This is what makes it hold up in the hand. Parts named here are in `assets/micro.js`.

## Under a finger

Two halves with different rules. Mixing them is why a gesture feels wrong.

- **While it is down, the thing is the finger.** It moves exactly as far, at once: no transition, no spring, no easing. Write `translate` on
  the thing itself, not a variable on its parent, and no React state on every move.
- **When it lifts, physics finishes.** It goes on from where it is at the speed it has: `settle(el, from, to, speed)`. A fixed time makes every throw end the same.
- **Close on distance or on speed.** About 40% of the way, or a short flick. `drag()` measures the last tenth of a second, not the average.
- **At the edge it gives way,** less and less: `resist()`. A dead stop feels like a fault.
- **It can be caught again** while it is still on its way.
- **It leaves the way it came.** From below means down.
- What goes with it follows the same number: the ground behind a sheet lightens as the sheet goes down. Never two separate animations.
- A little bounce (0.1 to 0.2) only for what was thrown. The same window closed by a button does not bounce.
- A second finger is ignored. `touch-action` leaves the other direction to the page. Targets of 44px, or a larger invisible area.
- Every gesture has a button that does the same.

`sheet()` in `assets/app/inputs.js` does all of this. In React with Base UI or Vaul, use their drawer; they do too.

## Hold to confirm

For what cannot be undone and is too small for a window. The fill runs evenly for about 1.5 seconds, because it shows time; letting go
takes 200ms. `hold(button, run)` also works with Space and Enter, and asks a second time where only a click is possible. Undo is still better where it can be offered.

## Interrupt everything

People close a menu while it opens. Tests never do, so nobody sees the jump.

- Go on from where it is now. Transitions do; `@keyframes` start again from the first frame. Keyframes are for spinners and one-time entrances.
- The state changes with the click. The animation shows it and never decides it: no "is animating" lock, no waiting for the end.
- What is leaving takes no clicks: `pointer-events: none` from the first moment.
- Old and new content move at the same time; the new does not wait for the old.
- Cancel old timers when the state changes again.

Try: close at 30% and at 70%, press five times in a second (the last one counts), Escape halfway, click behind it while it goes.

## Nothing jumps

What moves without being asked makes people press the wrong thing. It hardly ever shows on your fast computer. `app-check.mjs` loads the
page on a slow line, on a phone and a desktop, and names what moved.

| It moves because | Do |
|---|---|
| A picture, avatar or frame arrives | `width` and `height`, or `aspect-ratio` |
| A line is filled in by script | Keep its room: a minimum height, or an empty line in it |
| The font arrives | `node <skill>/scripts/font-fallback.mjs <fonts folder> <pages>` makes a stand-in of the same width and height; preload the one font of the first screen |
| A notice slides in above | Lay it over the page, or keep its place |
| The skeleton is another size | Same rows, same height as the real thing |
| An error message pushes the button away | Keep one line under each field, or put it beside |
| "Copy" becomes "Copied" | Set the width by the longest word |
| Numbers tick | `font-variant-numeric: tabular-nums` |
| A tab turns bold when chosen | Change its colour, or reserve the bold width |
| The page behind a window shifts | `scrollbar-gutter: stable` |

Never hide the jump by fading in late. What moves because the person pressed something is an answer, not a jump.

## Content that breaks it

Real values, not lorem. Put these in while building:

- **Names:** `J`, `Aleksandra Wiśniewska-Kowalczyk`, `王秀英`, `نور الهدى` (`dir="auto"`), one that starts with an emoji, none at all.
- **No spaces:** a 60-letter email, a long link, a file name. `overflow-wrap: anywhere`; cut in the middle, so that the ending shows.
- **Numbers:** 0, 1 ("1 member"), 1,284, 12,345,678.90, -42.5, 142% in a bar, missing.
- **Amount:** none, one, exactly a page and one more, a thousand, one item ten times as long as the rest.
- **Time:** just now, yesterday 23:59, a year ago (a date, not "340 days ago"), the future, another time zone.
- **Words:** German and French, about a third longer; text with `<b>` and `&amp;` in it, shown as typed.

## Reviewing motion

Answer as a table, one fault per row: **Before** (the line of code), **After**, **Why**. Look for:

`transition: all` · `ease-in` · `scale(0)` · over 300ms on anything but a window, drawer or toast · a menu that grows from its middle · hover movement
without `(hover: hover) and (pointer: fine)` · keyframes on something people toggle · leaving as slow as arriving · motion on a keyboard
shortcut · charts that redraw on every visit.

Before you remove an animation, look for what depends on it: a start at `opacity: 0`, a script that waits for its end.
