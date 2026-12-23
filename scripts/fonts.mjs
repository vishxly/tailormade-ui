// Moves a site off Google's font servers: downloads the fonts its pages link to, with their licences, and points the pages at the copies.
//   node fonts.mjs <page.html | style.css | folder> [--out fonts folder]
// Keeps Latin (with accents) and any other alphabet the pages themselves use. No dependencies. Needs Node 18 or newer and internet, once.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2),
  at = args.indexOf('--out'),
  target = args[0],
  wrong = args.find((a, i) => i && a !== '--out' && i !== at + 1);
if (!target || target.startsWith('--') || wrong || (at > 0 && !args[at + 1])) {
  console.error('Usage: node fonts.mjs <page.html | style.css | folder> [--out dir]');
  process.exit(2);
}
if (!fs.existsSync(target)) {
  console.error(`No such file or folder: ${target}`);
  process.exit(2);
}

const folder = fs.statSync(target).isDirectory(),
  out = path.resolve(at > 0 ? args[at + 1] : path.join(folder ? target : path.dirname(target), 'fonts')),
  files = (folder ? fs.readdirSync(target, { recursive: true }).map(f => path.join(target, f)) : [target])
    .filter(f => /\.(html|css|js|json)$/.test(f) && !f.includes('node_modules'))
    .map(f => ({ f, text: fs.readFileSync(f, 'utf8') })),
  LINK = /https:\/\/fonts\.googleapis\.com\/css2\?[^"')\s]+/g,
  slug = family => family.toLowerCase().replace(/\W+/g, '-'),
  linked = files.filter(({ f, text }) => /\.(html|css)$/.test(f) && text.match(LINK));
if (!linked.length) {
  console.log('No page here links to Google Fonts.');
  process.exit(0);
}

// One entry per family: the widest set of weights and widths that any page asks for
const families = {},
  links = url => new URL(url.replace(/&amp;/g, '&')).searchParams.getAll('family');
const widest = (a, b) => {
  const numbers = [a, b].flatMap(v => v.split('..').map(Number)).sort((x, y) => x - y);
  return `${numbers[0]}..${numbers.at(-1)}`;
};
for (const { text } of linked)
  for (const url of text.match(LINK))
    for (const spec of links(url)) {
      const [name, rest = ''] = spec.split(':'),
        [axes = '', sets = ''] = rest.split('@'),
        old = families[name];
      if (!old) families[name] = { axes, sets: sets.split(';') };
      else if (old.axes !== axes) {
        console.error(
          `${name} is asked for with different axes (${old.axes || 'none'}, ${axes || 'none'}). Make them the same first.`,
        );
        process.exit(1);
      } else if (rest.includes('..'))
        old.sets = [
          old.sets[0]
            .split(',')
            .map((v, i) => (v.includes('..') ? widest(v, sets.split(',')[i]) : v))
            .join(','),
        ];
      else old.sets = [...new Set([...old.sets, ...sets.split(';')])].sort();
    }

const get = async (url, type) => {
  // A current browser's name, or Google sends an old and larger format
  const r = await fetch(url, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    },
  });
  if (!r.ok) throw new Error(`${r.status} for ${url}`);
  return type === 'text' ? r.text() : Buffer.from(await r.arrayBuffer());
};
const used = new Set(
    files
      .flatMap(({ text }) => [...text])
      .map(c => c.codePointAt(0))
      .filter(c => c > 0x24f),
  ),
  covers = range =>
    range.split(',').some(part => {
      const [a, b = a] = part
          .trim()
          .slice(2)
          .split('-')
          .map(h => [parseInt(h.replaceAll('?', '0'), 16), parseInt(h.replaceAll('?', 'F'), 16)]),
        from = a[0],
        to = b[1];
      return [...used].some(c => c >= from && c <= to);
    });

fs.mkdirSync(out, { recursive: true });
let bytes = 0;
for (const [name, { axes, sets }] of Object.entries(families)) {
  const id = slug(name),
    query = name.replace(/ /g, '+') + (axes ? `:${axes}@${sets.join(';')}` : ''),
    css = await get(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, 'text'),
    faces = [...css.matchAll(/\/\* (.+?) \*\/\s*(@font-face \{[^}]+\})/g)],
    kept = [],
    saved = new Map();
  for (const [, subset, face] of faces) {
    if (!/^latin(-ext)?$/.test(subset) && !covers(face.match(/unicode-range: ([^;]+)/)[1])) continue;
    const url = face.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/)[1];
    if (!saved.has(url)) {
      const own = new Set(faces.filter(x => x[1] === subset).map(x => x[2].match(/url\(([^)]+)/)[1])).size > 1, // or one file holds every weight
        weight = own && face.match(/font-weight: (\d+);/)?.[1],
        file = [id, subset.replace(/\W/g, ''), weight].filter(Boolean).join('-') + '.woff2',
        data = await get(url);
      if (data.subarray(0, 4).toString() !== 'wOF2') throw new Error(`Not a font: ${url}`);
      fs.writeFileSync(path.join(out, file), data);
      bytes += data.length;
      saved.set(url, file);
    }
    kept.push(face.replace(url, saved.get(url)));
  }
  fs.writeFileSync(
    path.join(out, id + '.css'),
    `/* ${name}, SIL Open Font License: see ${id}-OFL.txt */\n${kept.join('\n')}\n`,
  );
  try {
    fs.writeFileSync(
      path.join(out, id + '-OFL.txt'),
      await get(`https://raw.githubusercontent.com/google/fonts/main/ofl/${id.replaceAll('-', '')}/OFL.txt`),
    );
  } catch {
    console.log(
      `Found no licence text for ${name}. Look it up at fonts.google.com and put it in ${out} before you publish.`,
    );
  }
  console.log(`${name}: ${saved.size} file${saved.size === 1 ? '' : 's'}`);
}

for (const { f, text } of linked) {
  const here = path.relative(path.dirname(f), out).replaceAll('\\', '/') || '.',
    sheets = url => links(url).map(s => `${here}/${slug(s.split(':')[0])}.css`);
  fs.writeFileSync(
    f,
    text
      .replace(
        /<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"( crossorigin)?>[ \t]*(\r?\n(?=<link))?/g,
        '',
      )
      .replace(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)">/g, (_, url) =>
        sheets(url)
          .map(s => `<link rel="stylesheet" href="${s}">`)
          .join('\n'),
      )
      .replace(/@import url\((['"]?)(https:\/\/fonts\.googleapis\.com\/css2\?[^"')]+)\1\);/g, (_, q, url) =>
        sheets(url)
          .map(s => `@import url('${s}');`)
          .join('\n'),
      ),
  );
  const left = /fonts\.(googleapis|gstatic)\.com/.test(fs.readFileSync(f, 'utf8'));
  console.log(`${left ? 'STILL links to Google, change by hand' : 'changed'}: ${f}`);
}
console.log(`${Math.round(bytes / 1024)} KB of fonts in ${out}`);
