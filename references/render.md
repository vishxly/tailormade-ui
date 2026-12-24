# Pictures with real light, drawn by code

For what no camera can take: a product that is only an idea, light, glass, a planet, a mood in one colour. **If a camera could take it, use a photograph** (`scripts/photos.mjs`). In a blind test a
farm drawn this way, with animals, trees and grass, was called a toy by all three judges and lost to pages with one good photograph. Work screens do not need it.
Worked examples, each a scene of 20 to 60 lines: `examples/showcase/scenes/` (a speaker, a bicycle wheel, a glowing gear, clay tiles, doors at night, panes of glass, a lake, the planet), and
the cloth hills in `site/source/hills.html`.

```bash
node <skill>/scripts/render.mjs scene.glsl --out hero.webp --size 2400x1500 --samples 64
```

It needs Chrome, Edge or Chromium. Simple scenes take seconds, large ones with bouncing light up to a few minutes. Render one at a time: several at once slow each other down. It measures the grain that is left and
evens it out, so 120 to 200 samples are enough where 400 were needed; when it says that the grain is much, use more. The scene file defines `vec4 shade(vec2 p, vec2 size, inout uint seed)`: linear light and alpha for one point of the picture.

## 1. Choose the picture

- **It shows the promise, not the mood.** A ring you can read a word through, for a speaker "you can see through". Panes of glass, one a day, for a calendar "clear as glass". If the sentence
  beside it could stand beside another picture, choose again.
- **One subject, large, with calm around it.** Decide where the headline goes before the camera does, and leave that part of the picture quiet and even.
- **One strong colour or one strong light.** Coral on coral. Night and a moon. White and seven tints.
- The user's real product, a real place or people: ask for photographs. A drawn stand-in must be called one.

## 2. Draw it

**A product or an object: use the studio.** `#include "studio.glsl"` brings the camera with its blur, the bouncing light, metal, gloss and glow. You write what stands there (`map`), what it is made
of (`look`) and where the light comes from (`env`): `kerbside.glsl` and `handover.glsl` are the ones to start from. `--cut` renders the subject alone, on nothing.


| Picture | How | Samples |
|---|---|---|
| Landscape in layers: hills, lake, mist | Ridges from noise, each paler with distance, a water line that mirrors them with ripples | 8 to 16 |
| Ground you look over: dunes, cloth | March a ray over a height field, low sun from the side, a soft edge light. Black holes mean the steps are too long: take a fifth | 9 to 16 |
| Product in a studio, model of a room or a building | Distance functions and path tracing: a curved wall, one large soft light at the upper left, a weaker one on the other side, up to 6 bounces | 120 to 200 |
| Glass | The same, with refraction and colour by thickness (`exp(-(1. - tint) * length)`), up to 34 bounces | 200 to 400 |
| Planet, lights, streams | Direct drawing: a bright thin core, a wide faint glow | 8 to 16 |

- **Light makes it look real, not detail.** Sun or lamp low and from the side; shadows with some of the wall's colour in them; one bright edge. Dark parts really dark.
- Round every edge a little: sharp ones look like a computer. Give one surface a fine structure (knit, weave, grain).
- **Look early.** 1200 x 750 with few samples takes two seconds. Fix the camera, then the light, then the colours, then render large. Three rounds are normal; the first is always too bright.
- Aim under 300 KB. Small lamps leave the most grain: make them larger, or add samples.

## 3. Use it

- **Layers.** Render the subject once more with `--cut`, and lay it over the headline: huge letters stand *behind* the product. Both pictures need the same size, position and
  `object-fit`. A near hill over the bottom of a window lets the window sink into the scene.
- **Variants are cheap.** The same scene in three colours, and a picker that changes the whole page. Load both layers before you swap them.
- **Text stays readable.** Check the words against the brightest place they touch, on a phone too. Move the camera or the picture, do not add a grey box.
- On a phone, crop or render an upright version (`<picture>`). `alt` says what is to be seen; decoration gets `alt=""`.
- Around it: few words, much space, large calm tiles (`clean.md`), and one thing to play with that belongs to the promise.
