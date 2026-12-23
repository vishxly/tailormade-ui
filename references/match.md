# Match a reference

The user points at a page, a section or a screenshot and wants that interface with their own content. Success is that someone who knows the
reference says "yes, that one", and that every word, name, picture and brand on it is the user's.

This is the opposite of `idea.md`: bring no idea of your own. No extra section, no better headline size, no other layout. Wishes to improve go in the report.

## 1. Whose is it?

Ask only if you cannot tell. If nothing is said, it is someone else's.

| The reference is | Match | Colour and brand |
|---|---|---|
| The user's own site, design or screenshot, or one they have the rights to | Everything, `--own` and `--exact` | The same |
| Someone else's site, a template or a paid component | Layout, sizes, spacing, corners, shadows, rhythm, how it moves | The user's. No colours given: every light and dark stays where it is, the hue turns: `palette.mjs "#5b1a3a" --like ref/reference.json` |

**Never carried over,** whoever asks: source code, wording, logos, icons drawn for that brand, photographs, illustrations, customer names and quotes. Do not open their
scripts or style files to copy from; the measurements are enough. If they bought the component, use the code they were given and restyle that.

**Do not build it** if it would pass as that company to a visitor: its name, its login or payment page, its look and mark together. Say why, and offer the same layout in the user's own brand.

## 2. Measure

```bash
node <skill>/scripts/match.mjs measure https://example.com/page --out ref --hide ".cookie-bar"
```

It opens the page at 1440 and 390 wide and prints, from top to bottom, each text (size, line, weight, tracking, font, alignment, length), box (size, corners,
border, shadow, padding), picture, what moves, and the colours of the ground. Then look yourself:

- Open both pictures at full size. Name every part and what it is for. The output lists what is fixed on the screen: hide what is not part of the design (cookie bar, chat button, a
  gallery's toolbar) and measure again.
- **Watch it arrive.** Open `start-1440.png` and read "It arrives in steps". What comes late is an entrance, and often the best thing on the page: once three of us took a prompt box that
  draws itself up like a plan for a slow one, and "repaired" it. Film the place with `--film "x,y,width,height"` and look at every frame.
- Use it: hover, focus, type, scroll, open the menu. Note what answers, how fast, how it starts and ends.
- Say in a sentence what people would miss if it were gone. That goes in first and gets the most care. If you cannot say it, you have not looked enough.
- A longer page: `--height 6000`. Dark theme: `--scheme dark`. Slow to arrive: `--wait 8000`.

**Only a screenshot or a design file?** Take its width as the page width (half of it if it was made on a dense screen). Measure from the picture: one known text gives the scale.
Colours come from the picture. What it does not show (phone, hover, dark) you decide in its spirit, and say so.

## 3. Collect the user's content

List what the reference needs: name, headline, sentence, button labels, links, pictures. Use what the user gave, ask once for what only they know, and mark the rest clearly as
a placeholder. Then the parts that need care:

- **A row of customers, numbers or quotes:** only the user's real ones. None yet? Put something true in the same place and shape (what it works with, where they are, opening hours) or leave the row out.
- **Longer or shorter words:** keep the type size and the box; let the number of lines change. A headline twice as long needs shorter words, not smaller type: suggest some.
- **Pictures:** the same place, shape and weight on the page. Theirs is dark and quiet, so is yours.

## 4. Build

Your own markup, in this order, checking each before the next: the ground, the column and its edges, the type, the boxes, the small parts, the movement.
**The ground first, by numbers:** it is most of what people see. `--like` prints it as a gradient in the user's hue; bend it with one or two wide radial gradients where the left, middle and right
differ, until compare says 3 of 255 or less.
Working code may save time: `.c-field` for a field of colour, `ask()` for a prompt box, `draft()` for one that draws itself up first, `marquee`, `.p-trace` for light round an edge (`pieces.md`), `clean.css` for buttons.

Take the numbers as measured, then round to whole pixels. One wrong height at the top moves everything below it, so fix from the top down.

## 5. Compare

```bash
node <skill>/scripts/match.mjs compare ref index.html --out compare          # add --exact if it is the user's own
```

It names each difference ("Text 56px at y 203: tracking 0em, reference -0.03em"), compares the grounds, and draws theirs, yours and the difference side by side. A row of logos, other words and
a longer headline are not held against you. **Every line left should be a choice you can name:** the user's content, a repair. Never add an empty element for the score. Then stop reading
the number and look at `side-1440.png` and `side-390.png`: the ground, the light, the small marks, the space around things. What still
differs should differ on purpose.

A picture as the reference gets no number, only the side by side. Judge it at full size, half by half.

## 6. Repair what the original gets wrong

A match is not a reason to pass on its faults. Pale text, targets too small for a thumb, no visible focus, a phone layout that cuts things off, movement that ignores
reduced motion: put them right with the smallest visible change, and list them. Every control you show works; if the user asked for one section and its links lead to pages that do not exist yet, a small "this page comes later" is honest, a dead link is not. Then `app-check.mjs` as for any page.

## 7. Report

Four lines: the match at both widths, what differs on purpose (content, colour, brand), what you repaired, and what the user still has to supply. If the reference was someone
else's, one sentence: it follows their layout closely, so it should carry the user's own brand before it goes public.

## Light and dark

Many sites look the same in both settings; then so does the match, and say so. If the site has its own switch, `--scheme dark` may not move it: open the page, press the switch, and
measure what you see.
