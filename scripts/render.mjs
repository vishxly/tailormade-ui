// Renders a picture with real light from a small GLSL scene: a landscape, a product, a field of silk. No dependencies, no 3D program.
//   node render.mjs scene.glsl --out picture.webp [--size 2400x1500] [--samples 64] [--quality 0.84] [--cut]
// --cut leaves the set away and keeps only the subject, on nothing, to lay over a headline (scenes that use studio.glsl).
// The scene file defines  vec4 shade(vec2 p, vec2 size, inout uint seed)  and returns linear light and alpha for the pixel position p (0,0 is bottom left).
// It is called once per sample with p jittered inside the pixel; use rnd(seed) for soft shadows, bounces and blur. References: references/render.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './chrome.mjs';

const args = process.argv.slice(2),
  opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d),
  known = ['out', 'size', 'samples', 'quality', 'cut'],
  wrong = args.find((a, i) =>
    a.startsWith('--') ? !known.includes(a.slice(2)) : i && (!args[i - 1].startsWith('--') || args[i - 1] === '--cut'),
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
  const page = async (fs, W, H, N, q, type) => {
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
    const sum = new Float32Array(T * T * 4),
      out = Object.assign(document.createElement('canvas'), { width: W, height: H }),
      x = out.getContext('2d');
    // a soft shoulder like film, so bright light rolls off instead of clipping
    const film = v =>
      Math.min(1, Math.max(0, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14))) ** (1 / 2.2) * 255;
    for (let ty = 0; ty < H; ty += T)
      for (let tx = 0; tx < W; tx += T) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(at('uOff'), tx, ty);
        for (let i = 0; i < N; i++) {
          gl.uniform1i(at('uFrame'), i);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (i % 8 === 7) gl.finish();
        }
        gl.readPixels(0, 0, T, T, gl.RGBA, gl.FLOAT, sum);
        const im = x.createImageData(T, T);
        for (let y = 0; y < T; y++)
          for (let k = 0; k < T; k++) {
            const i = ((T - 1 - y) * T + k) * 4,
              o = (y * T + k) * 4,
              a = sum[i + 3] / N || 1e-6,
              grain = (Math.random() - 0.5) * 1.1; // hides steps in smooth skies
            for (let n = 0; n < 3; n++) im.data[o + n] = film(sum[i + n] / N / a) + grain;
            im.data[o + 3] = a * 255;
          }
        const t = Object.assign(document.createElement('canvas'), { width: T, height: T });
        t.getContext('2d').putImageData(im, 0, 0);
        x.drawImage(t, tx, H - ty - T);
        await new Promise(r => setTimeout(r));
      }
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
    `(${page})(${from}, ${w}, ${h}, ${samples}, ${+opt('quality', 0.84)}, '${type}').then(r => { window.picture = r; }, e => { window.trouble = String(e.message || e); }); 0`,
  );
  let state;
  while (!(state = await b.run('window.trouble ? "x" + trouble : window.picture ? "ok" : ""')))
    await new Promise(r => setTimeout(r, 300));
  if (state !== 'ok') throw new Error(state.slice(1));
  const data = Buffer.from(await b.run('window.picture'), 'base64');
  fs.writeFileSync(out, data);
  console.log(
    `${out}: ${w} x ${h}, ${Math.round(data.length / 1024)} KB, ${((performance.now() - start) / 1000).toFixed(1)} s`,
  );
} catch (e) {
  console.error('Could not render: ' + (e.message || e).replace(/^Error: /, ''));
  process.exitCode = 1;
} finally {
  await b.quit();
}
