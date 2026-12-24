# Components and forms

Contents: Every component · Actions · Inputs · Choices · Navigation · Overlays · Display · Feedback ·
Complex · Forms and flows

Use the project's component first, then the native element, then an accessible library already
installed. Write your own menu, combobox or dialog last, following the WAI-ARIA patterns.
Motion for each is in `motion.md`.

## Every component

States as they apply: default, hover, focus-visible, active, selected, disabled, loading, read-only,
error, empty.

- `button` for actions, `a` for navigation, so keyboard and middle-click work.
- Focus ring 2px with 3:1 contrast, never removed, never hidden under a sticky bar.
- Target at least 24x24px with a mouse, 44x44 on touch. Extend the hit area if the icon is smaller.
- One height scale (28, 32, 40, 48) for all sizes, so a button, input and select line up in a row.
- Test with no text, one word and three lines, in its narrowest real container.
- Name variants by role (`primary`, `danger`), not by look (`blue`). Compose rather than adding flags.

## Actions

- **Button:** one primary per area, then secondary, then plain text. Label is verb plus object. While
  loading keep label and width, add a spinner, ignore repeat clicks. Side padding is about twice the
  padding above and below. A disabled button needs its reason nearby.
- **Icon button:** accessible name always; tooltip unless the icon is universal.
- **Split button:** default action plus a menu of close variants, not unrelated actions.
- **Toggle button:** state shown by fill and `aria-pressed`, not colour alone. The label does not flip.
- **Floating button (mobile):** one per screen, the main creating action, clear of the last list row.
- **Link:** inside paragraphs, differs from text by more than colour.

## Inputs

- **Text field:** label above, help below, error replaces help. Border reaches 3:1. 40px high, 44-48 on
  touch.
- **Text area:** grows with content up to a limit, then scrolls.
- **Prompt box** ("describe your business"), working part: `ask()` in `assets/pieces.js`. The example in it is a real answer, not a question. Enter
  sends, Shift + Enter makes a line, on touch screens Enter makes a line. Sent empty, it says what to write. Too long, it says by how much and cuts nothing.
  Sending twice does nothing; Escape stops. A failure keeps the words, and so does a reload. Two or three examples under it fill it and send. Show a paperclip or
  a microphone only if it works. Then the answer: it uses what people wrote and leaves a marked gap for what they did not say, never an invented fact.
  If it opens in a frame, catch the links inside, or they load your whole site into it, and show the words before web fonts arrive.
- **Search:** icon, clear button, `/` or Ctrl K in apps, recent searches, useful no-result text.
- **Number:** arrow keys, stepper buttons for small counts, the unit shown. Codes, cards and phones are
  text fields with a numeric keyboard.
- **Date:** allow typing and picking; show the format; presets for ranges ("Last 7 days"). Birth dates
  are typed, never clicked back through years.
- **One-time code:** one real input with `autocomplete="one-time-code"`.
- **File:** drop area and button, limits stated first, progress, retry and remove per file.
- **Slider:** for rough values; pair with a number field when exactness matters.
- **Rich text:** tools on selection or in one slim bar; pasted text comes in clean.

## Choices

| Options | Use |
|---|---|
| On or off, immediate | Switch |
| On or off, saved later | Checkbox |
| One of 2-5 | Radio or segmented control |
| One of 6-10 | Select |
| One of many | Combobox with search |
| Several of many | Combobox with chips, or a checklist with search |

The whole row is clickable. Parent checkboxes show the mixed state. Default to the safest common choice.

## Navigation

- **Top bar:** logo, 4-6 links, one action. On phones, do not hide the main action in the menu.
- **Sidebar:** grouped, current item clear by ground and weight, collapsible, remembers its state.
- **Tabs:** views of the same thing, not steps. On phones they scroll sideways with a cut-off hint.
- **Breadcrumb:** for three or more levels; collapse the middle.
- **Pagination:** for tables and search. "Load more" for browsing. Endless scroll only for feeds, and
  Back must restore the position.
- **Stepper:** named steps; finished ones can be revisited.
- **Command menu:** recent first, fuzzy match, shows shortcuts, also runs actions.
- **Footer:** what people scroll down for: contact, help, legal, language.

## Overlays

- **Dialog:** title states the decision, buttons repeat the verb ("Delete project", "Cancel"). Keeps
  focus inside, closes on Escape, returns focus. Warn before losing input. Never a dialog from a dialog.
- **Drawer, side panel:** details and edits beside the list; next and previous without closing.
- **Sheet:** phone version of menus and short forms; a visible close as well as swipe.
- **Menu:** grows from its trigger, flips at screen edges, arrow keys and type-ahead, 4-8 items, groups
  divided, danger last.
- **Popover:** small interactive extras. **Tooltip:** short text only, never essential; touch users
  cannot see it.

## Display

- **Card:** one object, one main link. If people compare the cards, use a table or list.
- **List row:** lead item, main text, quiet details, trailing status or action, aligned down the list.
- **Table:** see `app-parts.md`.
- **Badge, status:** short word plus a dot or icon. Few colours with fixed meanings.
- **Avatar:** image, then initials, then icon. Stack up to 4, then "+3".
- **Number block:** value, unit, period, comparison. Nothing decorative.
- **Chart:** title says the finding, values readable without hover, data also available as text.
- **Timeline, activity:** who did what, when; group repeats.
- **Media:** fixed ratio, poster, captions, visible controls.
- **Code:** copy button, language, scrolls inside its block.
- **Pricing:** differences first, total and period clear, at most one honest recommendation.

## Feedback

- **Inline message:** beside the thing it is about. First choice for errors.
- **Banner:** affects the whole page or account; one at a time.
- **Toast:** result of an action, with Undo if possible. Never the only place an error appears.
- **Progress:** real percentage if known; otherwise name the step.
- **Skeleton:** the shape of the real content, no more than one screen of it.
- **Empty state:** why it is empty, what to do, one action. Art is optional.

## Complex

- **Kanban:** count per column, short cards, each column scrolls alone, move by menu and keyboard too.
- **Calendar:** today clear, overlaps readable, "+3 more", drag to create with a form alternative.
- **Gantt, timeline:** names stay put while time scrolls, today line, dates readable at every zoom,
  dragging shows the new date live, dependencies stay faint until needed.
- **Map:** list beside it, clusters, does not trap page scrolling.
- **Chat, AI** (`chat.md`): stop button, streaming without jumps, sources, retry, edit. Say when an answer may be
  wrong, and ask before actions with consequences.
- **Editor:** autosave with visible state, history, undo everywhere, others' presence kept quiet.
- **Comments, mentions:** draft kept, names found while typing, link to the exact place.

## Forms and flows

- Ask for less. Every field needs a reason the user would accept.
- One column. Short related fields (expiry and CVV) can share a line.
- Visible label above. A placeholder is an example, never the label.
- Mark whichever is rarer, required or optional, in words. Size the field to the expected answer.
- Correct `type`, `inputmode`, `name` and `autocomplete`. Allow paste. Accept spaces and dashes.
- Check a field when the user leaves it, not while they first type. Once it shows an error, recheck on
  every key and clear it the moment it is right.
- Keep submit active. On failure keep all input, put each message by its field, connect it with
  `aria-describedby` and focus the first. Add a summary on long forms.
- Enter submits. Warn before losing unsaved work.
- Names, addresses, phones and postcodes differ by country. Do not force first and last name or a
  five-digit code on a worldwide product.

**Login and signup:** allow password managers and pasted codes, offer show-password, give a way back from
every dead end. No puzzles that test memory.

**Checkout:** guest option, full cost including delivery early, editable summary, the final button says
what happens ("Pay ₹1,499").

**Onboarding:** reach the first useful result fast. Ask later what can wait, allow skip, prefer sample
data to a tour.

**Long forms:** named steps, progress, saved drafts, a review at the end.

Never use tricks: pre-ticked consent, hidden costs, shaming decline text, or a cancel that is harder to
find than signup.
