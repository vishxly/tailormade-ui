# Quiet: the take-away pass

For every work screen: inbox, list, record, comments, settings, dashboard. Everything on it can be right and it still
looks like a mess, because each part was added for a good reason and nobody took anything out. Clean is what is
left after that. Do this pass once the screen works, before the detail pass.

It does not make a screen empty or anonymous. The character sits in the typeface, the spacing and one strong part
(`idea.md`), never in a decoration repeated on every row.

## 1. Count, and stay under the limit

Take a screenshot and count what is visible without touching anything.

| On one screen | Limit |
|---|---|
| Filled buttons | 1. In a work queue, only the rows that can be done now |
| Controls with a border or a ground of their own | The search field, the writing field, the filled button; in a work queue also the one button of each row. All other actions are plain words or icons that get a ground on hover. A field that has only a ground needs its icon and words at 4.5:1, or a line at 3:1 |
| Marks for what is chosen | 1 kind: a darker word in filters and tabs, a ground in lists. Not a pill, a line and a colour together |
| Colours besides grey | 1 for links, mentions and "new", plus those that report a status. Nothing else |
| Text sizes | 3: title, text, small. Two neighbours that differ by 1px are one size |
| Weights | 2: normal and medium (500 to 600). In a list, the heavier one means unread |
| The same action word | Twice. "Reply" under eight messages is eight times noise |
| Places that say the same fact | 1. A count in the tab, the heading and a badge is two too many |
| Lines between things | Those that space cannot replace |

Over the limit: remove, fold, or show on demand, in that order.

## 2. What stays, and what waits

Ask of each control: *would people miss it if it only appeared when they point at the thing?*

- **Stays:** what they came to do, what is waiting for them, and anything in a queue where the button is the advice (`app.md`).
- **Shows on hover and on focus:** reply, resolve, edit, copy, link. One small floating bar at the top right of the row, icons with
  names, over the edge so that no text moves. `.u-row` and `.u-tools` in `assets/micro.css`. On touch there is no hover: one "⋯", or the
  one action that matters. By keyboard they are reached in order and show themselves.
- **Folds into one small menu that shows the present choice:** options most people leave alone. "Comment ⌄" instead of four
  buttons in a row; inside, each option has one short line on what it does.
- **Folds into its first item:** a pile of waiting things. Show the most urgent one in full, the edges of the next two behind it, and "3 more".
- **Goes:** a heading over things that explain themselves ("3 still open, 1 waiting for you" above those three), "Hide", an icon beside
  its own word, a coloured square nobody searches by, a border round a group that space already holds.

## 3. Colour is news

- A colour per project, person or team looks lively and says nothing. Use it only if people really find things by it, as in a calendar.
- Pictures of people: one grey circle with initials, until there are real photographs.
- **Status is a small mark and a word in the same colour:** a ring for open, a filled circle with a tick for settled. No coloured
  pill behind it; a pill is a button's shape. The word is always there, so colour is never alone.
- **Unread is one 6px dot in the margin,** left of the text edge, and a darker name. A number only if people act on the number.

## 4. One edge for the eye

- In a list or a conversation all names and texts start at the same x. Dots, avatars and marks hang left of that line; times end on one right edge.
- An answer is set in under what it answers with a thin line on its left, without another picture.
- Several messages by one person within minutes: name once, then only the time.
- Name first, then time and place on the same line, small and grey. The text below, in full. Status stands at the end of that line if it always fits, or under the text; one
  place for all, never sometimes here and sometimes there.
- What people say first is a column of its own: job numbers, times or codes in front of names line up, and no name breaks into two lines.
- Lines of reading text end at about 70 characters, also when the panel is wider.

## 5. Scrollbars

Windows and many mice draw a grey bar 15 to 17px wide with arrows, beside every list. You will not see it on a Mac, on a phone or
in most automatic screenshots. The scrollbar part of `assets/micro.css` makes it a thin rounded bar with no track; use them in every
project. Only two things on a screen scroll at the most, and nothing scrolls inside something that scrolls.

## 6. When it gets narrow

Take away before squeezing: first the words of the top right actions go into "⋯", then the second line of each row, then the list
becomes a screen of its own. A title that breaks because two buttons stand beside it means the buttons were in the wrong place.
Judge the width of the *part*, not of the window (`container-type: inline-size`): a panel in a 1440 window can be 700 wide.

## 7. The pass

1. Screenshot with real content, at the size people use and at the narrowest.
2. Write down every visible thing, one line each. Beside it: *remove, fold, on demand, quieter,* or *stays because…*
3. Do it. On a first version at least five things go. If none do, you are defending your own work.
4. Look again beside the old picture. The thing people came for should now come forward by itself, without being made larger.
5. Run the check. It asks about wide scrollbars, words printed on every row and too many colours.
6. Use it by keyboard and by touch. Nothing that was hidden may be out of reach.
