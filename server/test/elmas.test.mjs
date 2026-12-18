/* Elmas cüzdanı: elmas yalnız sunucuda tutulur ve sunucunun doğrulayabildiği olaylarla değişir. Saldırı denemeleri dahil. Dışarıya istek gitmez.
   Çalıştır: node server/test/elmas.test.mjs */
import assert from 'node:assert/strict';
import { jeton, hesapTarihi, hediyeler } from './kimlik.mjs';
import { evren } from './sahte-ortam.mjs';
import W from '../worker.js';
import { GECIS, butce, firsatlar, gun, sandikAc, urun, wlOp, defterPayi, YENI_IZIN } from '../elmas.js';
import { basarimIzin } from '../unvan.js';
import { Depo } from './sahte-ortam.mjs';

const KURUCU = 'kurucuUid12345', testler = [], test = (ad, f) => testler.push([ad, f]);
const ESKI = GECIS - 100 * 864e5, YENI = GECIS + 864e5;
async function gir(w, uid, ek = {}) {
  const s = { a: { ip: '10.3.0.' + w._soketler.length }, gelen: [], kapali: false, serializeAttachment(a) { this.a = structuredClone(a); }, deserializeAttachment() { return structuredClone(this.a); }, send(t) { this.gelen.push(JSON.parse(t)); }, close() { this.kapali = true; }, son(t) { return this.gelen.filter(m => m.t === t).slice(-1)[0]; } };
  w._soketler.push(s);
  await w.webSocketMessage(s, JSON.stringify({ t: 'hi', tok: await jeton(uid), nick: 'O' + uid.slice(-5), lv: 5, x: 10, y: 10, ...ek }));
  return s;
}
const yolla = async (w, s, m) => { s.a.la = 0; s.a.gmt = 0; s.a.tit = 0; await w.webSocketMessage(s, JSON.stringify(m)); return s.son('gr'); };
const goruntu = async (w, s, d) => { s.a.sn = 0; s.a.la = 0; await w.webSocketMessage(s, JSON.stringify({ t: 'sn', d: { cls: 'savasci', lv: 10, xp: 0, gold: 0, mats: {}, rn: {}, ow: {}, oz: {}, pe: {}, lsq: 9e9, ...d } })); };
const cuzdan = (w, s) => w.g('wl:' + s.a.pk, null);
const defter = async (w, s) => (await w.g('lg:' + s.a.pk, null));
async function adm(env, body) {
  const r = await W.fetch(new Request('https://dunya.yaxestgames.com/adm', { method: 'POST', headers: { origin: 'https://yaxestgames.com', 'content-type': 'application/json' }, body: JSON.stringify({ tok: await jeton(KURUCU), ...body }) }), env);
  return { s: r.status, j: await r.json() };
}
let n = 0; const uid = () => 'elmasUid' + String(++n).padStart(5, '0');
/* cüzdanı belirli bir bakiyeyle açılmış oyuncu */
async function zengin(w, g) { const u = uid(); hesapTarihi.set(u, ESKI); const s = await gir(w, u, { gem: g, gl: { savasci: 10 } }); assert.equal((await cuzdan(w, s)).g, g); return s; }

/* ---------- geçiş ---------- */
test('geçiş: eski hesabın cihazdaki elması bütçe içindeyse olduğu gibi taşınır, kimseninki silinmez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 480, gl: { savasci: 12 } });
  const Wl = await cuzdan(w, s); assert.equal(Wl.g, 480); assert.equal(Wl.hold, null);
  assert.equal(s.son('gm').g, 480); assert.equal(s.son('gm').on, 1);
  assert.ok((await w.g('alog', [])).some(e => e.op === '💎 elmas geçişi' && e.pk === s.a.pk));
});
test('geçiş: şişirilmiş bakiyenin bütçeyi aşan kısmı silinmez, yönetici onayına bekletilir', async () => {
  const { env, dunya } = evren({ ADMIN_UIDS: KURUCU, ADMIN_TOTP: '' }), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 999999 });
  const Wl = await cuzdan(w, s), bt = butce(ESKI, {}, 0);
  assert.equal(Wl.g, bt); assert.equal(Wl.hold.n, 999999 - bt);
  assert.equal(s.son('gm').h, 999999 - bt, 'oyuncu bekleyen miktarı görür');
  const gx = await adm(env, { op: 'gmx' }); assert.ok(gx.j.gmx[s.a.pk]);
  /* yönetici onaylarsa bakiyeye eklenir */
  const ok = await adm(env, { op: 'gmok', q: s.a.pk }); assert.equal(ok.j.n, 999999 - bt);
  assert.equal((await cuzdan(w, s)).g, 999999); assert.equal((await adm(env, { op: 'gmx' })).j.gmx[s.a.pk], undefined);
});
test('geçiş: yönetici reddederse bekletilen elmas eklenmez, kayıtta görünür', async () => {
  const { env, dunya } = evren({ ADMIN_UIDS: KURUCU, ADMIN_TOTP: '' }), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 50000 }), bt = butce(ESKI, {}, 0);
  await adm(env, { op: 'gmno', q: s.a.pk });
  const Wl = await cuzdan(w, s); assert.equal(Wl.g, bt); assert.equal(Wl.hold, null); assert.ok(Wl.j.some(x => /reddedildi/.test(x.n)));
  assert.equal((await adm(env, { op: 'gmno', q: s.a.pk })).j.err, 'Bekleyen elmas yok');
});
test('geçiş: yeni hesap (ve tarihi alınamayan hesap) en çok misafir hediyesini kapsayan kadar getirebilir', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, YENI);
  const s = await gir(w, u, { gem: 5000 }); assert.equal((await cuzdan(w, s)).g, YENI_IZIN);
  const u2 = uid(); /* Firebase'e ulaşılamadı */
  const s2 = await gir(w, u2, { gem: 120 }); assert.equal((await cuzdan(w, s2)).g, 120);
});
test('geçiş bir kez yapılır: sonraki girişte cihazdaki elmas yok sayılır', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 100 }); s.kapali = true;
  const s2 = await gir(w, u, { gem: 99999 }); assert.equal((await cuzdan(w, s2)).g, 100);
  assert.equal(s2.son('gm').g, 100);
});
test('geçiş: başka sınıfta uydurulan yüksek seviye bütçeyi büyütmez (sunucu defterindeki seviyeyle sınırlı)', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, YENI);
  const s = await gir(w, u, { gem: 5000, gl: { savasci: 150, tank: 150, buyucu: 150, sifaci: 150, suikastci: 150 } });
  assert.equal((await cuzdan(w, s)).g, YENI_IZIN);
});
test('kuyrukta bekleyen eski elmas kalemi cüzdana bir kez işlenir, istemciye yalnız gösterim için gider', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 0 }); s.kapali = true; const pk = s.a.pk;
  await w.s('adm:' + pk, [{ id: 'q1aaaaaa', k: 'give', at: 1, g: 100, it: { gem: 70, 'm:pt_x': 1 }, msg: 'hediye' }]);
  const s2 = await gir(w, u); assert.equal((await cuzdan(w, s2)).g, 70);
  const q = s2.gelen.filter(m => m.t === 'adm').pop().q; assert.equal(q.it.gem, undefined); assert.deepEqual([q.gm, q.gs], [70, 1]);
  s2.kapali = true; const s3 = await gir(w, u); assert.equal((await cuzdan(w, s3)).g, 70, 'ikinci girişte tekrar eklenmez');
});

/* ---------- günlük ödüller ---------- */
test('günlük 5 elmas günde bir kez; ikinci istek reddedilir', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 0);
  assert.equal((await yolla(w, s, { t: 'gd', rq: 'd1' })).d, 5);
  const r = await yolla(w, s, { t: 'gd', rq: 'd2' }); assert.equal(r.ok, 0); assert.equal(r.e, 'alindi');
  assert.equal((await cuzdan(w, s)).g, 5);
});
test('geçişte bugünkü günlük ödülü almış görünen cihaz aynı gün tekrar alamaz', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 10, gd: 1 }); assert.equal((await yolla(w, s, { t: 'gd' })).e, 'alindi');
});
test('giriş takvimi: adımı sunucu tutar, elmaslı günlerde elmas verir, günde bir kez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 0, dl: { d: 1, s: 2 } });
  const r = await yolla(w, s, { t: 'gc' }); assert.deepEqual([r.ok, r.s, r.d], [1, 2, 25]);
  assert.equal((await yolla(w, s, { t: 'gc' })).e, 'alindi'); assert.equal((await cuzdan(w, s)).g, 25);
});

/* ---------- harcama ---------- */
test('sandık: fiyat ve ödül sunucuda; yanlış fiyat ve yetersiz bakiye reddedilir', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 100);
  const F = firsatlar(gun(Date.now()))[0], p = F.id === 'gumus' ? F.p : 60;
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'aaaaaa01', sku: 'sandik:gumus', p: 1 })).e, 'fiyat');
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'aaaaaa02', sku: 'sandik:efsane', p: F.id === 'efsane' ? F.p : 450 })).e, 'az');
  await goruntu(w, s, {});
  const r = await yolla(w, s, { t: 'gb', rq: 'aaaaaa03', sku: 'sandik:gumus', p }); assert.equal(r.ok, 1);
  assert.equal(r.g, 100 - p); assert.ok(r.rw.some(x => x.k === 'g' && x.n >= 3000)); assert.ok(r.rw.some(x => x.k === 'r'));
  const L = await defter(w, s), dp = defterPayi(r.rw); assert.equal(L.gold, dp.g, 'altın sunucu defterine yazılır');
  assert.ok(r.lsq > 0);
});
test('aynı istek iki kez gelirse para bir kez düşer, aynı ödül döner, defter bir kez artar', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 500); await goruntu(w, s, {});
  const a = await yolla(w, s, { t: 'gb', rq: 'tekrar01', sku: 'run:2', p: 40 });
  const b = await yolla(w, s, { t: 'gb', rq: 'tekrar01', sku: 'run:2', p: 40 });
  assert.deepEqual(a.rw, b.rw); assert.equal(b.dup, 1); assert.equal((await cuzdan(w, s)).g, 460);
  const L = await defter(w, s); assert.equal(L.it['r:' + a.rw[0].id], 1);
});
test('günün fırsatı: fiyatı sunucu hesaplar, herkes için aynı', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 200); await goruntu(w, s, {});
  const F = firsatlar(gun(Date.now()));
  const r = await yolla(w, s, { t: 'gb', rq: 'firsat01', sku: 'fgold', p: F[2].p }); assert.deepEqual(r.rw, [{ k: 'g', n: F[2].g }]);
  const r2 = await yolla(w, s, { t: 'gb', rq: 'firsat02', sku: 'frun', p: F[1].p }); assert.equal(r2.rw[0].r, F[1].r);
});
test('silah: seviye sunucu defterinden, sahip olunan tekrar satılmaz', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 2000); await goruntu(w, s, { lv: 10 });
  const r = await yolla(w, s, { t: 'gb', rq: 'silah001', sku: 'sil:6', p: Math.round(15 + 36 * 6) }); assert.equal(r.e, 'seviye');
  const ok = await yolla(w, s, { t: 'gb', rq: 'silah002', sku: 'sil:2', p: 39 }); assert.equal(ok.ok, 1); assert.deepEqual(ok.rw, [{ k: 'w', id: 'savasci:2' }]);
  assert.equal((await defter(w, s)).it['w:savasci:2'], 1);
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'silah003', sku: 'sil:2', p: 39 })).e, 'var');
});
test('karakter: bir kez alınır, ikinci kez para düşmez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 1000); await goruntu(w, s, {});
  const r = await yolla(w, s, { t: 'gb', rq: 'karakt01', sku: 'kar:ninja', p: 325 }); assert.equal(r.ok, 1);
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'karakt02', sku: 'kar:ninja', p: 325 })).e, 'var');
  assert.equal((await cuzdan(w, s)).g, 675);
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'karakt03', sku: 'kar:beyazkalp', p: 1 })).e, 'urun', 'kurucu izinli karakter satılmaz');
});
test('saldırı: bilinmeyen ürün, eksi fiyat, bozuk istek kimliği, girişsiz istek', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 100); await goruntu(w, s, {});
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'saldiri1', sku: 'gem_2600', p: 0 })).e, 'urun');
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'saldiri2', sku: 'run:2', p: -40 })).e, 'fiyat');
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'a', sku: 'run:2', p: 40 })).e, 'rq');
  assert.equal((await yolla(w, s, { t: 'gb', rq: '<script>', sku: 'run:2', p: 40 })).e, 'rq');
  assert.equal((await yolla(w, s, { t: 'gb', rq: 'saldiri3', sku: 'sil:-1', p: 15 })).e, 'urun');
  const yabanci = { a: { ip: '1.1.1.1' }, gelen: [], kapali: false, serializeAttachment(a) { this.a = a; }, deserializeAttachment() { return this.a; }, send(t) { this.gelen.push(JSON.parse(t)); }, close() {}, son(t) { return this.gelen.filter(m => m.t === t).pop(); } };
  w._soketler.push(yabanci); await w.webSocketMessage(yabanci, JSON.stringify({ t: 'gd' }));
  assert.equal((await cuzdan(w, s)).g, 100);
});
test('saldırı: hızlı ardışık istekler sınırlanır', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 100);
  s.a.la = 0; s.a.gmt = 0; await w.webSocketMessage(s, JSON.stringify({ t: 'gq', rq: 'x' }));
  s.a.la = 0; await w.webSocketMessage(s, JSON.stringify({ t: 'gd', rq: 'y' }));
  assert.equal(s.son('gr').e, 'hizli');
});
test('saldırı: aynı cüzdana sırayla gelen 10 alım bakiyeyi eksiye düşüremez', async () => {
  const st = new Depo(), k = 'wl:p0123456789abcd';
  await wlOp(st, { k, a: 'init', client: 100, butce: 1000 });
  const sonuc = []; for (let i = 0; i < 10; i++) sonuc.push(await wlOp(st, { k, a: 'buy', rq: 'r' + i, p: 40, rw: [] }));
  assert.equal(sonuc.filter(r => r.ok).length, 2); assert.equal((await st.get(k)).g, 20);
});

/* ---------- seviye ödülü ---------- */
test('seviye ödülü: sunucu görüntüsündeki artış başına 2 elmas, hız sınırlı, karantinada yok', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 0, gl: { savasci: 10 } });
  await goruntu(w, s, { lv: 10 }); assert.equal((await cuzdan(w, s)).g, 0, 'geçişteki seviye zaten sayıldı');
  await goruntu(w, s, { lv: 12 }); assert.equal((await cuzdan(w, s)).g, 4);
  await goruntu(w, s, { lv: 40 }); /* bir anda 28 seviye: hem şüpheli hem hız sınırını aşar */
  assert.ok((await cuzdan(w, s)).g <= 4 + 2 * 3);
  const yeni = uid(); hesapTarihi.set(yeni, ESKI); const s2 = await gir(w, yeni, { gem: 0 });
  await w.s('sus:' + s2.a.pk, { t: 1, why: 'test' }); await goruntu(w, s2, { lv: 3 }); assert.equal((await cuzdan(w, s2)).g, 0);
});
test('seviye ödülü: başka sınıfa geçip uydurulan 150. seviye bir anda ödenmez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 0, gl: { savasci: 3 } }); await goruntu(w, s, { lv: 3 });
  await goruntu(w, s, { cls: 'buyucu', lv: 150 }); assert.ok((await cuzdan(w, s)).g <= 8);
});

/* ---------- davet, yönetici, hediye, satın alma ---------- */
test('yönetici elması doğrudan cüzdana gider; geri alma bakiyeyi eksiye düşürmez', async () => {
  const { env, dunya } = evren({ ADMIN_UIDS: KURUCU, ADMIN_TOTP: '' }), w = dunya('dunya-1'), s = await zengin(w, 10);
  const r = await adm(env, { op: 'give', q: s.a.pk, it: { gem: 300 }, msg: 'etkinlik' }); assert.ok(r.j.pk);
  assert.equal((await cuzdan(w, s)).g, 310); const q = (await w.g('adm:' + s.a.pk, []))[0]; assert.equal(q.it.gem, undefined); assert.equal(q.gm, 300);
  await adm(env, { op: 'take', q: s.a.pk, it: { gem: 1000 } }); assert.equal((await cuzdan(w, s)).g, 0);
  const f = await adm(env, { op: 'find', q: s.a.pk }); assert.equal(f.j.gm.g, 0); assert.ok(f.j.gm.j.length >= 3);
});
test('hediye: kişisel elmas hediyesi bir kez; başkasının hediyesi ve cüzdandan eski toplu hediye elmas vermez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), u = uid(); hesapTarihi.set(u, ESKI);
  const s = await gir(w, u, { gem: 0 }), tok = await jeton(u);
  hediyeler.set('hed1', { uid: { stringValue: u }, claimed: { booleanValue: false }, t: { integerValue: String(Date.now()) }, items: { mapValue: { fields: { gem: { integerValue: '75' } } } } });
  hediyeler.set('hed2', { uid: { stringValue: 'baskaUid' }, claimed: { booleanValue: false }, t: { integerValue: String(Date.now()) }, items: { mapValue: { fields: { gem: { integerValue: '500' } } } } });
  hediyeler.set('hed3', { uid: { stringValue: '*' }, t: { integerValue: '1000' }, items: { mapValue: { fields: { gem: { integerValue: '40' } } } } });
  hediyeler.set('hed4', { uid: { stringValue: '*' }, t: { integerValue: String(Date.now() + 5000) }, items: { mapValue: { fields: { gem: { integerValue: '20' } } } } });
  assert.equal((await yolla(w, s, { t: 'gf', id: 'hed1', tok })).d, 75);
  assert.equal((await yolla(w, s, { t: 'gf', id: 'hed1', tok })).d, 0);
  assert.equal((await yolla(w, s, { t: 'gf', id: 'hed2', tok })).e, 'baska');
  assert.equal((await yolla(w, s, { t: 'gf', id: 'hed3', tok })).d, 0, 'cihazdaki bakiyede zaten vardı');
  assert.equal((await yolla(w, s, { t: 'gf', id: 'hed4', tok })).d, 20);
  assert.equal((await yolla(w, s, { t: 'gf', id: 'hed1', tok: await jeton('baskaUid') })).e, 'auth');
  assert.equal((await cuzdan(w, s)).g, 95);
});
test('davet ödülleri cüzdana işlenir, tekrar işlenmez', async () => {
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 0);
  await w.elmasEkle(s.a.pk, 50, 'davetle geldin', 'rf:' + s.a.pk); await w.elmasEkle(s.a.pk, 50, 'davetle geldin', 'rf:' + s.a.pk);
  assert.equal((await cuzdan(w, s)).g, 50);
});
test('iade borcu: bakiye eksideyken harcama yapılamaz', async () => {
  const st = new Depo(), k = 'wl:p0123456789abce';
  await wlOp(st, { k, a: 'init', client: 100, butce: 1000 });
  await wlOp(st, { k, a: 'add', n: -504, neg: 1, cc: 'iade:x' });
  assert.equal((await st.get(k)).g, -404); assert.equal((await wlOp(st, { k, a: 'buy', rq: 'r1', p: 40, rw: [] })).e, 'az');
});

/* ---------- unvan ---------- */
test('unvan: seviye unvanları sunucu defterindeki seviyeyle, diğerleri nadirlik eşiğiyle', async () => {
  assert.equal(basarimIzin('a:efsane', { lv: 49 }), false); assert.equal(basarimIzin('a:efsane', { lv: 50 }), true);
  assert.equal(basarimIzin('a:kasap', { lv: 14 }), false); assert.equal(basarimIzin('a:kasap', { lv: 15 }), true);
  assert.equal(basarimIzin('a:titan', { lv: 60, pm: 0 }), false); assert.equal(basarimIzin('a:titan', { lv: 60, pm: 4e6 }), true);
  assert.equal(basarimIzin('a:kasap', { lv: 90, sus: 1 }), false); assert.equal(basarimIzin('a:avci', { lv: 1 }), true);
  const { dunya } = evren(), w = dunya('dunya-1'), s = await zengin(w, 0); await goruntu(w, s, { lv: 10 });
  await yolla(w, s, { t: 'ti', ti: 'a:efsane' }); assert.equal(s.a.un, null);
  await yolla(w, s, { t: 'ti', ti: 'a:gece' }); assert.deepEqual(s.a.un, { t: 'Gece Kuşu', r: 2 });
});

/* ---------- saf kurallar ---------- */
test('kurallar: istemcideki mağazayla aynı fiyatlar, sandık olasılık sınırları', () => {
  const rnd0 = () => 0, rnd1 = () => .999999;
  const a = sandikAc('altin', rnd0), b = sandikAc('altin', rnd1);
  assert.equal(a[0].n, 10000); assert.equal(b[0].n, 24999); assert.ok(a.some(x => x.k === 'gem' && x.n === 40)); assert.ok(!b.some(x => x.k === 'gem'));
  assert.equal(urun('run:4', { gun: 1 }, rnd0).p, 350);
  assert.equal(urun('kar:zehra', { gun: 1 }, rnd0).p, 2063);
  for (let g = 20000; g < 20050; g++) { const f = firsatlar(g); assert.ok([20, 30, 40].includes(f[0].off)); assert.ok([2, 3].includes(f[1].r)); assert.ok(f[2].g >= 25000 && f[2].g <= 40000); }
  assert.ok(butce(ESKI, {}, 0) > butce(YENI, {}, 0));
});

let gec = 0;
for (const [ad, f] of testler) { try { await f(); console.log('✓ ' + ad); gec++; } catch (e) { console.log('✗ ' + ad + '\n  ' + (e.stack || e).toString().split('\n').slice(0, 6).join('\n  ')); } }
console.log('\n' + gec + '/' + testler.length + ' test geçti'); if (gec !== testler.length) process.exit(1);
