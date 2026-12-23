// node data.check.mjs: the brief’s totals add up, November has 37 firings, and no two firings share a kiln
import assert from 'node:assert/strict'; import * as d from './js/data.js';
const sum = a => a.reduce((x, y) => x + y, 0), l = d.load();
assert.equal(sum(d.IN.map(x => x.value)), 16620); assert.equal(sum(d.OUT.map(x => x.value)), 15020); assert.equal(sum(d.OWED.map(x => x.sum)), 612); assert.equal(d.OWED.length, 9); assert.equal(sum(d.SHELF.map(x => x.n)), 17);
assert.equal(l.filter(e => d.fires(e) && new Date(e.start).getMonth() === 10).length, 37);
for (const e of l) if (e.kiln) { assert(!d.clash(e.kiln, e.start, e.end, e.id), d.called(e) + d.span(e)); if (d.fires(e)) assert(e.end - e.start >= 8 * d.HOUR && e.end - e.start <= 14 * d.HOUR); }
const wed = +new Date(2026, 11, 2, 17); assert(d.clash('k1', wed, wed + 6 * d.HOUR)); assert(!d.clash('k2', wed, wed + 6 * d.HOUR)); assert.equal(d.nextFree('k1', wed, 12 * d.HOUR), +new Date(2026, 11, 3, 6)); console.log('ok', l.length);
