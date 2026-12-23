// Moving grounds and image effects, drawn from scratch on stage.js. No dependencies.
// Each returns what stage() returns: { pause, play, paused, redraw, destroy }. Give the canvas a CSS size and a plain ground behind it,
// aria-hidden="true", and a pause button if it moves beside text. One per page. When to use which: references/pieces.md.
import { stage, shader } from './stage.js';

const rgb = c => {
  const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  x.fillStyle = c;
  x.fillRect(0, 0, 1, 1);
  return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
};
const ink = c => rgb(c).join(' '); // for rgb(r g b / a)
const seeded =
  (n = 7) =>
  () =>
    (n = (n * 16807) % 2147483647) / 2147483647; // the same picture on every visit

// flow(canvas, { ground, colours: [3], speed, scale, bands }): soft colour that drifts. bands 0 is cloud, 1 is hanging curtains of light
export function flow(
  canvas,
  {
    ground = '#0c1016',
    colours = ['#1f6f6a', '#3b5bd6', '#c86a3a'],
    speed = 0.06,
    scale = 1,
    bands = 0,
    strength = 1,
  } = {},
) {
  const v = c => rgb(c).map(n => n / 255),
    c = colours.map(v),
    g = v(ground);
  return shader(
    canvas,
    `uniform vec3 uG,uA,uB,uC;uniform vec4 uK;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 u=gl_FragCoord.xy/uSize;vec2 p=u*vec2(uSize.x/uSize.y,1.)*uK.y;float t=uTime*uK.x;p=mix(p,vec2(p.x*1.6+f(p+t)*.7,p.y*.22),uK.z);
vec2 q=vec2(f(p+t),f(p+vec2(5.2,1.3)-t));float a=f(p+2.4*q+t*.7);float b=f(p*1.3-2.*q-t*.5);float fall=mix(1.,smoothstep(.05,.75,u.y),uK.z);
vec3 col=uG;col=mix(col,uA,smoothstep(.32,.78,a)*uK.w*fall);col=mix(col,uB,smoothstep(.42,.86,b)*uK.w*.85*fall);col=mix(col,uC,smoothstep(.55,.95,q.x*q.y*2.1)*uK.w*.7*fall);
col+=(h(gl_FragCoord.xy+fract(uTime))-.5)*.022;gl_FragColor=vec4(col,1.);}`,
    () => ({ uG: g, uA: c[0], uB: c[1], uC: c[2], uK: [speed, scale, bands, strength] }),
    { maxRatio: 1 },
  ); // soft shapes need no dense pixels
}

// folds(canvas, { ground, colours: [2], speed, scale, turn }): cloth in slow, wide folds with one crisp edge each. Pale and calm by day, rich on a dark ground
export function folds(
  canvas,
  { ground = '#f7f8ff', colours = ['#a9b6fb', '#5b6ff0'], speed = 0.05, scale = 1, turn = -0.5, strength = 1 } = {},
) {
  const v = c => rgb(c).map(n => n / 255);
  return shader(
    canvas,
    `uniform vec3 uG,uA,uB;uniform vec4 uK;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float cloth(vec2 p,float t){for(float i=1.;i<4.;i++){p.x+=.55/i*sin(i*1.3*p.y+t+i*1.7);p.y+=.42/i*sin(i*1.1*p.x-t*.8+i*2.3);}return p.x*1.15+p.y*.35;}
void main(){vec2 p=(gl_FragCoord.xy-.5*uSize)/uSize.y*uK.y*1.7;float c=cos(uK.z),s=sin(uK.z);p=mat2(c,-s,s,c)*p;float t=uTime*uK.x*3.+4.;
float q=cloth(p,t),f=fract(q),d=1.7*uK.y/uSize.y,e=(abs(cloth(p+vec2(d,0.),t)-q)+abs(cloth(p+vec2(0.,d),t)-q))*1.4;float body=pow(f,2.2),lip=smoothstep(1.,1.-max(e,.012),f);float sheen=exp(-pow((f-.62)*5.5,2.));
vec3 col=mix(uG,uA,body*lip*uK.w);col=mix(col,uB,pow(f,7.)*lip*.62*uK.w);col=mix(col,uG,sheen*.34);
col+=(h(gl_FragCoord.xy+fract(uTime))-.5)*.014;gl_FragColor=vec4(col,1.);}`,
    () => ({ uG: v(ground), uA: v(colours[0]), uB: v(colours[1]), uK: [speed, scale, turn, strength] }),
    { maxRatio: 1.5 },
  );
}

// prism(canvas, { ground, colours: [3], centre: [x, y], rings, spread, speed }): thin lines of white light whose edges split into the colours. On a pale ground they darken instead
export function prism(
  canvas,
  {
    ground = '#08090c',
    colours = ['#ff5a36', '#4fe3a1', '#4a7dff'],
    centre = [0.5, 0.5],
    rings = 5,
    spread = 0.02,
    speed = 0.05,
  } = {},
) {
  const v = c => rgb(c).map(n => n / 255),
    c = colours.map(v);
  return shader(
    canvas,
    `uniform vec3 uG,uA,uB,uC;uniform vec4 uK;uniform vec2 uAt;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ring(float r,float t){float d=abs(fract(r*uK.x-t)-.5)/uK.x;return .0024/(d+.0024)+.16*exp(-d*34.);}
void main(){vec2 p=(gl_FragCoord.xy-uAt*uSize)/uSize.y;float t=uTime*uK.z,a=atan(p.y,p.x),r=length(p)*(1.+.05*sin(a*3.+t*2.)+.03*sin(a*5.-t));float k=uK.y*(.12+.88*pow(.5+.5*sin(a*1.+t*1.3),2.));
vec3 l=uA*ring(r-k,t)+uB*ring(r,t)+uC*ring(r+k,t);l/=max(max(uA.r+uB.r+uC.r,uA.g+uB.g+uC.g),uA.b+uB.b+uC.b);float fade=smoothstep(.02,.22,r)*exp(-r*.75);vec3 col=dot(uG,vec3(.333))<.5?uG+l*fade*2.6:uG-(vec3(l.g+l.b,l.r+l.b,l.r+l.g)*.5)*fade*1.15;
col+=(h(gl_FragCoord.xy+fract(uTime))-.5)*.02;gl_FragColor=vec4(col,1.);}`,
    () => ({
      uG: v(ground),
      uA: c[0],
      uB: c[1],
      uC: c[2],
      uK: [rings, spread, speed, 0],
      uAt: [centre[0], 1 - centre[1]],
    }),
    { maxRatio: 1.5 },
  );
}

// field(canvas, { gap, colour, lit }): a grid of dots. Dots near the pointer swell; a click sends a ring through them
export function field(canvas, { gap = 22, colour = 'rgb(120 125 140 / .45)', lit = '#2f5bd7', wave = true } = {}) {
  const c = canvas.getContext('2d'),
    rings = [];
  let px = -1e4,
    py = -1e4,
    clock = 0;
  const host = canvas.parentElement,
    L = ink(lit);
  host.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const b = canvas.getBoundingClientRect();
    px = e.clientX - b.left;
    py = e.clientY - b.top;
  });
  host.addEventListener('pointerleave', () => {
    px = py = -1e4;
  });
  host.addEventListener('pointerdown', e => {
    const b = canvas.getBoundingClientRect();
    rings.push([e.clientX - b.left, e.clientY - b.top, clock]);
    if (rings.length > 4) rings.shift();
  });
  return stage(canvas, (t, w, h, k) => {
    clock = t;
    c.clearRect(0, 0, w, h);
    const W = w / k,
      H = h / k;
    for (let y = gap / 2; y < H; y += gap)
      for (let x = gap / 2; x < W; x += gap) {
        let a = Math.max(0, 1 - Math.hypot(x - px, y - py) / 110);
        if (wave) a = Math.max(a, 0.28 * Math.max(0, Math.sin(x * 0.012 + y * 0.018 - t * 0.9)) ** 6);
        for (const [rx, ry, r0] of rings) {
          const d = (t - r0) * 420 - Math.hypot(x - rx, y - ry);
          if (d > 0 && d < 90) a = Math.max(a, (1 - d / 90) * Math.max(0, 1 - (t - r0) / 1.8));
        }
        c.fillStyle = a > 0.04 ? `rgb(${L} / ${0.3 + a * 0.7})` : colour;
        c.beginPath();
        c.arc(x * k, y * k, (1 + a * 2.2) * k, 0, 7);
        c.fill();
      }
  });
}

// beams(canvas, { paths, colour, line }): light that travels along lines. paths: SVG path strings in a 0 0 100 60 box, so they can be your real routes
export function beams(
  canvas,
  { paths, colour = '#2f5bd7', line = 'rgb(120 125 140 / .28)', speed = 0.16, box = [100, 60] } = {},
) {
  const c = canvas.getContext('2d'),
    L = ink(colour),
    NS = 'http://www.w3.org/2000/svg',
    runs = paths.map(d => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      const len = p.getTotalLength();
      return {
        pts: Array.from({ length: 181 }, (_, i) => {
          const q = p.getPointAtLength((len * i) / 180);
          return [q.x, q.y];
        }),
      };
    }),
    rnd = seeded(),
    off = runs.map(() => rnd());
  return stage(
    canvas,
    (t, w, h, k) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      const sx = w / box[0],
        sy = h / box[1],
        X = p => p[0] * sx,
        Y = p => p[1] * sy;
      c.lineCap = 'round';
      runs.forEach((r, n) => {
        c.strokeStyle = line;
        c.lineWidth = k;
        c.beginPath();
        r.pts.forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p))));
        c.stroke();
        const at = ((t * speed + off[n]) % 1.35) * 180;
        for (let i = 0; i < 34; i++) {
          const j = Math.floor(at - i);
          if (j < 1 || j > 180) continue;
          c.strokeStyle = `rgb(${L} / ${(1 - i / 34) ** 1.6})`;
          c.lineWidth = (2.2 - i / 34) * k;
          c.beginPath();
          c.moveTo(X(r.pts[j - 1]), Y(r.pts[j - 1]));
          c.lineTo(X(r.pts[j]), Y(r.pts[j]));
          c.stroke();
        }
      });
    },
    { rest: 2.6 },
  );
}

// specks(canvas, { count, colour, drift: [x, y], streak }): stars, dust, snow, sparks. streak adds a rare falling line
export function specks(canvas, { count = 140, colour = '#ffffff', drift = [0, 0], size = 1.4, streak = 0 } = {}) {
  const c = canvas.getContext('2d'),
    L = ink(colour),
    rnd = seeded(11),
    all = Array.from({ length: count }, () => [rnd(), rnd(), 0.35 + rnd() * 0.65, rnd() * 6.3]),
    mod = v => ((v % 1) + 1) % 1;
  return stage(canvas, (t, w, h, k) => {
    c.clearRect(0, 0, w, h);
    for (const [x, y, z, p] of all) {
      c.fillStyle = `rgb(${L} / ${z * (0.45 + 0.4 * Math.sin(t * (0.5 + z) + p))})`;
      c.beginPath();
      c.arc(mod(x + drift[0] * t * z) * w, mod(y + drift[1] * t * z) * h, size * z * k, 0, 7);
      c.fill();
    }
    if (streak) {
      const u = (t % streak) / 0.9;
      if (u < 1) {
        const s = all[Math.floor(t / streak) % count],
          x = (s[0] * 0.8 + u * 0.22) * w,
          y = (s[1] * 0.4 + u * 0.3) * h,
          g = c.createLinearGradient(x, y, x - 0.12 * w, y - 0.164 * h);
        g.addColorStop(0, `rgb(${L} / ${1 - u})`);
        g.addColorStop(1, `rgb(${L} / 0)`);
        c.strokeStyle = g;
        c.lineWidth = 1.5 * k;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 0.12 * w, y - 0.164 * h);
        c.stroke();
      }
    }
  });
}

// pixels(canvas, image, { mode: 'dither' | 'blocks' | 'letters', cell, ink, ground }): a picture redrawn as dots, blocks or characters. Needs a same-origin image
export function pixels(
  canvas,
  image,
  { mode = 'dither', cell = 4, ink = '#1a1b1e', ground = '#f4f1e8', set = ' .:-=+*#%@' } = {},
) {
  const c = canvas.getContext('2d'),
    M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scene = stage(
    canvas,
    (t, w, h, k) => {
      const s = cell * k,
        cols = Math.ceil(w / s),
        rows = Math.ceil(h / s),
        small = Object.assign(document.createElement('canvas'), { width: cols, height: rows }).getContext('2d', {
          willReadFrequently: true,
        }),
        iw = image.naturalWidth || image.width,
        ih = image.naturalHeight || image.height;
      if (!iw) return;
      const z = Math.max(cols / iw, rows / ih);
      small.drawImage(image, (cols - iw * z) / 2, (rows - ih * z) / 2, iw * z, ih * z);
      const d = small.getImageData(0, 0, cols, rows).data;
      c.fillStyle = ground;
      c.fillRect(0, 0, w, h);
      c.fillStyle = ink;
      c.font = `${s * 1.15}px ui-monospace, Menlo, Consolas, monospace`;
      c.textBaseline = 'top';
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4,
            l = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
          if (mode === 'blocks') {
            c.fillStyle = `rgb(${d[i]} ${d[i + 1]} ${d[i + 2]})`;
            c.fillRect(x * s, y * s, s + 1, s + 1);
          } else if (mode === 'letters') {
            const ch = set[Math.min(set.length - 1, Math.floor((1 - l) * set.length))];
            if (ch !== ' ') c.fillText(ch, x * s, y * s);
          } else if (l < (M[(y % 4) * 4 + (x % 4)] + 0.5) / 16) c.fillRect(x * s, y * s, s, s);
        }
    },
    { rest: 0 },
  );
  scene.pause();
  return scene; // a still picture: drawn once, and again when its size changes
}

// globe(canvas, { places: [[lon, lat]], routes: [[i, j]], land(lon, lat) }): a dotted sphere. Without land() it is a plain sphere, so pass one for a map
export function globe(
  canvas,
  {
    places = [],
    routes = [],
    land,
    dot = 'rgb(130 136 150)',
    colour = '#2f5bd7',
    count = 1600,
    turn = 0.09,
    lean = 0.35,
  } = {},
) {
  const c = canvas.getContext('2d'),
    D = ink(dot),
    L = ink(colour),
    R = Math.PI / 180,
    on = (lon, lat) => [
      Math.cos(lat * R) * Math.sin(lon * R),
      Math.sin(lat * R),
      Math.cos(lat * R) * Math.cos(lon * R),
    ];
  const dots = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count,
      a = i * 2.399963,
      r = Math.sqrt(1 - y * y),
      p = [r * Math.sin(a), y, r * Math.cos(a)];
    if (!land || land(Math.atan2(p[0], p[2]) / R, Math.asin(y) / R)) dots.push(p);
  }
  const pins = places.map(p => on(...p)),
    arcs = routes.map(([a, b]) =>
      Array.from({ length: 41 }, (_, i) => {
        const u = i / 40,
          p = pins[a].map((v, n) => v * (1 - u) + pins[b][n] * u),
          m = Math.hypot(...p) || 1,
          up = 1 + (0.28 * Math.sin(Math.PI * u) * Math.hypot(...pins[a].map((v, n) => v - pins[b][n]))) / 1.4;
        return p.map(v => (v / m) * up);
      }),
    );
  return stage(
    canvas,
    (t, w, h, k) => {
      c.clearRect(0, 0, w, h);
      const s = Math.min(w, h) * 0.4,
        a = t * turn * 6.28,
        cs = Math.cos(a),
        sn = Math.sin(a),
        cl = Math.cos(lean),
        sl = Math.sin(lean),
        see = ([x, y, z]) => {
          const X = x * cs + z * sn,
            Z = z * cs - x * sn;
          return [w / 2 + X * s, h / 2 - (y * cl - Z * sl) * s, Z * cl + y * sl];
        };
      for (const p of dots) {
        const [x, y, z] = see(p);
        if (z < -0.15) continue;
        c.fillStyle = `rgb(${D} / ${0.12 + 0.7 * Math.max(0, z)})`;
        c.beginPath();
        c.arc(x, y, (0.7 + 0.7 * Math.max(0, z)) * k, 0, 7);
        c.fill();
      }
      arcs.forEach((arc, n) => {
        const head = ((t * 0.35 + n * 0.37) % 1.5) * 40;
        c.lineWidth = 1.5 * k;
        for (let i = 1; i < arc.length; i++) {
          const p = see(arc[i - 1]),
            q = see(arc[i]);
          if (q[2] < 0 && Math.hypot(q[0] - w / 2, q[1] - h / 2) < s) continue;
          const near = Math.max(0, 1 - Math.abs(head - i) / 9);
          c.strokeStyle = `rgb(${L} / ${0.22 + 0.78 * near})`;
          c.beginPath();
          c.moveTo(p[0], p[1]);
          c.lineTo(q[0], q[1]);
          c.stroke();
        }
      });
      pins.forEach((p, n) => {
        const [x, y, z] = see(p);
        if (z < 0) return;
        const b = (t * 0.6 + n * 0.3) % 1;
        c.fillStyle = `rgb(${L} / ${0.35 * (1 - b)})`;
        c.beginPath();
        c.arc(x, y, (3 + 9 * b) * k, 0, 7);
        c.fill();
        c.fillStyle = `rgb(${L})`;
        c.beginPath();
        c.arc(x, y, 3 * k, 0, 7);
        c.fill();
      });
    },
    { rest: 1.5 },
  );
}
