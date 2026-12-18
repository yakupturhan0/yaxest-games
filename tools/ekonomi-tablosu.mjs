/* Sunucunun elmas mağazası için oyun verisi tablosu üretir: server/ekonomi-veri.js
   Kaynak: diyar/runes.js (rün nadirlikleri), diyar/sim.js (silah seviye şartları), economy.js (karakter fiyatları) ve diyar/shop.js (3B kostüm paketleri).
   Rün, silah ya da mağaza karakteri ekleyince/değiştirince yeniden çalıştır:
     node tools/ekonomi-tablosu.mjs
   Sunucu fiyatı ve verilecek eşyayı bu tablodan hesaplar; istemcinin söylediği fiyata bakmaz (bkz. server/elmas.js). */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const root = new URL('..', import.meta.url).pathname;
const Y = require(root + 'diyar/sim.js');

const rsrc = readFileSync(root + 'diyar/runes.js', 'utf8');
const rm = rsrc.match(/\nvar R=(\{[\s\S]*?\n\});/);
if (!rm) throw new Error('runes.js içinde R tablosu bulunamadı');
const R = vm.runInNewContext('(' + rm[1] + ')');
const RUN = [[], [], [], [], []];
for (const k of Object.keys(R)) { const r = R[k].r | 0; if (r >= 0 && r <= 4) RUN[r].push(k); }

const SIL = {};
for (const c of Object.keys(Y.WEAPONS)) SIL[c] = Y.WEAPONS[c].map(w => w.lv | 0);

const esrc = readFileSync(root + 'economy.js', 'utf8');
const sm = esrc.match(/var SP=(\[[\s\S]*?\]);/);
if (!sm) throw new Error('economy.js içinde SP listesi bulunamadı');
const SP = vm.runInNewContext('(' + sm[1] + ')');
const lm = esrc.match(/LOCK=(\{[^}]*\})/);
const LOCK = lm ? vm.runInNewContext('(' + lm[1] + ')') : {};
const ssrc = readFileSync(root + 'diyar/shop.js', 'utf8');
const pm = ssrc.match(/var PAK3=(\[[^\]]*\]);/);
if (!pm) throw new Error('shop.js içinde PAK3 listesi bulunamadı');
const PAK3 = vm.runInNewContext('(' + pm[1] + ')');
const KAR = {};
for (const [id, , fiyat] of SP) if (PAK3.includes(id) && !LOCK['sp:' + id] && fiyat > 0) KAR[id] = Math.max(30, Math.ceil(fiyat / 8));

const VERI = { RUN, SIL, KAR, MATS: Object.keys(Y.MATS) };
writeFileSync(root + 'server/ekonomi-veri.js',
  '/* OTOMATİK ÜRETİLDİ: node tools/ekonomi-tablosu.mjs — elle düzenleme. Elmas mağazası için oyun verisi:\n'
  + '   RUN: nadirliğe göre rün kimlikleri, SIL: sınıf → silah kademesi seviye şartları, KAR: 3B kostüm paketi → elmas fiyatı, MATS: geçerli malzeme anahtarları. */\n'
  + 'export const EKV = ' + JSON.stringify(VERI) + ';\n');
console.log('server/ekonomi-veri.js yazıldı:', RUN.map(x => x.length).join('/'), 'rün,', Object.keys(SIL).length, 'sınıf,', Object.keys(KAR).length, 'karakter');
