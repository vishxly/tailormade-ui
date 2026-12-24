// Renders a picture with real light from a small GLSL scene: a landscape, a product, a field of silk. No dependencies, no 3D program.
//   node render.mjs scene.glsl --out picture.webp [--size 2400x1500] [--samples 64] [--quality 0.84] [--cut] [--raw]
// Grain that is left is measured and evened out without touching edges; --raw leaves it in.
// --cut leaves the set away and keeps only the subject, on nothing, to lay over a headline (scenes that use studio.glsl).
// The scene file defines  vec4 shade(vec2 p, vec2 size, inout uint seed)  and returns linear light and alpha for the pixel position p (0,0 is bottom left).
// It is called once per sample with p jittered inside the pixel; use rnd(seed) for soft shadows, bounces and blur. References: references/render.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './chrome.mjs';

const args = process.argv.slice(2),
  opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d),
  known = ['out', 'size', 'samples', 'quality', 'cut', 'raw'],
  wrong = args.find((a, i) =>
    a.startsWith('--') ? !known.includes(a.slice(2)) : i && (!args[i - 1].startsWith('--') || /^--(cut|raw)$/.test(args[i - 1])),
  ),
  file = args[0],
  out = opt('out'),
  [w, h] = opt('size', '2400x1500').split('x').map(Number),
  samples = +opt('samples', 64);
if (!file || file.startsWith('--') || wrong || !out || !(w > 0 && h > 0 && samples > 0)) {
  console.error(
    'Usage: node render.mjs scene.glsl --out picture.webp [--size 2400x1500] [--samples 64] [--quality 0.84]',
  );
  process.exit(2);
}
if (!fs.existsSync(file)) {
  console.error(`No such file: ${file}`);
  process.exit(2);
}

const HEAD = `#version 300 es
precision highp float; precision highp int;
out vec4 frag; uniform vec2 uSize, uOff; uniform int uFrame;
uint hash(uint x){x=(x^61u)^(x>>16u);x*=9u;x^=x>>4u;x*=0x27d4eb2du;return x^(x>>15u);}
float rnd(inout uint s){s=s*747796405u+2891336453u;uint r=((s>>((s>>28u)+4u))^s)*277803737u;return float((r>>22u)^r)/4294967295.;}
`,
  TAIL = `
void main(){vec2 p=gl_FragCoord.xy+uOff;uint s=hash(uint(p.x)+hash(uint(p.y)+hash(uint(uFrame)+7u)));vec2 j=vec2(rnd(s),rnd(s))-.5;vec4 c=shade(p+j,uSize,s);if(any(isnan(c))||any(isinf(c)))c=vec4(0,0,0,1);frag=vec4(min(c.rgb,vec3(24.))*c.a,c.a);}`;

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

const b = await openBrowser('render');
try {
  await b.send('Page.enable');
  const page = async (fs, W, H, N, q, type, clean) => {
    const T = 256,
      c = Object.assign(document.createElement('canvas'), { width: T, height: T }),
      gl = c.getContext('webgl2', { preserveDrawingBuffer: true });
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
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, T, T, 0, gl.RGBA, gl.FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, T, T);
    gl.getExtension('EXT_float_blend');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const at = n => gl.getUniformLocation(p, n);
    gl.uniform2f(at('uSize'), W, H);
    const half = new Float32Array(T * T * 4),
      sum = new Float32Array(T * T * 4),
      look = new Float32Array(W * H * 4),
      noise = new Float32Array(W * H),
      N1 = Math.max(1, N >> 1);
    // a soft shoulder like film, so bright light rolls off instead of clipping
    const film = v => Math.min(1, Math.max(0, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14))) ** (1 / 2.2);
    for (let ty = 0; ty < H; ty += T)
      for (let tx = 0; tx < W; tx += T) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(at('uOff'), tx, ty);
        for (let i = 0; i < N; i++) {
          gl.uniform1i(at('uFrame'), i);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (i % 8 === 7) gl.finish();
          if (i === N1 - 1) gl.readPixels(0, 0, T, T, gl.RGBA, gl.FLOAT, half);
        }
        gl.readPixels(0, 0, T, T, gl.RGBA, gl.FLOAT, sum);
        for (let y = 0; y < T && ty + y < H; y++)
          for (let k = 0; k < T && tx + k < W; k++) {
            const i = (y * T + k) * 4,
              px = (ty + y) * W + tx + k,
              a = sum[i + 3] / N || 1e-6,
              a1 = half[i + 3] / N1 || 1e-6,
              a2 = (sum[i + 3] - half[i + 3]) / Math.max(1, N - N1) || 1e-6;
            let d = 0;
            for (let n = 0; n < 3; n++) {
              look[px * 4 + n] = film(sum[i + n] / N / a);
              d += (film(half[i + n] / N1 / a1) - film((sum[i + n] - half[i + n]) / Math.max(1, N - N1) / a2)) ** 2 / 12; // how far two halves of the samples disagree is how much grain is left
            }
            look[px * 4 + 3] = a;
            noise[px] = N > 1 ? d : 0;
          }
        await new Promise(r => setTimeout(r));
      }
    const grainy = Math.sqrt(noise.reduce((n, v) => n + v, 0) / noise.length) * 255;
    let done = look;
    if (clean && grainy > 0.35) {
      // even out the measure of grain over 7 x 7 points, then replace each point by the mean of its neighbours that differ by no more than the grain does
      const line = (src, step, len, n, gap) => {
        const to = new Float32Array(src.length);
        for (let l = 0; l < n; l++) {
          let acc = 0;
          const get = i => src[l * gap + Math.min(len - 1, Math.max(0, i)) * step];
          for (let i = -3; i <= 3; i++) acc += get(i);
          for (let i = 0; i < len; i++) {
            to[l * gap + i * step] = acc / 7;
            acc += get(i + 4) - get(i - 3);
          }
        }
        return to;
      };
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
          precision highp float; uniform sampler2D C, V; uniform ivec2 off, size; out vec4 o;
          vec4 c(ivec2 p) { return texelFetch(C, clamp(p, ivec2(0), size - 1), 0); }
          float v(ivec2 p) { return texelFetch(V, clamp(p, ivec2(0), size - 1), 0).r; }
          void main() {
            ivec2 p = ivec2(gl_FragCoord.xy) + off; vec4 s = vec4(0); float n = 0.;
            for (int y = -4; y <= 4; y++) for (int x = -4; x <= 4; x++) {
              ivec2 q = p + ivec2(x, y); float d = 0.;
              for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
                ivec2 e = ivec2(i, j); vec3 k = c(p + e).rgb - c(q + e).rgb; float a = v(p + e), b = v(q + e);
                d += (dot(k, k) / 3. - (a + min(a, b))) / (1e-7 + .25 * (a + b));
              }
              float w = exp(-max(0., d / 9.)); s += w * c(q); n += w;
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
      g.uniform1i(g.getUniformLocation(pr, 'C'), 0);
      g.uniform1i(g.getUniformLocation(pr, 'V'), 1);
      g.uniform2i(g.getUniformLocation(pr, 'size'), W, H);
      g.viewport(0, 0, T, T);
      done = new Float32Array(W * H * 4);
      for (let ty = 0; ty < H; ty += T)
        for (let tx = 0; tx < W; tx += T) {
          g.uniform2i(g.getUniformLocation(pr, 'off'), tx, ty);
          g.drawArrays(g.TRIANGLES, 0, 3);
          g.readPixels(0, 0, T, T, g.RGBA, g.FLOAT, sum);
          for (let y = 0; y < T && ty + y < H; y++) done.set(sum.subarray(y * T * 4, y * T * 4 + Math.min(T, W - tx) * 4), ((ty + y) * W + tx) * 4);
          await new Promise(r => setTimeout(r));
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
        for (let n = 0; n < 3; n++) im.data[o + n] = done[i + n] * 255 + grain;
        im.data[o + 3] = done[i + 3] * 255;
      }
    x.putImageData(im, 0, 0);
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
    from = JSON.stringify(code);
  // a large picture takes longer than one answer may: start it, then ask now and then
  await b.run(
    `(${page})(${from}, ${w}, ${h}, ${samples}, ${+opt('quality', 0.84)}, '${type}', ${!args.includes('--raw')}).then(r => { window.picture = r; }, e => { window.trouble = String(e.message || e); }); 0`,
  );
  let state;
  while (!(state = await b.run('window.trouble ? "x" + trouble : window.picture ? "ok" : ""', 600000))) // a long scene can block the page for minutes
    await new Promise(r => setTimeout(r, 300));
  if (state !== 'ok') throw new Error(state.slice(1));
  const grain = await b.run('window.grainy'),
    data = Buffer.from(await b.run('window.picture'), 'base64');
  fs.writeFileSync(out, data);
  console.log(
    `${out}: ${w} x ${h}, ${Math.round(data.length / 1024)} KB, ${((performance.now() - start) / 1000).toFixed(1)} s${grain > 0.35 ? `, grain ${grain.toFixed(1)} of 255 ${args.includes('--raw') ? 'left in' : 'evened out'}${grain > 6 ? '. That is much: use more samples, or fine detail gets soft' : ''}` : ''}`,
  );
} catch (e) {
  console.error('Could not render: ' + (e.message || e).replace(/^Error: /, ''));
  process.exitCode = 1;
} finally {
  await b.quit();
}
