# Mobile: native apps and phone layouts

Contents: Principles · From desktop to phone · Screens that work · Forms and keyboard · Gestures · Native code · Check

- Decide the one job of each screen. A phone version is an edited version, not a squeezed one, but do
  not remove abilities people need; move them one tap away.
- Main actions within thumb reach, near the bottom. Dangerous ones away from it.
- Targets: 44pt on iOS, 48dp on Android, 8 apart.
- Inputs at least 16px on the web, or iOS zooms in. Open the matching keyboard and keep the focused
  field and the submit button above it.
- Respect safe areas. Use `dvh` rather than `vh` for full-height web screens.
- 3 to 5 top destinations: bottom tabs with labels. Deeper levels: a stack with Back. Android's back
  gesture must always do the expected thing.
- Bottom sheets for short choices, full screens for real forms.
- No hover. Swipe and long press are shortcuts only; also offer a visible control.
- Follow each platform for navigation, pickers, switches and share. Brand with colour, type and images.
- Support system text scaling: let rows grow, avoid fixed heights. Support the screen reader with roles,
  labels and a sensible order.
- Expect slow networks and interruptions: cached content first, an offline notice, saved drafts, retry.
- Ask for a permission when it is needed, after saying why.
- Long lists use `FlatList` or the platform's recycler. Haptics only for meaningful moments.

## From desktop to phone

Decide for each part what it becomes. Stacking everything is the lazy answer and makes a very long page.

| On a desktop | On a phone |
|---|---|
| Sidebar | Up to 5 places: bottom tabs. More: four tabs and "More". A hidden menu is the last choice |
| Table | A list: name and one key fact large, the second line quiet, status at the end. Tap opens the rest. No detail view to open? Then show every fact |
| Table people compare | Keep the table, freeze the first column, scroll sideways inside it |
| Side panel | A full page with Back, or a sheet that leaves the list visible behind it |
| Filter row | One "Filter" button with a count, opening a sheet with "Show 24 results"; the most used filter stays out |
| Toolbar | One main action at the bottom, the rest in a menu |
| Hover details | Show the important part always, the rest on tap |
| Kanban | One column at a time with a column switch, and "Move to" in each card's menu |
| Gantt, calendar month | A dated list or one day; the month as a small picker |
| Wide chart | Fewer labels, the latest value in words above it, touch reads the values |
| Multi-column form | One column, in steps if it is over two screens long |

## Screens that work

- **List:** large title that shrinks on scroll, search below it, rows 56-72 high, whole row tappable, pull to
  refresh as an extra to a visible one, position kept when coming back.
- **Detail:** what it is and its state first, then the main action fixed above the bottom edge, then facts in
  groups. One long scroll beats tabs for less than about four screens.
- **Home:** what needs doing now, then recent things. Not a menu of icons for the app's own sections.
- **Capture** (scan, photo, count, sign): camera or number pad fills the screen, very large targets, a sound or
  vibration for success, and a way to type it when scanning fails. Test with gloves, glare or one hand if
  that is how it is used.
- **Empty first run:** one sentence, one action, and a sample if the value is hard to imagine.

## Forms and keyboard

- The field in use sits above the keyboard with its label visible. "Next" on the keyboard goes to the next field.
- `inputmode="decimal"` for money and measures, `"numeric"` for codes, `type="tel"` and `"email"` for theirs.
- Prefer choosing to typing: recent values, scan, location, contacts, today and yesterday for dates.
- Save each step. A call may interrupt at any time.

## Gestures

- Swipe on a row: at most two actions, never the only way to reach them, and Undo for anything that removes.
- A sheet follows the finger, closes past half its height or on a flick, and scrolls its content first.
- Leave the screen edges alone: Back and Home live there.
- Feedback within 100ms of a touch, even when the answer takes longer.

## Native code

- React Native: `SafeAreaView` from `react-native-safe-area-context`, `KeyboardAvoidingView`, `Pressable` with a
  pressed style and `hitSlop`, `FlatList` with a stable `keyExtractor`, `accessibilityRole` and
  `accessibilityLabel`. Animate on the native thread (Reanimated), only position, scale and opacity.
- SwiftUI: `NavigationStack`, `List`, `.sheet` with `.presentationDetents`, system text styles so sizes follow
  the user's setting, SF Symbols.
- Jetpack Compose: `Scaffold`, `LazyColumn` with keys, `ModalBottomSheet`, window insets, text in `sp`.
- Web on a phone: `viewport-fit=cover` with `env(safe-area-inset-bottom)`, `touch-action: manipulation`,
  `overscroll-behavior: contain` inside sheets.

Use the platform's own controls first; people already know them. Check current docs before using an API.

## Check

Width guide for responsive layouts: under 600 one column, 600-839 one or two, 840 and up side panes.
Break where the content breaks rather than at device names. Prefer container queries for components.

Check 360 and 390 wide, landscape, large text, keyboard open, and a real device when possible.
