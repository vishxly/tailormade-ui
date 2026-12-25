// Starts Chrome, Edge or Chromium for the scripts here and talks to it through a pipe. No dependencies.
// Not over a WebSocket: Node closes one, without a word, when an answer is over 4 MB, and a picture of a page with photographs often is.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const wait = ms => new Promise(r => setTimeout(r, ms));
const PLACES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/snap/bin/chromium',
];

// Returns { send(method, params, most), on(event, handler), run(expression, most), quit() } for one tab, in a profile that is thrown away afterwards
export async function openBrowser(name = 'page-check', flags = []) {
  if (process.env.CHROME_PATH && !fs.existsSync(process.env.CHROME_PATH))
    throw new Error(`CHROME_PATH points to ${process.env.CHROME_PATH}, which is not there.`);
  const bin = process.env.CHROME_PATH || PLACES.find(p => fs.existsSync(p));
  if (!bin) throw new Error('Chrome, Edge or Chromium was not found. Set CHROME_PATH to its program file.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), `${name}-`));
  const app = spawn(
    bin,
    [
      '--headless=new',
      `--user-data-dir=${profile}`,
      '--remote-debugging-pipe',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      ...flags,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  );
  // If this script is killed, nobody would close the browser: a small helper waits for that, closes it and removes the profile
  if (app.pid)
    spawn(
      process.execPath,
      [
        '-e',
        `const [me, it, dir] = process.argv.slice(1), alive = p => { try { process.kill(+p, 0); return true; } catch { return false; } };
        const t = setInterval(() => {
          if (alive(me)) return alive(it) || process.exit(); // still at work, or closed as it should be
          clearInterval(t);
          process.platform === 'win32' ? require('child_process').spawnSync('taskkill', ['/pid', it, '/t', '/f'], { windowsHide: true }) : process.kill(+it);
          setTimeout(() => { try { require('fs').rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {} process.exit(); }, 1000);
        }, 2000);`,
        String(process.pid),
        String(app.pid),
        profile,
      ],
      { detached: true, stdio: 'ignore', windowsHide: true },
    ).unref();
  const open = new Map(),
    events = new Map(),
    gone = new Promise(r => app.once('exit', r));
  let n = 0,
    session,
    parts = [],
    over = '';
  const end = why => {
    over ||= why;
    for (const [, , no] of open.values()) no(new Error(over));
    open.clear();
  };
  app.once('error', e => end('The browser did not start: ' + e.message));
  app.once('exit', () => end('The browser closed before it answered.'));
  app.stdio[3].on('error', () => {});
  const heard = text => {
    const d = JSON.parse(text);
    if (!d.id) return events.get(d.method)?.(d.params);
    const [late, yes, no] = open.get(d.id) || [];
    if (!yes) return;
    clearTimeout(late);
    open.delete(d.id);
    d.error ? no(new Error(d.error.message)) : yes(d.result);
  };
  app.stdio[4].on('data', b => {
    for (let i; (i = b.indexOf(0)) >= 0; b = b.subarray(i + 1)) {
      parts.push(b.subarray(0, i));
      const text = Buffer.concat(parts).toString();
      parts = [];
      heard(text);
    }
    if (b.length) parts.push(b);
  }); // each message ends in a zero
  const send = (method, params = {}, most = 40000) =>
    new Promise((yes, no) => {
      if (over) return no(new Error(over));
      const id = ++n,
        late = setTimeout(() => {
          if (open.delete(id)) no(new Error(`${method} had no answer within ${most / 1000} s`));
        }, most);
      open.set(id, [late, yes, no]);
      app.stdio[3].write(JSON.stringify({ id, method, params, ...(session ? { sessionId: session } : {}) }) + '\0');
    });
  const run = async (expression, most) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, most);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const quit = async () => {
    const s = session;
    session = undefined;
    if (s !== undefined || !over) send('Browser.close', {}, 3000).catch(() => {});
    await Promise.race([gone, wait(5000).then(() => app.kill())]);
    for (let i = 0; i < 20 && fs.existsSync(profile); i++) {
      try {
        fs.rmSync(profile, { recursive: true, force: true });
      } catch {
        await wait(150);
      }
    }
  }; // Windows frees the files a moment later
  try {
    let tab;
    for (let i = 0; i < 100 && !tab; i++) {
      tab = (await send('Target.getTargets', {}, 20000)).targetInfos.find(t => t.type === 'page');
      if (!tab) await wait(100);
    }
    if (!tab) throw new Error('The browser opened no page.');
    session = (await send('Target.attachToTarget', { targetId: tab.targetId, flatten: true })).sessionId;
  } catch (e) {
    await quit();
    throw e;
  }
  return { send, run, quit, on: (event, handler) => events.set(event, handler) };
}
