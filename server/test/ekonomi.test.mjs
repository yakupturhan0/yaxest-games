/* Ekonomi düzeltmesi testleri: node server/test/ekonomi.test.mjs
   Değiştirilmiş bir istemcinin yapabileceklerini taklit eder ve sunucunun reddettiğini doğrular. */
import assert from 'node:assert/strict';
import { evren, oyuncu, mesaj, goruntu } from './sahte-ortam.mjs';

const testler = [];
const test = (ad, f) => testler.push([ad, f]);
const PK_A = 'paaaaaaaaaaaaaa'.slice(0, 15), PK_B = 'pbbbbbbbbbbbbbb'.slice(0, 15);
const lg = async (w, pk) => (await w.lg(pk, { a: 'get' })).L;
async function ikiOyuncu(ekA = {}, ekB = {}) {
  const { dunya } = evren(); const w = dunya('dunya-1');
  const A = oyuncu(w, 'Ayse', PK_A, ekA), B = oyuncu(w, 'Bora', PK_B, ekB);
  return { w, A, B, dunya };
}
async function takasBaslat(w, A, B) {
  await mesaj(w, A, { t: 'iv', k: 'tr', to: B.a.id });
  const rq = (await w.prof(PK_B)).in.find(x => x.k === 'tr');
  await mesaj(w, B, { t: 'ra', rid: rq.rid, ok: 1 });
}

test('sahip olunmayan eşya takasta onaylanamaz (yeniden denemede de)', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { gold: 100, mats: { wood: 10 } }); await goruntu(w, B, { gold: 100 });
  await takasBaslat(w, A, B);
  assert.ok(A.a.tr, 'takas başlamalı');
  await mesaj(w, A, { t: 'to', g: 0, it: { 'm:wood': 50 } });
  await mesaj(w, B, { t: 'to', g: 20, it: {} });
  await mesaj(w, A, { t: 'tl' }); await mesaj(w, B, { t: 'tl' });
  A.temizle();
  await mesaj(w, A, { t: 'tc' });
  const q = A.son('snq'); assert.ok(q && q.re && q.re.re === 1, 'önce yeni anlık görüntü istenmeli ve onay yinelenmeli');
  await mesaj(w, A, q.re); /* istemci aynı onayı yeniden gönderir; envanter hâlâ 10 odun */
  assert.match(A.son('sys').m, /Sunucudaki kayda göre/);
  await mesaj(w, B, { t: 'tc' });
  assert.equal((await lg(w, PK_A)).it['m:wood'], 10, 'odun yerinde kalmalı');
  assert.equal((await lg(w, PK_B)).it['m:wood'], undefined, 'karşı taraf odun almamalı');
  const log = await w.g('alog', []); assert.ok(log.some(x => x.op === '⚠ sahiplik reddi'), 'yöneticiye kaydedilmeli');
});

test('geçerli takas iki defteri de doğru günceller ve lsq gönderir', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { gold: 100, mats: { wood: 10 } }); await goruntu(w, B, { gold: 100 });
  await takasBaslat(w, A, B);
  await mesaj(w, A, { t: 'to', g: 0, it: { 'm:wood': 5 } }); await mesaj(w, B, { t: 'to', g: 20, it: {} });
  await mesaj(w, A, { t: 'tl' }); await mesaj(w, B, { t: 'tl' });
  await mesaj(w, A, { t: 'tc' }); await mesaj(w, B, { t: 'tc' });
  const LA = await lg(w, PK_A), LB = await lg(w, PK_B);
  assert.equal(LA.it['m:wood'], 5); assert.equal(LA.gold, 120);
  assert.equal(LB.it['m:wood'], 5); assert.equal(LB.gold, 80);
  assert.ok(A.son('td').lsq > 0 && B.son('td').lsq > 0);
});

test('takasta seviye istemcinin söylediğinden değil defterden okunur', async () => {
  const { w, A, B } = await ikiOyuncu({ lv: 99 }, { lv: 99 });
  await goruntu(w, A, { lv: 2, gold: 100 }); await goruntu(w, B, { lv: 30, gold: 100 });
  await takasBaslat(w, A, B);
  assert.ok(!A.a.tr, 'seviye 2 oyuncu takas başlatamamalı');
  assert.match(A.son('tx').m, /5\. seviye/);
});

test('eski (hareketi işlememiş) anlık görüntü yok sayılır', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { gold: 100, mats: { wood: 10 } }); await goruntu(w, B, { gold: 100 });
  await takasBaslat(w, A, B);
  await mesaj(w, A, { t: 'to', g: 0, it: { 'm:wood': 5 } }); await mesaj(w, A, { t: 'tl' }); await mesaj(w, B, { t: 'tl' });
  await mesaj(w, A, { t: 'tc' }); await mesaj(w, B, { t: 'tc' });
  await goruntu(w, A, { gold: 100, mats: { wood: 10 }, lsq: 0 }); /* takastan önceki envanter, lsq eski */
  assert.equal((await lg(w, PK_A)).it['m:wood'], 5, 'defter eski görüntüyle geri yazılmamalı');
});

test('devredilen değerli eşyanın geri gelmesi karantinaya alınır', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { lv: 5, gold: 100, mats: { pt_b: 200 } }); await goruntu(w, B, { lv: 5, gold: 100 });
  await takasBaslat(w, A, B);
  await mesaj(w, A, { t: 'to', g: 0, it: { 'm:pt_b': 200 } }); await mesaj(w, A, { t: 'tl' }); await mesaj(w, B, { t: 'tl' });
  await mesaj(w, A, { t: 'tc' }); await mesaj(w, B, { t: 'tc' });
  assert.equal((await lg(w, PK_B)).it['m:pt_b'], 200);
  const lsq = A.son('td').lsq;
  await goruntu(w, A, { lv: 5, gold: 100, mats: { pt_b: 200 }, lsq }); /* hileli istemci: iksirler hâlâ bende */
  const sus = await w.g('sus:' + PK_A, null); assert.ok(sus && /geri geldi/.test(sus.why), 'karantina: ' + JSON.stringify(sus));
});

test('dürüst oyuncu: takastan sonra az miktarda yeniden toplamak karantina sebebi değil', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { lv: 5, gold: 100, mats: { wood: 50 } }); await goruntu(w, B, { lv: 5, gold: 100 });
  await takasBaslat(w, A, B);
  await mesaj(w, A, { t: 'to', g: 0, it: { 'm:wood': 40 } }); await mesaj(w, A, { t: 'tl' }); await mesaj(w, B, { t: 'tl' });
  await mesaj(w, A, { t: 'tc' }); await mesaj(w, B, { t: 'tc' });
  await goruntu(w, A, { lv: 5, gold: 100, mats: { wood: 30 }, lsq: A.son('td').lsq });
  assert.equal(await w.g('sus:' + PK_A, null), null);
});

test('pazar: sahip olunmayan eşya ilana konamaz, olan konur ve emanete alınır', async () => {
  const { w, A } = await ikiOyuncu();
  await goruntu(w, A, { gold: 100, mats: { iron: 3 } });
  await mesaj(w, A, { t: 'mkl', k: 'm:iron', n: 50, f: 1, pr: 10, q: 1 });
  assert.equal(A.son('mkr').ok, 0);
  await mesaj(w, A, { t: 'mkl', k: 'm:iron', n: 3, f: 999999, pr: 21, q: 2 });
  const r = A.son('mkr'); assert.equal(r.ok, 1, JSON.stringify(r));
  assert.equal(r.L[0].f, 21, 'adil değer sunucunun tablosundan gelmeli (3 × 7)');
  assert.equal((await lg(w, PK_A)).it['m:iron'], undefined, 'eşya emanete alınmalı');
});

test('pazar: altını yetmeyen satın alamaz; satın alan öder, satan geliri toplar', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { gold: 10, mats: { iron: 3 } }); await goruntu(w, B, { gold: 15 });
  await mesaj(w, A, { t: 'mkl', k: 'm:iron', n: 3, pr: 20, q: 1 });
  const id = A.son('mkr').L[0].id;
  await mesaj(w, B, { t: 'mkb', id, pr: 20, q: 2 });
  assert.equal(B.son('mkr').ok, 0, '15 altınla 20 altınlık ilan alınamamalı');
  await goruntu(w, B, { gold: 50 });
  await mesaj(w, B, { t: 'mkb', id, pr: 5, q: 3 });
  assert.equal(B.son('mkr').ok, 0, 'yanlış fiyatla alınamamalı');
  assert.equal((await lg(w, PK_B)).gold, 50, 'başarısız alımda altın iade edilmeli');
  await mesaj(w, B, { t: 'mkb', id, pr: 20, q: 4 });
  assert.equal(B.son('mkr').ok, 1); assert.equal((await lg(w, PK_B)).gold, 30);
  await mesaj(w, B, { t: 'mkk', q: 5 }); assert.equal((await lg(w, PK_B)).it['m:iron'], 3);
  await mesaj(w, A, { t: 'mkk', q: 6 }); await mesaj(w, A, { t: 'mkk', q: 7 }); /* aynı teslim iki kez sayılmamalı */
  assert.equal((await lg(w, PK_A)).gold, 10 + 19);
});

test('klan: olmayan altın bağışlanamaz, olmayan eşya depoya konamaz', async () => {
  const { w, A } = await ikiOyuncu();
  await goruntu(w, A, { gold: 6000, mats: { iron: 2 } });
  await mesaj(w, A, { t: 'cc', tag: 'TST', name: 'Testler', motto: '' });
  assert.equal(A.a.cg, 'TST');
  await mesaj(w, A, { t: 'cd', g: 100000, re: 1 });
  assert.ok(!A.son('cdok'));
  await mesaj(w, A, { t: 'cd', g: 500 }); assert.equal(A.son('cdok').g, 500);
  await mesaj(w, A, { t: 'cdp', k: 'm:iron', q: 99, re: 1 }); assert.ok(!A.son('cdr'));
  await mesaj(w, A, { t: 'cdp', k: 'm:iron', q: 2 }); assert.equal(A.son('cdr').q, 2);
  const C = await w.g('c:TST', null); assert.equal(C.dep['m:iron'], 2); assert.equal(C.xp, 500);
});

test('hediye ve düello bahsi defterdeki altınla sınırlı', async () => {
  const { w, A, B } = await ikiOyuncu();
  await goruntu(w, A, { gold: 50 }); await goruntu(w, B, { gold: 5000 });
  const pa = await w.prof(PK_A), pb = await w.prof(PK_B); pa.fr[PK_B] = 'Bora'; pb.fr[PK_A] = 'Ayse'; await w.saveP(PK_A, pa); await w.saveP(PK_B, pb);
  await mesaj(w, A, { t: 'iv', k: 'gf', pk: PK_B, g: 1000, re: 1 });
  assert.ok(!A.son('gok'), '50 altınla 1000 altınlık hediye gönderilmemeli');
  A.a.ir = 0; await mesaj(w, A, { t: 'iv', k: 'gf', pk: PK_B, g: 40 }); assert.equal(A.son('gok').g, 40);
  B.a.ir = 0; await mesaj(w, B, { t: 'iv', k: 'du', to: A.a.id, g: 5000 });
  const rq = (await w.prof(PK_A)).in.find(x => x.k === 'du');
  await mesaj(w, A, { t: 'ra', rid: rq.rid, ok: 1 });
  assert.ok(!A.a.du, '10 altını kalan oyuncuyla 5000 bahisli düello başlamamalı');
  assert.equal((await lg(w, PK_B)).gold, 5000, 'karşı tarafın emaneti iade edilmeli');
});

test('davet kodu: e-postası doğrulanmamış hesap ve aynı ağdan 3ten fazla kullanım reddedilir', async () => {
  const { w, A } = await ikiOyuncu({ ev: 0 });
  await mesaj(w, A, { t: 'rfc' }); const code = A.son('rfc').code;
  const yeni = (pk, ev, ip) => oyuncu(w, 'Yeni' + pk.slice(-2), pk, { ev, ip, lv: 1 });
  const N0 = yeni('pc0000000000000', 0, '10.9.9.1'); await mesaj(w, N0, { t: 'rfr', code });
  assert.equal(N0.son('rfr').e, 'dogrula');
  const ok = [];
  for (let i = 1; i <= 4; i++) { const N = yeni('pc00000000000' + i + '0', 1, '10.9.9.' + (10 + i)); await mesaj(w, N, { t: 'rfr', code }); ok.push(N.son('rfr').ok ? 1 : N.son('rfr').e); }
  assert.deepEqual(ok, [1, 1, 1, 'ag']);
});

test('davet ödülü: 15. seviye tek başına yetmez, sunucuda ölçülen 5 saat oyun gerekir', async () => {
  const { w, A } = await ikiOyuncu();
  await mesaj(w, A, { t: 'rfc' }); const code = A.son('rfc').code;
  const N = oyuncu(w, 'Yeni', 'pd0000000000000', { ev: 1, ip: '10.7.7.7' });
  await mesaj(w, N, { t: 'rfr', code }); assert.equal(N.son('rfr').ok, true);
  await goruntu(w, N, { lv: 3 }); await goruntu(w, N, { lv: 15, lsq: 0 });
  assert.equal((await w.g('rf:pd0000000000000', null)).done, 0, 'hemen 15. seviye: ödül yok');
  const k = 'lg:pd0000000000000', L = await w.g(k, null); L.pm = 5 * 36e5; L.t = Date.now() - 100e3; await w.s(k, L);
  await goruntu(w, N, { lv: 15 });
  assert.equal((await w.g('rf:pd0000000000000', null)).done, 1);
});

let hata = 0;
for (const [ad, f] of testler) {
  try { await f(); console.log('✓ ' + ad); } catch (e) { hata++; console.log('✗ ' + ad + '\n   ' + (e && e.message)); }
}
console.log(hata ? '\n' + hata + ' test başarısız' : '\nTüm testler geçti (' + testler.length + ')');
process.exit(hata ? 1 : 0);
