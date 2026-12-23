// Proves the check still catches what it promises: breaks a good screen in one way at a time and expects that one finding.
//   node scripts/app-check.test.mjs [name filter]      Takes about two minutes. Needs what app-check.mjs needs.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)),
  home = path.join(here, '..'),
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-check-test-'));
for (const d of ['assets', 'examples']) fs.cpSync(path.join(home, d), path.join(dir, d), { recursive: true });
const page = fs.readFileSync(path.join(home, 'examples/app/settings.html'), 'utf8');
const css = c => page.replace('</head>', `<style>${c}</style></head>`);
const js = (html, code = '') =>
  page.replace(
    '</body>',
    `<script>addEventListener('load', () => setTimeout(() => { document.querySelector('main').insertAdjacentHTML('beforeend', ${JSON.stringify(html)}); ${code} }, 150))</script></body>`,
  );
const B = 'type="button" style="display:block;min-height:48px;min-width:160px;color:CanvasText;background:Canvas"',
  box = 'style="position:fixed;inset:25%;background:Canvas;z-index:9"';

const ask = `<form id="ask" style="flex:none;display:grid;gap:8px;justify-items:start"><label for="m">Message</label><textarea id="m" name="m" class="a-input"></textarea><p id="out" role="status" style="margin:0;color:CanvasText;background:Canvas"></p><button class="a-btn">Send it</button></form>`;

// name, page, the rule that must be reported, its level. null: nothing at all may be reported. 'no fail': questions are fine
const cases = [
  ['the good screen', page, null],
  ['pale text', css('main p { color: #b9b9b9 !important }'), 'contrast'],
  [
    'tiny buttons',
    css(
      'main .a-btn { min-height: 0 !important; height: 14px !important; width: 14px !important; padding: 0 !important; overflow: hidden }',
    ),
    'target-size',
  ],
  [
    'small name whose whole row can be clicked',
    js(
      `<div style="position:relative;flex:none;height:60px;width:280px"><button type="button" id="n" style="all:unset;cursor:pointer">Rusty</button></div><style>#n::after{content:"";position:absolute;inset:0}#n:focus-visible{outline:2px solid!important}</style>`,
    ),
    null,
  ],
  ['input with no label', js(`<input type="text" ${B}>`), 'missing-label'],
  ['no focus ring', css('* { outline: none !important; box-shadow: none !important }'), 'focus-ring'],
  [
    'keyboard trap',
    js(`<button id="trap" ${B}>Trap</button>`, `trap.onkeydown = e => { if (e.key === 'Tab') e.preventDefault(); };`),
    'keyboard-trap',
  ],
  ['script error', js('', 'null.x'), 'script-error'],
  ['page wider than the phone', page.replace('</body>', '<div style="width:900px;height:9px"></div></body>'), 'page'],
  ['scrolling main area wider than the phone', js('<div style="width:900px;height:9px"></div>'), 'page'],
  [
    'text over text',
    js('<p style="margin:0">First line of text here</p><p style="margin:-14px 0 0">Second line drawn over it</p>'),
    'text-overlap',
  ],
  [
    'menu with its own ground over text',
    js(
      '<p style="margin:0">First line of text here</p><p style="margin:-14px 0 0;position:relative;background:Canvas">Covers it on purpose</p>',
    ),
    null,
  ],
  [
    'two words overprinted on purpose',
    js(
      '<div style="flex:none;position:relative;height:80px;overflow:hidden;font-size:50px;color:CanvasText"><span style="position:absolute;left:0;top:0">shall</span><span style="position:absolute;left:8px;top:6px;mix-blend-mode:multiply">may</span></div>',
    ),
    'no fail',
  ],
  [
    'clickable box the keyboard cannot reach',
    js(`<div style="cursor:pointer;padding:12px" onclick="void 0">Archive workshop</div>`),
    'mouse-only',
  ],
  [
    'clickable card with a real link inside',
    js(`<div style="cursor:pointer" onclick="void 0"><button ${B}>Open workshop</button></div>`),
    null,
  ],
  [
    'window that ignores Escape',
    js(
      `<button id="o" ${B}>Open window</button><div id="d" hidden role="dialog" aria-label="Edit" ${box}><button ${B}>Inside</button></div>`,
      'o.onclick = () => { d.hidden = false; d.firstChild.focus(); };',
    ),
    'window',
  ],
  [
    'window with no role',
    js(
      `<button id="o" ${B}>Open window</button><div id="d" hidden ${box}><button ${B}>Inside</button></div>`,
      `o.onclick = () => { d.hidden = false; d.firstChild.focus(); }; onkeydown = e => { if (e.key === 'Escape') { d.hidden = true; o.focus(); } };`,
    ),
    'window',
  ],
  [
    'native dialog',
    js(
      `<button id="o" ${B}>Open window</button><dialog id="d" aria-label="Edit"><button ${B}>Inside</button></dialog>`,
      'o.onclick = () => d.showModal();',
    ),
    null,
  ],
  [
    'date field, which has several Tab stops of its own',
    js(`<label for="when">Day</label><input id="when" type="date" ${B}>`),
    null,
  ],
  [
    'pale text on a dark drawing',
    js(
      '<div style="position:relative;height:120px"><svg width="300" height="120" style="position:absolute;inset:0"><rect width="300" height="120" fill="#123"/></svg><p style="position:relative;color:#eee!important;margin:0">Over the drawing</p></div>',
    ),
    'no fail',
  ],
  [
    'white text on a ground drawn by ::before',
    js(
      '<style>#g{position:relative;isolation:isolate;flex:none;height:90px;color:#fff}#g::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#123,#124)}</style><div id="g">On a drawn ground</div>',
    ),
    'no fail',
  ],
  [
    'white text beside a small mark drawn by ::before',
    js(
      '<style>#g{position:relative;flex:none;height:90px;color:#fff;background:#fff}#g::before{content:"";position:absolute;left:0;top:0;width:8px;height:8px;background:#123}</style><div id="g">On white</div>',
    ),
    'contrast',
  ],
  [
    'pale text beside a drawing',
    js(
      '<div style="position:relative;height:120px"><svg width="100" height="120" style="position:absolute;right:0;top:0"><rect width="100" height="120" fill="#123"/></svg><p style="position:relative;color:#ccc!important;margin:0;width:120px">Beside it</p></div>',
    ),
    'contrast',
  ],
  [
    'pale text floating over the next section',
    js(
      '<div style="position:relative"><div style="position:absolute;z-index:1;top:8px;color:#eee">Floating header</div><section style="height:60px;background:#123"></section></div>',
    ),
    'no fail',
  ],
  [
    'long page that scrolls smoothly',
    page
      .replace(
        '</head>',
        '<style>html{scroll-behavior:smooth}body{overflow:auto!important}.a-shell{height:auto!important}</style></head>',
      )
      .replace('</body>', `<div style="height:4000px"></div><button ${B}>Far below</button></body>`),
    'no fail',
  ],
  [
    'many texts cut to …',
    js(
      `<div style="width:70px">${['Heart check at noon', 'Booster vaccination', 'Going home after surgery', 'Second kitten visit'].map(t => `<p style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t}</p>`).join('')}</div>`,
    ),
    'text-fit',
    'LOOK',
  ],
  [
    'second line cut by its box',
    js(
      '<div style="flex:none;height:30px;overflow:hidden;line-height:20px"><div>Rolo Thackeray</div><div>Booster vaccination</div></div>',
    ),
    'text-fit',
    'LOOK',
  ],
  [
    'button cut off by the side of its card',
    js(
      `<div style="flex:none;width:300px;height:60px;overflow:hidden"><div style="display:flex;justify-content:space-between;width:620px"><span>Invoice due</span><button ${B}>Send again</button></div></div>`,
    ),
    'page',
  ],
  [
    'empty state that removes the whole screen',
    page.replace(
      "if (wanted === 'loading')",
      "if (wanted === 'empty') { document.body.innerHTML = '<main><h1>Settings</h1><p>Nothing here</p></main>'; } else if (wanted === 'loading')",
    ),
    'state-frame',
    'LOOK',
    'empty',
  ],
  [
    'heading only a screen reader meets',
    js(
      '<h2 style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Hidden step</h2><h3 style="margin:0">After it</h3>',
    ),
    null,
  ],
  [
    'slider with its focus ring on the handle',
    js(
      '<style>#sl{flex:none;height:48px;width:200px;outline:0!important}#sl:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 4px red}#sl::-webkit-slider-thumb{appearance:none;width:24px;height:24px;border-radius:50%;background:#333}</style><input id="sl" type="range" aria-label="Volume">',
    ),
    'no fail',
  ],
  [
    'slider with no focus ring',
    js(
      '<style>#sl{flex:none;height:48px;width:200px;outline:0!important}#sl::-webkit-slider-thumb{appearance:none;width:24px;height:24px;border-radius:50%;background:#333}</style><input id="sl" type="range" aria-label="Volume">',
    ),
    'focus-ring',
  ],
  [
    'word that can never be longer',
    js('<p style="white-space:nowrap;flex:none" data-fixed>days</p><p style="white-space:nowrap;flex:none">Mon</p>'),
    'no fail',
  ],
  ['very long word, app screen', js('<p style="white-space:nowrap;flex:none">Short label</p>'), 'long-text'],
  [
    'very long word, website',
    js('<p style="white-space:nowrap;flex:none">Short label</p>'),
    'long-text',
    'WARN',
    '--site',
  ],
  ['real fault, website', js(`<input type="text" ${B}>`), 'missing-label', 'FAIL', '--site'],
  [
    'too wide on a 360 phone only',
    page.replace(
      '</body>',
      '<style>#w{height:9px;width:10px}@media (min-width:355px) and (max-width:372px){#w{width:420px}}</style><div id="w"></div></body>',
    ),
    'reflow',
  ],
  [
    'too wide just above its own breakpoint',
    page.replace(
      '</body>',
      '<style>#w{height:9px;width:10px}@media (min-width:701px) and (max-width:735px){#w{width:900px}}</style><div id="w"></div></body>',
    ),
    'reflow',
  ],
  [
    'window wider than a phone',
    js(
      `<button id="o" ${B}>Open window</button><dialog id="d" aria-label="Edit" style="width:640px;max-width:none"><button ${B}>Inside</button></dialog>`,
      'o.onclick = () => d.showModal();',
    ),
    'window',
  ],
  [
    'window that fits a phone',
    js(
      `<button id="o" ${B}>Open window</button><dialog id="d" aria-label="Edit" style="width:min(640px,90vw)"><button ${B}>Inside</button></dialog>`,
      'o.onclick = () => d.showModal();',
    ),
    null,
  ],
  [
    'state told by a coloured dot alone',
    js(
      '<ul style="list-style:none;padding:0">' +
        ['#1a7f37', '#c62828', '#1a7f37', '#b26a00']
          .map(
            (c, i) =>
              `<li style="display:flex;gap:9px"><span><i style="display:block;width:10px;height:10px;border-radius:50%;background:${c}"></i></span><span>Machine ${i}</span></li>`,
          )
          .join('') +
        '</ul>',
    ),
    'colour-only',
    'LOOK',
  ],
  [
    'coloured dot with its word',
    js(
      '<ul style="list-style:none;padding:0">' +
        ['#1a7f37', '#c62828', '#1a7f37', '#b26a00']
          .map(
            (c, i) =>
              `<li style="display:flex;gap:9px"><span style="display:flex;align-items:center;gap:6px"><i style="display:block;width:10px;height:10px;border-radius:50%;background:${c}"></i>State ${i}</span></li>`,
          )
          .join('') +
        '</ul>',
    ),
    null,
  ],
  ['form that only reloads the page', js(ask), 'form'],
  ['form that does nothing', js(ask, 'ask.onsubmit = e => e.preventDefault();'), 'form'],
  [
    'form that breaks when sent',
    js(
      ask,
      'ask.onsubmit = e => { e.preventDefault(); if (m.value) null.x; else out.textContent = "Write something first"; };',
    ),
    'script-error',
  ],
  [
    'form that says nothing when empty',
    js(ask, 'ask.onsubmit = e => { e.preventDefault(); if (m.value) out.textContent = "Thank you"; };'),
    'form',
    'LOOK',
  ],
  [
    'form that opens a blank frame',
    js(
      ask,
      'ask.onsubmit = e => { e.preventDefault(); out.textContent = m.value ? "Here it is" : "Write something first"; if (m.value) out.after(Object.assign(document.createElement("iframe"), { title: "Result", srcdoc: "<p></p>" })); };',
    ),
    'form',
  ],
  [
    'form whose result loads the site into itself',
    js(
      ask,
      'ask.onsubmit = e => { e.preventDefault(); out.textContent = m.value ? "Here it is" : "Write something first"; if (m.value) out.after(Object.assign(document.createElement("iframe"), { title: "Result", srcdoc: "<h1>Bikes</h1><a href=#book>Book</a><p id=book>Here</p>" })); };',
    ),
    'form',
  ],
  [
    'form whose result cannot be read',
    js(
      ask,
      'ask.onsubmit = e => { e.preventDefault(); out.textContent = m.value ? "Thank you" : "Write something first"; if (m.value) out.style.color = "#bbb"; };',
    ),
    'contrast',
  ],
  [
    'form that answers',
    js(
      ask,
      'ask.onsubmit = e => { e.preventDefault(); out.textContent = m.value ? "Thank you, we will write back" : "Write something first"; };',
    ),
    null,
  ],
  [
    'form far down a page that scrolls smoothly',
    js(
      '<div style="flex:none;height:3000px"></div>' + ask,
      'document.head.insertAdjacentHTML("beforeend", "<style>*{scroll-behavior:smooth}</style>"); ask.onsubmit = e => { e.preventDefault(); out.textContent = m.value ? "Thank you, we will write back" : "Write something first"; };',
    ),
    null,
  ],
  [
    'search form that opens a page of results',
    js(ask.replace('<form', '<form role="search" action="orders.html"')),
    null,
  ],
  [
    'generic look',
    css(
      'main h1 { background: linear-gradient(90deg, #7c3aed, #2563eb); -webkit-background-clip: text; background-clip: text; color: transparent }',
    ),
    'generic-look',
    'LOOK',
  ],
].filter(c => !process.argv[2] || c[0].includes(process.argv[2]));

const check = ([name, html, want, level = 'FAIL', states = 'none'], i) =>
  new Promise(done => {
    const file = path.join(dir, `examples/app/t${i}.html`);
    fs.writeFileSync(file, html);
    const p = spawn(process.execPath, [
      path.join(here, 'app-check.mjs'),
      file,
      '--root',
      dir,
      ...(states === '--site' ? ['--site'] : ['--states', states]),
      '--json',
    ]);
    let out = '',
      err = '';
    p.stdout.on('data', d => {
      out += d;
    });
    p.stderr.on('data', d => {
      err += d;
    });
    p.on('close', () => {
      let found;
      try {
        found = JSON.parse(out).findings;
      } catch {
        return done([false, name, err.trim() || 'no report']);
      }
      const seen = found.map(f => `${f.level} ${f.rule}: ${f.text}`).join('\n      ') || 'nothing';
      done([
        want === 'no fail'
          ? !found.some(f => f.level === 'FAIL')
          : want
            ? found.some(f => f.rule === want && f.level === level)
            : !found.length,
        name,
        `expected ${want || 'nothing'}, got\n      ${seen}`,
      ]);
    });
  });
const queue = cases.map((c, i) => [c, i]),
  results = [];
await Promise.all(
  Array.from({ length: Math.min(12, Math.max(2, os.availableParallelism())) }, async () => {
    for (let x; (x = queue.shift());) results[x[1]] = await check(...x);
  }),
);
for (const [ok, name, why] of results) console.log(ok ? `ok    ${name}` : `FAIL  ${name}: ${why}`);
fs.rmSync(dir, { recursive: true, force: true });
const bad = results.filter(r => !r[0]).length;
console.log(`\n${results.length - bad} of ${results.length} as expected`);
process.exit(bad ? 1 : 0);
