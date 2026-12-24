# More about work screens: open for one question

`app.md` is the list to build from. This file answers single questions; read only the part you need.

Contents: Frame · Queues · Placing things · Sheets to sign or print · Text that must fit · Dashboards · Tables · States · Settings · Expert speed

## Frame

- Content is the brightest thing; navigation recedes once the user has arrived.
- When it works, do the take-away pass in `quiet.md`. It wins over anything here that adds a button, a colour or a box.
- Page header: title, a little context, one primary action. Everything else is secondary or in a menu. On a screen people open with one question,
  **the answer is the title**: "November kept £1,600", "Kiln 2 is free until 06:00", not "Finance" and "Calendar". Judges named this first, every time.
- One screen has one rule for time. An entry covers all the hours it lasts in every view of it; a session until 20:00 never sits only under "Morning".
- A time beside a block says what it is: "free from 21:00", never "from 21:00".
- Keep the same action in the same place on every screen.
- Put filters, tab, sort and page in the URL so refresh, Back and sharing work.
- View or edit a record in a side panel when the list still matters. Use a full page for long work and
  a dialog only for a short decision.

## Queues: screens people work from

Front desk, dispatch, kitchen, support queue, ward, warehouse: things arrive, wait and get dealt with. These need
more than a good table.

- **Find the measure that decides.** Minutes waiting, days late, stock left. Make it the largest thing in each row,
  before the name. People should be able to read it from two metres away.
- **Give it levels, and set the limits.** Two or three steps that differ in *strength*, not only in hue: pale, solid, solid and
  dark. A long wait printed in the same size and weight as a short one is not a signal.
- **Same thing, same mark, everywhere.** The colour and number in the queue repeat on the plan, the record and the phone.
- **Fill a button only when it can and should happen now**, and say why in the row: "Room 2 is free". Every other
  row keeps the same action in a quiet style. Seven filled buttons are no advice at all.
- **Order and emphasis agree.** The row that most needs action is at the top and has the filled button. Say the rule in
  the heading: "Broken promises first, then the largest". Sorting by one column alone rarely gives the right order.
- **Daily jobs are visible, in a queue.** If people do two things to every row that arrives, both have a button in the row, on the phone
  too. "⋯" is for the rare rest. In a conversation, an inbox or a plain list it is the other way round: people read there, so
  the tools wait until a row is pointed at or focused.
- **Say what would solve it.** Beside the problem, name the row that fixes it: "Corner House alone would cover it".
- **Say what happens if nobody acts,** beside what happens if they act now, in the unit they are paid for: "120 loaves short by noon", "Ready at 11:10, van at 11:30". A trend is a fact; this is a reason to stand up.
- **After it is reported,** the next step takes the place of the button ("It is put right"), and the chart marks when.
- **Queue beside plan.** What to do next on one side, the whole day, floor or board on the other. If width runs out, the queue stays.
- **Show the time now** if the work runs by the clock, and mark it on the plan.
- **After an action,** the item appears in its new place, in view and tinted for a few seconds; a message near the
  action says what happened, with Undo.
- **The phone opens on the queue,** with the worst waits on the first screen, not behind a tab.
- **Enough to decide without opening:** the reason belongs in the row, in full.

## Placing things: lanes, rooms, slots, shifts

- Draw the places to scale, and what is still free as the largest figure of each. Full and overfull must look different in shape, not only in colour.
- A chosen thing shows *before the click* where it fits and what stays free there; the other places say why not, in words: "0.2 m too long", "no paint beside food".
- Name the one change that would make room.
- Refuse a move that breaks a rule. Accept a true measurement that breaks one, mark it, and list it under what must be settled.
- What stops the end result stands in one list with the repair beside each line. The same list answers when someone tries to finish too early.
- Moving works by drag, by buttons on the chosen thing, and by keyboard.

## Sheets to sign or print

- The reader is another person: lead with what they must know, then the facts by place, then who signed when.
- Any later change breaks the signature: say so on both screens, keep the old sheet but mark it as no longer valid.
- Paper is about 700px wide, so a phone layout can slip in: write `@media screen and (max-width: …)`. No fixed bars, no grounds that carry meaning, page breaks between groups.

## Text that must fit

Choose the content for the smallest box, not the design for the longest text.

- Take the shortest slot (a 15-minute block, a narrow card) and decide what one or two lines can hold *in full*.
- Remove whole facts rather than cutting all of them. "Rolo, 11:45" beats "Rolo Thack… 11:45 Boost…".
- Names, times, phone numbers, amounts and statuses are never cut. Notes and addresses may be, with the full text a step away.
- When a panel opens and things get narrower, drop the second line instead of squeezing it.
- Leave at least 4px between the last line and the edge of its box.

## Dashboards

Write the questions this dashboard answers before drawing. No question, no widget.

- Decide: *monitoring* (status at a glance, few numbers) or *exploring* (filter and drill down).
- Most important at the top left, with the most space. Then trends, then breakdowns, then detail.
- Problems and work due usually deserve the top spot over totals.
- A number needs a comparison: target, last period or limit. State the period. Make clear whether up is
  good; rising costs are not green.
- A row of four identical stat cards is a habit. Size by importance, or use one compact summary line.
- Every figure should lead to the list behind it.

Charts (which one for which question, and working parts: `charts.md`): line for change over time, bars for comparing (from zero, sorted), a single number when that
is the answer, a table when exact values matter. Avoid pies beyond about four slices, 3D and dual axes.
Label lines directly when there is room. Same colour for the same thing on every chart. A drawn chart (blocks, tape,
shelves) is still a chart: one scale, every piece labelled or listed below, no piece split in two, and one meaning per
mark, so a bar that shows days late never shows money paid somewhere else.

## Tables

- First column: a name people recognise, not an ID. Order columns by importance.
- Default sort follows the task: soonest due, most urgent or newest. Show which column is sorted.
- Text left, numbers right with equal decimals and tabular figures. Headers align with their column.
- Row height: 32px dense, 40px normal, 48px or more for touch or two lines. Offer a density choice only
  for heavy use.
- Sticky header when it scrolls; freeze the first column when it is wide. Scroll sideways inside the
  table, never the page.
- Light row lines or stripes, not both, and no full grid of borders. Highlight the hovered row.
- Row actions: on hover and focus, unless the table is a queue. More than two: a menu. On touch they are always reachable, never hover-only.
- Selecting rows shows a bulk bar with the count. "Select all" must say whether it means this page or
  every result.
- Show active filters, with one click to clear. Say when columns are hidden.
- Truncate with a way to read the full text. Virtualise or paginate long lists.
- On phones, keep the two or three key fields per row and open the rest on tap.

## States

- **Keep a main heading.** A state that fills the page replaces its `h1` too; put the page's name back.
- **Keep the frame.** Header, navigation, search and columns stay in every state; only the content area changes. The
  message is large enough to belong there (18-20px heading), sits where the content would be, and uses the product's
  own idea if it has one. A blank page with three small lines looks broken.
- **Loading:** skeleton in the final shape. Skip it for waits under about 300ms so it does not flash.
  Keep old data visible while refreshing.
- **Empty:** tell apart "nothing yet" (explain, offer the create action), "no match" (offer clear
  filters, and check that the button really brings the rows back), "all done" and "no access". Never show "No results" while still loading.
- **Error:** say what failed, keep the user's input, offer retry. One failed widget must not take down
  the page.
- **Saving:** update at once where safe, undo on failure. Prefer Undo to "Are you sure?" for small
  things; confirm by name for what cannot be undone.

## Settings and permissions

Group by what people look for, not by the database. Say what each setting affects. Either autosave
with a visible "Saved", or use a Save button; not both on one page. Hide what a role can never use;
disable with a reason what they could get.

## Expert speed

Keyboard shortcuts for frequent actions, a command menu in large apps, remembered filters and widths,
focus returned to where it was. No animation on these.
