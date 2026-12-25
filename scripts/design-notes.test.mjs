// Proves design-notes.mjs: a screen like the others departs in nothing, each kind of departure is named with its number and nothing beside it,
// what people wrote survives to the letter, and the notes stay short.
//   node scripts/design-notes.test.mjs      Takes about 45 seconds, with at most two browsers at a time.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)),
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'design-notes-test-')),
  at = (...p) => path.join(dir, ...p),
  put = (name, text) => {
    fs.mkdirSync(path.dirname(at(name)), { recursive: true });
    fs.writeFileSync(at(name), text);
    return at(name);
  };
const run = (...a) =>
  new Promise(done => {
    const p = spawn(process.execPath, [path.join(here, 'design-notes.mjs'), ...a]);
    let out = '';
    for (const s of [p.stdout, p.stderr]) s.on('data', d => (out += d));
    p.on('close', code => done({ out, code }));
  });
let bad = 0,
  count = 0;
const ok = (name, good, more = '') => {
  count++;
  if (good) return;
  bad++;
  console.log(`FAIL  ${name}${more ? `\n      ${String(more).trim().slice(0, 300)}` : ''}`);
};

put('app/package.json', '{}');
put(
  'app/look.css',
  `:root { color-scheme: light dark; --page: light-dark(#f4f1ea, #16130e); --sheet: light-dark(#fff, #211d17); --ink: light-dark(#221c12, #f1ece2); --quiet: light-dark(#6a6152, #b3a994); --line: light-dark(#ddd5c6, #3b352b);
  --leaf: light-dark(#2f6b3a, #8fd09b); --on-leaf: light-dark(#fff, #0d2412); --late: light-dark(#fde8e4, #45201a); --late-ink: light-dark(#a02c17, #ffb3a3); --round: 8px }
* { box-sizing: border-box } body { margin: 0; display: grid; grid-template-columns: 200px 1fr; min-height: 100vh; background: var(--page); color: var(--ink); font: 14px/20px Arial, sans-serif }
nav { padding: 16px; border-right: 1px solid var(--line) } nav a { display: block; padding: 8px; color: inherit; text-decoration: none }
main { padding: 32px } h1 { margin: 0 0 16px; font-size: 24px; line-height: 32px; font-weight: 700 } h2 { font-size: 18px; font-weight: 700 }
.btn { height: 36px; padding: 0 16px; border: 1px solid var(--line); border-radius: var(--round); background: var(--sheet); color: var(--ink); font: 700 14px Arial }
.btn.main { border-color: transparent; background: var(--leaf); color: var(--on-leaf) } .btn.danger { border-color: transparent; background: #a02c17; color: #fff }
.field { display: grid; gap: 4px; max-width: 320px; margin-bottom: 16px } .field input { height: 36px; padding: 0 12px; border: 1px solid var(--quiet); border-radius: var(--round); background: var(--sheet); color: var(--ink); font: 14px Arial }
table { width: 100%; border-collapse: collapse; background: var(--sheet) } td, th { height: 44px; padding: 0 12px; border-bottom: 1px solid var(--line); text-align: left } th { font-size: 12px; color: var(--quiet) }
.tag { display: inline-block; padding: 2px 8px; border-radius: 12px; background: var(--late); color: var(--late-ink); font-size: 12px }
.hint { color: var(--quiet); font-size: 12px }
.note { position: fixed; left: 24px; bottom: 24px; padding: 12px 16px; border-radius: var(--round); background: var(--ink); color: var(--page) }
dialog { width: 360px; padding: 24px; border: 1px solid var(--line); border-radius: 12px; background: var(--sheet); color: var(--ink) }`,
);
put(
  'app/look.js',
  `document.addEventListener('click', e => {
  if (/^Save/.test(e.target.textContent)) document.body.insertAdjacentHTML('beforeend', '<div class="note" role="status">Saved</div>');
  if (/^(Delete|Remove)/.test(e.target.textContent)) { document.body.insertAdjacentHTML('beforeend', '<dialog aria-label="Delete"><h2>Delete it?</h2><p>This cannot be undone.</p><button class="btn">Cancel</button></dialog>'); document.querySelector('dialog').showModal(); }
});`,
);
const screen = (name, main, more = '') =>
  put(
    `app/${name}.html`,
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name} · Fern</title><link rel="stylesheet" href="look.css">${more}
<nav><a href="beds.html">Beds</a><a href="tasks.html">Tasks</a><a href="seeds.html">Seeds</a></nav><main>${main}</main>${/^(beds|tasks|same|message|window|side-panel)$/.test(name) ? '<script src="look.js"></script>' : ''}</html>`,
  );
const beds = `<h1>Beds</h1><p>Planted 4 Mar 2026, next look at 14:30. Seeds cost £12.50.</p>
<table><tr><th>Bed<th>Plant<th>State</tr><tr><td>North<td>Beans<td><span class="tag">Dry</span></tr><tr><td>South<td>Peas<td><span class="tag">Dry</span></tr></table>
<p><button class="btn main">Add bed</button> <button class="btn">Delete bed</button></p>`;
const tasks = `<h1>Tasks</h1><p class="hint">Last changed 17 Apr 2026</p>
<form><label class="field">Name<input name="n"></label><button class="btn main" type="button">Save task</button> <button class="btn" type="button">Cancel</button></form>`;
const first = [screen('beds', beds), screen('tasks', tasks)],
  // A third screen of the same product: other parts in another order, and the danger button that stands only in the CSS
  same = `<h1>Seeds</h1><p>Bought 9 May 2026 for £3.20.</p><form><label class="field">Kind<input name="k"></label><button class="btn main" type="button">Save seeds</button> <button class="btn danger" type="button">Delete seeds</button></form><h2>Older</h2><p class="hint">Opened 09:15 <span class="tag">Dry</span></p>`;

// 1. Write, then add lines by hand
const notes = at('app', 'DESIGN.md'),
  w = await run('write', ...first);
let text = fs.existsSync(notes) ? fs.readFileSync(notes, 'utf8') : '';
ok('write makes DESIGN.md beside package.json', w.code === 0 && text, w.out);
ok('at most 120 lines, small as it is at most 100', text.split('\n').length <= 100, text.split('\n').length);
for (const [name, find] of [
  ['the colour with its name and both themes', /\| #2f6b3a \| #8fd09b \| `--leaf` \| [^|]*main button/],
  ['the scale of sizes', /\| 24px \| 700 \| page title \|/],
  ['the corner', /Corners: .*8px \([^)]*buttons/],
  ['heights', /Heights: buttons 36px; fields 36px/],
  ['the main button with its class and words', /\| main \|[^\n]*36px high[^\n]*`\.btn\.main` \| "(Add bed|Save task)"/],
  ['a button that stands only in the CSS', /\| danger \|[^\n]*#a02c17[^\n]*not on these pages/],
  ['the shared file', /every page shares: `look\.css`/],
  ['the navigation in its order', /"Beds", "Tasks", "Seeds"/],
  ['the date', /Dates: day, short month \(\d+ \w+ 2026\)/],
  ['the words', /"Delete bed"/],
  ['the label above the field', /label above the field/],
  ['the colour of a status word', /#fde8e4 with text #a02c17: "Dry"/],
])
  ok('notes hold ' + name, find.test(text), text);
const mine =
  '- Never “Bin” on a button, always "Delete": people looked for a bin on the page.\r\n- Ä line with odd   spaces\t|  and $& $1 signs.';
text = text.replace('## Corrections\n', () => `## Corrections\n\n${mine}\n`) + '\n## At the end\n\nMine too.\n';
fs.writeFileSync(notes, text);

// 2. Check many screens in one run: each has one departure, which must be named, and nothing else
const swap = (a, b) => {
  if (!same.includes(a)) throw new Error('not in the page: ' + a);
  return same.replace(a, () => b);
};
const style = s => [same, `<style>${s}</style>`],
  cases = {
    // name: [page, rule that must be named (null: none), what the line must say]
    same: [[same], null],
    'other-words': [
      [same.replaceAll('Seeds', 'Tools').replace('Kind', 'What it is called by the people who use it')],
      null,
    ],
    tint: [style('.hint { background: color-mix(in oklab, var(--leaf) 20%, var(--sheet)) }'), null],
    size: [
      style('.hint { font-size: 13px }'),
      'text-size',
      /13px text, notes: 12 and 14px.*|style in the page: \.hint/,
    ],
    main: [style('.btn.main { background: #2255dd; color: #fff }'), 'main-button', /#2255dd.*#2f6b3a/, ['colour']],
    corner: [style('.btn, .field input { border-radius: 3px }'), 'corner', /3px on (buttons|fields)/],
    height: [style('.btn { height: 44px }'), 'height', /button 44px high, notes: 36px/],
    colour: [style('.hint { color: #7a1fa2 }'), 'colour', /#7a1fa2/],
    'dark-only': [style('.hint { color: light-dark(#6a6152, #ff00aa) }'), 'colour', /#ff00aa.*dark theme/],
    face: [style('h2 { font-family: Georgia }'), 'typeface', /Georgia/],
    date: [
      [swap('9 May 2026', 'May 9, 2026').replace('Bought', 'Bought Mar 2, 2026 and')],
      'date',
      /Mar 2, 2026.*day, short month/,
    ],
    iso: [[swap('9 May 2026', '2026-05-09')], 'date', /2026-05-09/],
    time: [[swap('09:15', '9:15 am')], 'time', /9:15 am.*24 hours/],
    money: [[swap('£3.20', '3,20 €')], 'money', /3,20 €/],
    word: [[swap('Delete seeds', 'Remove seeds')], 'word', /"Remove seeds", notes: "Delete bed"/],
    never: [[swap('Older', 'Bin')], 'never', /"Bin"/],
    frame: [[same], 'frame', /navigation without "Tasks"/],
    label: [
      style('.field { grid-template-columns: 80px 1fr; align-items: center }'),
      'form',
      /label beside the field, notes: above/,
    ],
    message: [
      style('.note { left: auto; right: 24px; bottom: auto; top: 24px }'),
      'opens',
      /message top right, notes: bottom left/,
    ],
    window: [style('dialog h2 { font-size: 21px }'), 'text-size', /21px text, notes: 18 and 24px/],
    'side-panel': [
      style('dialog { height: 100vh; max-height: none; margin: 0 0 0 auto; border-radius: 0 }'),
      'opens',
      /opens a side panel, notes: a window/,
      ['corner'],
    ],
    status: [
      style('.tag { background: light-dark(#ddd5c6, #3b352b) }'),
      'status-colour',
      /"Dry" on #ddd5c6, notes: on #fde8e4/,
    ],
    'own-css': [[same], 'shared-file', /look\.css/],
  };
const files = Object.entries(cases).map(([name, [[main, more]]]) => {
  const f = screen(name, main, more);
  let html = fs.readFileSync(f, 'utf8');
  if (name === 'frame') html = html.replace('<a href="tasks.html">Tasks</a>', '');
  if (name === 'own-css')
    html = html.replace(
      '<link rel="stylesheet" href="look.css">',
      () => `<style>${fs.readFileSync(at('app/look.css'), 'utf8')}</style>`,
    );
  fs.writeFileSync(f, html);
  return f;
});
const c = await run('check', ...files, '--json');
let found = [];
try {
  found = JSON.parse(c.out);
} catch {
  ok('check answers in JSON', false, c.out);
}
ok('check exits 1 when something departs', c.code === 1, c.out);
for (const [name, [, rule, says, also = []]] of Object.entries(cases)) {
  const d = found.find(x => x.page === name + '.html')?.departures;
  if (!d) {
    ok(name, false, 'not checked');
    continue;
  }
  const lines = d.map(x => `${x.rule}: ${x.text} at ${x.where}, ${x.from}`);
  if (!rule) ok(`${name}: nothing to report`, !d.length, lines.join('\n      '));
  else {
    ok(
      `${name}: named as ${rule}`,
      lines.some(l => l.startsWith(rule + ':') && says.test(l)),
      lines.join('\n      ') || 'nothing reported',
    );
    ok(
      `${name}: and nothing else`,
      d.every(x => x.rule === rule || also.includes(x.rule)),
      lines.join('\n      '),
    );
  }
}
const size = found.find(x => x.page === 'size.html')?.departures[0];
ok(
  'a departure says where it is set',
  /\.hint/.test(size?.where) && /style in the page: \.hint/.test(size?.from),
  JSON.stringify(size),
);

// 3. What people wrote is never lost
const outside = t => [t.slice(0, t.indexOf('<!-- design-notes:start')), t.slice(t.indexOf('design-notes:end -->'))],
  tiny = put('tiny/index.html', '<!doctype html><html lang="en"><title>t</title><h1>Hello</h1><p>One line.</p></html>'),
  crlf = put('tiny/CRLF.md', '# Ours\r\n\r\nBlue is for links only.\r\n'),
  before = fs.readFileSync(crlf, 'utf8');
const [again, added] = await Promise.all([
  run('write', first[1], '--notes', notes),
  run('write', tiny, '--notes', crlf),
]);
const after = fs.readFileSync(notes, 'utf8');
ok('a second write says updated', again.code === 0 && /Updated/.test(again.out), again.out);
ok(
  'lines by hand stay to the letter',
  JSON.stringify(outside(after)) === JSON.stringify(outside(text)),
  after.slice(0, 900),
);
ok(
  'the measured part is new',
  /from 1 page: tasks\.html/.test(after) && after.split('design-notes:start').length === 2,
);
const joined = fs.readFileSync(crlf, 'utf8');
ok(
  'a DESIGN.md without marks is only added to',
  added.code === 0 && joined.startsWith(before) && joined.includes('design-notes:end'),
  added.out,
);
ok('line ends stay as they were', !/[^\r]\n/.test(joined));

// A running app, whose buttons delete, pay and leave the page. Writes nothing, and still reaches the last button
const log = [],
  live = http.createServer((q, r) => {
    log.push(`${q.method} ${q.url}`);
    r.writeHead(200, { 'content-type': 'text/html' }).end(
      `<!doctype html><html lang="en"><title>Live</title><body><h1>Orders</h1><button onclick="fetch('/delete', { method: 'POST' })">Delete order</button><button onclick="document.forms[0].submit()">Pay now</button>
<button onclick="document.body.insertAdjacentHTML('beforeend', '<div role=status style=&quot;position:fixed;bottom:9px;left:9px;padding:9px;background:#222;color:#fff&quot;>Copied</div>')">Copy link</button><form method="post" action="/pay"></form></html>`,
    );
  });
await new Promise(r => live.listen(0, '127.0.0.1', r));

// These stop before a browser is opened
const inner = put('tiny/inner.md', after.replace('## Colours', '## Colours\n\nGold is only for prizes.'));
const spaced = put('tiny/spaced.md', after.replaceAll('| --- |', '|---|').replaceAll('- ', '-   '));
const half = put('tiny/half.md', after.replace('<!-- design-notes:end -->', ''));
for (const [name, file, say] of [
  ['a line written between the marks', inner, /someone wrote between the marks/],
  ['a mark that is gone', half, /not one pair/],
]) {
  const was = fs.readFileSync(file, 'utf8'),
    r = await run('write', tiny, '--notes', file);
  ok(
    `${name}: it stops and changes nothing`,
    r.code === 2 && say.test(r.out) && fs.readFileSync(file, 'utf8') === was,
    r.out,
  );
}
const [running, tidy, none, noPage, odd] = await Promise.all([
  run('write', `http://127.0.0.1:${live.address().port}/orders`, '--notes', at('live.md')),
  run('write', tiny, '--notes', spaced),
  run('check', tiny, '--notes', at('nothing.md')),
  run('write', at('gone.html')),
  run('check', tiny, '--fast'),
]);
ok('a formatter that only moves spaces is no hand', tidy.code === 0, tidy.out);
ok('check without notes says what to do', none.code === 2 && /Make them first/.test(none.out), none.out);
ok('a page that is not there', noPage.code === 2 && /No such page/.test(noPage.out), noPage.out);
ok('an option that does not exist', odd.code === 2 && /no option --fast/.test(odd.out), odd.out);

live.close();
live.closeAllConnections();
ok('a running app by its address', running.code === 0 && fs.existsSync(at('live.md')), running.out);
ok('no request that could change data', log.length > 2 && !log.some(l => /^POST/.test(l)), log.join(', '));
ok(
  'a button that leaves the page does not end the round',
  /Messages: bottom left[^\n]*"Copy link": "Copied"/.test(fs.readFileSync(at('live.md'), 'utf8')),
  fs.readFileSync(at('live.md'), 'utf8').slice(-900),
);

fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(bad ? `\n${bad} of ${count} wrong` : `all ${count} hold`);
process.exit(bad ? 1 : 0);
