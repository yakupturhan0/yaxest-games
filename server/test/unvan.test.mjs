/* Unvanlar, Kurucu unvanının tek sahibi ve tek seferlik takma ad hakkı. Dışarıya istek gitmez.
   Çalıştır: node server/test/unvan.test.mjs */
import assert from 'node:assert/strict';
import { jeton, adKilidi } from './kimlik.mjs';
import { evren } from './sahte-ortam.mjs';
import W from '../worker.js';
import { unvanCoz, unvanMetni, adHakki } from '../unvan.js';

const KURUCU = 'kurucuUid12345', testler = [], test = (ad, f) => testler.push([ad, f]);
async function gir(w, uid, nick, ek = {}) {
  const s = { a: { ip: '10.2.0.' + w._soketler.length }, gelen: [], kapali: false, serializeAttachment(a) { this.a = structuredClone(a); }, deserializeAttachment() { return structuredClone(this.a); }, send(t) { this.gelen.push(JSON.parse(t)); }, close() { this.kapali = true; } };
  w._soketler.push(s);
  await w.webSocketMessage(s, JSON.stringify({ t: 'hi', tok: await jeton(uid), nick, lv: 5, x: 10, y: 10, ...ek }));
  return s;
}
const yolla = async (w, s, m) => { s.a.la = 0; s.a.tit = 0; s.a.nkt = 0; await w.webSocketMessage(s, JSON.stringify(m)); };
const cik = (s) => { s.kapali = true; s.a = {}; };
/* istemci gibi: önce Firestore ad kilidini kendi hesabına alır, sonra kendi jetonuyla 'nkc' gönderir */
const NKM = { 'ı': 'i', 'İ': 'i', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ş': 's', 'Ş': 's', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c' };
const anahtar = n => String(n).replace(/[ıİğĞüÜşŞöÖçÇ]/g, c => NKM[c]).toLowerCase().replace(/_/g, '');
const adIste = async (w, s, uid, n, kilitAl = true) => { if (kilitAl && !adKilidi.has(anahtar(n))) adKilidi.set(anahtar(n), uid); await yolla(w, s, { t: 'nkc', n, tok: await jeton(uid) }); };
async function adm(env, body) {
  const r = await W.fetch(new Request('https://dunya.yaxestgames.com/adm', { method: 'POST', headers: { origin: 'https://yaxestgames.com', 'content-type': 'application/json' }, body: JSON.stringify({ tok: await jeton(KURUCU), ...body }) }), env);
  return { s: r.status, j: await r.json() };
}

test('kural: Kurucu unvanı yalnız kurucu hesabında çözülür, verilmeyen unvan taşınamaz', () => {
  assert.equal(unvanCoz('kurucu', { adm: 0 }), null);
  assert.deepEqual(unvanCoz('kurucu', { adm: 1 }), { i: 'kurucu', t: 'Kurucu', r: 6 });
  assert.deepEqual(unvanCoz('a:efsane', {}), { i: 'a:efsane', t: 'Efsane', r: 4 });
  assert.equal(unvanCoz('a:yok', {}), null);
  assert.equal(unvanCoz('g:abc', { ut: [] }), null);
  assert.deepEqual(unvanCoz('g:abc', { ut: [{ i: 'g:abc', t: 'Kurucu Dostu', r: 9 }] }), { i: 'g:abc', t: 'Kurucu Dostu', r: 5 });
  assert.equal(unvanMetni('KURUCU'), ''); assert.equal(unvanMetni('Kurucu Dostu'), 'Kurucu Dostu'); assert.equal(unvanMetni('<b>x</b>'), ''); assert.equal(unvanMetni('  Ejder   Avcısı '), 'Ejder Avcısı');
  assert.equal(adHakki({}, 0), 1); assert.equal(adHakki({ nc: 1 }, 0), 0); assert.ok(adHakki({ nc: 5 }, 1) > 0);
});

test('kurucu hesabı girişte Kurucu unvanıyla görünür, diğer oyuncular görür', async () => {
  const { dunya } = evren({ ADMIN_UIDS: KURUCU }), w = dunya('dunya-1');
  const o = await gir(w, 'oyuncuUid0001', 'Ali');
  const k = await gir(w, KURUCU, 'Yakup');
  assert.deepEqual(k.a.un, { t: 'Kurucu', r: 6 });
  assert.equal(k.gelen.find(m => m.t === 'hi').me.kur, 1);
  const j = o.gelen.find(m => m.t === 'join'); assert.deepEqual(j.p.un, { t: 'Kurucu', r: 6 });
  const o2 = await gir(w, 'oyuncuUid0002', 'Veli');
  assert.deepEqual(o2.gelen.find(m => m.t === 'hi').roster.find(p => p.n === 'Yakup').un, { t: 'Kurucu', r: 6 });
});

test('başka hesap Kurucu unvanını seçemez (girişte de, sonradan da)', async () => {
  const { dunya } = evren({ ADMIN_UIDS: KURUCU }), w = dunya('dunya-1');
  const s = await gir(w, 'hileciUid0001', 'Hileci', { ti: 'kurucu' });
  assert.equal(s.a.un, null); assert.equal(s.gelen.find(m => m.t === 'hi').me.kur, 0);
  await yolla(w, s, { t: 'ti', ti: 'kurucu' }); assert.equal(s.a.un, null);
  await yolla(w, s, { t: 'ti', ti: 'g:uydurma' }); assert.equal(s.a.un, null);
  await yolla(w, s, { t: 'ti', ti: 'a:gece' }); assert.deepEqual(s.a.un, { t: 'Gece Kuşu', r: 2 });
});

test('unvan değişince dünyadaki herkese gider; kurucu isterse unvansız da gezebilir', async () => {
  const { dunya } = evren({ ADMIN_UIDS: KURUCU }), w = dunya('dunya-1');
  const o = await gir(w, 'oyuncuUid0003', 'Ayse');
  const s = await gir(w, 'oyuncuUid0004', 'Mert');
  await yolla(w, s, { t: 'ti', ti: 'a:avci' });
  assert.deepEqual(o.gelen.filter(m => m.t === 'ti').pop(), { t: 'ti', id: s.a.id, un: { t: 'Avcı', r: 1 } });
  const k = await gir(w, KURUCU, 'Yakup', { ti: '' }); assert.equal(k.a.un, null);
});

test('yönetici panelinden unvan verilir, oyuncu taşır ve herkes görür; geri alınınca düşer', async () => {
  const { env, dunya } = evren({ ADMIN_UIDS: KURUCU, ADMIN_TOTP: '' }), w = dunya('dunya-1');
  const o = await gir(w, 'oyuncuUid0005', 'Zeynep'), b = await gir(w, 'oyuncuUid0006', 'Bora');
  const r = await adm(env, { op: 'unvan', q: 'Zeynep', t: 'Kurucu Dostu', r: 5, giy: 1 });
  assert.equal(r.s, 200, JSON.stringify(r.j)); const g = r.j.ut[0]; assert.equal(g.t, 'Kurucu Dostu'); assert.equal(g.r, 5);
  const unv = o.gelen.find(m => m.t === 'unv'); assert.ok(unv && unv.giy === 1 && unv.ut.length === 1);
  await yolla(w, o, { t: 'ti', ti: g.i });
  assert.deepEqual(o.a.un, { t: 'Kurucu Dostu', r: 5 });
  assert.deepEqual(b.gelen.filter(m => m.t === 'ti').pop().un, { t: 'Kurucu Dostu', r: 5 });
  assert.equal((await adm(env, { op: 'unvan', q: 'Zeynep', t: 'Kurucu', r: 5 })).j.err.length > 0, true);
  assert.equal((await adm(env, { op: 'find', q: 'Zeynep' })).j.ut.length, 1);
  /* başka oyuncu bu kimliği kendine takamaz */
  await yolla(w, b, { t: 'ti', ti: g.i }); assert.equal(b.a.un, null);
  const sil = await adm(env, { op: 'unvansil', q: 'Zeynep', i: g.i }); assert.equal(sil.j.ut.length, 0);
  assert.equal(o.a.un, null); assert.equal(b.gelen.filter(m => m.t === 'ti').pop().un, null);
  /* yeniden girişte de taşıyamaz */
  cik(o); const o2 = await gir(w, 'oyuncuUid0005', 'Zeynep', { ti: g.i }); assert.equal(o2.a.un, null);
});

test('unvan verme yalnız kurucu hesabıyla: başka hesap 403 alır', async () => {
  const { env } = evren({ ADMIN_UIDS: KURUCU, ADMIN_TOTP: '' });
  const r = await W.fetch(new Request('https://dunya.yaxestgames.com/adm', { method: 'POST', headers: { origin: 'https://yaxestgames.com', 'content-type': 'application/json' }, body: JSON.stringify({ tok: await jeton('baskaUid99999'), op: 'unvan', q: 'x', t: 'Kurucu Dostu', r: 5 }) }), env);
  assert.equal(r.status, 403);
});

test('takma ad bir kez değişir, ikincisi reddedilir; eski adla giriş sunucudaki ada döner', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  const s = await gir(w, 'adUid00000001', 'Ilk');
  assert.equal(s.gelen.find(m => m.t === 'hi').me.nh, 1);
  const izle = await gir(w, 'adUid00000002', 'Izleyen');
  await adIste(w, s, 'adUid00000001', 'Ikinci');
  const r1 = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r1.ok, 1, r1.e); assert.equal(r1.nh, 0);
  assert.equal(s.a.nick, 'Ikinci'); assert.equal(await w.resolvePk('Ikinci'), s.a.pk); assert.equal(await w.resolvePk('Ilk'), null);
  assert.deepEqual(izle.gelen.filter(m => m.t === 'nkn').pop(), { t: 'nkn', id: s.a.id, n: 'Ikinci' });
  await adIste(w, s, 'adUid00000001', 'Ucuncu');
  const r2 = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r2.ok, 0); assert.match(r2.e, /hakkını kullandın/); assert.equal(s.a.nick, 'Ikinci');
  /* istemcideki kaydı elle değiştirip girse de sunucudaki ad kalır */
  cik(s); const s2 = await gir(w, 'adUid00000001', 'Hileli');
  assert.equal(s2.a.nick, 'Ikinci'); const me = s2.gelen.find(m => m.t === 'hi').me; assert.equal(me.nf, 1); assert.equal(me.n, 'Ikinci'); assert.equal(me.nh, 0);
});

test('takma ad değişikliği: alınmış ya da ayrılmış ada geçilemez, hak harcanmaz', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  await gir(w, 'sahipUid00001', 'Dolu');
  const s = await gir(w, 'adUid00000003', 'Bos');
  await adIste(w, s, 'adUid00000003', 'dolu', false); assert.match(s.gelen.filter(m => m.t === 'nkc').pop().e, /başka bir hesaba/);
  await adIste(w, s, 'adUid00000003', 'Kurucu1'); assert.match(s.gelen.filter(m => m.t === 'nkc').pop().e, /ayrılmış/);
  await adIste(w, s, 'adUid00000003', 'a b', false); assert.equal(s.gelen.filter(m => m.t === 'nkc').pop().ok, 0);
  await adIste(w, s, 'adUid00000003', 'Temiz'); assert.equal(s.gelen.filter(m => m.t === 'nkc').pop().ok, 1);
});

test('ad zorla "Oyuncu xxxx" yapıldıysa düzeltmek hak harcamaz; ad başkasının kilidine geçtiyse yeni ad kabul edilir', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  await gir(w, 'asilUid000001', 'Kartal');
  const s = await gir(w, 'adUid00000004', 'kartal'); assert.match(s.a.nick, /^Oyuncu [0-9a-f]{4}$/);
  await adIste(w, s, 'adUid00000004', 'Sahin'); const r = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r.ok, 1); assert.equal(r.nh, 1);
  /* Firestore ad kilidi başka hesaba geçmiş (eski oyuncu kaydında çakışma): istemcinin yeni adı ücretsiz kabul edilir */
  const e = await gir(w, 'eskiUid000009', 'Atmaca'); cik(e);
  adKilidi.set('atmaca', 'yeniSahip0009');
  const e2 = await gir(w, 'eskiUid000009', 'Doğan'); assert.equal(e2.a.nick, 'Doğan'); assert.equal(e2.gelen.find(m => m.t === 'hi').me.nh, 1);
});

test('takma ad: başka hesabın jetonuyla ya da kilidi başka hesapta olan adla değiştirilemez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  const s = await gir(w, 'adUid00000005', 'Birinci');
  adKilidi.set('baskasinin', 'yabanciUid0001');
  await adIste(w, s, 'adUid00000005', 'Baskasinin'); let r = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r.ok, 0); assert.match(r.e, /başka bir hesaba/);
  /* B hesabının jetonu A'nın bağlantısından gönderilirse reddedilir */
  adKilidi.set('ikincihesap', 'adUid00000006');
  await yolla(w, s, { t: 'nkc', n: 'IkinciHesap', tok: await jeton('adUid00000006') }); r = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r.ok, 0); assert.match(r.e, /Oturum doğrulanamadı/);
  /* jetonsuz istek reddedilir, hak harcanmaz */
  await yolla(w, s, { t: 'nkc', n: 'Jetonsuz' }); r = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r.ok, 0); assert.equal(s.a.nick, 'Birinci');
  await adIste(w, s, 'adUid00000005', 'Kendi'); r = s.gelen.filter(m => m.t === 'nkc').pop(); assert.equal(r.ok, 1, r.e); assert.equal(s.a.nick, 'Kendi');
});

test('mevcut oyuncu verisi bozulmaz: profil alanları korunur, ad aynı kalır', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  const s = await gir(w, 'eskiOyuncu001', 'Emektar'); const pk = s.a.pk;
  const p = await w.prof(pk); p.w = 7; p.fr = { p00000000000000: 'Dost' }; await w.saveP(pk, p); cik(s);
  const s2 = await gir(w, 'eskiOyuncu001', 'Emektar'); const p2 = await w.prof(pk);
  assert.equal(s2.a.nick, 'Emektar'); assert.equal(p2.w, 7); assert.equal(p2.fr.p00000000000000, 'Dost'); assert.equal(p2.nk, 'Emektar'); assert.equal(p2.nc, undefined);
});

let gecti = 0;
for (const [ad, f] of testler) {
  try { await f(); gecti++; console.log('✓', ad); } catch (e) { console.log('✗', ad, '\n ', e.stack); process.exitCode = 1; }
}
console.log(`\n${gecti}/${testler.length} test geçti`);
