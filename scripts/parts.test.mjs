// Gives every part empty, single, zero, negative, huge, missing and hostile data, and fails on a crash, on NaN or undefined on screen, and on text that runs as code.
//   node scripts/parts.test.mjs [time zone]      Takes about 20 seconds. The cases are in parts.test.html: add one for every part you add or repair.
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
const b = await openBrowser('parts-test');
let bad = 1;
try {
  await b.send('Page.enable');
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
  await b.send('Emulation.setTimezoneOverride', { timezoneId: process.argv[2] || 'Europe/London' });
  const ready = new Promise(r => b.on('Page.loadEventFired', r));
  await b.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/scripts/parts.test.html` });
  await ready;
  const r = await b.send('Runtime.evaluate', { expression: 'go()', awaitPromise: true, returnByValue: true }, 120000);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  const { out, xss, count } = r.result.value;
  bad = out.length + (xss ? 1 : 0);
  out.forEach(x => console.log('FAIL ', x));
  if (xss) console.log(`FAIL  text ran as code ${xss} times`);
  console.log(bad ? `\n${bad} wrong` : `all ${count} cases hold`);
} catch (e) {
  console.error(e.message);
} finally {
  await b.quit();
  server.close();
}
process.exit(bad ? 1 : 0);
