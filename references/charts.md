# Charts: which one, and how it should read

Working parts: `assets/app/charts.js` (and `lineChart`, `bars`, `gantt` in `app.js`). See them on `examples/parts.html` and used for
real in `examples/app/money.html`. Each has a tooltip, one Tab stop with arrow keys that read the values, and its numbers as a table.

## Start from the question

| The reader asks | Use | Not |
|---|---|---|
| Did we make or lose money? Is there anything left? | Two bars on one scale, in above out, and the gap between them drawn and named. The gap is the answer | A flow: it shows the way, not the result |
| How much is it now? | A number with its unit and what it is compared to. `spark` beside it if the way there matters | A gauge |
| Is it going up or down? | `lineChart`, 1 to 4 lines, named at their ends | Columns for more than about 12 periods |
| What is it made of, month by month? | `columns`, stacked, 2 to 5 parts. `line` on top for a total in the same unit | Two scales in one chart: split it in two |
| Is a size, temperature or rate drifting out of what is allowed? | `lineChart` with `range` (its own scale), `limits` (the bad side is shaded) and `marks` (what happened when). Draw where it is heading as a dashed line | A line from zero: half a degree in a fridge looks flat |
| Which is largest? | `bars`, sorted, from zero | A ring or a pie |
| This year against last, a few groups | `columns` with `kind: 'grouped'`, `target` for the goal | More than 3 columns in a group |
| How is one whole divided? | `share`, 2 to 5 parts, whole number in the middle | Parts that are nearly equal: use `bars` |
| How close are we to a few goals? | `rings`, 2 to 4 | Rings for things without a goal |
| Where do people drop out? | `funnel`. It names the largest loss by itself | A funnel for steps nobody has to follow in order |
| Where does it come from and go? | `sankey`, up to about 12 names. `answer` marks the one people look for | More than 4 stages |
| When does it happen? | `heat` for day by hour, `year` for a square per day | A rainbow: one colour, light to dark |
| Do two things move together? Who stands apart? | `scatter`, name only the odd ones | Naming every dot |
| What shape are one or two things, over 5 to 8 measures? | `radar`, only on one shared scale | Three or more shapes on top of each other |

If a sentence answers it, write the sentence. The best chart title is that sentence: "November brought in £84,200. £9,600 was left".

## Rules that hold for all of them

- **One main chart per screen.** The rest explain it and are smaller. Four equal chart cards say that nobody chose.
- **Colour follows the thing, not its place.** Beans are blue on every chart, also after a filter. A colour with a meaning (late, failed)
  is passed as `tone` and is never used for an ordinary series.
- **`--c1` to `--c5` are checked in that order** for colour-blind readers. A brand colour rarely works unchanged: grey-greens and pale
  colours fail. If you replace them, run `scripts/palette.mjs --series "#…,#…" --on "#ground"`: neighbours must stay apart for red-blind and green-blind readers, 3:1 on the ground,
  in both themes. Six or more: fold the small ones into "Other".
- **Columns and areas start at zero.** Lines and dots need not.
- **A steady value shows its whole allowed range.** Zoomed in, normal unrest looks like trouble. Go close up only when it drifts, and then show the limit it is heading for.
- Words are in text colours; the mark beside them carries the series colour.
- Show the unit once. Round to what the reader would say aloud: £84k, not £84,213.47.
- Give an empty period a gap or a zero, whichever is true, and say which.
- On a phone: fewer axis labels, the same marks, the key under the chart. The parts do this by the width of their box, so they
  also fit a narrow card on a wide screen.
