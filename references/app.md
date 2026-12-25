# Work screens: the one list

For dashboards, admin, queues, records, tables and tools. The person is here to work, often all day: speed, calm and no wrong decision are the beauty. Read this once, then build.
A screen people already use: `refine.md` first. Single questions later: `app-parts.md` (tables, dashboards, settings, queues, placing things into lanes or rooms, sheets to sign or print).

## 1. Decide, in five lines

1. **The question** it is opened with. The title answers it in words: "One is late, two run out by Monday", not "Dashboard".
2. **The measure that decides:** days left, minutes waiting, money at risk. It is the largest thing in each row, at the left.
3. **The order:** by that measure, over everything. One thing may stand above it: a need that outranks the number, with its reason in the row ("the ward has none left"). Something due on Monday stands in the first group even if nobody knows yet what to do with it. Whether it has an owner,
   a type or a match is a word in the row, never a reason to move it away.
4. **The next step** of each row, in plain words with what it takes: "Phone Ann Lee, 07700 900411", "Compare 2 offers", "Hand over at 11:30".
5. **The idea** (`idea.md`), in one part only. Best is when it *is* the order or the state: a line of dates with Today on it, two halves that join when a case is solved. The rows stay plain.

## 2. Build it your way, then look for these

You decide how it looks: a standard blue office table is a weak answer too. But whoever makes them, work screens lose their marks in the same places. This is what outsiders wrote about forty of them, most frequent first:

1. **The urgent thing is not where the eye lands.** It stands fourth, below the fold or in a side list; or the row due at 11:30 today is labelled "20 days". The heading says the date and the time, not what is wrong today.
2. **What can be done does not look like it.** Rows with only a faint arrow, the step of the day as a pale outline that looks switched off, a command in bold that is no button. Or the opposite: two solid buttons inviting a decision while two answers are missing.
3. **The grid slips.** Columns stand elsewhere in the next group, one row has two buttons stacked and is taller, headings start 24px further in, the page ends 64px from the right and begins 24px from the left.
4. **Everything shouts, or nothing does.** A yellow slab over 40% of a screen used for eight hours; bold in four places of every row; or grey 13px text on white for people who read it all day. Red is for what is late or
   runs out today, the largest type for the number the day turns on.
5. **Holes and long scrolls.** An empty right third, a detail view that ends half way down, tall rows with one line in them. Far-off things can shrink to one line each.
6. **Signs without a word.** An arrow, a torn edge, a dot: understood by who drew them. A picture that looks like a slider but is none.
7. **Things to compare stand in separate boxes.** One table, one row for each fact, the candidates side by side, only the doubtful cell tinted.
8. **On the phone** the header takes 200px, names are 10px or broken in the middle, buttons are 28px high, and "Delete" lies beside the button used most. The list comes first, worst on top, with its action in the row.
9. **No way in** to the other lists they own (closed cases, customers), or a search instead of one. Every collection has a visible entrance with a true count.
10. **It could be any office.** Things may look like what they are when that helps to recognise them at a glance: a shelf, a tag, a line of dates with Today on it.

Calm is still the goal, `quiet.md` helps if it looks busy: one strongest button, no box in a box, each fact once in a row, no pill where a mark and a word do.

## 3. One record, one decision

- When things are compared, every cell says *same*, *close* or *not mentioned* in a word with a mark.
- When a wrong decision cannot be taken back, give the exact question to ask, and what not to give away.
- Buttons name the person or thing: "Give to Dana Okonjo", never "Match L-882". After one choice the others can still be closed properly.
- Before the step that cannot be undone, ask for what the rules demand, and say why it is refused without it. Everything else happens at once, with Undo.
- Say what speaks against it: "Ann Lee may own this" stands in the window that would destroy it.
- Every fact a rule depends on stands on the thing itself, not only in its details.
- History: who did what, when and why, in full.

## 4. Behaviour

- **After an action** the thing stands in its new place, tinted for a moment; the message with Undo lies where no next control is. For someone who is interrupted all day a fixed line is better: the last change in
  words and an Undo beside it that stays. Undo takes back that one action, never a stored copy of everything.
- **Focus** goes where the work goes on: into the opened record, and on return to the row they came from. Wherever script sends it, it is visible, headings too: never `outline: none` on a focused heading.
- **Counts are computed from the list they open,** never kept beside it.
- **Typing:** long text gets a field that grows, no silent `maxlength` (a name of 130 letters is real), any limit is stated, a wrong date is refused in words with everything else kept. Test a five-digit year.
- **Any text people typed** may be one 80-letter word: `overflow-wrap: anywhere; min-width: 0`, also in rows, cards, search results and on the phone.
- **States:** nothing yet, no match, late, done; loading and error only where something really loads (`states.md`). What is not known is said: "place not recorded".
- Filters, tab and open record are in the address, so Back and refresh work. Escape closes one layer.
- No animation on what is done a hundred times a day.

## 5. Build and finish

- Few rows, one list: plain HTML and your own CSS are fine. For large tables, boards, calendars, Gantt, charts, command menu and side panels take the tested parts (`app-kit.md`), then make them this product's.
- Thin scrollbars: the part of that name in `assets/micro.css`.
- Run `node <skill>/scripts/app-check.mjs <page>` and repair every FAIL. A page that loads nothing gets `--states none`, or `--states empty` if it can be empty. Then its `craft` lines: a ruler found them, and people see them. Repair each, or know why not.
- Do the main job once by mouse, once by keyboard, once at 390 wide: open, decide, undo, return. Then use it wrongly: the list in `refine.md`, section 2.
- **Go through the ten points of section 2 with the pictures in front of you,** desktop and phone, as if someone else had made them. Repair the weakest three, look again. If it has to be the best you can do, let others look: `studio.md`, "Repair rounds".
