/* Yaxest Diyarı · 3B görünüm tasarlayıcı (window.YG3)
   Irk, cinsiyet, ten, saç, göz, sakal, kıyafet seti, şapka/pelerin ve ırka özel ayrıntılar; canlı 3B önizleme (Y3D.onizlemeler).
   Açılış: YG3.ac({ g, cls, baslik, kaydet(g) }). Karakter oluşturma ekranına ve lobideki Görünüm düğmesine bağlanır. Veri: irk.js (YIRK). */
(function () {
'use strict';
if (window.YG3) return;
var Y = function () { return window.YIRK; };
var CSS = '#yg3{position:fixed;inset:0;z-index:100400;display:none;background:radial-gradient(120% 90% at 25% 40%,#4b2a5c,#1a1024 70%);color:#fff;font-family:"Mona Sans","Chakra Petch",sans-serif}#yg3.on{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,440px)}' +
 '#yg3 .sah{position:relative;min-height:0}#yg3 .sah canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab}#yg3 .ust{position:absolute;left:20px;top:16px;right:20px;display:flex;align-items:center;gap:10px}#yg3 h2{margin:0;font-size:clamp(1.3rem,3vw,2rem);font-weight:900;letter-spacing:.02em;flex:1}' +
 '#yg3 .alt{position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap}#yg3 button{font:800 .9rem "Mona Sans","Chakra Petch",sans-serif;color:#fff;background:rgba(255,255,255,.1);border:0;border-radius:12px;min-height:40px;padding:0 14px;cursor:pointer}#yg3 button:hover{background:rgba(255,255,255,.18)}' +
 '#yg3 button.on{background:#ffd479;color:#1a1024}#yg3 .g3pan{background:rgba(12,8,20,.72);overflow:auto;padding:16px 16px 90px;min-height:0}#yg3 .sek{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}#yg3 .sek button{flex:1 1 auto;min-height:36px;font-size:.82rem}' +
 '#yg3 h3{margin:14px 0 8px;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;color:#bfaed0}#yg3 .izg{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}#yg3 .kart{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:10px 12px;min-height:66px;gap:2px}#yg3 .kart b{font-size:.95rem}#yg3 .kart small{font-weight:500;opacity:.8;font-size:.72rem;line-height:1.3}#yg3 .kart.on small{opacity:.85}' +
 '#yg3 .ren{display:flex;flex-wrap:wrap;gap:8px}#yg3 .ren button{width:38px;min-height:38px;padding:0;border-radius:50%;box-shadow:inset 0 0 0 3px rgba(0,0,0,.25)}#yg3 .ren button.on{box-shadow:0 0 0 3px #ffd479,inset 0 0 0 3px rgba(0,0,0,.25)}' +
 '#yg3 .bit{position:fixed;right:0;bottom:0;width:min(100%,440px);display:flex;gap:8px;padding:12px 16px;background:linear-gradient(transparent,rgba(12,8,20,.95) 35%)}#yg3 .bit button{flex:1;min-height:48px;font-size:1rem}#yg3 .bit .kay{background:#ffd479;color:#1a1024}' +
 '#yg3 .ac{font-size:.8rem;color:#bfaed0;margin:4px 0 0;line-height:1.4}' +
 '@media (orientation:portrait),(max-width:760px){#yg3.on{grid-template-columns:1fr;grid-template-rows:42vh minmax(0,1fr)}#yg3 .bit{width:100%}}' +
 '@media (orientation:landscape) and (max-height:520px){#yg3.on{grid-template-columns:minmax(0,1fr) minmax(300px,48vw)}#yg3 .izg{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}#yg3 .kart{min-height:54px;padding:7px 9px}#yg3 .bit{width:48vw}}';
var el = null, cv = null, o = null, g = null, sec = 0, kaydet = null, cls = 'savasci', sahip = null, al = null, altin = null;
var SEK = ['Irk', 'Beden', 'Saç', 'Yüz', 'Kıyafet', 'Kostüm', 'Ayrıntı'];
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function kur() {
  if (el) return; var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'yg3'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="sah"><canvas aria-label="Karakter önizlemesi"></canvas><div class="ust"><h2 id="yg3b">Görünüm</h2></div><div class="alt"><button type="button" data-a="yuz">Yüze yaklaş</button><button type="button" data-a="don">Döndür</button><button type="button" data-a="vur">Hareket</button><button type="button" data-a="ras">🎲 Rastgele</button></div></div>' +
    '<div class="g3pan"><div class="sek" role="tablist"></div><div id="yg3i"></div></div><div class="bit"><button type="button" data-a="iptal">Vazgeç</button><button type="button" class="kay" data-a="kay">Kaydet</button></div>';
  document.body.appendChild(el); cv = el.querySelector('canvas');
  var px = null; cv.addEventListener('pointerdown', function (e) { px = e.clientX; o.tut = 1; try { cv.setPointerCapture(e.pointerId) } catch (x) {} });
  cv.addEventListener('pointermove', function (e) { if (px == null) return; o.yaw = (o.yaw || 0) + (e.clientX - px) * .012; px = e.clientX; });
  var bit = function () { px = null; o.tut = 0; }; cv.addEventListener('pointerup', bit); cv.addEventListener('pointercancel', bit);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); o.yakin = Math.max(1, Math.min(2.2, (o.yakin || 1) - e.deltaY * .002)); }, { passive: false });
  el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a;
    if (a === 'yuz') { o.yuz = !o.yuz; b.classList.toggle('on', o.yuz); b.textContent = o.yuz ? 'Tüm beden' : 'Yüze yaklaş'; }
    else if (a === 'don') { o.oto = !o.oto; b.classList.toggle('on', o.oto); }
    else if (a === 'vur') o.vur = 1;
    else if (a === 'ras') { g = Y().rastgele(); guncelle(); }
    else if (a === 'iptal') kapat();
    else if (a === 'kay') { var s = g; kapat(); if (kaydet) kaydet(Y().gecerli(s)); }
    else if (b.dataset.s != null) { sec = +b.dataset.s; ciz(); }
    else if (b.dataset.kos) { var ks = b.dataset.kos, id = b.dataset.v, sl = Y().KOS[ks], var_ = id === 'none' || (sahip ? sahip(sl, id) : +b.dataset.p === 0); if (!var_) { if (!al) return; var fiyat = +b.dataset.p; if (!confirm('Bu kostüm ' + fiyat + ' altın. Satın alınsın mı?')) return; if (!al(sl, id)) { alert('Altının yetmiyor.'); return; } } g[ks] = id; guncelle(); }
    else if (b.dataset.k) { var k = b.dataset.k, v = b.dataset.v; g[k] = (k === 'irk' || k === 'cins') ? v : +v; if (k === 'irk') { g.ek = 0; if (Y().KIY[g.kiy].irk && Y().KIY[g.kiy].irk !== v) g.kiy = 0; g.goz = v === 'vampir' ? 5 : v === 'iblis' ? 4 : v === 'kurt' ? 4 : g.goz; if (v === 'cuce' && g.cins === 'e' && !g.sakal) g.sakal = 2; } if (k === 'cins') { if (v === 'k') { if (g.irk !== 'cuce') g.sakal = 0; } else if (g.irk === 'cuce' && !g.sakal) g.sakal = 2; } guncelle(); } });
  addEventListener('keydown', function (e) { if (el.classList.contains('on') && e.key === 'Escape') { e.stopImmediatePropagation(); kapat(); } }, true);
}
function guncelle() { g = Y().gecerli(g); o.gor = Y().yaz(g); ciz(); }
function sec2(k, v, ad, alt, on) { return '<button type="button" class="kart' + (on ? ' on' : '') + '" data-k="' + k + '" data-v="' + v + '"><b>' + ad + '</b>' + (alt ? '<small>' + alt + '</small>' : '') + '</button>'; }
function ren(k, liste, cur) { return '<div class="ren">' + liste.map(function (c, i) { return '<button type="button" aria-label="Renk ' + (i + 1) + '" class="' + (i === cur ? 'on' : '') + '" data-k="' + k + '" data-v="' + i + '" style="background:' + c + '"></button>'; }).join('') + '</div>'; }
function ciz() {
  var YI = Y(), I = YI.IRK[g.irk], h = '';
  el.querySelector('.sek').innerHTML = SEK.map(function (s, i) { return '<button type="button" role="tab" aria-selected="' + (i === sec) + '" class="' + (i === sec ? 'on' : '') + '" data-s="' + i + '">' + s + '</button>'; }).join('');
  if (sec === 0) { h += '<h3>Irkın</h3><div class="izg">' + YI.SIRA.map(function (k) { var r = YI.IRK[k]; return sec2('irk', k, r.ic + ' ' + r.n, r.d, k === g.irk); }).join('') + '</div><p class="ac">Irk yalnızca görünüştür; gücünü sınıfın ve ekipmanın belirler.</p>'; }
  if (sec === 1) { h += '<h3>Cinsiyet</h3><div class="izg">' + sec2('cins', 'e', 'Erkek', '', g.cins === 'e') + sec2('cins', 'k', 'Kadın', '', g.cins === 'k') + '</div><h3>' + (g.irk === 'kurt' ? 'Post rengi' : 'Ten rengi') + '</h3>' + ren('ten', I.ten, g.ten); }
  if (sec === 2) { h += '<h3>Saç</h3><div class="izg">' + YI.SAC.map(function (s, i) { return sec2('sac', i, s[0], '', i === g.sac); }).join('') + '</div><h3>Saç rengi</h3>' + ren('sacR', YI.SACR, g.sacR) + (g.kask ? '<p class="ac">Miğfer ya da şapka takılıyken saç görünmez (Kıyafet sekmesi).</p>' : ''); }
  if (sec === 3) { h += '<h3>Göz rengi</h3>' + ren('goz', YI.GOZ, g.goz) + (I.parla ? '<p class="ac">' + I.n + ' gözleri karanlıkta parlar.</p>' : '') + ((g.cins === 'e' || g.irk === 'cuce') ? '<h3>Sakal</h3><div class="izg">' + YI.SAKAL.map(function (s, i) { return sec2('sakal', i, s, '', i === g.sakal); }).join('') + '</div>' : ''); }
  if (sec === 4) { h += '<h3>Kıyafet seti</h3><div class="izg">' + YI.KIY.map(function (k, i) { if (k.irk && k.irk !== g.irk) return ''; return sec2('kiy', i, k.n, k.irk ? YI.IRK[k.irk].n + ' setine özel' : '', i === g.kiy); }).join('') + '</div><h3>Başlık ve pelerin</h3><div class="izg">' + sec2('kask', g.kask ? 0 : 1, g.kask ? 'Miğfer/şapka: takılı' : 'Miğfer/şapka: çıkarık', 'Sınıfının başlığı', !!g.kask) + sec2('pel', g.pel ? 0 : 1, g.pel ? 'Pelerin: takılı' : 'Pelerin: çıkarık', '', !!g.pel) + '</div>'; }
  if (sec === 5) { var CAT = window.YL && YL.CAT, KO = [['sapka', 'Şapka ve taç'], ['sirt', 'Sırt: kanat, pelerin, kuyruk'], ['yuzA', 'Yüz'], ['boyun', 'Boyun']], ab = altin ? altin() : null; if (!CAT) h += '<p class="ac">Kostümler yüklenemedi.</p>'; else { if (ab != null) h += '<p class="ac">Altının: 🪙 ' + ab.toLocaleString('tr-TR') + ' · Kilitli kostümü seçip satın alabilirsin.</p>'; KO.forEach(function (q) { var sl = YI.KOS[q[0]], L = (CAT[sl] || []).filter(function (x) { return x.p < 999999 || (sahip && sahip(sl, x.id)); }); h += '<h3>' + q[1] + '</h3><div class="izg">' + L.map(function (x) { var var_ = x.id === 'none' || (sahip ? sahip(sl, x.id) : x.p === 0), on = g[q[0]] === x.id; return '<button type="button" class="kart' + (on ? ' on' : '') + '" data-kos="' + q[0] + '" data-v="' + x.id + '" data-p="' + x.p + '"><b>' + esc(x.n) + '</b><small>' + (var_ ? (x.p ? '✓ senin' : 'ücretsiz') : '🔒 🪙 ' + x.p + (al ? ' · dokun, satın al' : '')) + '</small></button>'; }).join('') + '</div>'; }); if (g.kask) h += '<p class="ac">Sınıf miğferi takılıyken şapka görünmez (Kıyafet sekmesinden çıkar).</p>'; } }
  if (sec === 6) { var eks = YI.EK[g.irk] || []; h += '<h3>' + I.n + ' ayrıntısı</h3><div class="izg">' + eks.map(function (s, i) { return sec2('ek', i, s, '', i === g.ek); }).join('') + '</div><p class="ac">Her ırkın kendine özgü bir süsü var: kulak, boynuz, yele, yaka…</p>'; }
  el.querySelector('#yg3i').innerHTML = h;
}
function ac(a) {
  if (!window.YIRK) return false; kur(); a = a || {}; g = Y().gecerli(a.g || {}); kaydet = a.kaydet || null; sahip = a.sahip || null; al = a.al || null; altin = a.altin || null; cls = a.cls || 'savasci'; sec = 0;
  o = { cls: cls, gor: Y().yaz(g), yaw: .35, oto: 0, arka: '#3a2148', kadraj: 4.2 }; if (window.Y3D) { try { Y3D.hazirla && Y3D.hazirla(); } catch (e) {} Y3D.onizlemeler && Y3D.onizlemeler.set(cv, o); }
  el.querySelector('#yg3b').textContent = a.baslik || 'Görünümünü tasarla'; el.querySelectorAll('.alt button').forEach(function (b) { b.classList.remove('on'); }); el.querySelector('[data-a=yuz]').textContent = 'Yüze yaklaş';
  el.classList.add('on'); ciz(); return true;
}
function kapat() { if (!el) return; el.classList.remove('on'); try { Y3D.onizlemeler.delete(cv); } catch (e) {} }
window.YG3 = { ac: ac, kapat: kapat, acik: function () { return !!(el && el.classList.contains('on')); } };
})();
