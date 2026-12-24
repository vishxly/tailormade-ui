# Motion and micro-interactions

A micro-interaction has four parts. Design all four or leave it out:
**trigger** (press, hover, arrival, system event), **rule** (what happens), **feedback** (what is seen,
heard or felt), **end** (how it settles, repeats or reverses).

Working code for items marked * is in `assets/micro.css` and `assets/micro.js`. Copy only the blocks
you use and map the variables to the project's tokens.

## Decide first

1. How often will one person see it? 100 times a day: none. Tens: barely there. Sometimes: normal.
   Once: may delight. **Started from the keyboard: none, ever.** Shortcuts, the command menu and arrow keys answer at once.
2. What does it say? Where it came from, what changed, that it worked, that it did not. If nothing,
   leave it still.
3. Can the user interrupt it? It must never block the next click or key.

Budget: one moving thing draws the eye at a time. On a website, one signature moment and quiet
feedback elsewhere. In an app, feedback only.

## Timing

| Token | Time | For |
|---|---|---|
| `--fast` | 120ms | press, hover, tick |
| `--base` | 180ms | menu, tooltip, tab |
| `--slow` | 280ms | dialog, drawer, accordion |

Stay under 300ms; only windows, drawers and toasts may take longer. Exit takes about 70% of enter: leaving things should get out of the way. A bigger distance means a
little longer. Siblings enter about 35ms apart, six at most, so nobody waits for a list.

Curves: enter and exit `cubic-bezier(.23,1,.32,1)`; moving across the screen
`cubic-bezier(.77,0,.175,1)`; drawer `cubic-bezier(.32,.72,0,1)`; hover colour `ease`; progress
`linear`. Never `ease-in`: it is slow at the moment the user is watching. Use a spring only for things
the finger drags or throws, with little bounce.

## Tiny

| Moment | Do this |
|---|---|
| Press* | Scale to .97 at once on `:active`, release in 120ms |
| Hover* | Change ground or border colour, only under `@media (hover: hover)`; nothing else moves |
| Link* | Underline draws; arrow nudges 2-3px |
| Focus | Ring appears instantly; never fade it in |
| Checkbox* | Tick appears in 120ms while the box fills |
| Switch* | Thumb slides, widens slightly while pressed |
| Copy* | Label says "Copied" for 1.5s; also announced |
| Like, star | One small pop, count changes; undo is quiet |
| Tooltip | 400ms wait for the first, none for its neighbours; hides on Escape |
| Number change* | Totals and scores may count up quickly. Prices, balances and live readings change at once, with a brief tint: no false value may ever show |
| Character count | Appears near the limit, turns to a warning at the limit |
| Show password | Swap icon and name in place; keep the caret |

## Small

| Moment | Do this |
|---|---|
| Button loading* | Keep label and width; show the spinner after 300ms, then keep it at least 400ms, so fast replies do not flash |
| Field error* | Message opens in place with an icon. One small shake only for a wrong password |
| Field valid | Quiet tick, only where validity was in doubt |
| Menu, popover* | From .96 and transparent, origin at the trigger |
| Tab, segmented control* | Marker slides to the new tab; content swaps at once. With a filled marker, `segments()` changes ground and word at the same edge. In an app used all day: no slide |
| Word or icon that changes in place* | `swap()`: a 2px blur hides the crossing, so the eye sees one thing change |
| Hold to confirm* | Fills evenly while held, back in 200ms when let go (`feel.md`) |
| Row tools* | Appear on hover and focus without moving the text: `.u-tools` |
| Accordion* | `grid-template-rows: 0fr` to `1fr`; chevron turns |
| Chip added or removed | Fade and scale; neighbours close the gap |
| Search | Keep old results dimmed while new ones load |
| Autosave | "Saving…" then "Saved" in one fixed place; never a toast each time |

## Medium

| Moment | Do this |
|---|---|
| Dialog* | Backdrop fades, panel from .97; native `<dialog>` with `@starting-style` |
| Drawer, sheet* | Slides from its edge; a sheet follows the finger and closes on a flick |
| Toast* | Slides in, pauses on hover and focus, can be dismissed, stays long enough to read |
| Delete with undo* | Row goes, toast offers Undo, row returns to the same place |
| Reorder | Item lifts with a shadow, others make way, drop settles; keyboard can do the same |
| Skeleton to content* | Fade in 150ms with no change in size |
| Bulk bar | Replaces the toolbar or floats at the bottom; does not push the table |
| Live update* | Tint the changed row, fade over 1.5s. Never move rows under the pointer |
| Drop a file | The whole target reacts, then real progress per file |

## Large

- **Page change:** the new page appears at once. A shared element (thumbnail to header) may travel with
  the View Transitions API; fall back to no animation.
- **List to detail:** keep the list and its scroll position; only the detail moves.
- **Website entrance*:** one short sequence on load, under 800ms in total, never delaying the headline.
- **Scroll:** tie motion to scroll only when it explains something, such as steps of a process. Use
  `animation-timeline: view()` inside `@supports`, visible without it. Do not hijack scrolling.
- **Milestone:** first project made, payment complete. One celebration, short, skippable.
- **Waiting:** up to 300ms nothing; to 2s a spinner or skeleton; to 10s say in words what is happening; longer, show real progress,
  let it run in the background and tell the user when done. Details in `states.md`.

## Beyond the eye

- Haptics on phones: light for selection, medium for a completed drop, the error pattern for failure.
- Sound only where expected (calls, timers, games), always with a mute.
- Cursor: `grab` and `grabbing` for dragging, `text` for text.

## Keep it smooth

- Animate `transform`, `opacity`, sometimes `clip-path`. The accordion grid trick is an accepted
  exception for short content. Never `transition: all`.
- Transitions for things users toggle, because they reverse midway; keyframes for one-way or looping
  motion. Dragging, catching and interrupting: `feel.md`.
- `translateY(100%)` moves a thing by its own height, whatever that is. Never start from `scale(0)`; .95 with a fade looks real.
- Content must be visible without JavaScript or scrolling. Never start a headline hidden or fully clipped:
  if a script fails or the browser pauses animation, it stays that way.
- Loops pause off screen and when the tab is hidden. Test with the CPU slowed four times.

## Several things at once

- List everything that moves on one event. Most of it should not: the panel moves, what is in it is simply there.
- **Together** is the default. **One after another** only where order says something, about 35ms apart, up to 80 for three or four large parts, under 300ms in all. Equal steps look like a machine: let the
  first move furthest and the pauses shrink.
- Never in turn: menu items, tab contents, table rows, anything opened many times a day.
- What leaves gives up its place at once, so the rest closes the gap while it fades.
- Forward comes from the right, back from the left. A small change is short, a large one longer.
- Everything can be clicked as soon as it can be seen.

## Reduced motion

Under `prefers-reduced-motion: reduce`, replace movement with a short fade or an instant change. Keep the
information: the toast still appears, progress still shows. Stop loops, parallax and autoplay.

## Final check

Play each at quarter speed in the browser's animation panel. Look for jumps, a wrong origin, blurred
text, two things competing. A crossfade that still looks wrong gets `filter: blur(2px)` halfway. Look again the next day. Then click quickly ten times: it must keep up. If it would annoy you on
day 30, shorten or remove it.
