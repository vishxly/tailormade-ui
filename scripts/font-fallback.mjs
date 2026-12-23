// Stops the jump when a web font arrives: makes a stand-in from Arial with the same width and height, and names it in the pages' font lists.
//   node font-fallback.mjs <fonts folder> <page.html | style.css | folder> [more]
// The fonts folder holds the .css files with @font-face, such as fonts.mjs makes. Run it again after changing a font. Needs Chrome, Edge or Chromium.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { openBrowser } from './chrome.mjs';

const [fonts, ...pages] = process.argv.slice(2);
if (!pages.length || [fonts, ...pages].some(p => !fs.existsSync(p))) {
  console.error('Usage: node font-fallback.mjs <fonts folder> <page, style sheet or folder> [more]');
  process.exit(2);
}
const MARK = '/* Stand-in until the font is here, same width and height: made by font-fallback.mjs */';
const sheets = fs
  .readdirSync(fonts)
  .filter(f => f.endsWith('.css'))
  .map(f => ({
    f: path.join(fonts, f),
    css: fs.readFileSync(path.join(fonts, f), 'utf8').split(MARK)[0].trimEnd() + '\n',
  }))
  .map(s => ({ ...s, name: s.css.match(/font-family:\s*['"]?([^'";]+)/)?.[1] }))
  .filter(s => s.name);

const server = http
  .createServer((q, r) => {
    const f = path.join(fonts, path.basename(q.url.split('?')[0]));
    if (q.url !== '/' && fs.existsSync(f)) return r.end(fs.readFileSync(f));
    r.setHeader('content-type', 'text/html');
    r.end(`<!doctype html>${sheets.map(s => `<style>${s.css}</style>`).join('')}`);
  })
  .listen(0);
await new Promise(r => server.once('listening', r));
const b = await openBrowser('fonts');
await b.send('Page.enable');
await b.send('Runtime.enable');
await b.send('Page.navigate', { url: `http://localhost:${server.address().port}/` });
await new Promise(r => setTimeout(r, 500));
for (const s of sheets) {
  const m = await b.run(`(async () => {
    const x = document.createElement('canvas').getContext('2d'), words = 'The quick brown fox jumps over the lazy dog, 0123456789. Every week people open this page and find what they came for';
    const out = [];
    for (const w of [400, 700]) {
      await document.fonts.load(w + ' 100px "${s.name}"', words);
      const at = f => { x.font = w + ' 100px ' + f; const t = x.measureText(words); return [t.width, t.fontBoundingBoxAscent, t.fontBoundingBoxDescent]; };
      const a = at('"${s.name}"'), b = at('Arial'), k = a[0] / b[0];
      out.push([k * 100, a[1] / k, a[2] / k].map(v => v.toFixed(1)));
    }
    return out;
  })()`);
  const face = ([size, up, down], weight, src) => `@font-face {
  font-family: '${s.name} stand-in';
  font-weight: ${weight};
  src: ${src};
  size-adjust: ${size}%;
  ascent-override: ${up}%;
  descent-override: ${down}%;
  line-gap-override: 0%;
}`;
  fs.writeFileSync(
    s.f,
    `${s.css}${MARK}\n${face(m[0], '100 500', "local('Arial'), local('Liberation Sans')")}\n${face(m[1], '600 900', "local('Arial Bold'), local('Arial-BoldMT'), local('Liberation Sans Bold')")}\n`,
  );
  console.log(`${s.name}: Arial at ${m[0][0]}% (bold ${m[1][0]}%)`);
}
server.close();

const files = pages.flatMap(p =>
  fs.statSync(p).isDirectory() ? fs.readdirSync(p, { recursive: true }).map(f => path.join(p, f)) : [p],
);
for (const f of files.filter(
  f => /\.(html|css)$/.test(f) && !path.resolve(f).startsWith(path.resolve(fonts) + path.sep),
)) {
  const old = fs.readFileSync(f, 'utf8');
  let text = old;
  for (const { name } of sheets)
    text = text.replace(
      new RegExp(`((['"]?)${name}\\2)(\\s*,\\s*)(?!['"]${name} stand-in)`, 'g'),
      (_, a, q, comma) => `${a}${comma}'${name} stand-in'${comma}`,
    );
  if (text !== old) {
    fs.writeFileSync(f, text);
    console.log(`changed: ${f}`);
  }
}
process.exit(0);
