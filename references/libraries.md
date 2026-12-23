# Component libraries: choose, then make them yours

In an existing project use what is installed. For a new React project, a proven library beats hand-made
menus, dialogs and toasts: focus, keyboard, touch and screen readers are already solved.

Versions, commands and licences change. Read the library's current docs before installing or writing its
API, and ask the user before adding a dependency.

## Which one

| Need | Good choice | Notes |
|---|---|---|
| Complete, clean base you own | shadcn/ui | Copies source into your project; Tailwind; built on Radix or React Aria. MIT |
| Behaviour only, your own look | Radix Primitives or React Aria | React Aria is strongest for dates, locales and touch. MIT, Apache 2.0 |
| Very broad set with marketing and app pages | Untitled UI React | Tailwind and React Aria. Open-source part is MIT; some content is paid |
| Toasts | Sonner | Stacking, swipe, promise states, few settings. MIT |
| Layout, exit, gesture and spring animation | Motion (motion.dev) | Only if CSS cannot do it. MIT |
| Animated pieces for brand pages | Aceternity UI, Magic UI, React Bits | Two or three per page. See licence note, and `pieces.md` for our own |
| Command menu, bottom sheet, carousel, charts, tables | The one shadcn/ui wraps | Keeps one style and one way of working |

Not React? Start with native `<dialog>`, `popover`, `<details>` and `<select>`, then the accessible library
of that framework.

**Licence note.** Aceternity UI may be used in sites you build, but its source, changed or not, may not be passed on or sold in a
template or kit (licence page read December 2026). React Bits uses MIT plus Commons Clause: fine inside a site or product, but the
components may not be sold or redistributed, even as a port. Keep them out of anything you publish as a
kit, template or skill. Paid sets have their own terms. Keep copyright notices with copied code.

## Never mix two bases

One library for controls. Two dialog systems fight over focus and layers, and look different. An animated
piece from elsewhere may sit in a marketing section, restyled with your tokens.

## Remove the template look

A default install is recognised at once. Change these first, in the theme rather than per component:

1. **Type:** the family, the size steps, the weight of labels and buttons.
2. **Neutral and accent:** tint the greys; choose the accent from the subject.
3. **Radius:** one decision, carried to inner corners.
4. **Control height and padding:** 32 for dense tools, 40 for general, 44-48 for touch.
5. **Depth:** choose borders or shadow, then delete the other.
6. **Icons:** stroke and size to match the new type.
7. **Motion:** one set of times and curves.

Then give one or two often-used parts their own character, such as the primary button, the selected row or
the empty state. Leave the rest quiet.

## What makes those libraries feel clean

- Few colours; hierarchy from weight and tone of grey.
- Every control on the same height scale, so any row lines up.
- Borders barely visible, focus very visible.
- Small type (13-14px) with generous space around it.
- Same gap rules everywhere: icon to text 8, control to control 8 or 12, group to group 24.
- Each component does one job and is combined, not configured.

## Building your own set

Order: tokens, then button, input, field with error, select, checkbox, switch, dialog, menu, tooltip, toast,
tabs, table, empty state. Put every variant and state on one page, light and dark, and view it together;
inconsistencies show at once. Do not build a component before a second screen needs it.
