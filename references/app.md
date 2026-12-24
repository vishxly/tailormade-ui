# Work screens: the one list

For dashboards, admin, queues, records, tables and tools. The person is here to work, often all day: speed, calm and no wrong decision are the beauty. Read this once, then build.
A screen people already use: `refine.md` first. Single questions later: `app-parts.md` (tables, dashboards, settings, queues, placing things into lanes or rooms, sheets to sign or print), `quiet.md` (it still looks busy).

## 1. Decide, in five lines

1. **The question** it is opened with. The title answers it in words: "One is late, two run out by Monday", not "Dashboard".
2. **The measure that decides:** days left, minutes waiting, money at risk. It is the largest thing in each row, at the left.
3. **The order:** by that measure, over everything. One thing may stand above it: a need that outranks the number, with its reason in the row ("the ward has none left"). Something due on Monday stands in the first group even if nobody knows yet what to do with it. Whether it has an owner,
   a type or a match is a word in the row, never a reason to move it away.
4. **The next step** of each row, in plain words with what it takes: "Phone Ann Lee, 07700 900411", "Compare 2 offers", "Hand over at 11:30".
5. **The idea** (`idea.md`), in one part only. Best is when it *is* the order or the state: a line of dates with Today on it, two halves that join when a case is solved. The rows stay plain.

## 2. The main screen

- One list that reads in one sweep: measure, thing, person or next step, one action. Short group headings. Urgent rows are taller; far-off ones shrink to one line each.
- Every collection they own has a visible way in with a true count: open, the other side (reports, customers), done. Search finds, it does not replace a list.
- Show the date as well as the days left. A time says what it is: "until 18:00".
- One search field that finds number, name and any word, with `/` to reach it.
- A second column only for something needed at the same time, never for what did not fit into the first.
- On the phone it opens on the list, header under 120px, worst first, the action in the row.

## 3. Calm: count what is visible, stay under it

| | At most |
|---|---|
| Filled buttons | One, plus rows that can and should be done now. The rest are outlined or plain words |
| Red | Only what is late or runs out today. Not for "in 7 days", not for warnings in every row |
| Other colours | One accent for actions and links, one quiet tint for one kind of thing |
| Text sizes | Three. Nothing people read all day under 14px |
| Weights | Two |
| The same fact or word | Once per row; an action word twice per screen, except in a queue |
| Boxes | The list and the one open thing. No box in a box, no pill behind a status: a small mark and a word |

Calm is not pale. What can be pressed has dark words and never looks switched off; the step that finishes the job is plainly the strongest; Undo is there from the start, beside the
line that will say what changed. Each thing stands on the screen once. An empty box that says nothing has happened yet is left out.

Then take five things away. The thing people came for should come forward by itself.

## 4. One record, one decision

- Facts that must be compared share one row in one table: the thing on the left, each candidate beside it. Every cell says *same*, *close* or *not mentioned* in a word with a mark; only the doubtful one is tinted.
- When a wrong decision cannot be taken back, give the exact question to ask, and what not to give away.
- Buttons name the person or thing: "Give to Dana Okonjo", never "Match L-882". After one choice the others can still be closed properly.
- Before the step that cannot be undone, ask for what the rules demand, and say why it is refused without it. Everything else happens at once, with Undo.
- Say what speaks against it: "Ann Lee may own this" stands in the window that would destroy it.
- Every fact a rule depends on stands on the thing itself, not only in its details. Things look like what they are, when that helps to recognise them at a glance.
- History: who did what, when and why, in full.

## 5. Behaviour

- **After an action** the thing stands in its new place, tinted for a moment; the message with Undo lies where no next control is. For someone who is interrupted all day a fixed line is better: the last change in
  words and an Undo beside it that stays. Undo takes back that one action, never a stored copy of everything.
- **Focus** goes where the work goes on: into the opened record, and on return to the row they came from. Wherever script sends it, it is visible, headings too: never `outline: none` on a focused heading.
- **Counts are computed from the list they open,** never kept beside it.
- **Typing:** long text gets a field that grows, no silent `maxlength` (a name of 130 letters is real), any limit is stated, a wrong date is refused in words with everything else kept. Test a five-digit year.
- **Any text people typed** may be one 80-letter word: `overflow-wrap: anywhere; min-width: 0`, also in rows, cards, search results and on the phone.
- **States:** nothing yet, no match, late, done; loading and error only where something really loads (`states.md`). What is not known is said: "place not recorded".
- Filters, tab and open record are in the address, so Back and refresh work. Escape closes one layer.
- No animation on what is done a hundred times a day.

## 6. Build and finish

- Few rows, one list: plain HTML and your own CSS are fine. For large tables, boards, calendars, Gantt, charts, command menu and side panels take the tested parts (`app-kit.md`), then make them this product's.
- Thin scrollbars: the part of that name in `assets/micro.css`.
- Run `node <skill>/scripts/app-check.mjs <page>` and repair every FAIL. A page that loads nothing gets `--states none`, or `--states empty` if it can be empty.
- Do the main job once by mouse, once by keyboard, once at 390 wide: open, decide, undo, return.
- **Look at it as if someone else had made it.** What do I see first, and is it the most urgent thing? What repeats? What would I miss if it were gone? Repair the three weakest things, look again, and stop after three rounds.
