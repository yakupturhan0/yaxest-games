/* Yönetici yetkisi ve iki adımlı doğrulama testleri. Firebase anahtarları bellekte üretilir; dışarıya istek gitmez.
   Çalıştır: node server/test/yonetici.test.mjs */
import assert from 'node:assert/strict';
import { webcrypto as wc, createHmac } from 'node:crypto';
import { evren } from './sahte-ortam.mjs';
import W from '../worker.js';

const UID = 'yoneticiUid123456', BASKA = 'baskaHesap987654', SIR = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';
const { publicKey, privateKey } = await wc.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await wc.subtle.exportKey('jwk', publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const gercekFetch = globalThis.fetch;
globalThis.fetch = async (u, i) => String(u).includes('googleapis.com/service_accounts') ? new Response(JSON.stringify({ keys: [jwk] })) : gercekFetch(u, i);
const b64u = b => Buffer.from(b).toString('base64url');
async function jeton(uid, ek = {}) {
  const now = Math.floor(Date.now() / 1000), h = b64u(JSON.stringify({ alg: 'RS256', kid: 'k1' }));
  const p = b64u(JSON.stringify({ aud: 'yaxest-games', iss: 'https://securetoken.google.com/yaxest-games', sub: uid, iat: now, exp: now + 3600, email: 'kurucu@ornek.test', email_verified: true, firebase: { sign_in_provider: 'password' }, ...ek }));
  return h + '.' + p + '.' + b64u(await wc.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(h + '.' + p)));
}
function b32(s) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = 0, v = 0, o = []; for (const c of s) { v = (v << 5) | A.indexOf(c); bits += 5; if (bits >= 8) { o.push((v >>> (bits - 8)) & 255); bits -= 8; } } return Buffer.from(o); }
function kod(adim) { const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(adim)); const h = createHmac('sha1', b32(SIR)).update(m).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); }
const simdi = () => Math.floor(Date.now() / 30e3);

function kur(envEk) { const e = evren({ ADMIN_UIDS: UID, ADMIN_TOTP: SIR, ...envEk }); return e; }
async function adm(env, body) {
  const r = await W.fetch(new Request('https://dunya.yaxestgames.com/adm', { method: 'POST', headers: { origin: 'https://yaxestgames.com', 'content-type': 'application/json' }, body: JSON.stringify(body) }), env);
  return { s: r.status, j: await r.json() };
}
const testler = [];
const test = (ad, f) => testler.push([ad, f]);

test('e-posta eşleşse bile listede olmayan hesap yönetici değil', async () => {
  const { env } = kur();
  const r = await adm(env, { tok: await jeton(BASKA, { email: 'yakupt196@gmail.com' }), op: 'log' });
  assert.equal(r.s, 403); assert.equal(r.j.err, 'yetki yok');
});
test('e-postası doğrulanmamış hesap yönetici değil (şifreli giriş istisnası kalktı)', async () => {
  const { env } = kur();
  const r = await adm(env, { tok: await jeton(UID, { email_verified: false }), op: 'log' });
  assert.equal(r.s, 403);
});
test('ADMIN_UIDS boşsa kimse yönetici değil', async () => {
  const { env } = kur({ ADMIN_UIDS: '' });
  const r = await adm(env, { tok: await jeton(UID), op: 'log' });
  assert.equal(r.s, 403);
});
test('ADMIN_TOTP ayarlı değilse panel kapalı', async () => {
  const { env } = kur({ ADMIN_TOTP: '' });
  const r = await adm(env, { tok: await jeton(UID), op: 'log' });
  assert.equal(r.s, 403); assert.equal(r.j.e2, 'ayar');
});
test('doğrulama kodu olmadan işlem yapılamaz', async () => {
  const { env } = kur();
  const r = await adm(env, { tok: await jeton(UID), op: 'ban', q: 'p0123456789abcd', mins: 0 });
  assert.equal(r.s, 401); assert.equal(r.j.e2, 'kod');
});
test('doğru kodla oturum açılır, oturumla işlem yapılır, günlükte e-posta yok', async () => {
  const { env } = kur(), tok = await jeton(UID);
  const g = await adm(env, { tok, op: 'giris', kod: kod(simdi()) });
  assert.equal(g.s, 200); assert.ok(g.j.as); assert.ok(g.j.exp > Date.now());
  const r = await adm(env, { tok, as: g.j.as, op: 'ann', m: 'deneme' });
  assert.equal(r.s, 200, JSON.stringify(r.j));
  const l = await adm(env, { tok, as: g.j.as, op: 'log' });
  assert.ok(l.j.log.some(x => x.op === 'duyuru' && x.by === 'yönetici ' + UID.slice(0, 6)));
  assert.ok(!JSON.stringify(l.j.log).includes('@'));
});
test('aynı kod ikinci kez kullanılamaz', async () => {
  const { env } = kur(), tok = await jeton(UID), k = kod(simdi());
  assert.equal((await adm(env, { tok, op: 'giris', kod: k })).s, 200);
  const r = await adm(env, { tok, op: 'giris', kod: k });
  assert.equal(r.s, 401); assert.match(r.j.err, /kullanıldı/);
});
test('5 yanlış koddan sonra doğru kod da kilitli', async () => {
  const { env } = kur(), tok = await jeton(UID);
  for (let i = 0; i < 5; i++) assert.equal((await adm(env, { tok, op: 'giris', kod: '000000' === kod(simdi()) ? '111111' : '000000' })).s, 401);
  const r = await adm(env, { tok, op: 'giris', kod: kod(simdi()) });
  assert.equal(r.s, 401); assert.match(r.j.err, /Çok fazla/);
});
test('oturum başka hesaba geçmez ve sahte imza reddedilir', async () => {
  const UID2 = 'ikinciYonetici55';
  const { env } = kur({ ADMIN_UIDS: UID + ',' + UID2 }), tok = await jeton(UID);
  const g = await adm(env, { tok, op: 'giris', kod: kod(simdi()) });
  const r = await adm(env, { tok: await jeton(UID2), as: g.j.as, op: 'log' });
  assert.equal(r.s, 401);
  const [p] = g.j.as.split('.'), sahte = p + '.' + 'a'.repeat(64);
  assert.equal((await adm(env, { tok, as: sahte, op: 'log' })).s, 401);
  const uzun = Buffer.from(JSON.stringify({ u: UID, e: Date.now() + 9e9 })).toString('base64').replace(/=+$/, '');
  assert.equal((await adm(env, { tok, as: uzun + '.' + g.j.as.split('.')[1], op: 'log' })).s, 401);
});
test('oyun içinde kurucu yetkisi de uid listesine bağlı', async () => {
  const { env, dunya } = kur(), w = dunya('dunya-1');
  for (const [uid, beklenen] of [[UID, 1], [BASKA, 0]]) {
    const s = { a: {}, gelen: [], serializeAttachment(a) { this.a = a; }, deserializeAttachment() { return this.a; }, send(t) { this.gelen.push(JSON.parse(t)); }, close() {} };
    w._soketler.push(s);
    await w.webSocketMessage(s, JSON.stringify({ t: 'hi', tok: await jeton(uid, { email: 'yakupt196@gmail.com' }), nick: 'Kurucu' + beklenen, lv: 5, x: 10, y: 10 }));
    assert.equal(s.a.adm, beklenen, uid);
  }
});

let gecti = 0;
for (const [ad, f] of testler) {
  try { await f(); gecti++; console.log('✓', ad); } catch (e) { console.log('✗', ad, '\n ', e.message); process.exitCode = 1; }
}
console.log(`\n${gecti}/${testler.length} test geçti`);
