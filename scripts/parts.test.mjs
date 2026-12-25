// Gives every part empty, single, zero, negative, huge, missing and hostile data, and fails on a crash, on NaN or undefined on screen, and on text that runs as code.
//   node scripts/parts.test.mjs [time zone]      Takes about 10 seconds: three browsers share the cases. The cases are in parts.test.html: add one for every part you add or repair.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './chrome.mjs';
const home = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  type = { html: 'text/html', css: 'text/css', js: 'text/javascript' };
const server = http.createServer((q, r) => {
  const f = path.join(home, path.normalize(new URL(q.url, 'http://x').pathname));
  fs.readFile(f, (e, d) =>
    e || !f.startsWith(home)
      ? r.writeHead(404).end()
      : r
          .writeHead(200, {
            'content-type': (type[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8',
          })
          .end(d),
  );
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
// Each browser does every third case; together they do them all, which is counted below
const BROWSERS = 3;
const share = async part => {
  const b = await openBrowser('parts-test');
  try {
    await b.send('Page.enable');
    await b.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
    await b.send('Emulation.setTimezoneOverride', { timezoneId: process.argv[2] || 'Europe/London' });
    const ready = new Promise(r => b.on('Page.loadEventFired', r));
    await b.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/scripts/parts.test.html` });
    await ready;
    return await b.run(`go(${part}, ${BROWSERS})`, 120000);
  } finally {
    await b.quit();
  }
};
let bad = 1;
try {
  const all = await Promise.all(Array.from({ length: BROWSERS }, (_, i) => share(i))),
    sum = k => all.reduce((n, r) => n + r[k], 0),
    out = all.flatMap(r => r.out),
    count = all[0].count;
  if (sum('ran') !== count) out.push(`only ${sum('ran')} of ${count} cases ran`);
  if (sum('xss')) out.push(`text ran as code ${sum('xss')} times`);
  bad = out.length;
  out.forEach(x => console.log('FAIL ', x));
  console.log(bad ? `\n${bad} wrong` : `all ${count} cases hold`);
} catch (e) {
  console.error(e.message);
} finally {
  server.close();
}
process.exit(bad ? 1 : 0);
