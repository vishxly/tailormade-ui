#!/usr/bin/env node
// Photographs several versions of a page in the same way and puts them into folders A, B, C … in a random order, so that whoever chooses cannot know which is which. No dependencies.
//   node studio.mjs shoot <round folder> <version> <version> [...] [--reviewers 3] [--also "index.html?item=7"] [--first]
// Every reviewer gets a folder of their own, 1, 2, 3 …, and each version stands first equally often: people and models lean to what they see first.
// A version is a folder with an index.html, or an address. Each letter gets: 1-first-screen, 2-page-1.. (1440 wide, top to bottom), 3-phone (390 wide, cut into columns), 4-also-1.. if asked for.
// --first: only what one sees before scrolling, on a computer and on a phone. For choosing between quick drafts.
//   node studio.mjs reveal <round folder> 2B     says which version was B for reviewer 2. Only after the choice.
//   node studio.mjs keep <folder> <copy>         copies a version before it is changed, so that a repair that makes it worse can be taken back
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { openBrowser } from './chrome.mjs';

const [job, round, ...rest] = process.argv.slice(2),
  also = [];
for (let i; (i = rest.indexOf('--also')) >= 0; ) also.push(rest.splice(i, 2)[1]);
const fi = rest.indexOf('--first'),
  only = fi >= 0 && !!rest.splice(fi, 1);
const ri = rest.indexOf('--reviewers'),
  reviewers = ri < 0 ? 3 : +rest.splice(ri, 2)[1];
const versions = rest,
  stop = text => {
    console.error(text);
    process.exit(2);
  },
  secret = r => path.join(path.dirname(path.resolve(r)), `.${path.basename(path.resolve(r))}.key.json`);
const odd = rest.find(a => a.startsWith('--'));
if (!['shoot', 'reveal', 'keep'].includes(job) || !round || !versions.length || odd)
  stop(
    `${odd ? `There is no option ${odd}.\n` : ''}Usage: node studio.mjs shoot <round folder> <version> [<version> ...] [--reviewers 3] [--also "index.html?item=7"]\n       node studio.mjs reveal <round folder> <reviewer and letter, such as 2B>\n       node studio.mjs keep <folder> <copy>`,
  );

if (job === 'keep') {
  if (!fs.existsSync(path.join(round, 'index.html'))) stop(`There is no index.html in ${round}`);
  if (fs.existsSync(versions[0])) stop(`${versions[0]} exists already. Choose a new name`);
  fs.cpSync(round, versions[0], { recursive: true, filter: f => !/[\\/](_work|node_modules|\.git)([\\/]|$)/.test(f) });
  console.log(`Kept as ${versions[0]}`);
  process.exit(0);
}
if (job === 'reveal') {
  if (!fs.existsSync(secret(round))) stop(`${round} was not made by this script`);
  const was = JSON.parse(fs.readFileSync(secret(round), 'utf8'))[versions[0].toUpperCase()]; // for every reviewer: 1A, 1B, 2A …
  was ? console.log(`${versions[0].toUpperCase()} is ${was}`) : stop(`There is no ${versions[0]}`);
  process.exit(0);
}

for (const v of versions) if (!/^https?:/.test(v) && !fs.existsSync(path.join(v, 'index.html'))) stop(`There is no index.html in ${v}`);
if (!(reviewers > 0 && reviewers < 10)) stop('--reviewers takes a number from 1 to 9');
if (fs.existsSync(round) && fs.readdirSync(round).length) stop(`${round} is not empty. Use a new folder for each round`);
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2' };
const serve = root =>
  new Promise(done => {
    const s = http.createServer((q, r) => {
      const f = path.join(root, path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])).replace(/^([\\/]?\.\.)+/, ''));
      fs.readFile(fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f, (e, d) =>
        e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || (path.extname(f) ? 'application/octet-stream' : 'text/html') }).end(d),
      );
    });
    s.listen(0, '127.0.0.1', () => done(s));
  });
const wait = ms => new Promise(r => setTimeout(r, ms)),
  order = versions.map((v, i) => i);
for (let i = order.length - 1; i; i--) {
  const j = randomInt(i + 1);
  [order[i], order[j]] = [order[j], order[i]];
}
const b = await openBrowser('studio');
let failed = 0;
try {
  for (const d of ['Page', 'Runtime']) await b.send(d + '.enable');
  // A phone is a touch screen: pages that make their buttons larger for fingers must be seen that way
  const size = async (w, h) => {
      await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
      await b.send('Emulation.setTouchEmulationEnabled', { enabled: w < 600 });
    },
    save = (file, clip) =>
      b
        .send('Page.captureScreenshot', { format: 'png', ...(clip ? { captureBeyondViewport: true, clip: { ...clip, scale: 1 } } : {}) })
        .then(r => {
          const png = Buffer.from(r.data, 'base64');
          // One colour from edge to edge packs to almost nothing. Nobody can choose between pictures that show nothing
          const { width, height } = clip || (/phone/.test(file) ? { width: 390, height: 844 } : { width: 1440, height: 900 });
          if (!/page-[2-9]|page-\d\d|^3-phone/.test(path.basename(file)) && png.length < width * height * 0.006) throw new Error(`${path.basename(file)} is blank: does the page load?`);
          fs.writeFileSync(file, png);
        }),
    go = async url => {
      const loaded = new Promise(r => b.on('Page.loadEventFired', r));
      await b.send('Page.navigate', { url: 'about:blank' });
      await b.send('Page.navigate', { url });
      await Promise.race([loaded, wait(15000)]);
      await wait(2500); // entrances are over, late fonts and pictures are here
    },
    tall = () =>
      b.run(
        `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), h = () => document.documentElement.scrollHeight;
          for (let y = 0; y < h() && y < 24000; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await w(110); }
          // a bar that sticks to the lower edge while one scrolls would lie across the middle of a picture of the whole page
          for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'sticky' && s.top === 'auto' && s.bottom !== 'auto') e.style.setProperty('position', 'static', 'important'); }
          scrollTo({ top: 0, behavior: 'instant' }); await w(500); return Math.min(h(), 16000); })()`,
      );
  const shots = path.join(round, '.shots'),
    good = [];
  for (const [i, v] of versions.entries()) {
    const dir = path.join(shots, String(i)),
      server = /^https?:/.test(v) ? null : await serve(path.resolve(v)),
      base = server ? `http://127.0.0.1:${server.address().port}/` : v;
    fs.mkdirSync(dir, { recursive: true });
    try {
      await size(1440, 900);
      await go(base);
      await save(path.join(dir, '1-first-screen.png'));
      const h = only ? 0 : await tall();
      for (let y = 0, k = 1; y < h; y += 1500, k++) if (h - y > 60) await save(path.join(dir, `2-page-${k}.png`), { x: 0, y, width: 1440, height: Math.min(1500, h - y) });
      for (const [k, a] of also.entries()) {
        await go(new URL(a, base).href);
        await save(path.join(dir, `4-also-${k + 1}.png`));
        await size(390, 844);
        await go(new URL(a, base).href);
        await save(path.join(dir, `4-also-${k + 1}-phone.png`));
        await size(1440, 900);
      }
      await size(390, 844);
      await go(base);
      if (only) {
        await save(path.join(dir, '3-phone.png'));
        good.push(i);
        console.log(`Version ${i + 1} of ${versions.length} photographed`);
        server?.close();
        continue;
      }
      const ph = await tall(),
        cut = 1500,
        columns = [];
      for (let y = 0; y < ph && columns.length < 8; y += cut)
        if (ph - y > 60)
          columns.push((await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y, width: 390, height: Math.min(cut, ph - y), scale: 1 } })).data);
      await b.send('Page.navigate', { url: 'about:blank' });
      await wait(200);
      await size(columns.length * 406 + 16, cut + 32);
      await b.run(`document.body.style.cssText = 'margin:16px;display:flex;gap:16px;align-items:flex-start;background:#777'; 0`);
      for (const c of columns) await b.run(`new Promise(r => { const i = new Image(); i.onload = () => { document.body.append(i); r(0); }; i.src = 'data:image/png;base64,${c}'; })`);
      await save(path.join(dir, '3-phone.png'));
      good.push(i);
      console.log(`Version ${i + 1} of ${versions.length} photographed`);
    } catch (e) {
      failed++;
      console.log(`${v} could not be photographed (${e.message})`);
    }
    server?.close();
  }
  const key = {},
    row = order.filter(i => good.includes(i));
  for (let k = 0; k < reviewers; k++)
    row.forEach((_, n) => {
      const i = row[(n + k) % row.length], // the next reviewer's row starts one further on
        letter = String.fromCharCode(65 + n);
      fs.cpSync(path.join(shots, String(i)), path.join(round, String(k + 1), letter), { recursive: true });
      key[`${k + 1}${letter}`] = versions[i];
    });
  fs.rmSync(shots, { recursive: true, force: true });
  fs.writeFileSync(secret(round), JSON.stringify(key));
} finally {
  await b.quit();
}
console.log(`\nIn ${path.resolve(round)}. Reviewer 1 gets the folder 1 and the brief, reviewer 2 the folder 2, and nothing else. After the choice: node studio.mjs reveal ${round} 2B`);
process.exit(failed ? 1 : 0);
