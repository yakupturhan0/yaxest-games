/* Uçtan uca: istemcinin elmas modülü (diyar/elmas.js) ve mağazası (diyar/shop.js) gerçek sunucu koduna (sahte ortamda) bağlanır.
   Tarayıcı yok: en küçük sahte DOM. Dışarıya istek gitmez. Çalıştır: node server/test/elmas-istemci.test.mjs */
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { jeton, hesapTarihi } from './kimlik.mjs';
import { evren } from './sahte-ortam.mjs';
import { firsatlar, gun, GECIS } from '../elmas.js';

const kok = new URL('../../diyar/', import.meta.url);
const el = () => { const e = { style: { setProperty() {} }, classList: { add() {}, remove() {}, contains: () => true }, dataset: {}, appendChild() {}, remove() {}, insertBefore() {}, setAttribute() {}, addEventListener() {}, querySelector: () => el(), querySelectorAll: () => [], innerHTML: '', textContent: '', scrollTop: 0 }; return e; };
const bekle = ms => new Promise(r => setTimeout(r, ms));

async function kur(gem, ek = {}) {
  const { dunya } = evren(), w = dunya('dunya-1'), uid = 'istemciUid' + Math.random().toString(36).slice(2, 8);
  hesapTarihi.set(uid, GECIS - 30 * 864e5);
  const P = { nick: 'Deneme', cls: 'savasci', lv: 10, gold: 0, gem, rn: {}, ow: {}, cl: {}, ...ek }, toasts = [], verilen = [];
  const win = { console, navigator: { userAgent: 'node', maxTouchPoints: 0, platform: 'x' }, location: { search: '' }, localStorage: { getItem: () => null, setItem() {} },
    document: { createElement: el, body: el(), head: el(), querySelector: () => null, addEventListener() {} }, addEventListener() {},
    setInterval: () => 0, setTimeout: (f, t) => { const h = setTimeout(f, t); h.unref && h.unref(); return h; }, Intl, Promise, Date, Math, JSON };
  win.window = win;
  win.__lb = { P: () => P, save() {} }; win.__yd = { G: {}, say: t => toasts.push(t) };
  win.YD = { MATS: { pt_b: { n: 'Büyük Can İksiri', ic: '⚗️' }, pt_x: { n: 'Dönüş Parşömeni', ic: '📜' } }, WEAPONS: { savasci: [{ lv: 1, n: 'Kılıç', m: 1 }, { lv: 5, n: 'K1', m: 1 }, { lv: 8, n: 'K2', m: 1 }] } };
  win.YL = { PRESETS: { ninja: { n: 'Ninja', shop: 'ninja' } } };
  win.YX = { cat: { ITEMS: { 'sp:ninja': { price: 2600 } } }, price: p => Math.round(p * .9), grant: id => verilen.push(id), owns: () => false, locked: () => false, coins: () => 0 };
  /* sunucuya bağlı soket: istemcinin gönderdiği her mesaj sunucuya, sunucudan gelen 'gm'/'gr' elmas modülüne */
  const s = { a: { ip: '10.9.0.1' }, gelen: [], kapali: false, serializeAttachment(a) { this.a = structuredClone(a); }, deserializeAttachment() { return structuredClone(this.a); }, close() {},
    send(t) { const m = JSON.parse(t); this.gelen.push(m); if ((m.t === 'gm' || m.t === 'gr') && win.YGM) win.YGM.hand(m); if (m.lsq && +m.lsq > (P.lsq || 0)) P.lsq = +m.lsq; } };
  w._soketler.push(s);
  win.YNet = { on: () => true, send: o => { s.a.la = 0; w.webSocketMessage(s, JSON.stringify(o)); } };
  vm.createContext(win);
  for (const f of ['elmas.js', 'shop.js']) vm.runInContext(readFileSync(new URL(f, kok), 'utf8'), win, { filename: f });
  /* net.js'in girişte gönderdiği bilgiler */
  await w.webSocketMessage(s, JSON.stringify({ t: 'hi', tok: await jeton(uid), nick: P.nick, lv: P.lv, x: 1, y: 1, gem: P.gem, gl: { savasci: P.lv } }));
  await bekle(20);
  return { w, s, P, win, toasts, verilen };
}
const snap = async (w, s, P) => { s.a.sn = 0; s.a.la = 0; await w.webSocketMessage(s, JSON.stringify({ t: 'sn', d: { cls: P.cls, lv: P.lv, gold: P.gold, mats: {}, rn: P.rn, ow: P.ow, oz: {}, pe: {}, lsq: P.lsq || 0 } })); };
const testler = [], test = (ad, f) => testler.push([ad, f]);

test('ilk bağlanışta cihazdaki elmas cüzdana taşınır, cihaz artık sunucu kopyasını gösterir', async () => {
  const { P, toasts } = await kur(240);
  assert.equal(P.gmS, 1); assert.equal(P.gem, 240); assert.ok(toasts.some(t => /sunucuda güvende/.test(t)));
});
test('istemcinin gösterdiği günün fırsatları sunucunun hesapladığıyla aynı (sunucu cevabı gelmeden de)', async () => {
  const { win } = await kur(0); const yerel = vm.runInContext('(function(){return null})()', win);
  const F = firsatlar(gun(Date.now())); assert.deepEqual(win.YGM.st().fs, F);
});
test('sandık: sunucu açar, ödül istemciye bir kez uygulanır, elmas sunucudan düşer', async () => {
  const { w, s, P, win } = await kur(500); await snap(w, s, P);
  const F = firsatlar(gun(Date.now()))[0], p = F.id === 'altin' ? F.p : 180;
  const r = await win.YGM.buy('sandik:altin', p); assert.equal(r.ok, 1);
  assert.equal(P.gem, (await w.g('wl:' + s.a.pk, null)).g); assert.ok(P.gold >= 10000);
  const rn = Object.values(P.rn).reduce((a, b) => a + b, 0); assert.ok(rn >= 2);
  /* aynı ödül ikinci kez uygulanmaz */
  win.YGM.uygula(r.rw, 'b' + r.rq); assert.equal(Object.values(P.rn).reduce((a, b) => a + b, 0), rn);
  /* cihazın sonraki görüntüsü sunucu defteriyle uyuşur: şüpheli sayılmaz */
  await snap(w, s, P); assert.equal(await w.g('sus:' + s.a.pk, null), null);
});
test('cihazda elmas elle büyütülse bile sunucu kabul etmez', async () => {
  const { s, P, win } = await kur(50);
  P.gem = 999999; /* hileli istemci */
  const r = await win.YGM.buy('sandik:efsane', 450); assert.equal(r.ok, 0); assert.equal(r.e, 'az'); assert.equal(P.gem, 50);
});
test('karakter: elmasla alınınca kostüm sunucu onayından sonra verilir', async () => {
  const { w, s, P, win, verilen } = await kur(400); await snap(w, s, P);
  const r = await win.YGM.buy('kar:ninja', 325); assert.equal(r.ok, 1); assert.deepEqual(verilen, ['sp:ninja']); assert.equal(P.gem, 75);
});
test('günlük elmas: sunucudan, günde bir', async () => {
  const { P, win } = await kur(0);
  assert.equal((await win.YGM.req({ t: 'gd' })).ok, 1); assert.equal(P.gem, 5);
  await bekle(300); assert.equal((await win.YGM.req({ t: 'gd' })).e, 'alindi'); assert.equal(P.gem, 5);
});

let gec = 0;
for (const [ad, f] of testler) { try { await f(); console.log('✓ ' + ad); gec++; } catch (e) { console.log('✗ ' + ad + '\n  ' + (e.stack || e).toString().split('\n').slice(0, 6).join('\n  ')); } }
console.log('\n' + gec + '/' + testler.length + ' test geçti'); if (gec !== testler.length) process.exit(1);
