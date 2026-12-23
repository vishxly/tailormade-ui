// Proves match.mjs: a page matches itself, each kind of difference is named, other words and colours do not count, and no wording is ever recorded.
//   node scripts/match.test.mjs      Takes about a minute.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)),
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'match-test-'));
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>t</title><style>
* { box-sizing: border-box } body { margin: 0; background: #0b1020; color: #fff; font: 16px/24px Arial, sans-serif; text-align: center }
main { padding: 120px 20px 0 } h1 { margin: 0 0 20px; font-size: 56px; line-height: 60px; font-weight: 700; letter-spacing: -1.7px } p { margin: 0 auto 32px; max-width: 520px }
form { width: min(640px, 100%); height: 140px; margin: 0 auto; border-radius: 16px; background: #fff; box-shadow: 0 8px 30px rgb(0 0 0 / .3); position: relative }
button { position: absolute; right: 12px; bottom: 12px; width: 120px; height: 40px; border: 0; border-radius: 20px; background: #2255dd; color: #fff; font: 600 15px/20px Arial }
footer { margin-top: 90px } svg { width: 90px; height: 24px; margin: 0 20px; background: #334 } b { font: 600 18px/24px Arial; margin: 0 24px }</style>
<main><h1>Marmalade headline</h1><p>Zanzibar sentence about the thing that is being sold here today.</p><form><button>Send word</button></form><footer><svg></svg><svg></svg><svg></svg></footer></main></html>`;
const put = (name, html) => {
    const f = path.join(dir, name + '.html');
    fs.writeFileSync(f, html);
    return f;
  },
  change = (...pairs) =>
    pairs.reduce((s, [a, b]) => {
      if (!s.includes(a)) throw new Error('not in page: ' + a);
      return s.replace(a, b);
    }, page);
const run = (...a) =>
  new Promise(done => {
    const p = spawn(process.execPath, [path.join(here, 'match.mjs'), ...a]);
    let out = '',
      err = '';
    p.stdout.on('data', d => {
      out += d;
    });
    p.stderr.on('data', d => {
      err += d;
    });
    p.on('close', code => done({ out, err, code }));
  });

const lit = put(
    'lit',
    change(['background: #0b1020;', 'background: linear-gradient(17deg, #0b1020 13%, #1f2f6f 71%);']),
  ),
  ref = put('ref', page),
  kept = path.join(dir, 'kept');
const [other, mine, first] = await Promise.all([
    run('measure', lit, '--out', path.join(dir, 'l1')),
    run('measure', lit, '--out', path.join(dir, 'l2'), '--own'),
    run('measure', ref, '--out', kept),
  ]),
  told =
    first.out +
    (fs.existsSync(path.join(kept, 'reference.json'))
      ? fs.readFileSync(path.join(kept, 'reference.json'), 'utf8')
      : '');
const cases = [
  // name, our page, extra arguments, what the report must say (null: a full match)
  ['the same page', page, [], null],
  [
    'other words of about the same length',
    change(['Marmalade headline', 'Completely unlike'], ['Zanzibar sentence about', 'Another line of text on']),
    [],
    null,
  ],
  ['other colours', change(['#2255dd', '#22aa55'], ['#0b1020', '#0b2010']), [], null],
  ['other colours, asked to be exact', change(['#2255dd', '#22aa55']), ['--exact'], /colour/],
  ['smaller headline', change(['font-size: 56px', 'font-size: 44px']), [], /size 44, reference 56/],
  ['looser headline', change(['letter-spacing: -1.7px', 'letter-spacing: 0']), [], /tracking/],
  ['lighter headline', change(['font-weight: 700', 'font-weight: 400']), [], /weight 400, reference 700/],
  ['squarer box', change(['border-radius: 16px', 'border-radius: 4px']), [], /radius 4, reference 16/],
  ['narrower box', change(['min(640px', 'min(500px']), [], /width 500, reference 640/],
  ['more space above everything', change(['padding: 120px', 'padding: 170px']), [], /50px lower/],
  [
    'the box wrapped in another of the same size',
    change(
      [
        '<form>',
        '<div style="width:min(640px,100%);height:140px;margin:0 auto;border-radius:16px;background:#fff"><form>',
      ],
      ['</form>', '</form></div>'],
    ),
    [],
    null,
  ],
  [
    'a button painted by ::before',
    change([
      'background: #2255dd; color: #fff; font: 600 15px/20px Arial }',
      'background: none; color: #fff; font: 600 15px/20px Arial; isolation: isolate } button::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: linear-gradient(#36e, #14b) }',
    ]),
    [],
    null,
  ],
  [
    'words where the reference has a row of logos',
    change(['<svg></svg><svg></svg><svg></svg>', '<b>Maps</b><b>Tables</b>']),
    [],
    /row of 3 small pictures/,
  ],
  [
    'a longer headline',
    change(['Marmalade headline', 'Marmalade headline that needs a second line because it is long']),
    [],
    /60px lower/,
    80,
  ],
  [
    'a much lighter ground',
    change(['background: #0b1020', 'background: #6a7ab0']),
    [],
    /Ground: .*(5\d|6\d|7\d|8\d|9\d|1\d\d) of 255/,
  ],
  ['no button', change(['<button>Send word</button>', '']), [], /missing/i],
  ['dark box where the light one was', change(['background: #fff; box', 'background: #111; box']), [], /darker/],
];
let bad = 0;
const ok = (name, good, more = '') => {
  if (!good) bad++;
  console.log(`${good ? 'ok   ' : 'FAIL '} ${name}${good ? '' : '\n      ' + more}`);
};
ok(
  'tells the colours of a ground, not how it is built',
  /#1f2f6f/.test(other.out) &&
    !/17deg|71%/.test(other.out + fs.readFileSync(path.join(dir, 'l1/reference.json'), 'utf8')),
  other.out.slice(0, 500),
);
ok('and how, when the page is yours', /17deg/.test(mine.out), mine.out.slice(0, 500));
ok('measures the page', first.code === 0 && /56/.test(first.out), first.err || first.out.slice(0, 400));
ok('never records the wording', told.length > 200 && !/Marmalade|Zanzibar|Send word/.test(told));
const compared = Promise.all(
  [0, 1, 2, 3, 4, 5].map(async () => {
    for (let c; (c = cases.shift());) {
      const [name, html, extra, want, least] = c,
        r = await run(
          'compare',
          kept,
          put(name.replace(/\W+/g, '-'), html),
          '--out',
          path.join(dir, 'o' + cases.length),
          ...extra,
        );
      const score = +/1440 wide\nMatch: (\d+)%/.exec(r.out)?.[1];
      ok(
        name,
        want
          ? want.test(r.out) && (least ? score >= least : /row|Ground/.test(want) || score < 100)
          : /Match: 100%/.test(r.out),
        (r.err || r.out).slice(0, 700).replace(/\n/g, '\n      '),
      );
    }
  }),
);
// These do not depend on each other
await Promise.all([
  compared,
  (async () => {
    const bar = await run(
      'measure',
      put(
        'bar',
        change([
          '</main>',
          '</main><div id="cookies" style="position:fixed;left:0;right:0;bottom:0;height:60px;background:#fff">x</div>',
        ]),
      ),
      '--out',
      path.join(dir, 'l3'),
    );
    ok('offers what can be hidden', /--hide "#cookies"/.test(bar.out), bar.out.slice(-600));
    ok('shows how it arrives', fs.existsSync(path.join(dir, 'l3/start-1440.png')));
  })(),
  (async () => {
    const dots =
        '<canvas id="n" width="1400" height="3600"></canvas><script>const x = n.getContext("2d"), d = x.createImageData(1400, 3600); let s = 7; for (let i = 0; i < d.data.length; i++) { s = s * 16807 % 2147483647; d.data[i] = i % 4 === 3 ? 255 : s & 255; } x.putImageData(d, 0, 0);</' +
        'script>',
      far = await run(
        'measure',
        put('far', change(['</main>', '</main>' + dots])),
        '--out',
        path.join(dir, 'l5'),
        '--height',
        '12000',
      ),
      big = path.join(dir, 'l5/reference-1440.png'),
      mb = fs.existsSync(big) ? fs.statSync(big).size / 1e6 : 0;
    ok(
      'a long page with a picture of over 12 MB',
      far.code === 0 && mb > 12,
      `${mb.toFixed(1)} MB ${far.err.slice(-300)}`,
    );
  })(),
  (async () => {
    const pics = path.join(dir, 'pics');
    await run('compare', kept, ref, '--out', pics);
    ok(
      'draws both side by side',
      fs.existsSync(path.join(pics, 'side-1440.png')) && fs.existsSync(path.join(pics, 'side-390.png')),
    );
    const shot = await run('compare', path.join(kept, 'reference-1440.png'), ref, '--out', pics);
    ok('takes a picture as the reference', shot.code === 0 && /picture/i.test(shot.out), shot.err || shot.out);
  })(),
]);
// Alone, because it measures time
const slow = await run(
  'measure',
  put(
    'slow',
    change(['</style>', 'form { animation: come .3s 1.2s both } @keyframes come { from { opacity: 0 } }</style>']),
  ),
  '--out',
  path.join(dir, 'l4'),
  '--film',
  '380,250,680,160',
);
ok('notices what comes late', /arrives in steps[\s\S]*1000 to 1700 ms/.test(slow.out), slow.out.slice(-900));
ok('films a part', fs.existsSync(path.join(dir, 'l4/film.png')) && /film.png: \d+ frames/.test(slow.out), slow.err);
fs.rmSync(dir, { recursive: true, force: true });
console.log(bad ? `\n${bad} wrong` : '\nall as expected');
process.exit(bad ? 1 : 0);
