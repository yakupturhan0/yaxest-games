/* Testler için sahte Cloudflare ortamı: Durable Object depolaması, WebSocket'ler ve dünyalar arası /kv çağrıları bellekte.
   Gerçek sunucuya, Firebase'e ya da Cloudflare'e hiçbir istek gitmez. */
import { World } from '../worker.js';

export class Depo {
  constructor() { this.m = new Map(); }
  async get(k) { const v = this.m.get(k); return v === undefined ? undefined : structuredClone(v); }
  async put(k, v) { this.m.set(k, structuredClone(v)); }
  async delete(k) { this.m.delete(k); }
}
export class Soket {
  constructor(a) { this.a = structuredClone(a || {}); this.gelen = []; this.kapali = false; }
  send(t) { this.gelen.push(JSON.parse(t)); }
  serializeAttachment(a) { this.a = structuredClone(a); }
  deserializeAttachment() { return structuredClone(this.a); }
  close() { this.kapali = true; }
  son(t) { return this.gelen.filter(m => !t || m.t === t).slice(-1)[0]; }
  hepsi(t) { return this.gelen.filter(m => m.t === t); }
  temizle() { this.gelen = []; }
}
export function evren(envEk = {}) {
  const dunyalar = new Map(), env = { ...envEk };
  env.WORLD = {
    idFromName: n => n,
    get: n => ({ fetch: async (u, init) => dunya(n).fetch(u instanceof Request ? u : new Request(u, init)) }),
  };
  function dunya(n) {
    if (!dunyalar.has(n)) {
      const soketler = [];
      const state = { storage: new Depo(), getWebSockets: () => soketler.filter(s => !s.kapali), acceptWebSocket: s => soketler.push(s), blockConcurrencyWhile: f => f() };
      const w = new World(state, env); w.wn = +String(n).split('-')[1] || 1; w._soketler = soketler; w._state = state;
      dunyalar.set(n, w);
    }
    return dunyalar.get(n);
  }
  return { env, dunya };
}
/* dünyaya giriş yapmış bir oyuncu ekler (hi adımı atlanır; kimlik doğrulama ayrı test edilir) */
export function oyuncu(w, ad, pk, ek = {}) {
  const s = new Soket({ id: 'id' + pk.slice(-6), pk, nick: ad, lv: 1, x: 100, y: 100, pt: 0, ct: 0, ip: '10.0.0.' + (w._soketler.length + 1), ev: 1, ...ek });
  w._soketler.push(s); return s;
}
export async function mesaj(w, s, m) { s.a.la = 0; s.a.mkt = 0; await w.webSocketMessage(s, JSON.stringify(m)); }
export async function goruntu(w, s, d) { s.a.sn = 0; s.a.la = 0; await w.webSocketMessage(s, JSON.stringify({ t: 'sn', d: { cls: 'savasci', lv: 10, xp: 0, gold: 0, mats: {}, rn: {}, ow: {}, oz: {}, pe: {}, ...d } })); }
