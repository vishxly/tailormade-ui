# Foundations: tokens for a new look

Define these once as variables, then use only them.

Contents: Colour · Dark mode · Type · Space and shape · Density · Depth

## Colour

- Build neutrals first; they cover about 90% of the screen. Tint them slightly towards the brand hue
  so greys and accent feel related. Use OKLCH where supported: equal lightness steps look equal.
- Roles, not raw colours: `bg`, `surface`, `raised`, `border`, `text`, `text-muted`, `accent`,
  `on-accent`, `success`, `warning`, `danger`, `focus`.
- One accent for most products. Take it from the subject: the material, place, tool or logo.
- Contrast: 4.5:1 for text, 3:1 for large text (24px, or 19px bold), input borders, icons and focus rings.
  Muted text and placeholders fail most often.
- On a coloured background, muted text should be a tint of that colour, not grey.

```css
:root {
  --bg: oklch(98.5% .004 150); --surface: oklch(100% 0 0); --border: oklch(90% .008 150);
  --text: oklch(22% .015 150); --text-muted: oklch(48% .015 150);
  --accent: oklch(45% .11 155); --on-accent: oklch(99% 0 0);
}
```
This shows the structure. Choose your own hue; copying these numbers makes every project the same.

**Make a full set in one step.** `node <skill>/scripts/palette.mjs "#b4532a"` (a brand colour, or a hue from 0 to
360) prints every role for light and dark, in the names `app.css` uses, with the contrast already worked out.
`--tint 0` keeps greys neutral, `--tint 3` colours them strongly. Then judge it by eye and change what looks wrong.

**Where the colour comes from.** Ask what the product touches: a material (copper, slate, kraft paper), a place
(harbour, workshop, night shift), a tool (safety orange, blueprint blue), the logo. Take the hue from there
and note why in one line. "Trust, so blue" fits every company, so it says nothing about this one.

**How much of it**

| Amount | Looks like | Suits |
|---|---|---|
| Accent on actions and selection only | Quiet tool | Apps used all day |
| Accent plus one tinted ground | Friendly, still calm | Small business apps, SaaS sites |
| One full-strength band or first screen | Confident, memorable | Brand, local, event and product pages |
| Colour everywhere | Loud | Campaigns, children, games |

**Status and accent must not look alike.** With a red, orange or green brand, let buttons use the text colour,
or give status an icon and a word. The palette script warns about this.

**Chart colours:** the accent for the main series and greys for the rest beats a rainbow. When every series
matters, use up to six hues that also differ in lightness, so they hold up in grey and for colour-blind readers.

## Dark mode

Not an inversion. Use dark grey rather than pure black, make higher surfaces lighter instead of adding
shadow, lower the accent's saturation a little, soften text to about 90% white. Set `color-scheme`.
Recheck contrast; it does not carry over.

- Three to four grounds, each about 4 points lighter in OKLCH: page 17%, surface 20.5%, raised 24.5%, selected 27%.
- Borders: a light line at 8-12% opacity, or 32% lightness. Shadows barely show, so lightness has to say what floats.
- The accent gets lighter (72-80%) and its label usually turns dark. White on a light accent is the usual fault.
- Photographs and white logos need a softer edge or a small plate. Check scrollbars, autofill and chart lines.
- One declaration for both: `--bg: light-dark(#f6f5f2, #161412)` with `color-scheme: light dark`.

## Type

- One family is enough for apps. Brand sites gain from a distinct display face with a quiet body face.
  Choose for the subject and check it has the needed languages, weights and licence.
- Apps: 14-16px, few sizes, hierarchy from weight and colour. 12-13px only for units, counts and times beside a larger word.
- Websites: 16-18px body, clear jumps, fluid headings such as `clamp(2.25rem, 5vw, 4.5rem)`.
- Line height: about 1.5 for body, 1.05-1.2 for large headings. Slightly negative tracking on large
  headings only. Reading width 60-75 characters.
- `font-variant-numeric: tabular-nums` wherever numbers are compared or change.
- `text-wrap: balance` for headings. Use real quotes and the single `…` character.

**Choosing a family.** Decide the character first, then look for a face, then test it with this product's own
words, its numbers and its longest name.

| Character | Look for | Examples with open licences |
|---|---|---|
| Precise, technical | Even widths, open numbers, slashed zero | IBM Plex Sans, Geist, JetBrains Mono for data |
| Warm, everyday | Round joins, tall small letters | Hanken Grotesk, Figtree, Nunito Sans |
| Industrial, direct | Narrow, heavy, short descenders | Barlow Condensed, Archivo, Oswald |
| Editorial, considered | Contrast between thick and thin | Newsreader, Fraunces, Source Serif 4 |
| Institutional, clear | Wide language support, plain shapes | Source Sans 3, Noto Sans, Public Sans |
| Characterful display | One odd letter you remember | Bricolage Grotesque, Familjen Grotesk, Syne |

The examples are starting points, not a list to rotate through. Pair by difference: a face with character for
headings and a quiet one for reading, or one family in two widths. Two similar sans-serifs look like a mistake.

**Sizes that work together**

| | Small | Body | Lead | h3 | h2 | h1 |
|---|---|---|---|---|---|---|
| Dense app | 12-13 | 14 | 14 | 14 bold | 15-16 | 18-20 |
| Normal app | 12-13 | 14 | 15-16 | 15-16 | 18 | 20-24 |
| Website | 14 | 16-18 | 20-22 | 22-24 | 32-44 | 48-96 |

In an app, two neighbouring sizes differ little, so let weight (400, 500, 600) and tone do the work. On a
website do the opposite: make the jump from body to headline at least three times.

**Loading:** two files at most, `font-display: swap`, and a fallback of similar width with `size-adjust`, so
nothing jumps when the font arrives. A live product hosts its own font files: a link to
Google Fonts tells Google about every visitor, which can break privacy rules in Europe. `node <skill>/scripts/fonts.mjs <folder>` downloads them with their licences and changes the links.
A stand-in fits one width only: a heading set with `font-stretch` or `wdth` needs its own, with its own `size-adjust` (`scripts/font-fallback.mjs`).

## Space and shape

- Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96. Space inside a group is smaller than space between groups;
  this is what makes groups readable without boxes.
- Start roomy and tighten. For dense apps, tighten rows, not the space between sections.
- One radius family. Inner radius = outer radius minus padding, so nested corners run parallel.
- Align to shared edges. Nudge 1px when the eye disagrees with the maths, as with icons in buttons.

## Density

Decide once per product, from how often and on what it is used.

| | Row | Control | Card padding | Gap between groups |
|---|---|---|---|---|
| Dense: all day, large screen | 32 | 28-32 | 12 | 20-24 |
| Normal | 40 | 36-40 | 16 | 24-32 |
| Touch, occasional | 48-56 | 44-48 | 16-20 | 32 |

Density comes from tight rows with clear groups. Tightening everything equally only makes it crowded.

## Depth

Pick one main method: borders, or surface steps, or shadows. Shadows suit things that float (menus,
dialogs, dragged items). A good one has two layers: tight and dark, wide and faint.

Motion is in `motion.md`.
