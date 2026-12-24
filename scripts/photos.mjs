#!/usr/bin/env node
// Finds free photographs and lays them out on one numbered sheet, so that you choose by looking and not by title. No account, no dependencies.
//   node photos.mjs "beekeeper opening a hive" [more searches ...] [--wide | --tall] [--out sheet.png]
//   node photos.mjs --look https://…/a.jpg https://…/b.jpg [--out sheet.png]      any addresses you found another way
// Prints number, size, licence, maker and address. Only the search words leave this computer: write no names of people or customers.
import { openBrowser } from './chrome.mjs';
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2),
  take = n => {
    const i = args.indexOf(n);
    return i < 0 ? undefined : args.splice(i, n === '--out' ? 2 : 1)[n === '--out' ? 1 : 0];
  };
const out = take('--out') || 'photos.png',
  look = take('--look'),
  wide = take('--wide'),
  tall = take('--tall'),
  odd = args.find(a => a.startsWith('--'));
if (!args.length || odd) {
  console.error(
    `${odd ? `There is no option ${odd}.\n` : ''}Usage: node photos.mjs "words" ["more words"] [--wide | --tall] [--out sheet.png]\n       node photos.mjs --look <address> <address> [--out sheet.png]`,
  );
  process.exit(2);
}
const get = async u => {
  for (let i = 0; ; i++) {
    const r = await fetch(u, { headers: { 'user-agent': 'photo-sheet/1.0' }, signal: AbortSignal.timeout(20000) }),
      d = await r.json().catch(() => ({})),
      no = !r.ok ? d.detail || `answered ${r.status}` : d.error?.info;
    if (!no) return d;
    if (i > 4 || /throttled/i.test(no)) throw new Error(no.replace(/ See http.*/, ''));
    await new Promise(w => setTimeout(w, Math.min(15, +r.headers.get('retry-after') || 2 * (i + 1)) * 1000)); // the free libraries are often busy for a moment
  }
};
const plain = t => (t || '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const LIBRARIES = {
  Openverse: async q => {
    const d = await get(
      `https://api.openverse.org/v1/images/?page_size=20&license_type=commercial,modification&size=large${wide ? '&aspect_ratio=wide' : tall ? '&aspect_ratio=tall' : ''}&q=${encodeURIComponent(q)}`,
    );
    return d.results.map(p => ({
      url: p.url,
      small: p.thumbnail,
      w: p.width,
      h: p.height,
      by: p.creator,
      licence: `${p.license} ${p.license_version || ''}`.trim(),
      page: p.foreign_landing_url,
      what: p.title,
    }));
  },
  'Wikimedia Commons': async q => {
    const d = await get(
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=40&gsrsearch=${encodeURIComponent(`${q} filetype:bitmap filew:>1800`)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920&iiextmetadatafilter=LicenseShortName|Artist`,
    );
    return Object.values(d.query?.pages || {})
      .sort((a, b) => a.index - b.index)
      .map(({ title, imageinfo: [i] }) => ({
        url: (i.thumburl || i.url).replace(/\?utm_.*/, ''),
        small: i.thumburl?.replace(/\?.*/, '').replace('/1920px-', '/500px-'),
        w: i.width,
        h: i.height,
        by: plain(i.extmetadata?.Artist?.value),
        licence: i.extmetadata?.LicenseShortName?.value,
        page: i.descriptionurl,
        what: title.replace(/^File:|\.\w+$/g, ''),
      }))
      .filter(p => (wide ? p.w > p.h * 1.2 : tall ? p.h > p.w * 1.1 : true));
  },
};
const closed = new Set();
let list = [];
if (look) list = args.map(url => ({ url }));
else
  for (const q of args)
    for (const [name, search] of Object.entries(LIBRARIES))
      try {
        if (closed.has(name)) continue;
        const found = await search(q);
        console.log(`${name}, "${q}": ${found.length} found`);
        list.push(...found);
      } catch (e) {
        console.log(`${name}, "${q}": no answer (${e.message})`);
        if (/throttled/i.test(e.message)) closed.add(name); // it will not answer the next one either
      }
list = list.filter((p, i) => list.findIndex(o => o.url === p.url) === i).slice(0, 40);
if (!list.length) {
  console.log(
    `Nothing to show. The libraries allow few searches from one place. Another way: search the web for site:pexels.com/photo and your words. The number in such a page's address\ngives the picture: https://images.pexels.com/photos/NUMBER/pexels-photo-NUMBER.jpeg?auto=compress&w=1600\nThen: node photos.mjs --look <address> <address>`,
  );
  process.exit(1);
}
const b = await openBrowser('photos'),
  safe = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
await b.send('Page.enable');
await b.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
await b.run(
  `document.body.innerHTML = ${JSON.stringify(
    `<style>body{margin:12px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;font:700 22px sans-serif}figure{margin:0;position:relative}img{width:100%;height:250px;object-fit:contain;background:#ddd;display:block}figcaption{position:absolute;left:0;top:0;padding:2px 9px;background:#000;color:#fff}</style>` +
      list
        .map(
          (p, i) =>
            `<figure><img referrerpolicy="no-referrer" src="${safe(p.small || p.url)}"><figcaption>${i + 1}</figcaption></figure>`,
        )
        .join(''),
  )}`,
);
const ok = await b.run(
  `Promise.all([...document.images].map(i => new Promise(r => { const end = () => r(i.naturalWidth ? [i.naturalWidth, i.naturalHeight] : 0); i.complete ? end() : (i.onload = i.onerror = end, setTimeout(end, 15000)); })))`,
);
const height = await b.run('document.documentElement.scrollHeight');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(
  out,
  Buffer.from(
    (
      await b.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width: 1500, height, scale: 1 },
      })
    ).data,
    'base64',
  ),
);
await b.quit();
list.forEach((p, i) =>
  console.log(
    ok[i]
      ? `${i + 1}. ${p.w || ok[i][0]}x${p.h || ok[i][1]}  ${[p.licence, p.by && 'by ' + p.by, p.what].filter(Boolean).join(', ').slice(0, 130)}\n   ${p.url}${p.page ? `\n   source: ${p.page}` : ''}`
      : `${i + 1}. does not load: ${p.url}`,
  ),
);
console.log(`\nSheet: ${path.resolve(out)}. Look at it, then open the best two at full size before you choose.`);
process.exit(ok.some(Boolean) ? 0 : 1);
