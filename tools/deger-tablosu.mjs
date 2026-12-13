/* Sunucu için eşya değer tablosu üretir: server/degerler.js
   Kaynak: diyar/sim.js (MATS, WEAPONS, ARMOR, PETD, eggPrice) ve diyar/runes.js (R).
   Değerler istemcinin YK.val() hesabıyla aynıdır. Oyuna eşya ekleyince ya da fiyat değiştirince yeniden çalıştır:
     node tools/deger-tablosu.mjs
   Sunucu bu tabloyu "oyuncunun serveti ne kadar hızlı artıyor" denetiminde kullanır (bkz. worker.js snap). */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const root = new URL('..', import.meta.url).pathname;
const Y = require(root + 'diyar/sim.js');

/* runes.js tarayıcı için yazılmış (window.YR); yalnızca R tablosunu ayrı bir bağlamda çıkarıyoruz. */
const src = readFileSync(root + 'diyar/runes.js', 'utf8');
const m = src.match(/\nvar R=(\{[\s\S]*?\n\});/);
if (!m) throw new Error('runes.js içinde R tablosu bulunamadı');
const R = vm.runInNewContext('(' + m[1] + ')');

const costVal = c => { let v = 0; if (!c) return 0; for (const x in c) v += x === 'gold' ? c[x] : (Y.MATS[x] ? Y.MATS[x].v : 0) * c[x]; return v; };
const V = {};
for (const k of Object.keys(Y.MATS)) V['m:' + k] = Math.max(1, Y.MATS[k].v || 1);
for (const k of Object.keys(R)) V['r:' + k] = Math.max(1, Math.round(costVal(R[k].c) * .8));
for (const k of Object.keys(Y.WEAPONS)) Y.WEAPONS[k].forEach((d, i) => { V['w:' + k + ':' + i] = Math.round(costVal(d.c) * .8); });
for (const k of Object.keys(Y.ARMOR)) Y.ARMOR[k].forEach((d, i) => { V['z:' + k + ':' + i] = Math.round(costVal(d.c) * .8); });
for (const k of Object.keys(Y.PETD)) V['e:' + k] = Math.round(Y.eggPrice(k) * .5);

const out = '/* OTOMATİK ÜRETİLDİ: node tools/deger-tablosu.mjs — elle düzenleme. Eşya anahtarı → altın cinsinden değer (istemcideki YK.val ile aynı). */\n'
  + 'export const DEGER = ' + JSON.stringify(V) + ';\n';
writeFileSync(root + 'server/degerler.js', out);
console.log('server/degerler.js yazıldı:', Object.keys(V).length, 'eşya');
