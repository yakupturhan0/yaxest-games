/* Yaxest Diyarı · açılış sırası (window.Y3B)
   Eskiden 2B betikler, açılış filmi, three.js ve 3B modeller aynı anda iniyordu; oyun 3B hazır olmadan başlıyor,
   önce 2B dünya ve 2B kahraman görünüp sonra 3B'ye atlıyordu. Artık sıra şöyle:
   1) 2B çekirdek (kurallar, arayüz, giriş ve lobi ekranları) sayfayla birlikte yüklenir.
   2) Sayfa yüklendikten ve açılış filmi indikten (ya da geçildikten) sonra 3B motor (uc/uc.js + three.js) eklenir, modeller hemen hazırlanır.
   3) Oyuna giriş 3B hazır olana kadar bekler (ilerleme perdesi). Lobi 3B kahramanı beklerken 2B kahraman çizmez.
   4) 2B piksel sprite resimleri yalnız 3B kullanılmayacaksa ya da 3B hazır olduktan sonra yüklenir.
   5) Yükleme kartı (#s-load) iki adımı sırayla gösterir: "1/2 Oyun dosyaları", sonra "2/2 3B dünya ve karakter %N".
      Giriş ve karakter ekranı 3B hazır olunca açılır (45 sn'den uzun sürerse beklemeden açılır, 3B arkada sürer).
   3B kapalıysa (yd-3d=0) ya da cihazda WebGL2 yoksa oyun eskisi gibi 2B açılır. */
(function () {
'use strict';
if (window.Y3B) return;
var UC = 'uc/uc.js?v=20261217ku', GEC_MS = 45000;
function acik() { try { return localStorage.getItem('yd-3d') !== '0'; } catch (e) { return true; } }
function webgl() { try { var c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; var l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return true; } catch (e) { return false; } }
var B = { beklenen: acik() && webgl(), basladi: false, modul: false, bitti: false, basarili: false, gec: false, oran: 0, acilista: false };
var sira = [], sonraL = [], modulL = [], perde = null, gecT = 0;
function calis(f) { try { f(); } catch (e) { console.error('Y3B', e); } }
/* 3B beklenirken karakter ekranındaki 2B önizlemeler gizli kalır (önce 2B görünüp sonra 3B'ye atlamasın) */
function bekleSinif(v) { try { document.documentElement.classList.toggle('y3b-bekle', !!v); } catch (e) { } }
if (B.beklenen) { var st0 = document.createElement('style'); st0.textContent = 'html.y3b-bekle .cprev>canvas{visibility:hidden}'; (document.head || document.documentElement).appendChild(st0); bekleSinif(true); }

/* ---- 3B motoru ekle: bir kez ---- */
function baslat() {
  if (B.basladi) return; B.basladi = true; if (B.oran < .05) ilerle(.05); kartYaz();
  if (acilisF && !acilisT) acilisT = setTimeout(acilisBitir, GEC_MS);
  var s = document.createElement('script'); s.type = 'module'; s.src = UC;
  s.onload = function () { if (!window.Y3D) { bitir(false); return; } B.modul = true; if (B.oran < .15) ilerle(.15); modulL.splice(0).forEach(calis); if (!B.beklenen) return; /* modeller ve dokular hemen hazırlanmaya başlar (kur) */ try { window.Y3D.hazirla && window.Y3D.hazirla(); } catch (e) { bitir(false); } };
  s.onerror = function () { console.error('Y3B: 3B motoru yüklenemedi'); bitir(false); };
  document.body.appendChild(s);
}
/* açılış filmi: oynarken film önce iner; film bitince, geçilince ya da tamamen inince 3B başlar */
function introHazir() {
  var r = document.getElementById('yin'); if (!r || !r.isConnected || r.classList.contains('son')) return true;
  var v = r.querySelector('video'); if (!v || v.error) return true;
  try { var d = v.duration, b = v.buffered; if (d && b.length && b.end(b.length - 1) >= d - .5) return true; } catch (e) { }
  return false;
}
var yuklendiT = 0;
function bekleBasla() {
  if (B.basladi) return;
  if (document.readyState === 'loading') return;
  if (!yuklendiT) yuklendiT = Date.now();
  /* film hiç inmezse (yavaş bağlantı) en fazla 20 sn bekle */
  if (introHazir() || Date.now() - yuklendiT > 20000) { baslat(); return; }
  setTimeout(bekleBasla, 250);
}
if (document.readyState !== 'loading') setTimeout(bekleBasla, 0); else document.addEventListener('DOMContentLoaded', function () { setTimeout(bekleBasla, 0); });

/* ---- ilerleme perdesi (oyuna girerken 3B henüz hazır değilse) ---- */
function perdeAc() {
  if (perde) return;
  if (!document.getElementById('y3b-st')) { var st = document.createElement('style'); st.id = 'y3b-st'; st.textContent = '#y3bp{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 110%,rgba(255,140,40,.22),transparent 55%),radial-gradient(ellipse at 50% -10%,#2b1c55 0,#120b2a 45%,#07040f 100%);color:#fff;font-family:"Mona Sans","Chakra Petch",system-ui,sans-serif;text-align:center;user-select:none;-webkit-user-select:none}#y3bp b{display:block;font-size:clamp(1.1rem,3vw,1.5rem);font-weight:800;letter-spacing:.02em}#y3bp small{display:block;margin-top:6px;font-size:.85rem;color:#d9c6e6}#y3bp i{display:block;width:min(70vw,280px);height:6px;margin:16px auto 0;background:#ffffff1f}#y3bp u{display:block;height:100%;width:5%;background:#ff7eb9;transition:width .25s}'; document.head.appendChild(st); }
  perde = document.createElement('div'); perde.id = 'y3bp'; perde.setAttribute('role', 'status');
  perde.innerHTML = '<div><b>3B dünya hazırlanıyor</b><small>Karakterin ve dünya yükleniyor</small><i><u></u></i></div>';
  document.body.appendChild(perde); ilerle(B.oran);
}
function perdeKapa() { if (perde) { perde.remove(); perde = null; } }
function ilerle(v) { B.oran = Math.max(B.oran, Math.min(1, v || 0)); if (perde) { var u = perde.querySelector('u'); if (u) u.style.width = Math.max(5, Math.round(B.oran * 100)) + '%'; } kartYaz(); }

/* ---- yükleme kartı (#s-load): adımlar sırayla, giriş/karakter ekranı 3B hazır olunca ---- */
var acilisF = null, acilisT = 0;
function kartYaz() {
  if (!B.acilista) return; var k = document.querySelector('#s-load .card'); if (!k) return; var p = k.querySelector('.sub'); if (!p) return;
  var y = Math.round(B.oran * 100);
  p.textContent = B.basladi ? '2/2 · 3B dünya ve karakter yükleniyor… %' + y : '1/2 · Oyun dosyaları yükleniyor…';
  var i = k.querySelector('.y3bk'); if (!i) { if (!document.getElementById('y3bk-st')) { var st = document.createElement('style'); st.id = 'y3bk-st'; st.textContent = '#s-load .y3bk{display:block;height:6px;margin:12px 0 0;border-radius:3px;background:#ffffff1f;overflow:hidden}#s-load .y3bk u{display:block;height:100%;width:0;background:#ffd479;transition:width .25s}'; document.head.appendChild(st); } i = document.createElement('i'); i.className = 'y3bk'; i.innerHTML = '<u></u>'; k.appendChild(i); }
  i.firstChild.style.width = (B.basladi ? Math.max(5, y) : 0) + '%';
}
function acilisBitir() {
  if (!acilisF) return; var f = acilisF; acilisF = null; B.acilista = false; clearTimeout(acilisT);
  var k = document.querySelector('#s-load .card'), p = k && k.querySelector('.sub'), i = k && k.querySelector('.y3bk'); if (p) p.textContent = 'Yükleniyor…'; if (i) i.remove();
  calis(f);
}
/* game.js açılışı (boot) buraya verir: 3B beklenmiyorsa eskisi gibi hemen, yoksa 3B bitince */
B.acilis = function (f) {
  if (!B.beklenen || B.bitti) { setTimeout(f, 60); return; }
  acilisF = f; B.acilista = true; kartYaz(); if (B.basladi && !acilisT) acilisT = setTimeout(acilisBitir, GEC_MS);
};

/* ---- 3B bitti (başarılı ya da değil) ---- */
function bitir(ok) {
  if (B.bitti) return; B.bitti = true; B.basarili = !!ok; clearTimeout(gecT); if (ok) { ilerle(1); /* 3B önizleme (body.y3p) gelene kadar 2B gizli kalsın */ setTimeout(function () { bekleSinif(false); }, 1500); } else bekleSinif(false);
  if (!ok) modulL.length = 0;
  perdeKapa(); acilisBitir(); var q = sira.splice(0); q.forEach(calis);
  /* 3B açıkken 2B sprite'lar ilk kareler bittikten sonra, düşük öncelikle */
  var s = sonraL.splice(0); setTimeout(function () { s.forEach(calis); }, ok ? 2500 : 0);
}

/* oyuna giriş: 3B bekleniyorsa sıraya al ve perdeyi göster; true dönerse çağıran durur */
B.bekle = function (f) {
  if (!B.beklenen || B.bitti || B.gec) return false;
  if (sira.indexOf(f) < 0) sira.push(f); perdeAc(); baslat();
  if (!gecT) gecT = setTimeout(function () { if (B.bitti) return; /* çok uzun sürdü: oyunu başlat, 3B hazır olunca kendiliğinden geçer (eski davranış) */ B.gec = true; bekleSinif(false); perdeKapa(); sira.splice(0).forEach(calis); }, GEC_MS);
  return true;
};
/* 2B'ye özgü yüklemeler: 3B kullanılmayacaksa hemen, yoksa 3B bittikten sonra */
B.sonra = function (f) { if (!B.beklenen || B.bitti) calis(f); else sonraL.push(f); };
/* 3B modülü (window.Y3D) gelince çalıştır */
B.modulde = function (f) { if (window.Y3D && B.modul) calis(f); else if (!B.bitti || B.basarili) modulL.push(f); };
/* 2B kahraman/dünya çizilmeli mi (3B bekleniyorken hayır) */
B.ikiB = function () { return !B.beklenen || B.gec || (B.bitti && !B.basarili); };
/* uc.js'ten: ilerleme ve sonuç */
B.ilerle = ilerle; B.bitir = bitir; B.baslat = baslat;
window.Y3B = B;
})();
