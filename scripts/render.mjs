// Renders a picture with real light from a small GLSL scene: a landscape, a product, a field of silk. No dependencies, no 3D program.
//   node render.mjs scene.glsl --out picture.webp [--size 2400x1500] [--samples 64] [--seconds 100] [--quality 0.84] [--cut] [--raw]
// --seconds: takes as many samples as fit into that time, at most --samples (400 when that is not given).
// Grain that is left is measured and evened out without touching edges; --raw leaves it in.
// --cut leaves the set away and keeps only the subject, on nothing, to lay over a headline (scenes that use studio.glsl).
// The scene file defines  vec4 shade(vec2 p, vec2 size, inout uint seed)  and returns linear light and alpha for the pixel position p (0,0 is bottom left).
// It may set gTint (the colour of the first thing it meets) and gFace (which way that faces): then fine patterns stay sharp when the grain is evened out.
// It is called once per sample with p jittered inside the pixel; use rnd(seed) for soft shadows, bounces and blur. References: references/render.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './chrome.mjs';

const args = process.argv.slice(2),
  opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d),
  known = ['out', 'size', 'samples', 'seconds', 'quality', 'cut', 'raw'],
  wrong = args.find((a, i) =>
    a.startsWith('--') ? !known.includes(a.slice(2)) : i && (!args[i - 1].startsWith('--') || /^--(cut|raw)$/.test(args[i - 1])),
  ),
  file = args[0],
  out = opt('out'),
  [w, h] = opt('size', '2400x1500').split('x').map(Number),
  seconds = +opt('seconds', 0),
  samples = +opt('samples', seconds ? 400 : 64);
if (!file || file.startsWith('--') || wrong || !out || !(w > 0 && h > 0 && samples > 0 && seconds >= 0)) {
  console.error(
    'Usage: node render.mjs scene.glsl --out picture.webp [--size 2400x1500] [--samples 64] [--seconds 100] [--quality 0.84]',
  );
  process.exit(2);
}
if (!fs.existsSync(file)) {
  console.error(`No such file: ${file}`);
  process.exit(2);
}

const HEAD = `#version 300 es
precision highp float; precision highp int;
layout(location=0) out vec4 frag; layout(location=1) out vec4 tone; layout(location=2) out vec4 side; uniform vec2 uSize, uOff; uniform int uFrame, uBake; uniform sampler2D uPlan;
vec3 gTint=vec3(1),gFace=vec3(0);
uint hash(uint x){x=(x^61u)^(x>>16u);x*=9u;x^=x>>4u;x*=0x27d4eb2du;return x^(x>>15u);}
float rnd(inout uint s){s=s*747796405u+2891336453u;uint r=((s>>((s>>28u)+4u))^s)*277803737u;return float((r>>22u)^r)/4294967295.;}
`,
  TAIL = `
void main(){
#ifdef BAKE
if(uBake==1){frag=bake(gl_FragCoord.xy/2048.);return;}
#endif
vec2 p=gl_FragCoord.xy+uOff;uint s=hash(uint(p.x)+hash(uint(p.y)+hash(uint(uFrame)+7u)));vec2 j=vec2(rnd(s),rnd(s))-.5;vec4 c=shade(p+j,uSize,s);if(any(isnan(c))||any(isinf(c)))c=vec4(0,0,0,1);frag=vec4(min(c.rgb,vec3(24.))*c.a,c.a);tone=vec4(gTint,1);side=vec4(gFace,1);}`;

// #include "name.glsl" looks beside the scene first, then among the skill's own parts in assets/render
const source = f =>
  fs.readFileSync(f, 'utf8').replace(/^[ \t]*#include "([\w./-]+)".*$/gm, (_, name) => {
    const at = [
      path.join(path.dirname(f), name),
      path.join(path.dirname(fileURLToPath(import.meta.url)), '../assets/render', name),
    ].find(p => fs.existsSync(p));
    if (!at) throw new Error(`${f} includes ${name}, which is neither beside it nor in assets/render`);
    return source(at);
  });

// On Windows a large scene starts in seconds with OpenGL and in minutes with Direct3D, so OpenGL is tried first. Without it, or drawn by the processor alone, the browser's own choice is taken
let b = await openBrowser('render', process.platform === 'win32' ? ['--use-angle=gl'] : []);
if (process.platform === 'win32') {
  const card = await b
    .run(
      `(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'); return g?.getExtension('EXT_color_buffer_float') ? String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unnamed') : ''; })()`,
    )
    .catch(() => '');
  if (!card || /swiftshader|llvmpipe|software|basic render/i.test(card)) {
    await b.quit();
    b = await openBrowser('render');
  }
}
try {
  await b.send('Page.enable');
  const page = async (fs, W, H, N, q, type, clean, glare, seconds) => {
    const T = 256,
      c = Object.assign(document.createElement('canvas'), { width: T, height: T }),
      gl = c.getContext('webgl2', { preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float'))
      throw new Error('This browser cannot render to floating point textures');
    const unit = (kind, code) => {
      const s = gl.createShader(kind);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, unit(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
    gl.attachShader(p, unit(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at = n => gl.getUniformLocation(p, n);
    gl.uniform2f(at('uSize'), W, H);
    if (at('uPlan')) {
      // the height of the ground and what grows on it, seen from above, once for all (natural.glsl)
      gl.getExtension('OES_texture_float_linear');
      const plan = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, plan);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 2048, 2048, 0, gl.RGBA, gl.FLOAT, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      const spare = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1); // while it is drawn, the scene must not read from it
      gl.bindTexture(gl.TEXTURE_2D, spare);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.uniform1i(at('uPlan'), 1);
      gl.uniform1i(at('uBake'), 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, plan, 0);
      gl.viewport(0, 0, 2048, 2048);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.uniform1i(at('uBake'), 0);
      gl.uniform1i(at('uPlan'), 0);
      gl.activeTexture(gl.TEXTURE0);
    }
    const plan = gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    const sheets = [0, 1, 2].map(i => gl.COLOR_ATTACHMENT0 + i); // the light, the colour of what is seen, and which way it faces
    for (const s of sheets) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, T, T, 0, gl.RGBA, gl.FLOAT, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, s, gl.TEXTURE_2D, tex, 0);
    }
    gl.drawBuffers(sheets);
    gl.bindTexture(gl.TEXTURE_2D, plan);
    gl.viewport(0, 0, T, T);
    gl.getExtension('EXT_float_blend');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const full = () => new Float32Array(W * H * 4),
      sum = new Float32Array(T * T * 4),
      parts = [full(), full()], // the light of every other round, to see how far they still disagree
      took = [0, 0],
      look = full(),
      tint = full(),
      side = full(),
      noise = new Float32Array(W * H),
      tiles = [];
    for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) tiles.push([x, y]);
    // a soft shoulder like film, so bright light rolls off instead of clipping
    const film = v => Math.min(1, Math.max(0, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14))) ** (1 / 2.2);
    // grain is evened out on the light alone, as it falls on things, without their own colours: near the eye's scale, and with a way back
    const near = v => (v / (v + 0.6)) ** (1 / 2.2),
      back = v => (0.6 * v ** 2.2) / Math.max(1e-4, 1 - v ** 2.2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, sum);
    window.ready = performance.now(); // the first point is there: the program is built
    // the whole picture in rounds of a few samples, so that every part gets the same number and --seconds can stop after any round
    const end = seconds * 1000 - (W * H) / 300; // evening out and writing take some of the time too
    let n = 0,
      batch = seconds ? 2 : Math.ceil(N / 2);
    for (let round = 0; n < N; round++) {
      const begun = performance.now(),
        k = Math.min(batch, N - n),
        part = parts[round % 2];
      for (const [tx, ty] of tiles) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(at('uOff'), tx, ty);
        for (let i = 0; i < k; i++) {
          gl.uniform1i(at('uFrame'), n + i);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (i % 8 === 7) gl.finish();
        }
        for (const [i, to] of [part, tint, side].entries()) {
          gl.readBuffer(sheets[i]);
          gl.readPixels(0, 0, T, T, gl.RGBA, gl.FLOAT, sum);
          for (let y = 0; y < T && ty + y < H; y++)
            for (let x = 0, a = y * T * 4, b = ((ty + y) * W + tx) * 4; x < Math.min(T, W - tx) * 4; x++) to[b + x] += sum[a + x];
        }
        gl.readBuffer(sheets[0]);
        if (gl.isContextLost()) throw new Error('The graphics card gave up in the middle. Close other programs that draw, or make the scene lighter: fewer STEPS, fewer RAYS');
        await new Promise(r => setTimeout(r));
      }
      n += k;
      took[round % 2] += k;
      const now = performance.now(),
        each = (now - begun) / k; // for one sample of everything
      if (seconds && round > 0 && now + each > end) break;
      if (seconds) batch = Math.max(1, Math.min(Math.floor((end - now) / each), round ? Math.max(2, Math.round((end - now) / each / 4)) : 2));
    }
    window.samples = n;
    for (let px = 0; px < W * H; px++) {
      const i = px * 4,
        [p1, p2] = parts,
        a = (p1[i + 3] + p2[i + 3]) / n || 1e-6,
        a1 = p1[i + 3] / took[0] || 1e-6,
        a2 = p2[i + 3] / (took[1] || 1) || 1e-6;
      let d = 0;
      for (let c = i; c < i + 3; c++) {
        const own = tint[c] / n + 0.02;
        tint[c] = own;
        side[c] /= n;
        look[c] = near((p1[c] + p2[c]) / n / a / own);
        d += (near(p1[c] / took[0] / a1 / own) - near(p2[c] / (took[1] || 1) / a2 / own)) ** 2 / 12; // how far the two halves disagree is how much grain is left
      }
      look[i + 3] = a;
      noise[px] = took[1] ? d : 0;
    }
    // mean of 2 r + 1 neighbours along a line
    const line = (src, step, len, n, gap, r = 3) => {
      const to = new Float32Array(src.length);
      for (let l = 0; l < n; l++) {
        let acc = 0;
        const get = i => src[l * gap + Math.min(len - 1, Math.max(0, i)) * step];
        for (let i = -r; i <= r; i++) acc += get(i);
        for (let i = 0; i < len; i++) {
          to[l * gap + i * step] = acc / (2 * r + 1);
          acc += get(i + r + 1) - get(i - r);
        }
      }
      return to;
    };
    const grainy = Math.sqrt(noise.reduce((n, v) => n + v, 0) / noise.length) * 255;
    let done = look;
    if (clean && grainy > 0.35) {
      // even out the measure of grain over 7 x 7 points, then replace each point by the mean of its neighbours that differ by no more than the grain does
      // a single point far brighter than all its neighbours, where the samples disagree too, is a stray hit
      const calm = look.slice();
      for (let y = 1; y < H - 1; y++)
        for (let k = 1; k < W - 1; k++) {
          const px = y * W + k;
          for (let n = 0; n < 3; n++) {
            let top = 0;
            for (let j = -W; j <= W; j += W) for (let i = -1; i < 2; i++) if (i || j) top = Math.max(top, calm[(px + i + j) * 4 + n]);
            const over = calm[px * 4 + n] - top;
            if (over > 0 && noise[px] > (0.2 * over) ** 2) look[px * 4 + n] = top;
          }
        }
      const flat = line(line(noise, 1, W, H, W), W, H, W, 1),
        big = Object.assign(document.createElement('canvas'), { width: T, height: T }),
        g = big.getContext('webgl2');
      g.getExtension('EXT_color_buffer_float');
      const pr = g.createProgram();
      for (const [kind, code] of [
        [g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'],
        [
          g.FRAGMENT_SHADER,
          `#version 300 es
          precision highp float; uniform sampler2D C, V, S; uniform ivec2 off, size; uniform int gap; uniform float left; out vec4 o;
          vec4 c(ivec2 p) { return texelFetch(C, clamp(p, ivec2(0), size - 1), 0); }
          float v(ivec2 p) { return left * texelFetch(V, clamp(p, ivec2(0), size - 1), 0).r; }
          void main() {
            ivec2 p = ivec2(gl_FragCoord.xy) + off; vec4 s = vec4(0); float n = 0.;
            for (int y = -4; y <= 4; y++) for (int x = -4; x <= 4; x++) {
              ivec2 q = p + gap * ivec2(x, y); float d = 0.;
              for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
                ivec2 e = ivec2(i, j); vec3 k = c(p + e).rgb - c(q + e).rgb; float a = v(p + e), b = v(q + e);
                d += (dot(k, k) / 3. - (a + min(a, b))) / (1e-7 + .25 * (a + b));
              }
              vec3 turn = texelFetch(S, clamp(q, ivec2(0), size - 1), 0).rgb - texelFetch(S, clamp(p, ivec2(0), size - 1), 0).rgb;
              float w = exp(-max(0., d / 9.) - 45. * dot(turn, turn)); s += w * c(q); n += w;
            }
            o = s / n;
          }`,
        ],
      ]) {
        const sh = g.createShader(kind);
        g.shaderSource(sh, code);
        g.compileShader(sh);
        if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error('clean-up: ' + g.getShaderInfoLog(sh));
        g.attachShader(pr, sh);
      }
      g.linkProgram(pr);
      g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const load = (unit, inner, format, w, h, data) => {
        g.activeTexture(g.TEXTURE0 + unit);
        g.bindTexture(g.TEXTURE_2D, g.createTexture());
        for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST);
        g.texImage2D(g.TEXTURE_2D, 0, inner, w, h, 0, format, g.FLOAT, data);
      };
      load(2, g.RGBA32F, g.RGBA, T, T, null);
      g.bindFramebuffer(g.FRAMEBUFFER, g.createFramebuffer());
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, g.getParameter(g.TEXTURE_BINDING_2D), 0);
      load(0, g.RGBA32F, g.RGBA, W, H, look);
      load(1, g.R32F, g.RED, W, H, flat);
      load(3, g.RGBA32F, g.RGBA, W, H, side);
      g.uniform1i(g.getUniformLocation(pr, 'C'), 0);
      g.uniform1i(g.getUniformLocation(pr, 'V'), 1);
      g.uniform1i(g.getUniformLocation(pr, 'S'), 3);
      g.uniform2i(g.getUniformLocation(pr, 'size'), W, H);
      g.viewport(0, 0, T, T);
      // once over the near neighbours; with much grain once more over far ones, and what the first round has settled is trusted
      for (const [gap, left] of grainy > 3 ? [[1, 1], [3, 0.12]] : [[1, 1]]) {
        g.uniform1i(g.getUniformLocation(pr, 'gap'), gap);
        g.uniform1f(g.getUniformLocation(pr, 'left'), left);
        if (gap > 1) load(0, g.RGBA32F, g.RGBA, W, H, done);
        done = new Float32Array(W * H * 4);
        for (const [tx, ty] of tiles) {
          g.uniform2i(g.getUniformLocation(pr, 'off'), tx, ty);
          g.drawArrays(g.TRIANGLES, 0, 3);
          g.readPixels(0, 0, T, T, g.RGBA, g.FLOAT, sum);
          for (let y = 0; y < T && ty + y < H; y++) done.set(sum.subarray(y * T * 4, y * T * 4 + Math.min(T, W - tx) * 4), ((ty + y) * W + tx) * 4);
          await new Promise(r => setTimeout(r));
        }
      }
    }
    for (let i = 0; i < W * H * 4; i++) if (i % 4 < 3) done[i] = back(done[i]) * tint[i];
    if (glare) {
      // a lens spreads a little of every bright light: a narrow and a wide halo, worked out on a small copy
      const f = Math.max(1, Math.round(H / 160)),
        w = Math.ceil(W / f),
        h = Math.ceil(H / f);
      for (let n = 0; n < 3; n++) {
        const small = new Float32Array(w * h);
        for (let y = 0; y < H; y++)
          for (let k = 0; k < W; k++) small[((y / f) | 0) * w + ((k / f) | 0)] += done[(y * W + k) * 4 + n] / (Math.min(f, W - k + (k % f)) * Math.min(f, H - y + (y % f)));
        const halo = [2, 11].map(r => {
          let s = small;
          for (let i = 0; i < 3; i++) s = line(line(s, 1, w, h, w, r), w, h, w, 1, r);
          return s;
        });
        for (let y = 0; y < H; y++)
          for (let k = 0; k < W; k++) {
            const u = Math.min(w - 1, Math.max(0, (k + 0.5) / f - 0.5)),
              v = Math.min(h - 1, Math.max(0, (y + 0.5) / f - 0.5)),
              a = u | 0,
              b = v | 0,
              x = u - a,
              z = v - b,
              i = b * w + a,
              r = a + 1 < w ? 1 : 0,
              d = b + 1 < h ? w : 0,
              at = s => (s[i] * (1 - x) + s[i + r] * x) * (1 - z) + (s[i + d] * (1 - x) + s[i + d + r] * x) * z,
              px = (y * W + k) * 4 + n;
            done[px] = done[px] * (1 - glare) + glare * (0.6 * at(halo[0]) + 0.4 * at(halo[1]));
          }
      }
    }
    const out = Object.assign(document.createElement('canvas'), { width: W, height: H }),
      x = out.getContext('2d'),
      im = x.createImageData(W, H);
    for (let y = 0; y < H; y++)
      for (let k = 0; k < W; k++) {
        const i = ((H - 1 - y) * W + k) * 4,
          o = (y * W + k) * 4,
          grain = (Math.random() - 0.5) * 1.1; // hides steps in smooth skies
        for (let n = 0; n < 3; n++) im.data[o + n] = film(done[i + n]) * 255 + grain;
        im.data[o + 3] = done[i + 3] * 255;
      }
    x.putImageData(im, 0, 0);
    const light = [...new Uint32Array(256)];
    for (let i = 0; i < im.data.length; i += 4) if (im.data[i + 3] > 127) light[Math.round(im.data[i] * 0.21 + im.data[i + 1] * 0.72 + im.data[i + 2] * 0.07)]++;
    const all = light.reduce((n, v) => n + v, 0) || 1,
      share = (a, b) => Math.round((light.slice(a, b).reduce((n, v) => n + v, 0) / all) * 100);
    let half1 = 0,
      seen = 0;
    while (seen < all / 2) seen += light[half1++];
    window.light = `middle brightness ${half1} of 255, ${share(0, 12)} % black, ${share(250, 256)} % burnt out`;
    window.grainy = grainy;
    const blob = await new Promise(r => out.toBlob(r, type, q)),
      f = new FileReader();
    return new Promise(r => {
      f.onload = () => r(f.result.split(',')[1]);
      f.readAsDataURL(blob);
    });
  };
  const start = performance.now(),
    type = /\.png$/i.test(out) ? 'image/png' : /\.jpe?g$/i.test(out) ? 'image/jpeg' : 'image/webp',
    code = HEAD + (args.includes('--cut') ? '#define CUT true\n' : '') + source(file) + TAIL,
    glare = args.includes('--cut') ? 0 : +(/^[ \t]*#define GLARE ([\d.]+)/m.exec(code)?.[1] ?? 0), // the scene's own line stands before the one in natural.glsl
    from = JSON.stringify(code);
  // a large picture takes longer than one answer may: start it, then ask now and then
  await b.run(
    `(${page})(${from}, ${w}, ${h}, ${samples}, ${+opt('quality', 0.84)}, '${type}', ${!args.includes('--raw')}, ${glare}, ${seconds}).then(r => { window.picture = r; }, e => { window.trouble = String(e.message || e); }); 0`,
    600000, // building a large scene can hold the page for a minute
  );
  let state;
  while (!(state = await b.run('window.trouble ? "x" + trouble : window.picture ? "ok" : ""', 600000))) // a long scene can block the page for minutes
    await new Promise(r => setTimeout(r, 300));
  if (state !== 'ok') throw new Error(state.slice(1));
  const grain = await b.run('window.grainy'),
    built = (await b.run('window.ready')) / 1000,
    data = Buffer.from(await b.run('window.picture'), 'base64');
  fs.writeFileSync(out, data);
  console.log(
    `${out}: ${w} x ${h}, ${Math.round(data.length / 1024)} KB, ${await b.run('window.samples')} samples, ${((performance.now() - start) / 1000).toFixed(1)} s (${built.toFixed(1)} s of it to start)${grain > 0.35 ? `, grain ${grain.toFixed(1)} of 255 ${args.includes('--raw') ? 'left in' : 'evened out'}${grain > 6 ? '. That is much: use more samples, or fine detail gets soft' : ''}` : ''}\n  ${await b.run('window.light')}`,
  );
} catch (e) {
  console.error('Could not render: ' + (e.message || e).replace(/^Error: /, ''));
  process.exitCode = 1;
} finally {
  await b.quit();
}
