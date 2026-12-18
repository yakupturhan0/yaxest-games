/* Orta düzey bulgular: takma ad kilidi, ayrılmış adlar, yönetici rozeti, Turnstile'ın kapalı başarısızlığı.
   Çalıştır: node server/test/orta.test.mjs */
import assert from 'node:assert/strict';
import { baglan, adKilidi, disari } from './kimlik.mjs';
import { evren } from './sahte-ortam.mjs';

const testler = [], test = (ad, f) => testler.push([ad, f]);
const sys = s => s.gelen.filter(m => m.t === 'sys').map(m => m.m).join(' | ');

test('ayrılmış adlar sunucuda reddedilir (taklitler dahil)', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  for (const [i, ad] of ['Yaxest', 'YÖNETİCİ', 'Yön3tici', 'y.a.x.e.s.t', 'Admin_Ali', 'Destek', 'yakup', '🛡️ Ali'].entries()) {
    const s = await baglan(w, 'uidAyrilmis' + i, ad);
    assert.match(s.a.nick, /^Oyuncu [0-9a-f]{4}$/, ad); assert.match(sys(s), /ayrılmış/, ad);
  }
  for (const [i, ad] of ['Badminton', 'Ayşe', 'Mehmet_07'].entries()) { const s = await baglan(w, 'uidNormal' + i, ad); assert.equal(s.a.nick, ad); }
});
test('yönetici hesabı ayrılmış adı kullanabilir ve sohbette rozet taşır', async () => {
  const { dunya } = evren({ ADMIN_UIDS: 'kurucuUid12345' }), w = dunya('dunya-1');
  const s = await baglan(w, 'kurucuUid12345', 'Yaxest');
  assert.equal(s.a.nick, 'Yaxest'); assert.equal(s.a.adm, 1);
  s.a.la = 0; await w.webSocketMessage(s, JSON.stringify({ t: 'c', m: 'merhaba', ch: 'w' }));
  const c = s.gelen.find(m => m.t === 'c'); assert.equal(c.ad, 1);
  const o = await baglan(w, 'oyuncuUid1234', 'Ali'); o.a.la = 0; await w.webSocketMessage(o, JSON.stringify({ t: 'c', m: 'selam', ch: 'w' }));
  assert.equal(o.gelen.filter(m => m.t === 'c').pop().ad, 0);
});
test('ad hesaba kilitli: başkası aynı adla girerse ad ona geçmez, yönetici işlemi asıl sahibe gider', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  const asil = await baglan(w, 'asilUid123456', 'Kahraman');
  const taklit = await baglan(w, 'taklitUid1234', 'kahraman');
  assert.notEqual(taklit.a.nick.toLowerCase(), 'kahraman'); assert.match(sys(taklit), /başka bir hesaba ait/);
  assert.equal(await w.resolvePk('Kahraman'), asil.a.pk);
  const asil2 = await baglan(w, 'asilUid123456', 'Kahraman'); assert.equal(asil2.a.nick, 'Kahraman');
});
test('Firestore ad kilidi bu hesabınsa eski sunucu kaydı ona geçer', async () => {
  const { dunya } = evren(), w = dunya('dunya-1');
  const eski = await baglan(w, 'eskiUid123456', 'Zümrüt');
  adKilidi.set('zumrut', 'sahipUid12345');
  const sahip = await baglan(w, 'sahipUid12345', 'Zümrüt');
  assert.equal(sahip.a.nick, 'Zümrüt'); assert.equal(await w.resolvePk('zümrüt'), sahip.a.pk); assert.notEqual(sahip.a.pk, eski.a.pk);
});
test('Turnstile: Cloudflare\'e ulaşılamazsa yeni hesap giremez, daha önce doğrulanmış hesap girer', async () => {
  const { dunya } = evren({ TS_KEY: 'k', TS_SECRET: 's' }), w = dunya('dunya-1');
  disari.turnstile = { success: true, hostname: 'yaxestgames.com' };
  const once = await baglan(w, 'dogrulanmisUid1', 'Bir', { ts: 'jeton' }); assert.ok(once.a.id);
  await w.state.storage.put('tv:' + once.a.pk, Date.now() - 2 * 864e5); /* 24 saati geçmiş eski doğrulama */
  disari.turnstile = null;
  const yeni = await baglan(w, 'yeniHesapUid12', 'Iki', { ts: 'jeton' });
  assert.ok(!yeni.a.id); assert.ok(yeni.kapali); assert.ok(yeni.gelen.some(m => m.t === 'err' && m.m === 'bot'));
  const tekrar = await baglan(w, 'dogrulanmisUid1', 'Bir', { ts: 'jeton' }); assert.ok(tekrar.a.id);
});
test('Turnstile: başka alan adından gelen doğrulama ya da alan adı olmayan yanıt kabul edilmez', async () => {
  const { dunya } = evren({ TS_KEY: 'k', TS_SECRET: 's' }), w = dunya('dunya-1');
  disari.turnstile = { success: true, hostname: 'kotu-site.example' };
  assert.ok(!(await baglan(w, 'uidHost123456', 'Uc', { ts: 'x' })).a.id);
  disari.turnstile = { success: true };
  assert.ok(!(await baglan(w, 'uidHost654321', 'Dort', { ts: 'x' })).a.id);
});

test('Turnstile: bot sürüsünün başarısız denemeleri kapıyı açamaz; yalnız hatalı gizli anahtar sigortayı açar', async () => {
  const { dunya } = evren({ TS_KEY: 'k', TS_SECRET: 's' }), w = dunya('dunya-1');
  disari.turnstile = { success: false, 'error-codes': ['invalid-input-response'] };
  for (let i = 0; i < 8; i++) assert.ok(!(await baglan(w, 'botHesapUid' + i, 'Bot' + i, { ts: 'sahte', ip: '10.9.0.' + i })).a.id, 'bot ' + i);
  for (let i = 0; i < 4; i++) assert.ok(!(await baglan(w, 'botBosUid000' + i, 'Bos' + i, { ip: '10.8.0.' + i })).a.id, 'jetonsuz ' + i);
  disari.turnstile = { success: false, 'error-codes': ['invalid-input-secret'] };
  assert.ok((await baglan(w, 'gercekOyuncu01', 'Gercek', { ts: 'jeton' })).a.id, 'anahtar hatalıysa gerçek oyuncu dışarıda kalmaz');
});

let gecti = 0;
for (const [ad, f] of testler) {
  try { await f(); gecti++; console.log('✓', ad); } catch (e) { console.log('✗', ad, '\n ', e.stack.split('\n').slice(0, 3).join('\n  ')); process.exitCode = 1; }
}
console.log(`\n${gecti}/${testler.length} test geçti`);
