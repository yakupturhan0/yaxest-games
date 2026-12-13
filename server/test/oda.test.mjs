/* Masa oyunu oda aktarıcısı (Oda) testleri. Cloudflare'in WebSocket ve alarm API'leri bellekte taklit edilir.
   Çalıştır: node server/test/oda.test.mjs */
import assert from 'node:assert/strict';
import { Depo } from './sahte-ortam.mjs';
import { Oda } from '../worker.js';

globalThis.Response = class { constructor(b, i) { this.body = b; Object.assign(this, i || {}); } };
class Uc { constructor() { this.gelen = []; this.kapali = false; this.a = null; this.tags = []; }
  send(t) { if (!this.kapali) this.gelen.push(JSON.parse(t)); } close() { this.kapali = true; }
  serializeAttachment(a) { this.a = structuredClone(a); } deserializeAttachment() { return this.a && structuredClone(this.a); }
  son() { return this.gelen[this.gelen.length - 1]; } }
globalThis.WebSocketPair = class { constructor() { const s = new Uc(); this[0] = s; this[1] = s; } };

function oda() {
  const st = new Depo(), socks = []; let alarm = null;
  st.deleteAll = async () => { st.m.clear(); }; st.setAlarm = async t => { alarm = t; }; st.getAlarm = async () => alarm;
  const state = { storage: st, acceptWebSocket: (ws, tags) => { ws.tags = tags || []; socks.push(ws); }, getWebSockets: tag => socks.filter(w => !w.kapali && (!tag || w.tags.includes(tag))) };
  const o = new Oda(state, {}); o._alarm = () => alarm; return o;
}
async function bag(o, r, k) { const res = await o.fetch({ url: 'https://w/oda?g=tavla&c=ABCDE&r=' + r + '&k=' + k, headers: { get: h => h === 'upgrade' ? 'websocket' : null } }); return res.webSocket; }
const yolla = (o, ws, m) => o.webSocketMessage(ws, JSON.stringify(m));
const H = 'evsahibiAnahtar1', G1 = 'misafirBirAnahtar', G2 = 'misafirIkiAnahtar';
const testler = [], test = (ad, f) => testler.push([ad, f]);

test('oda sahibi ve misafir yalnızca kendi adlarına konuşabilir', async () => {
  const o = oda(), h = await bag(o, 'h', H); assert.equal(h.son().t, 'up');
  const g = await bag(o, 'g', G1); assert.equal(g.son().t, 'ok'); assert.deepEqual(h.son(), { t: 'hi', f: G1 });
  await yolla(o, g, { t: 'd', d: { hamle: 1 }, f: G2 }); /* başkası gibi görünmeye çalışır: f sunucuda üzerine yazılır */
  assert.deepEqual(h.son(), { f: G1, t: 'd', d: { hamle: 1 } });
  await yolla(o, g, { t: 'hostbye' }); await yolla(o, g, { t: 'hi', f: 'sahte1234' }); /* misafir bunları gönderemez */
  assert.equal(h.gelen.filter(m => m.t === 'hi').length, 1); assert.ok(!g.kapali);
  await yolla(o, h, { to: G1, t: 'd', d: { tahta: 2 } }); assert.deepEqual(g.son(), { t: 'd', d: { tahta: 2 } });
});
test('sahibi olan odayı başka biri ele geçiremez, oda sahibi anahtarı misafir olarak kullanılamaz', async () => {
  const o = oda(), h = await bag(o, 'h', H);
  const x = await bag(o, 'h', 'saldirganAnahtar'); assert.equal(x.son().t, 'busy'); assert.ok(x.kapali); assert.ok(!h.kapali);
  const y = await bag(o, 'g', H); assert.equal(y.son().t, 'nohost');
});
test('oda yoksa misafir giremez; oda dolunca yeni misafir alınmaz', async () => {
  const o = oda(); assert.equal((await bag(o, 'g', G1)).son().t, 'nohost');
  await bag(o, 'h', H); for (let i = 0; i < 8; i++) assert.equal((await bag(o, 'g', 'misafir000' + i)).son().t, 'ok');
  assert.equal((await bag(o, 'g', G2)).son().t, 'full');
});
test('misafirin bağlantısı koparsa aynı kimlikle döner; 25 sn dönmezse oda sahibine ayrıldı bildirilir', async () => {
  const o = oda(), h = await bag(o, 'h', H), g = await bag(o, 'g', G1);
  await o.webSocketClose(g); assert.ok(o._alarm());
  const g2 = await bag(o, 'g', G1); assert.equal(g2.son().t, 'ok'); assert.equal(h.gelen.filter(m => m.t === 'hi').length, 1);
  await o.webSocketClose(g2);
  const gd = await o.state.storage.get('gd'); gd[G1] -= 30e3; await o.state.storage.put('gd', gd); await o.alarm();
  assert.deepEqual(h.son(), { f: G1, t: 'bye' });
});
test('oda sahibi koparsa misafirler bekler; dönmezse oda kapanır ve misafirlere bildirilir', async () => {
  const o = oda(), h = await bag(o, 'h', H), g = await bag(o, 'g', G1);
  await o.webSocketClose(h); assert.ok(!g.gelen.some(m => m.t === 'hostbye'));
  const g2 = await bag(o, 'g', G2); assert.equal(g2.son().t, 'ok'); /* sahibi yokken gelen misafir */
  const h2 = await bag(o, 'h', H); assert.equal(h2.gelen[0].t, 'up'); assert.ok(h2.gelen.some(m => m.t === 'hi' && m.f === G2));
  await o.webSocketClose(h2); await o.state.storage.put('hd', Date.now() - 30e3); await o.alarm();
  assert.ok(g.gelen.some(m => m.t === 'hostbye')); assert.ok(g.kapali && g2.kapali); assert.equal(await o.state.storage.get('hk'), undefined);
});
test('oda sahibi misafiri atabilir; aşırı mesaj ve büyük mesaj düşer', async () => {
  const o = oda(), h = await bag(o, 'h', H), g = await bag(o, 'g', G1);
  for (let i = 0; i < 40; i++) await yolla(o, g, { t: 'd', d: i });
  assert.equal(h.gelen.filter(m => m.t === 'd').length, 25);
  await o.webSocketMessage(g, JSON.stringify({ t: 'd', d: 'x'.repeat(20000) }));
  await yolla(o, h, { to: G1, t: 'bye' }); assert.equal(g.son().t, 'bye'); assert.ok(g.kapali);
});

let gecti = 0;
for (const [ad, f] of testler) {
  try { await f(); gecti++; console.log('✓', ad); } catch (e) { console.log('✗', ad, '\n ', e.stack.split('\n').slice(0, 3).join('\n  ')); process.exitCode = 1; }
}
console.log(`\n${gecti}/${testler.length} test geçti`);
