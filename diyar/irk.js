/* Yaxest Diyarı · Irklar ve 3B görünüm verisi (window.YIRK)
   Oyuncunun 3B görünümü P.g3 içinde durur: { irk, cins, ten, sac, sacR, goz, sakal, kiy, renk, kask, pel, ek }.
   Ağ üzerinden kısa metin olarak gider (ap.g = YIRK.yaz(g3)), uc/varlik.js çizerken YIRK.oku ile açar.
   Irklar yalnızca görünüştür: oyun dengesini (can, hasar, hız) değiştirmez. Web sitesindeki mağaza karakterleri Diyar'da kullanılmaz. */
(function () {
'use strict';
var IRK = {
  insan: { n: 'İnsan', ic: '🧑', d: 'Kasabaların kurucuları. Her işe yatkın, her yolu yürür.',
    ten: ['#f6d2b8', '#ecb894', '#d99e76', '#b97c55', '#8f5a3a', '#5e3a26'], boy: [1, 1, 1], kafa: .74 },
  elf: { n: 'Elf', ic: '🧝', d: 'Ormanın uzun ömürlü çocukları. İnce yapılı, sivri kulaklı.',
    ten: ['#fbe4d2', '#f1d0b4', '#e2c4a8', '#cfe3c8', '#c9d8ee', '#b9a6d8'], boy: [.95, 1.07, .95], kafa: .71 },
  cuce: { n: 'Cüce', ic: '🧔', d: 'Dağların altındaki ocakların ustaları. Kısa, geniş omuzlu, sakalı gururudur.',
    ten: ['#f3c9a8', '#e2ad86', '#c98d68', '#a86c4c', '#7e4e36', '#c7a58f'], boy: [1.16, .8, 1.14], kafa: .82 },
  iblis: { n: 'İblis', ic: '😈', d: 'Kızıl topraklardan gelen boynuzlu yolcular. Kuyrukları ve parlayan gözleriyle tanınır.',
    ten: ['#c23b2e', '#8e2a3a', '#6a2c6e', '#3f3a52', '#d06a3a', '#4d5a6e'], boy: [1.05, 1.04, 1.05], kafa: .74, parla: 1 },
  vampir: { n: 'Vampir', ic: '🧛', d: 'Gecenin soylu konukları. Solgun tenli, kızıl gözlü, yüksek yakalı.',
    ten: ['#f2eee9', '#e4e0e8', '#d8d6df', '#cfc6c0', '#bdb7c9', '#a7a3b5'], boy: [.97, 1.03, .97], kafa: .73, parla: 1 },
  kurt: { n: 'Kurt adam', ic: '🐺', d: 'Ay ışığında değişen yabanın kanı. İri, tüylü, kuyruklu.',
    ten: ['#8a7a6a', '#5b4b3e', '#a39a90', '#3a3430', '#c8b49a', '#6e5a48'], boy: [1.14, 1.1, 1.14], kafa: .8, parla: 1 }
};
var SIRA = ['insan', 'elf', 'cuce', 'iblis', 'vampir', 'kurt'];
var SAC = [ /* 2.0 bedenlerin kendi saçı + eklenen stil; ad, kadın varsayılanı mı */
  ['Doğal', 1], ['At kuyruğu', 1], ['Topuz', 1], ['Örgülü', 1], ['Mohikan', 0]];
var SACR = ['#2a1d16', '#5a3a22', '#8a5a2e', '#c98e3e', '#e8c56a', '#f2ead8', '#9a9a9a', '#b8322e', '#2f4f8f', '#6c3b9e', '#2f7a4a', '#121214'];
var GOZ = ['#3b6fd0', '#3f9a55', '#7a4a22', '#9a9a9a', '#e0a020', '#d02a2a', '#9a3be0', '#1ec8c8'];
var SAKAL = ['Yok', 'Kısa', 'Uzun', 'Örgülü'];
/* kıyafet setleri: renk tonu (h 0-1), doygunluk çarpanı, parlaklık çarpanı; ırka özel setler 'irk' ile işaretli */
var KIY = [
  { n: 'Gezgin', h: -1 }, { n: 'Kraliyet', h: .62, s: 1.2 }, { n: 'Orman', h: .33, s: 1.1 }, { n: 'Kızıl', h: .99, s: 1.2 },
  { n: 'Altın', h: .12, s: 1.3, v: 1.1 }, { n: 'Gece', h: .72, s: .8, v: .7 }, { n: 'Kar', h: .55, s: .35, v: 1.25 }, { n: 'Kömür', h: .08, s: .25, v: .55 },
  { n: 'Ay Elfi', h: .58, s: .7, v: 1.15, irk: 'elf' }, { n: 'Yaprak Muhafızı', h: .3, s: 1.3, irk: 'elf' },
  { n: 'Demir Ocak', h: .06, s: .5, v: .8, irk: 'cuce' }, { n: 'Dağ Kralı', h: .1, s: 1.35, v: 1.05, irk: 'cuce' },
  { n: 'Kor Lordu', h: .02, s: 1.4, v: .9, irk: 'iblis' }, { n: 'Gölge Pakt', h: .78, s: 1.1, v: .6, irk: 'iblis' },
  { n: 'Kan Soylu', h: .97, s: 1.3, v: .6, irk: 'vampir' }, { n: 'Gece Kontu', h: .7, s: .5, v: .45, irk: 'vampir' },
  { n: 'Ay Avcısı', h: .6, s: .45, v: .85, irk: 'kurt' }, { n: 'Yaban Postu', h: .08, s: .9, v: .7, irk: 'kurt' }];
var EK = { /* ırka özel ayrıntı seçenekleri */
  elf: ['Uzun kulak', 'Kısa kulak', 'Yaprak taç'], cuce: ['Sade', 'Miğfer boynuzu', 'Örgü süsü'],
  iblis: ['Koç boynuzu', 'Düz boynuz', 'Taç boynuz', 'Kanatlı'], vampir: ['Yüksek yaka', 'Pelerin yaka', 'Kanatlı'],
  kurt: ['Gri yele', 'Beyaz yele', 'Kara yele'], insan: ['Sade', 'Atkı', 'Omuz kürkü'] };
var ALAN = ['irk', 'cins', 'ten', 'sac', 'sacR', 'goz', 'sakal', 'kiy', 'kask', 'pel', 'ek', 'sapka', 'sirt', 'yuzA', 'boyun', 'zr', 'pak', 'kas', 'agiz', 'iz', 'boyA', 'kilo'];
/* yüz ve beden ayrıntıları (2.0 bedenler; çizimi uc/tasarim.js). zr: sınıf zırhı ('sinif' = sınıfın temel seti, 'none' = zırhsız, yoksa renk paketi), pak: kostüm paketi */
var KAS = ['Doğal', 'Kalın', 'İnce', 'Kalkık', 'Çatık', 'Üzgün', 'Kesik', 'Gür'];
var AGIZ = ['Doğal', 'Gülümseme', 'Geniş gülüş', 'Ciddi', 'Şaşkın', 'Sırıtma', 'Dil çıkarma', 'Kedi ağzı'];
var IZ = ['Yok', 'Çil', 'Allık', 'Yara izi', 'Savaş boyası', 'Yıldız', 'Gözaltı çizgisi'];
var BOYA = ['Çok kısa', 'Kısa', 'Orta', 'Uzun', 'Çok uzun'], KILO = ['Çok zayıf', 'Zayıf', 'Orta', 'Dolgun', 'İri'];
/* kostüm yuvaları: Terzi'deki (look.js YL.CAT) şapka, sırt, yüz, boyun eşyaları; sahiplik P.cs['yuva:id'] */
var KOS = { sapka: 'hat', sirt: 'back', yuzA: 'face', boyun: 'neck' };
function kid(v) { v = String(v == null ? 'none' : v); return /^[a-z]{1,14}$/.test(v) ? v : 'none'; }
function sinirla(v, n) { v = v | 0; return v < 0 ? 0 : v >= n ? n - 1 : v; }
function gecerli(g) {
  g = g && typeof g === 'object' ? g : {}; var o = {};
  o.irk = IRK[g.irk] ? g.irk : 'insan'; o.cins = g.cins === 'k' ? 'k' : 'e';
  o.ten = sinirla(g.ten, IRK[o.irk].ten.length); o.sac = sinirla(g.sac == null ? 0 : g.sac, SAC.length);
  o.sacR = sinirla(g.sacR == null ? 1 : g.sacR, SACR.length); o.goz = sinirla(g.goz == null ? (o.irk === 'vampir' ? 5 : o.irk === 'iblis' ? 4 : 0) : g.goz, GOZ.length);
  o.sakal = sinirla(g.sakal == null ? (o.irk === 'cuce' && o.cins === 'e' ? 2 : 0) : g.sakal, SAKAL.length); if (o.cins === 'k' && o.irk !== 'cuce') o.sakal = 0;
  o.kiy = sinirla(g.kiy, KIY.length); if (KIY[o.kiy].irk && KIY[o.kiy].irk !== o.irk) o.kiy = 0;
  o.kask = g.kask ? 1 : 0; o.pel = g.pel === 0 ? 0 : 1; o.ek = sinirla(g.ek, (EK[o.irk] || ['']).length);
  o.sapka = kid(g.sapka); o.sirt = kid(g.sirt); o.yuzA = kid(g.yuzA); o.boyun = kid(g.boyun);
  o.zr = g.zr == null ? 'sinif' : kid(g.zr); o.pak = kid(g.pak); o.kas = sinirla(g.kas, KAS.length); o.agiz = sinirla(g.agiz, AGIZ.length); o.iz = sinirla(g.iz, IZ.length);
  o.boyA = sinirla(g.boyA == null ? 2 : g.boyA, BOYA.length); o.kilo = sinirla(g.kilo == null ? 2 : g.kilo, KILO.length);
  return o;
}
/* ağ için kısa metin: "irk.cins.ten..." (en çok ~40 karakter) */
function yaz(g) { g = gecerli(g); return ALAN.map(function (k) { return g[k]; }).join('.'); }
function oku(s) { if (!s || typeof s !== 'string') return null; var p = s.split('.'); if (p.length < 11) return null; var g = {}; ALAN.forEach(function (k, i) { if (p[i] == null) return; g[k] = (k === 'irk' || k === 'cins' || k === 'zr' || k === 'pak' || KOS[k]) ? p[i] : +p[i]; }); return gecerli(g); }
function rastgele(irk) { var r = function (n) { return Math.floor(Math.random() * n); }; var i = IRK[irk] ? irk : SIRA[r(SIRA.length)], c = Math.random() < .5 ? 'k' : 'e'; var ks = KIY.map(function (k, j) { return (!k.irk || k.irk === i) ? j : -1; }).filter(function (j) { return j >= 0; });
  return gecerli({ irk: i, cins: c, ten: r(6), sac: r(SAC.length), sacR: r(SACR.length), goz: r(GOZ.length), sakal: c === 'e' ? r(SAKAL.length) : 0, kiy: ks[r(ks.length)], kask: 0, pel: 1, ek: r((EK[i] || ['']).length) }); }
window.YIRK = { KAS: KAS, AGIZ: AGIZ, IZ: IZ, BOYA: BOYA, KILO: KILO, KOS: KOS, IRK: IRK, SIRA: SIRA, SAC: SAC, SACR: SACR, GOZ: GOZ, SAKAL: SAKAL, KIY: KIY, EK: EK, gecerli: gecerli, yaz: yaz, oku: oku, rastgele: rastgele };
})();
