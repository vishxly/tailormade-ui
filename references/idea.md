# Find the idea, then commit to it

Read this for any new look: a website, a landing page or an app with no design yet. Skip it when an existing
product already has a look.

People remember a screen for one idea carried all the way through. Good spacing and safe colours only make it
correct. Work through these steps in your head or in a few lines; they take minutes and decide most of the result.

## 1. List what is really there

Write ten *things* from the subject's own world: objects, materials, printed matter, tools, signs, instruments,
clothing, containers, marks people make by hand. Things you could photograph or pick up, not feelings and not
symbols. "Trust", "growth", "waves" and "connection" are not things. The label on the crate is.

## 2. Ask what each could carry

A good idea does a job. For the best three, ask which of these it could hold:

- the one number or fact people come for
- the main action
- the order of the page or the shape of the list
- the state of something: new, late, full, done

If it can only sit in a corner and look nice, drop it.

| Subject | Thing | What it carries |
|---|---|---|
| Tool hire | Brass tally board: a tag on its hook, or an empty hook | What is in and what is out |
| Choir | Hymn board with slide-in numbers | The programme and tonight's time |
| Seed shop | The back of a seed packet | When to sow, plant and pick, as the filter |
| Bus depot | Destination blind | The next departure, large |
| Tailor | Chalk marks and a tape on cloth | The measuring form |
| Archive | Typed index cards with a coloured tab | Search results and their type |
| School kitchen | Tray with compartments | Meals counted by group |

## 3. Choose

Prefer the one that carries a real fact, brings its own colour, lettering and shape, and would be wrong for a
competitor. Set aside the first idea that came: it came first because it comes to everyone. If the brief gives a
style, a brand or a material, that is the idea; do not replace it.

## 4. Write the rule

Three lines, kept in view while you build:

1. The idea, in plain words: "Every tool is a brass tag; an empty hook means it is out."
2. What it decides: ground, one or two strong colours, lettering, the shape of the main object, how it moves.
3. Where it stops: what stays plain. Fields, menus, long text and tables keep their normal form.

## 5. Commit

**Website:** the idea makes the first screen, the main object and at least three more moments further down, the
button, the confirmation and the icon. Draw one thing very well rather than five half well. If the page would
still work with the idea removed, it is decoration; go further or choose again.

**App:** the idea makes one part, the one people look at all day, plus the header and the empty state. That part
is loud. Everything around it is quiet, so the loud part works.

**Any screen with states:** redraw the idea for empty and error so it stays true. A finished wall above "nothing here yet"
is a contradiction; an unbuilt one is a joke that works.

**On a phone** the idea keeps its words and numbers. If the labels do not fit, change its shape, do not drop them.

**Drawing in code.** Few shapes, one light direction, one line weight, three to five flat colours, real proportions.
Texture (thread, grain, print, chalk) turns simple shapes into a material: `relief()` and `grain()` in `assets/relief.js` do it with tested
filters. Keep it to about a third of the first screen and off small text; beside dense numbers it tires the eye. In dark mode the material gets darker
too, or it becomes the brightest thing on the page. Avoid detailed faces and hands. If a shape looks wrong, make it simpler,
not more detailed. Look at it large and at phone size.

**Four worked examples,** to see how far to go. Do not reuse their ideas: they belong to a builder, a care home, a
developer service and a pottery studio.

- `examples/money-owed/` (app): payments are bricks laid up to a line at Friday's wages. The wall and the days-late plates
  are loud; the list, form and panel are plain. The same mark means the same thing in all three.
- `examples/rota-website/` (website): every name is a sewn name tape. It makes the working rota, the price label, the notes
  and the trial form, and an empty shift is an unsewn outline.
- `examples/pottery-studio/` (app, three screens): light slip on dark clay marks what is used, pounds or kiln hours, and bare clay is what is left.
  The same trail is the month's money, the week's kilns and the charts inside the assistant's answers. On a phone it changes shape, not size.
- `examples/webhook-website/` (website): a retry schedule is a slide rule with a glass cursor. It opens the page large, then
  works as a row per endpoint, the record of one event, the pause and the price slider.

## 6. Test it

- Cover the name. Can someone say what this is for?
- Shrink it to a quarter. Is one thing still clearly first, and does it matter to the user?
- Swap in a competitor's name. If it still fits, go back to step 2.
- Say the idea in one sentence to the user when you deliver. If that needs explaining, it is too clever.
