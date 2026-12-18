/* Elmas cüzdanı: sunucunun tuttuğu tek elmas bakiyesi (saf fonksiyonlar; worker.js ve testler kullanır).
   Elmas yalnızca sunucunun doğrulayabildiği olaylarla gelir: Google Play satın alması (sunucu Google'a sorar), günlük ödül (sunucu günü, günde bir),
   seviye ödülü (sunucunun hız denetiminden geçen seviye), arkadaş daveti, yönetici hediyesi, elmasla açılan sandığın iadesi.
   Elmas yalnızca sunucu üzerinden harcanır: fiyatı ve verilecek eşyayı sunucu kendi tablosundan hesaplar, sandığı sunucu açar.
   Her satın almanın istek kimliği (rq) vardır: aynı istek iki kez gelirse ikinci kez para düşülmez, ilk sonuç geri verilir.
   Cüzdan kaydı: wl:<pk> (tüm dünyalarda ortak, adının özetine göre bir dünyada; işlemler o dünyada sırayla, bölünmeden çalışır). */
import { EKV } from './ekonomi-veri.js';

export const GUNLUK = 5, SEVIYE = 2, HOSGELDIN = 50;
/* Günlük Giriş Takvimi'nin (diyar/gunluk.js) 7 adımlık döngüsündeki elmaslar: 3. gün 25, 6. gün 40, 7. gün 60 */
export const TAKVIM = [0, 0, 25, 0, 0, 40, 60];
/* meşru yoldan bir günde en çok: mağaza 5 + takvimin haftalık 125'inin günlüğü (~18) */
const GUN_TAVAN = 23;
const SINIF = ['savasci', 'tank', 'buyucu', 'sifaci', 'suikastci'];
/* Geçiş: bu tarihten önce açılmış hesapların cihazındaki elmas, hesabın yaşına göre bir bütçeye kadar kabul edilir; fazlası silinmez, yönetici onayına bekletilir. */
export const GECIS = Date.UTC(2026, 11, 19);
/* bu tarihten sonra açılan hesap (misafirken biriktirdiği dahil) ilk bağlanışta en çok bu kadarını getirebilir */
export const YENI_IZIN = 150;
const J_MAX = 80, RQ_MAX = 40, CC_MAX = 80, GF_MAX = 200;

export const gun = now => Math.floor((now + 3 * 36e5) / 864e5); /* Türkiye günü (UTC+3) */
const iv = (v, lo, hi) => { v = Math.floor(+v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };

/* ---- mağaza tablosu (istemcideki shop.js ile aynı) ---- */
export const SANDIK = { gumus: 60, altin: 180, efsane: 450 };
export const RUNEP = [null, null, 40, 120, 350]; /* 0-1 altınla (istemcide), 2-4 elmasla */
export const silahFiyat = t => Math.round(15 + t * t * 6);
/* günün fırsatları: her gün değişir, herkes için aynı; tarayıcıdan bağımsız tamsayı karması */
function karma(g, n) { let a = (g * 2654435761 + n * 40503) >>> 0; a = Math.imul(a ^ (a >>> 15), 2246822507) >>> 0; a = Math.imul(a ^ (a >>> 13), 3266489909) >>> 0; return ((a ^ (a >>> 16)) >>> 0) / 4294967296; }
export function firsatlar(g) {
  const ks = ['gumus', 'altin', 'efsane'], k = ks[Math.floor(karma(g, 1) * 3)], off = [20, 30, 40][Math.floor(karma(g, 2) * 3)], rr = 2 + Math.floor(karma(g, 3) * 2);
  return [{ k: 'chest', id: k, off, p: Math.round(SANDIK[k] * (100 - off) / 100) }, { k: 'rune', r: rr, off: 35, p: Math.round(RUNEP[rr] * .65) }, { k: 'gold', g: 25000 + Math.floor(karma(g, 4) * 4) * 5000, p: 45 }];
}

/* ---- ödül üretimi (sunucu açar; rnd: 0-1 arası rastgele) ---- */
function sec(w, rnd) { let s = 0; for (const x of w) s += x; let x = rnd() * s; for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; } return w.length - 1; }
const run = (r, rnd) => { const L = EKV.RUN[r] || []; return L.length ? { k: 'r', id: L[Math.floor(rnd() * L.length) % L.length], r } : null; };
const altin = n => ({ k: 'g', n });
const iksir = (id, n) => ({ k: 'm', id, n });
const elmas = n => ({ k: 'gem', n });
export function sandikAc(k, rnd) {
  let L;
  if (k === 'gumus') L = [altin(3000 + Math.floor(rnd() * 5000)), run(1 + sec([55, 35, 10], rnd), rnd), iksir('pt_b', 2), rnd() < .25 ? run(1, rnd) : null];
  else if (k === 'altin') L = [altin(10000 + Math.floor(rnd() * 15000)), run(2 + sec([60, 30, 10], rnd), rnd), run(2 + sec([75, 25], rnd), rnd), iksir('pt_x', 1), rnd() < .2 ? elmas(40) : null];
  else if (k === 'efsane') L = [altin(30000 + Math.floor(rnd() * 40000)), run(3, rnd), run(rnd() < .35 ? 4 : 3, rnd), run(2 + sec([50, 50], rnd), rnd), rnd() < .3 ? elmas(120) : iksir('pt_x', 3)];
  else return null;
  return L.filter(Boolean);
}
export const rastgele = () => { const u = new Uint32Array(1); crypto.getRandomValues(u); return u[0] / 4294967296; };

/* Satın alma: ürün kodu → fiyat + ödüller. c: { gun, cls (sınıf), lv (defterdeki seviye), it (defterdeki eşyalar), kar (cüzdanda alınmış karakterler) }.
   Ürün kodları: sandik:<gumus|altin|efsane>, frun (günün rünü), fgold (günün altını), run:<2-4>, sil:<kademe>, kar:<karakter> */
export function urun(sku, c, rnd) {
  sku = String(sku || ''); const [t, x] = sku.split(':'), F = firsatlar(c.gun);
  if (t === 'sandik' && SANDIK[x]) { const p = F[0].id === x ? F[0].p : SANDIK[x]; return { p, ad: x + ' sandık', rw: sandikAc(x, rnd) }; }
  if (sku === 'frun') return { p: F[1].p, ad: 'günün rünü', rw: [run(F[1].r, rnd)].filter(Boolean) };
  if (sku === 'fgold') return { p: F[2].p, ad: 'günün altını', rw: [altin(F[2].g)] };
  if (t === 'run' && /^[234]$/.test(x || '')) return { p: RUNEP[+x], ad: 'rün', rw: [run(+x, rnd)].filter(Boolean) };
  if (t === 'sil') {
    const k = iv(x, 0, 99), L = EKV.SIL[c.cls]; if (!L || k < 1 || k >= L.length) return { e: 'urun' };
    if ((c.lv || 1) < L[k]) return { e: 'seviye', need: L[k] };
    if (c.it && c.it['w:' + c.cls + ':' + k]) return { e: 'var' };
    return { p: silahFiyat(k), ad: 'silah ' + c.cls + ':' + k, rw: [{ k: 'w', id: c.cls + ':' + k }] };
  }
  if (t === 'kar' && Object.prototype.hasOwnProperty.call(EKV.KAR, x)) { if ((c.kar || []).includes(x)) return { e: 'var' }; return { p: EKV.KAR[x], ad: 'karakter ' + x, rw: [{ k: 'c', id: x }] }; }
  return { e: 'urun' };
}
/* ödüllerin deftere (altın + eşya) yazılacak kısmı ve elmas iadesi */
export function defterPayi(rw) {
  let g = 0, gem = 0; const it = {};
  for (const r of rw || []) {
    if (r.k === 'g') g += r.n; else if (r.k === 'gem') gem += r.n;
    else if (r.k === 'r') it['r:' + r.id] = (it['r:' + r.id] || 0) + 1;
    else if (r.k === 'm') it['m:' + r.id] = (it['m:' + r.id] || 0) + r.n;
    else if (r.k === 'w') it['w:' + r.id] = 1;
  }
  return { g, it, gem };
}

/* Geçiş bütçesi: hesabın şimdiye kadar meşru yoldan en çok ne kadar elmas toplamış olabileceği.
   ac: hesabın açılış zamanı (ms, bilinmiyorsa 0), lv: sunucunun kabul ettiği seviye, ek: sunucunun kaydında görünen davet ödülleri */
export function butce(ac, lvs, ek) {
  let sv = 0; for (const c of SINIF) sv += SEVIYE * (iv((lvs || {})[c], 1, 150) - 1);
  const e = iv(ek, 0, 1e6);
  if (ac > 0 && ac < GECIS) { const g = Math.min(400, Math.ceil((GECIS - ac) / 864e5) + 1); return g * GUN_TAVAN + sv + HOSGELDIN + e + 100; }
  return YENI_IZIN + sv + e;
}
/* istemcinin bildirdiği sınıf seviyeleri: yalnız bilinen sınıflar, 1-150 */
export function seviyeler(o) { const r = {}; for (const c of SINIF) r[c] = iv(o && o[c], 1, 150); return r; }

/* ---- cüzdan işlemi (yalnızca cüzdanın tutulduğu dünyada, bölünmeden çalışır) ---- */
function yeni() { return { g: 0, init: 0, lv: {}, gd: -1, cd: -1, cs: 0, cc: [], rq: [], j: [], hold: null, gf: [], kar: [], tin: 0, tout: 0 }; }
function yaz(W, d, n, now) { W.g += d; if (d > 0) W.tin += d; else W.tout -= d; W.j.push({ t: now, d, n: String(n || '').slice(0, 60), b: W.g }); if (W.j.length > J_MAX) W.j = W.j.slice(-J_MAX); }
export async function wlOp(st, b) {
  const k = b.k, now = Date.now(); let W = (await st.get(k)) || null;
  const kaydet = async () => { await st.put(k, W); };
  if (b.a === 'get') return { ok: 1, W };
  if (!W) W = yeni();
  for (const f of ['cc', 'rq', 'j', 'gf', 'kar']) if (!Array.isArray(W[f])) W[f] = [];
  if (b.a === 'init') {
    if (W.init) return { ok: 1, W, zaten: 1 };
    const cl = iv(b.client, 0, 1e9), bt = iv(b.butce, 0, 1e9), al = Math.min(cl, bt), bek = cl - al;
    W.init = now; W.lv = seviyeler(b.lvs); W.gd = iv(b.gd, -1, 1e7); W.cd = iv(b.cd, -1, 1e7); W.cs = iv(b.cs, 0, 6);
    if (al) yaz(W, al, 'geçiş: cihazdaki elmas', now);
    if (bek > 0) W.hold = { n: bek, t: now, why: String(b.why || '').slice(0, 120) };
    await kaydet(); return { ok: 1, W, al, bek };
  }
  if (b.a === 'add') { /* sunucunun aracılık ettiği giriş/çıkış; cc aynı olayın iki kez işlenmesini önler */
    if (b.cc) { if (W.cc.includes(b.cc)) return { ok: 1, W, dup: 1 }; W.cc = W.cc.concat([b.cc]).slice(-CC_MAX); }
    let d = iv(b.n, -1e9, 1e9); if (d < 0 && !b.neg) d = -Math.min(-d, Math.max(0, W.g));
    if (d) yaz(W, d, b.why, now); await kaydet(); return { ok: 1, W, d };
  }
  if (b.a === 'buy') {
    const rq = String(b.rq || ''); const eski = W.rq.find(x => x.i === rq); if (eski) return { ok: 1, W, rw: eski.rw, p: eski.p, dup: 1 };
    if (!W.init) return { ok: 0, e: 'hazir', W };
    const p = iv(b.p, 1, 1e9); if (W.g < p) return { ok: 0, e: 'az', W };
    if (b.kar && W.kar.includes(b.kar)) return { ok: 0, e: 'var', W };
    yaz(W, -p, b.why, now); const geri = iv(b.geri, 0, 1e6); if (geri) yaz(W, geri, 'sandıktan elmas iadesi', now);
    if (b.kar) W.kar.push(String(b.kar).slice(0, 24));
    W.rq.push({ i: rq, p, rw: b.rw || [], t: now }); if (W.rq.length > RQ_MAX) W.rq = W.rq.slice(-RQ_MAX);
    await kaydet(); return { ok: 1, W, rw: b.rw || [], p };
  }
  if (b.a === 'daily') {
    if (!W.init) return { ok: 0, e: 'hazir', W };
    const g = iv(b.gun, 0, 1e7); if (W.gd >= g) return { ok: 0, e: 'alindi', W };
    W.gd = g; yaz(W, GUNLUK, 'günlük ödül', now); await kaydet(); return { ok: 1, W, d: GUNLUK };
  }
  if (b.a === 'cal') { /* Günlük Giriş Takvimi: adımı sunucu tutar; elmaslı adımda elmas buradan gelir */
    if (!W.init) return { ok: 0, e: 'hazir', W };
    const g = iv(b.gun, 0, 1e7); if (W.cd >= g) return { ok: 0, e: 'alindi', W, s: W.cs };
    const s = iv(W.cs, 0, 6), d = TAKVIM[s]; W.cd = g; W.cs = (s + 1) % 7;
    if (d) yaz(W, d, 'giriş takvimi ' + (s + 1) + '. gün', now); await kaydet(); return { ok: 1, W, s, d };
  }
  if (b.a === 'lvl') { /* seviye ödülü: sınıf başına, sunucunun kabul ettiği seviye kadar; ilk kez görülen sınıf 1. seviyeden başlar */
    if (!W.init || !SINIF.includes(b.cls)) return { ok: 1, W, d: 0 };
    if (!W.lv || typeof W.lv !== 'object') W.lv = {};
    const eski = iv(W.lv[b.cls], 1, 150); let lv = iv(b.lv, 1, 150); if (lv <= eski) return { ok: 1, W, d: 0 };
    /* hız sınırı: son ödülden bu yana 5 dakikada en çok bir seviye (+3); fazlası kaybolmaz, sonraki görüntüde ödenir */
    const tavan = 3 + Math.floor((now - (W.lvt || W.init)) / 3e5); lv = Math.min(lv, eski + tavan); W.lvt = now;
    const d = (lv - eski) * SEVIYE; W.lv[b.cls] = lv; yaz(W, d, 'seviye ödülü (' + b.cls + ' Sv ' + lv + ')', now); await kaydet(); return { ok: 1, W, d };
  }
  if (b.a === 'gift') { /* yönetici hediyesi (Firestore): kimlik başına bir kez; herkese giden hediye cüzdan açıldıktan sonra gönderilmiş olmalı */
    const id = String(b.id || '').slice(0, 64); if (!id) return { ok: 0, e: 'id', W };
    if (W.gf.includes(id)) return { ok: 1, W, d: 0, dup: 1 };
    if (!W.init) return { ok: 0, e: 'hazir', W };
    if (b.all && !(iv(b.t, 0, 1e15) > W.init)) { W.gf = W.gf.concat([id]).slice(-GF_MAX); await kaydet(); return { ok: 1, W, d: 0, eski: 1 }; }
    const d = iv(b.n, 0, 1e6); W.gf = W.gf.concat([id]).slice(-GF_MAX); if (d) yaz(W, d, 'yönetici hediyesi', now); await kaydet(); return { ok: 1, W, d };
  }
  if (b.a === 'hold') { /* geçişte bekletilen fazlalık: yönetici onaylar (bakiyeye eklenir) ya da reddeder (eklenmez, kayıtta kalır) */
    if (!W.hold) return { ok: 0, e: 'yok', W };
    const h = W.hold; W.hold = null;
    if (b.ok) yaz(W, h.n, 'bekletilen elmas onaylandı', now); else W.j.push({ t: now, d: 0, n: 'bekletilen ' + h.n + ' elmas reddedildi', b: W.g });
    await kaydet(); return { ok: 1, W, n: h.n };
  }
  return { ok: 0, e: 'op' };
}
/* oyuncuya giden özet */
export const ozet = (W, g) => ({ t: 'gm', g: W ? W.g : 0, on: W && W.init ? 1 : 0, gd: W && W.gd >= g ? 1 : 0, cd: W && W.cd >= g ? 1 : 0, cs: W ? W.cs || 0 : 0, h: W && W.hold ? W.hold.n : 0, kar: W ? W.kar || [] : [], fs: firsatlar(g) });
