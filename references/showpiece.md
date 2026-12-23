# Showpiece work: sites people remember

For a launch, brand or product page that should impress. Read `website.md` first; this adds to it.
For app screens, use only "Tactile controls", and sparingly.

## What the best ones do

They are restrained everywhere except in one place.

| Seen on | The idea worth learning |
|---|---|
| Huly | One light source with a cause: a beam lands on the product's edge, and its colour spills on to everything near it. The product is in the scene, not beside it |
| Resend | One dark object, barely lit. Elegant large type, huge empty space. Quiet reads as confident |
| Vercel | One plain shape, one short headline, a lot of nothing. Nothing can be removed |
| Notion | Simple page, then the real product framed on one painterly image |
| motion.so | The product's own input is the hero. Visitors start using it at once |
| GitHub | Thin structure lines and small pixel accents link the page to the product's world |
| vibrant.design picks | One ordinary control made physical: swipe, hold, press, light up |

Shared habits: large display type set tight (64-96px on a wide screen, line height .9-1.0, tracking -1%
to -6% by typeface), one idea per screen, very few colours outside the main visual, and real product UI.

Learn the idea and build your own. Do not copy their layout, artwork, text or signature effect: it looks
second-hand, and it can be a legal problem.

## Find the one signature

Ask these in order and stop at the first strong answer:

1. Can the visitor **use the product** in the hero?
2. Does the subject have its own **material, light, movement or sound**? A cutter has sparks, a bakery has
   rising dough, a bank has paper and stamps.
3. Can the product UI be **staged**: cropped, lit, in action on a real task?
4. Can **type alone** carry it, very large and well chosen?

The effect must come from the subject. If it would suit any other company, it is decoration. Glow,
glass, gradients and black grounds are allowed here when the subject explains them.

Write one sentence before coding: "The visitor remembers ___ because this product ___."

## Make light and depth believable

- One light source. Decide where it is; every highlight, shadow and tint agrees with it.
- Light affects things: tint the near edge of text, cards and buttons with its colour.
- Bright core, coloured falloff, long faint tail. A single blurred circle looks fake.
- Add fine grain (2-4%) over dark gradients to stop banding.
- Blacks are tinted and have levels. Pure black everywhere hides depth.
- Materials need three cues: base colour, a highlight that moves with the view, a contact shadow.

## Choose the cheapest way that works

| Need | Use |
|---|---|
| Glow, grain, masks, depth by layers | CSS |
| Line drawings, diagrams, isometric art | SVG |
| Sparks, trails, particles, data in motion | Canvas 2D |
| Material, liquid, light fields | One WebGL shader |
| A real object seen from all sides | 3D model, Three.js or a pre-rendered sequence |
| Film-like realism | Video made by an artist |

`assets/stage.js` runs canvas and shader scenes safely: sharp on dense screens, stopped when off screen
or hidden, one still frame under reduced motion, a CSS fallback when WebGL is missing. Use it, or
meet the same conditions in your own code.

**Be honest about limits.** Photoreal renders, characters, brand illustration and film need an artist or
supplied assets. Say so early and propose a signature that code can do well; do not fake it with a
weak blob.

## Tactile controls

Ready in `assets/showpiece.css` and `assets/stage.js`:

- **Hold to confirm:** fills while held, drains on release. Good for delete, pay, launch. Works with
  Space and Enter, and asks normally when a screen reader activates it.
- **Lit edge:** a card's border brightens near the pointer. For a few dark cards, not a whole page.
- **Line rise:** headline lines settle upwards once, readable from the first frame.

More worth building when the subject fits: swipe to pay, a dial with ticks, a switch with real travel,
code boxes that fill as one, a folder that opens, paper that tears. Each must also work by keyboard and by
simple tap, and give the same result.

## Show the product

- Build UI in HTML rather than pasting a screenshot: sharp, light, translatable, able to move.
- Show one task being done, with believable data, then rest. Loop only with a pause control.
- Crop without fear. Scale text so it is readable at the size shown.
- Tilt, perspective and floating cursors are worn out. Use them only with a reason.

## Pace the page

Loud, quiet, quiet, medium, quiet, close. One signature, at most one smaller echo. Let sections differ by
content: a full-width scene, a plain table, a single sentence, a close-up. Space after a strong moment makes
it stronger.

## Limits that protect the visitor

- Headline and main action are real HTML, visible at once, even if the scene never loads. A blank hero
  for two seconds loses people.
- No more than 150 KB of script for an effect unless the product is the 3D. No long loading screen.
- Holds 60 frames on a mid-range phone, or shows a simpler version there.
- Text over a moving scene: check contrast at its brightest moment, not the average.
- No flashing over three times a second. No hijacked scrolling, no hidden cursor, no sound by default.
- Anything moving for over 5 seconds beside content can be paused.

## Judge it

1. Cover the effect. Is the page still good? If not, fix the page first.
2. Show it for five seconds. Can someone say what is sold?
3. Swap in a competitor's name. Does the signature still fit? Then it is not yours yet.
4. Open it on a phone, with reduced motion, and with WebGL off.
