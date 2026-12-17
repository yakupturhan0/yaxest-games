/* Başarım unvan listesi istemci (diyar/extra.js, diyar/unvan.js) ve sunucu (server/unvan.js) arasında aynı olmalı */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { BASARIM, unvanCoz } from '../unvan.js';
const kok = new URL('../../', import.meta.url);
const ex = readFileSync(new URL('diyar/extra.js', kok), 'utf8'), un = readFileSync(new URL('diyar/unvan.js', kok), 'utf8');
const ach = [...ex.slice(ex.indexOf('var ACH=['), ex.indexOf('];', ex.indexOf('var ACH=['))).matchAll(/\{id:'(\w+)',n:'(?:[^'\\]|\\.)*',d:'(?:[^'\\]|\\.)*',t:'((?:[^'\\]|\\.)*)'/g)].map(m => [m[1], m[2].replace(/\\'/g, "'")]);
const achr = Object.fromEntries([...un.match(/var ACHR=\{([^}]*)\}/)[1].matchAll(/(\w+):(\d)/g)].map(m => [m[1], +m[2]]));
assert.equal(ach.length, 39, 'başarım sayısı');
assert.equal(Object.keys(BASARIM).length, 39);
assert.equal(new Set(ach.map(a => a[0])).size, 39, 'kimlikler benzersiz');
for (const [id, t] of ach) {
  assert.ok(BASARIM[id], 'sunucuda yok: ' + id); assert.equal(BASARIM[id][0], t, 'unvan yazısı farklı: ' + id);
  assert.equal(achr[id], BASARIM[id][1], 'nadirlik farklı: ' + id);
  assert.deepEqual(unvanCoz('a:' + id, { adm: false, ut: [] }), { i: 'a:' + id, t, r: BASARIM[id][1] });
}
const say = [0, 0, 0, 0, 0, 0]; Object.values(BASARIM).forEach(b => say[b[1]]++);
console.log('nadirlik dağılımı (yaygın, nadir, epik, efsanevi):', say.slice(1, 5).join(', '));
console.log('unvan listesi: tamam (39 başarım + Kurucu = 40)');
