/* Google Play iadesi testleri: node server/test/iade.test.mjs
   Google'ın uçları sahte fetch ile taklit edilir; gerçek bir isteğe çıkılmaz. */
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { evren, oyuncu, mesaj } from './sahte-ortam.mjs';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const GP_SA = JSON.stringify({ client_email: 'test@ornek.iam', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
const ENV = { GP_SA, GP_PKG: 'com.yaxestgames.diyar' };
const PK = 'pcccccccccccccc', TOK = 'jeton-'.padEnd(40, 'x'), TOK2 = 'baslangic-'.padEnd(40, 'y');
let iadeler = [], iadeDurum = 200, iadeIstek = 0;
globalThis.fetch = async (u) => {
  u = String(u);
  if (u.startsWith('https://oauth2.googleapis.com/token')) return new Response(JSON.stringify({ access_token: 'erisim' }));
  if (u.includes('/purchases/voidedpurchases')) { iadeIstek++; return new Response(JSON.stringify({ voidedPurchases: iadeler }), { status: iadeDurum }); }
  if (u.includes('/purchases/products/')) return new Response(JSON.stringify({ purchaseState: 0, orderId: 'GPA.1234', purchaseType: 0 }));
  throw new Error('beklenmeyen istek ' + u);
};
const testler = [], test = (ad, f) => testler.push([ad, f]);
async function kur() {
  iadeler = []; iadeDurum = 200; iadeIstek = 0;
  const { dunya } = evren(ENV), w = dunya('dunya-1'), A = oyuncu(w, 'Ayse', PK);
  return { w, A };
}
async function satinAl(w, A, sku, tok) { A.a.iapt = 0; await mesaj(w, A, { t: 'iap', sku, tok, rq: 1 }); return A.son('iapr'); }
const tara = async w => JSON.parse(await (await w.fetch(new Request('https://w/iade', { method: 'POST' }))).text());

test('iade edilen elmas paketi geri alınır, oyuncuya hemen gider, günlüğe yazılır', async () => {
  const { w, A } = await kur();
  assert.equal((await satinAl(w, A, 'gem_450', TOK)).ok, true);
  iadeler = [{ purchaseToken: TOK, orderId: 'GPA.1234', voidedReason: 1 }];
  const r = await tara(w); assert.deepEqual([r.ok, r.n], [true, 1]);
  const q = (await w.g('adm:' + PK, []))[0];
  assert.equal(q.k, 'take'); assert.deepEqual(q.it, {}); assert.equal(q.g, 0); assert.deepEqual([q.gm, q.gs], [504, 1]);
  /* elmas sunucudaki cüzdandan düşülür (satın almada eklenen 504 geri alınır) */
  const W = await w.g('wl:' + PK, null); assert.equal(W.g, 0); assert.ok(W.j.some(x => x.d === -504 && /iade/.test(x.n)));
  assert.equal(A.son('adm').q.id, q.id, 'bağlı oyuncuya hemen gönderilmeli');
  assert.ok((await w.g('alog', [])).some(e => e.op === '💳 iade' && e.pk === PK && /504/.test(e.d)));
  /* iade eden oyuncu karantinada: takas, pazar ve hediye inceleme bitene dek kapalı */
  assert.ok(await w.susp(PK), 'iade eden hesap karantinaya alınmalı'); assert.match((await w.g('susx', {}))[PK].why, /iadesi/);
});
test('aynı iade ikinci taramada bir daha düşülmez', async () => {
  const { w, A } = await kur();
  await satinAl(w, A, 'gem_80', TOK); iadeler = [{ purchaseToken: TOK }];
  await tara(w); const r = await tara(w);
  assert.equal(r.n, 0); assert.equal((await w.g('adm:' + PK, [])).length, 1);
});
test('iade edilen alımın jetonu tekrar gönderilirse elmas verilmez', async () => {
  const { w, A } = await kur();
  await satinAl(w, A, 'gem_1000', TOK); iadeler = [{ purchaseToken: TOK }]; await tara(w);
  const r = await satinAl(w, A, 'gem_1000', TOK); assert.deepEqual([r.ok, r.e], [false, 'iptal']);
});
test('Başlangıç Paketi iadesinde 300 elmas ve 10.000 altın geri alınır', async () => {
  const { w, A } = await kur();
  await satinAl(w, A, 'starter_pack', TOK2); iadeler = [{ purchaseToken: TOK2 }]; await tara(w);
  const q = (await w.g('adm:' + PK, []))[0]; assert.deepEqual([q.g, q.gm], [10000, 300]);
  const W = await w.g('wl:' + PK, null); assert.ok(W.j.some(x => x.d === -300)); assert.ok(W.g >= 0 && W.g <= 120, 'yalnız sandıktan gelen elmas iadesi kalabilir');
});
test('bilinmeyen jeton yok sayılır, başka oyuncuya dokunulmaz', async () => {
  const { w, A } = await kur();
  await satinAl(w, A, 'gem_80', TOK); iadeler = [{ purchaseToken: 'baskasinin-jetonu'.padEnd(40, 'z') }, { purchaseToken: 'kisa' }];
  const r = await tara(w); assert.equal(r.n, 0); assert.deepEqual(await w.g('adm:' + PK, []), []);
});
test('Google izin vermezse tarama durur, günlüğe günde bir kez yazılır, sonraki tarama yeniden dener', async () => {
  const { w } = await kur(); iadeDurum = 403;
  assert.equal((await tara(w)).ok, false); await tara(w);
  assert.equal((await w.g('alog', [])).filter(e => e.op === '💳 iade taraması başarısız').length, 1);
  assert.equal(await w._state.storage.get('vdT'), undefined, 'başarısız taramada son zaman ilerlememeli');
});
test('ayar yoksa Google çağrılmaz', async () => {
  const { dunya } = evren({}), w = dunya('dunya-1'); iadeIstek = 0;
  assert.deepEqual(await tara(w), { ok: false, e: 'cfg' }); assert.equal(iadeIstek, 0);
});

let hata = 0;
for (const [ad, f] of testler) { try { await f(); console.log('✓', ad); } catch (e) { hata++; console.log('✗', ad, '\n ', e.message); } }
if (hata) { console.log(hata + ' test başarısız'); process.exit(1); } else console.log('hepsi geçti (' + testler.length + ')');
