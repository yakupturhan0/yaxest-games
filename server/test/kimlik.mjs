/* Testler için sahte Firebase kimliği: RSA anahtarı bellekte üretilir, Google'ın anahtar adresi ve Firestore ad kilidi taklit edilir. */
import { webcrypto as wc } from 'node:crypto';
const { publicKey, privateKey } = await wc.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await wc.subtle.exportKey('jwk', publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
export const hesapTarihi = new Map(); /* uid -> hesabın açılış zamanı (ms), Firebase Auth taklidi */
export const hediyeler = new Map(); /* hediye kimliği -> Firestore alanları */
export const adKilidi = new Map(); /* nickKey -> uid (Firestore nicks taklidi) */
export const disari = { turnstile: null }; /* null: Cloudflare'e ulaşılamıyor; aksi halde yanıt nesnesi */
globalThis.fetch = async (u, i) => {
  u = String(u);
  if (u.includes('googleapis.com/service_accounts')) return new Response(JSON.stringify({ keys: [jwk] }));
  if (u.includes('firestore.googleapis.com') && u.includes('/nicks/')) { const k = decodeURIComponent(u.split('/nicks/')[1]); return adKilidi.has(k) ? new Response(JSON.stringify({ fields: { uid: { stringValue: adKilidi.get(k) } } })) : new Response('{}', { status: 404 }); }
  if (u.includes('identitytoolkit.googleapis.com/v1/accounts:lookup')) { const t = JSON.parse(i.body).idToken, sub = JSON.parse(Buffer.from(t.split('.')[1], 'base64url')).sub; if (!hesapTarihi.has(sub)) return new Response('{}', { status: 400 }); return new Response(JSON.stringify({ users: [{ localId: sub, createdAt: String(hesapTarihi.get(sub)) }] })); }
  if (u.includes('firestore.googleapis.com') && u.includes('/gifts/')) { const k = decodeURIComponent(u.split('/gifts/')[1].split('?')[0]), g = hediyeler.get(k); if (!g) return new Response('{}', { status: 404 }); return new Response(JSON.stringify({ fields: g })); }
  if (u.includes('challenges.cloudflare.com')) { if (!disari.turnstile) throw new Error('ağ yok'); return new Response(JSON.stringify(disari.turnstile)); }
  throw new Error('testte dış istek: ' + u);
};
const b64u = b => Buffer.from(b).toString('base64url');
export async function jeton(uid, ek = {}) {
  const now = Math.floor(Date.now() / 1000), h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
  const p = b64u(JSON.stringify({ aud: 'yaxest-games', iss: 'https://securetoken.google.com/yaxest-games', sub: uid, iat: now, exp: now + 3600, email: 'oyuncu@ornek.test', email_verified: true, firebase: { sign_in_provider: 'password' }, ...ek }));
  return h + '.' + p + '.' + b64u(await wc.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(h + '.' + p)));
}
/* hi adımını gerçekten çalıştıran bağlantı */
export async function baglan(w, uid, nick, ek = {}) {
  const s = { a: { ip: ek.ip || '10.1.0.1' }, gelen: [], kapali: false, serializeAttachment(a) { this.a = a; }, deserializeAttachment() { return this.a; }, send(t) { this.gelen.push(JSON.parse(t)); }, close() { this.kapali = true; } };
  w._soketler.push(s);
  await w.webSocketMessage(s, JSON.stringify({ t: 'hi', tok: await jeton(uid, ek.pl), nick, lv: 5, x: 10, y: 10, ts: ek.ts }));
  return s;
}
