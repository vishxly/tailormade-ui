// Shapes and words that look like a material: clay, icing, wax, stitched felt, stamped metal. SVG filters, no pictures, no dependencies.
//   relief('slip', { wobble: 9, depth: 2.6 })      then in CSS: .bar { filter: url(#slip); }
//   el.style.backgroundImage = grain({ dark: '#2a0f08', light: '#fbd9a8' })      over a plain background-color
// Two traps this avoids: a displaced edge comes out jagged unless it is blurred and then sharpened again, and noise stretched one way looks like wood.
// Limits: large shapes, and words of 27px or more with wobble under 2. Never on body text. Move the parent, not the filtered element: a moving filter is
// redrawn on every frame. Under a dozen or so on screen. Keep the shape's plain colour good enough to stand alone, for print and forced colours.
const attr = o =>
  Object.entries(o)
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');
const rgb = c => {
  const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  x.fillStyle = c;
  x.fillRect(0, 0, 1, 1);
  return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => (v / 255).toFixed(3));
};

// relief(id, options): wobble = how uneven the edge is, depth = how raised (0 is flat), shine 0-1, shadow 0-1, from = where the light stands in degrees (225 is top left)
export function relief(
  id,
  { wobble = 6, depth = 2, shine = 0.3, shadow = 0.5, from = 225, size = 0.014, seed = 3 } = {},
) {
  document.getElementById(id)?.closest('svg').remove();
  const soft = Math.max(0.4, wobble * 0.12 + 0.1),
    blur = Math.max(0.6, depth * 0.9),
    sun = (z, inner) => `${inner}<feDistantLight azimuth="${from}" elevation="${z}"/>`,
    rad = (from * Math.PI) / 180;
  const bend = src =>
    `<feDisplacementMap${attr({ in: src, in2: 'n', scale: wobble, xChannelSelector: 'R', yChannelSelector: 'G' })}/>`;
  const box = document.createElement('div');
  box.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter${attr({ id, x: '-6%', y: '-16%', width: '112%', height: '140%', 'color-interpolation-filters': 'sRGB' })}>
<feTurbulence${attr({ type: 'fractalNoise', baseFrequency: `${size} ${size * 1.6}`, numOctaves: 1, seed, result: 'n' })}/>
<feGaussianBlur in="SourceGraphic" stdDeviation="${soft}"/>${bend('').replace(' in=""', '')}<feGaussianBlur stdDeviation="${soft * 0.6}" result="q"/>
<feComponentTransfer in="q" result="m"><feFuncA type="linear" slope="5" intercept="-2"/></feComponentTransfer>
${bend('SourceGraphic')}<feGaussianBlur stdDeviation=".35" result="c"/><feMerge result="cc"><feMergeNode in="q"/><feMergeNode in="c"/></feMerge><feComposite in="cc" in2="m" operator="in" result="w"/>
<feGaussianBlur in="m" stdDeviation="${blur}" result="b"/><feDiffuseLighting in="b" surfaceScale="${depth}" diffuseConstant="1.13" lighting-color="#fff" result="d">${sun(62, '')}</feDiffuseLighting>
<feComposite in="w" in2="d" operator="arithmetic" k1=".82" k2=".2"/><feComposite in2="m" operator="in" result="lit"/>
<feSpecularLighting in="b" surfaceScale="${depth}" specularConstant="${shine}" specularExponent="26" lighting-color="#fffaf0">${sun(50, '')}</feSpecularLighting><feComposite in2="m" operator="in" result="s"/>
<feOffset in="m" dx="${(-Math.cos(rad) * depth * 0.5).toFixed(2)}" dy="${(-Math.sin(rad) * depth * 0.9).toFixed(2)}"/><feGaussianBlur stdDeviation="${(depth * 0.6).toFixed(2)}"/><feColorMatrix values="0 0 0 0 .08 0 0 0 0 .04 0 0 0 0 .03 0 0 0 ${shadow} 0" result="sh"/>
<feMerge><feMergeNode in="sh"/><feMergeNode in="lit"/><feMergeNode in="s"/></feMerge></filter></svg>`;
  document.body.append(box.firstElementChild);
  return `url(#${id})`;
}

// grain({ dark, light, blotch, fleck, seed }): an uneven ground as a repeating CSS background. blotch = slow clouds, fleck = fine specks, both 0 to 1
export function grain({ dark = '#000', light = '#fff', blotch = 0.6, fleck = 0.25, seed = 5, tile = 520 } = {}) {
  const [a, b] = [rgb(dark), rgb(light)],
    layer = (id, f, o, c, k, cut, n) =>
      `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${o}" seed="${n}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${c[0]} 0 0 0 0 ${c[1]} 0 0 0 0 ${c[2]} ${k} 0 0 0 ${cut}"/></filter>`,
    rect = (id, o) => `<rect width="${tile}" height="${tile}" filter="url(#${id})" opacity="${o}"/>`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}">${layer('n', 4 / tile, 3, a, 1.5, -0.62, seed)}${layer('p', 0.7, 2, a, 3.4, -2.05, seed + 6)}${layer('g', 0.55, 3, b, 3.2, -1.92, seed + 2)}${rect('n', blotch)}${rect('p', fleck * 1.6)}${rect('g', fleck * 0.7)}</svg>`)}")`;
}
