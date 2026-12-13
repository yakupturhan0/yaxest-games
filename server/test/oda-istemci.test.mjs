/* Çalıştır: node server/test/oda-istemci.test.mjs
   room.js'in yeni taşıma katmanını Oda sunucu nesnesine bağlayıp uçtan uca dener (yalnızca bellekte). */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import { Depo } from './sahte-ortam.mjs';
import { Oda } from '../worker.js';
globalThis.Response = class { constructor(b, i) { this.body = b; Object.assign(this, i || {}); } };
const odalar = new Map();
function odaAl(k) { if (!odalar.has(k)) { const st = new Depo(), socks = []; let al = null; st.deleteAll = async () => st.m.clear(); st.setAlarm = async t => { al = t; }; st.getAlarm = async () => al;
  odalar.set(k, new Oda({ storage: st, acceptWebSocket: (w, t) => { w.tags = t; socks.push(w); }, getWebSockets: t => socks.filter(w => !w.kapali && (!t || w.tags.includes(t))) }, {})); } return odalar.get(k); }
const tick = () => new Promise(r => setTimeout(r, 5));
class SunucuUc { constructor(c) { this.c = c; this.kapali = false; this.a = null; }
  send(t) { if (!this.kapali) setTimeout(() => this.c.onmessage && this.c.onmessage({ data: t }), 0); }
  close() { if (this.kapali) return; this.kapali = true; setTimeout(() => { this.c.readyState = 3; this.c.onclose && this.c.onclose(); }, 1); }
  serializeAttachment(a) { this.a = structuredClone(a); } deserializeAttachment() { return this.a && structuredClone(this.a); } }
globalThis.WebSocketPair = class { constructor() { const s = WebSocketPair.son; this[0] = s; this[1] = s; } };
class WS { constructor(url) { this.readyState = 0; const u = new URL(url); const o = odaAl(u.searchParams.get('g') + '/' + u.searchParams.get('c'));
    this.o = o; this.s = new SunucuUc(this); WebSocketPair.son = this.s;
    o.fetch({ url, headers: { get: h => h === 'upgrade' ? 'websocket' : null } }).then(() => { if (!this.s.kapali) this.readyState = 1; }); }
  send(t) { this.o.webSocketMessage(this.s, t); }
  close() { if (this.readyState === 3) return; this.readyState = 3; this.o.webSocketClose(this.s); this.s.kapali = true; setTimeout(() => this.onclose && this.onclose(), 1); } }
const src = fs.readFileSync(new URL('../../room.js', import.meta.url), 'utf8');
const parca = src.slice(src.indexOf('var RELAY='), src.indexOf('/* Aynı tarayıcıdaki'));
const ctx = { WebSocket: WS, setTimeout, clearTimeout, JSON, Math, Date, Object, Promise, Error, encodeURIComponent, console };
vm.createContext(ctx); vm.runInContext(parca + ';this.Online=Online;', ctx);
const { Online } = ctx;
const gelen = []; let link = null;
const sv = await Online.host('tavla', 'ABCDE', l => { link = l; l.onmessage = m => gelen.push(m); });
const g = await Online.join('tavla', 'ABCDE'); const gg = []; g.onmessage = m => gg.push(m); let gKapandi = false; g.onclose = () => { gKapandi = true; };
await tick(); assert.ok(link, 'host misafiri gördü');
g.send({ t: 'hello' }); await tick(); assert.deepEqual(gelen[0], { t: 'hello' });
link.send({ t: 'welcome', seat: 1 }); await tick(); assert.deepEqual(gg[0], { t: 'welcome', seat: 1 });
await assert.rejects(Online.join('tavla', 'ZZZZZ'), /timeout/);
await assert.rejects(Online.host('tavla', 'ABCDE', () => {}), e => e.type === 'unavailable-id');
sv.close(); await new Promise(r => setTimeout(r, 300)); assert.ok(gKapandi, 'oda kapanınca misafire bildirildi');
console.log('uçtan uca: tamam');
