// Proves the check still catches what it promises: breaks a good screen in one way at a time and expects that one finding.
//   node scripts/app-check.test.mjs [name filter]      Takes about twelve minutes, five browsers at a time. Needs what app-check.mjs needs.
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
  ['a word nobody can break, in a text', js('<p style="flex:none;overflow-wrap:normal;width:260px">Black umbrella with handle</p>'), 'long-word'],
  ['the same text that may break', js('<p style="flex:none;overflow-wrap:anywhere;width:260px">Black umbrella with handle</p>'), null],
  [
    'a field that grows with what is typed',
    js('<label for="g">Notes</label><textarea id="g" class="a-input" style="flex:none;align-self:flex-start;justify-self:start;field-sizing:content;width:auto;min-width:200px;max-width:none"></textarea>'),
    'long-word',
  ],
  [
    'focus sent to a heading without a mark',
    js(
      `<a href="#x" id="go" style="flex:none;display:block;padding:14px 0;color:LinkText;overflow-wrap:anywhere">Open the one record</a>`,
      `go.onclick = () => { document.querySelector('h1').outerHTML = '<h1 tabindex="-1" style="outline:none">The one record</h1>'; document.querySelector('h1').focus(); };`,
    ),
    'focus-lost',
  ],
  [
    'the same heading with its mark',
    js(
      `<a href="#x" id="go" style="flex:none;display:block;padding:14px 0;color:LinkText;overflow-wrap:anywhere">Open the one record</a>`,
      `go.onclick = () => { document.querySelector('h1').outerHTML = '<h1 tabindex="-1" style="margin:0;font-size:15px">The one record</h1>'; document.querySelector('h1').focus(); };`,
    ),
    'no fail',
  ],
  [
    'a field that silently cuts a long name',
    js('<label for="g">Name on the plan</label><input id="g" class="a-input" maxlength="120" style="flex:none">'),
    'long-word',
    'LOOK',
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
    'wide grey scrollbar',
    js(
      '<style>#ws::-webkit-scrollbar{width:auto}#ws::-webkit-scrollbar{width:17px}</style><div id="ws" tabindex="0" role="region" aria-label="List" style="flex:none;height:90px;overflow:auto"><p>One</p><p>Two</p><p>Three</p><p>Four</p><p>Five</p></div>',
    ),
    'generic-look',
    'LOOK',
  ],
  [
    'the same action printed on every row',
    js(
      '<ul style="flex:none;list-style:none;padding:0">' +
        ['Ada', 'Ben', 'Cleo', 'Dov', 'Eli', 'Fay']
          .map(n => `<li>${n} <button class="a-btn">Reply</button></li>`)
          .join('') +
        '</ul>',
    ),
    'generic-look',
    'LOOK',
  ],
  ['everything animated', css('.a-btn { transition: all 200ms !important }'), 'generic-look', 'LOOK'],
  [
    'content that jumps when late words arrive',
    page
      .replace('<h1', '<p id="late" style="margin:0"></p><h1')
      .replace(
        '</body>',
        '<script>addEventListener("load", () => setTimeout(() => { document.getElementById("late").innerHTML = "Your trial ends today.<br>Add a card." }, 300))</script></body>',
      ),
    'layout-shift',
    'LOOK',
  ],
  [
    'craft: starts 2px off the line above',
    js('<div style="flex:none"><p style="margin:0">First line</p><p style="margin:0 0 0 2px">Second line</p></div>'),
    'craft',
    'LOOK',
  ],
  [
    'craft: one gap is 2px larger',
    js(
      '<div style="flex:none">' +
        [8, 8, 10, 8].map(g => `<p class="g" style="margin:0 0 ${g}px">A line</p>`).join('') +
        '<p class="g" style="margin:0">A line</p></div>',
    ),
    'craft',
    'LOOK',
  ],
  [
    'craft: lines set tight',
    js(
      '<p style="flex:none;width:300px;line-height:1.1">The workshop opens at eight and the first jobs are on the bench before nine, which leaves the morning for repairs that need two people and the afternoon for the ones that do not. </p>',
    ),
    'craft',
    'LOOK',
  ],
  [
    'craft: lines far too long',
    js(
      '<p style="flex:none;font-size:11px;max-width:none">The workshop opens at eight and the first jobs are on the bench before nine, which leaves the morning for repairs that need two people and the afternoon for the ones that do not. The workshop opens at eight and the first jobs are on the bench before nine, which leaves the morning for repairs that need two people and the afternoon for the ones that do not. The workshop opens at eight and the first jobs are on the bench before nine, which leaves the morning for repairs that need two people and the afternoon for the ones that do not. </p>',
    ),
    'craft',
    'LOOK',
  ],
  [
    'craft: bold that was never loaded',
    js(
      '<p style="flex:none;font:700 16px Only400">Heavy words</p>',
      "document.fonts.add(new FontFace('Only400', 'local(\"Arial\")', { weight: '400' }));",
    ),
    'craft',
    'LOOK',
  ],
  [
    'craft: small field on a phone',
    js('<label style="flex:none">Name <input class="a-input" style="font-size:13px!important"></label>'),
    'craft',
    'LOOK',
  ],
  [
    'craft: icon off the middle',
    js(
      '<button class="a-btn icon" aria-label="Add" style="flex:none;display:block;width:48px;height:48px"><svg width="16" height="16" style="display:block;margin:0 0 0 20px"><path d="M0 8h16" stroke="currentColor"/></svg></button>',
    ),
    'craft',
    'LOOK',
  ],
  [
    'craft: inner corner rounder than the outer',
    js(
      '<div style="flex:none;padding:8px;border:1px solid;border-radius:12px;width:260px"><div style="border:1px solid;border-radius:12px;height:90px">Text</div></div>',
    ),
    'craft',
    'LOOK',
  ],
  [
    'a hole beside a tall form',
    '<!doctype html><html lang="en"><title>Hire</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main style="max-width:1100px;margin:auto;padding:20px"><h1>Hire a boat</h1><p>' + 'Our boats lie at the old quay and go out at eight in the morning. '.repeat(6) + '</p><h2>Ask us</h2><div style="width:480px">' + ['Name', 'Telephone', 'Village', 'Which day', 'How many', 'Message'].map(x => `<label style="display:block;margin:0 0 24px">${x}<input style="display:block;width:100%;height:48px;font-size:16px"></label>`).join('') + '</div><h2>Where we are</h2><p>' + 'Behind the harbour office, the green door with the brass bell on it. '.repeat(6) + '</p></main></body></html>',
    'empty-area', 'LOOK',
  ],
  [
    'two columns that fill the width',
    '<!doctype html><html lang="en"><title>Hire</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main style="max-width:1100px;margin:auto;padding:20px"><h1>Hire a boat</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:40px">' + [0, 1].map(() => '<div>' + '<p>Our boats lie at the old quay and go out at eight in the morning, in summer again at two, when the tide is right for the long way round.</p>'.repeat(6) + '</div>').join('') + '</div></main></body></html>',
    '!empty-area',
  ],
  [
    'pale words on a picture',
    js('<div style="flex:none;padding:20px;background:linear-gradient(90deg,#fff,#cfd8dc)"><p style="margin:0;color:#8a979d;font-size:16px">Open from eight to four, closed on Sundays</p></div>'),
    'contrast-on-picture',
  ],
  [
    'pale words inside a drawing',
    '<!doctype html><html lang="en" style="color-scheme:light dark"><title>Office</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main><h1>Harbour office</h1><svg width="320" height="120" role="img" aria-label="The harbour"><rect width="320" height="120" fill="#e8b96a"/><text x="20" y="60" font-size="17" fill="#fff4dc">The old dairy</text></svg></main></body></html>',
    'contrast-on-picture',
    'FAIL',
    '--site',
  ],
  [
    'dark words on a picture',
    '<!doctype html><html lang="en" style="color-scheme:light dark"><title>Office</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main style="padding:20px;background:linear-gradient(90deg,#fff,#cfd8dc)"><h1 style="color:#10181c">Harbour office</h1><p style="margin:0;color:#10181c;font-size:16px">Open from eight to four, closed on Sundays</p></main></body></html>',
    '!contrast-on-picture',
  ],
  [
    'a form with a field called children',
    js(ask.replace('<textarea', '<input name="children" aria-label="Children" class="a-input" style="font-size:16px"><textarea'), 'ask.onsubmit = e => { e.preventDefault(); out.textContent = m.value ? "Thank you, we will write back" : "Please write a message"; if (!m.value) m.focus(); }'),
    'no fail',
  ],
  [
    'seen: a word broken in the middle',
    js('<div style="flex:none;width:64px;overflow-wrap:anywhere;font-size:14px">Mountain Clothbound</div>'),
    'craft', 'LOOK', 'none', /broken in the middle/,
  ],
  [
    'seen: tiny letters on a phone',
    js('<p style="flex:none;font-size:10px">69 days old</p>'),
    'craft', 'LOOK', 'none', /under 12px on a phone/,
  ],
  [
    'seen: delete beside another button on a phone',
    js(`<div style="flex:none;display:flex;gap:6px"><button ${B.replace('display:block;', '')}>Urgent</button><button ${B.replace('display:block;', '')}>Delete</button></div>`),
    'craft', 'LOOK', 'none', /a thumb slips/,
  ],
  [
    'seen: two fields side by side, one lower',
    js('<form style="flex:none;display:grid;grid-template-columns:120px 120px;gap:12px"><label>Miles from the race point to the loft<input class="a-input" style="display:block;width:100%"></label><label>Yards<input class="a-input" style="display:block;width:100%"></label></form>'),
    'craft', 'LOOK', 'none', /stand \d+px apart in height/,
  ],
  [
    'seen: a box that sticks out past the text above',
    '<!doctype html><html lang="en"><title>Club</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main style="padding:16px"><h1>Club</h1><div style="width:300px"><h2 style="margin:0 0 0 8px">Join us</h2><div style="border:1px solid;height:80px">Your name</div></div></main></body></html>',
    'craft', 'LOOK', 'none', /sticks out 8px/,
  ],
  [
    'seen: two boxes that nearly end together',
    js('<div style="flex:none;width:340px"><div style="border:1px solid;height:60px;width:320px">One</div><div style="border:1px solid;height:60px;width:306px">Two</div></div>'),
    'craft', 'LOOK', 'none', /end 14px apart/,
  ],
  [
    'seen: a page that is not in the middle',
    '<!doctype html><html lang="en"><title>Desk</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main style="margin:0 64px 0 24px"><h1>Desk</h1><section style="border:1px solid;height:300px">Shelves</section></main></body></html>',
    'craft', 'LOOK', 'none', /begins 24px from the left and ends 64px/,
  ],
  [
    'seen: five lines beside a column with room',
    js('<table style="flex:none;width:700px;table-layout:fixed;border-collapse:collapse"><tr><th style="width:400px">Place</th><th style="width:110px">Caller</th><th>Note</th></tr>' + ['Gutter', 'Pram', 'Chimney', 'Hedge'].map((p, i) => `<tr><td>${p}</td><td>${i ? 'Ann Lee' : 'The Ancient Society of Allotment Holders and Sweet Pea Growers of Upper Edge'}</td><td>none</td></tr>`).join('') + '</table>'),
    'craft', 'LOOK', 'none', /to spare in every row/,
  ],
  [
    'seen: words on the lower edge of their box',
    js('<div style="flex:none;border:1px solid;width:120px;height:48px;padding-top:12px;box-sizing:border-box;line-height:18px">Black Pepper Tomme</div>'),
    'craft', 'LOOK', 'none', /touch the lower edge/,
  ],
  [
    'seen: a bar that hides what one jumps to',
    '<!doctype html><html lang="en"><title>Club</title><meta name="viewport" content="width=device-width"><body style="margin:0"><header style="position:sticky;top:0;height:56px;background:#fff">Club</header><main><h1>Club</h1><div style="height:2000px"></div><label>Name <input style="font-size:16px;height:44px"></label></main></body></html>',
    'craft', 'LOOK', 'none', /stays at the top and hides/,
  ],
  [
    'bars that fill a phone on its side',
    js('<div style="position:fixed;inset:auto 0 0;height:170px;background:Canvas">Basket</div>'),
    'fit-height',
    'LOOK',
  ],
  [
    'words that collide when set wider',
    page.replace(
      '<main',
      '<div style="flex:none;width:300px"><div style="margin:0;height:44px">Two lines of words that fit in here now, and only just fit, as you can see</div><div style="margin:0">Below them</div></div><main',
    ),
    'text-spacing',
    'LOOK',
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
  [
    'a button with no room for another language',
    '<!doctype html><html lang="en"><title>Desk</title><meta name="viewport" content="width=device-width"><body style="margin:0"><main style="padding:16px"><h1>Desk</h1><button type="button" style="display:block;box-sizing:border-box;width:112px;height:48px;padding:0 4px;white-space:nowrap;font-size:16px">Add a singer</button></main></body></html>',
    'long-text',
  ],
  [
    'a short date that needs no room for a monster word',
    js('<p style="flex:none;width:120px;white-space:nowrap">Wed 4 Mar</p>'),
    '!long-text',
  ],
  ['very long word, app screen', js('<p style="white-space:nowrap;flex:none">Short label</p>'), 'long-text'],
  [
    'very long word, website',
    js('<p style="white-space:nowrap;flex:none;overflow:hidden;width:200px">Short label</p>'),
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

const check = ([name, html, want, level = 'FAIL', states = 'none', words = /./], i) =>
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
          : want?.startsWith('!')
            ? !found.some(f => f.rule === want.slice(1)) // this one must not come
          : want
            ? found.some(f => f.rule === want && f.level === level && words.test(f.text))
            : !found.filter(f => f.rule !== 'empty-area').length, // the settings page these are built on is narrow on purpose
        name,
        `expected ${want || 'nothing'}, got\n      ${seen}`,
      ]);
    });
  });
const queue = cases.map((c, i) => [c, i]),
  results = [];
await Promise.all(
  Array.from({ length: Math.min(5, Math.max(2, os.availableParallelism())) }, async () => {
    for (let x; (x = queue.shift());) results[x[1]] = await check(...x);
  }),
);
for (const [ok, name, why] of results) console.log(ok ? `ok    ${name}` : `FAIL  ${name}: ${why}`);
fs.rmSync(dir, { recursive: true, force: true });
const bad = results.filter(r => !r[0]).length;
console.log(`\n${results.length - bad} of ${results.length} as expected`);
process.exit(bad ? 1 : 0);
