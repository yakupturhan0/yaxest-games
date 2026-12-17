/* Yaxest Diyarı · Görev ekranı ve görev takipçisi (window.YGV)
   Maceracı Loncası'ndan görev alınınca görev ekranı açılır: hedef, nerede yapılır, ilerleme, ödül.
   Oyun sırasında solda görev takipçisi durur (2B ve 3B'de aynı arayüz). Görev bitince ödül kendiliğinden verilmez:
   oyuncu "🎁 Ödülü al" der. Bu düğme takipçide, görev ekranında (Menü → 📜 Görevler) ve lonca panosunda vardır.
   Durum game.js'te: P.q (günlük) ve P.wq (haftalık sözleşme). st 0 açık, 1 alındı, 2 ödülü alındı. Ödülü game.js claimQ verir. */
(function(){
'use strict';
if(window.YGV)return;
var D=null,tk=0,el=null,sig='',kap=0,yeniId='',parla={},son=null,ekranAcik=0;
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function PP(){return D&&D.P}
function GG(){return D&&D.G}
function Y(){return(D&&D.Y)||window.YD||{}}
var IC={kill:'⚔️',gather:'🪓',smelt:'🔥',fish:'🎣',dg:'🏰'};
function bitti(q){return q.st===1&&q.have>=q.n}
function xpOf(q){var P=PP();return D&&D.qXp?D.qXp(q):Math.round(q.xp*(1+((P&&P.lv)||1)*.2))}
function ad(q){var y=Y();if(q.t==='kill')return q.k==='any'?'Canavar':((y.MON&&y.MON[q.k]&&y.MON[q.k].n)||q.k);if(q.t==='gather')return q.k==='any'?'Malzeme':((y.MATS&&y.MATS[q.k]&&y.MATS[q.k].n)||q.k);if(q.t==='dg')return q.k==='any'?'Zindan':((y.DUNGEONS&&y.DUNGEONS[q.k]&&y.DUNGEONS[q.k].n)||q.k);return''}
/* takipçideki kısa ad */
function kisa(q){var b=q.t==='kill'?ad(q)+' yen':q.t==='gather'?ad(q)+' topla':q.t==='smelt'?'Külçe erit / silah döv':q.t==='fish'?'Balık tut':q.k==='any'?'Zindan tamamla':ad(q)+' fethet';return q.w&&q.tt?q.tt+': '+b:b}
/* görev ekranındaki uzun hedef: lonca panosuyla aynı cümle */
function hedef(q){if(D&&D.qTxt)try{return D.qTxt(q)}catch(e){}return q.n+' × '+kisa(q)}
function nerede(q){var y=Y();
  if(q.t==='kill')return q.k==='any'?'Kasabanın dışında, herhangi bir canavarı yen. Her tür sayılır. Kasabada savaş yok.':'Kasabanın dışında, '+ad(q)+' dolaşan bölgelerde. Kasabada savaş yok.';
  if(q.t==='gather')return q.k==='any'?'Ağaçlara, taşlara ve maden damarlarına yaklaşıp ✋ ile topla.':'Dünyadaki '+ad(q)+' kaynaklarına yaklaşıp ✋ ile topla.';
  if(q.t==='smelt')return'Kasabadaki 🔥 Eritme Ocağı\'nda külçe erit ya da 🔨 Demirci\'de silah döv.';
  if(q.t==='fish')return'🎣 Balıkçı Göleti\'nde balık tut.';
  if(q.t==='dg'){if(q.k==='any')return'Herhangi bir zindana gir ve son aşamaya kadar temizle.';var d=y.DUNGEONS&&y.DUNGEONS[q.k];if(!d)return'Zindana gir ve son aşamaya kadar temizle.';var rk=y.RANKS&&y.RANKS[d.rk];return d.ic+' '+d.n+' zindanına gir ve son aşamaya kadar temizle. Gerekenler: '+(rk?rk.n+' rütbe, ':'')+'Seviye '+d.lv+', '+d.party+' kişi.'}
  return''}
function odul(q){return'🪙 '+q.gold+' · '+xpOf(q)+' XP · '+q.mp+' MP'+(q.w?' · 🔮 Rün':'')}
function liste(){var P=PP(),L=[];if(!P)return L;
  ((P.q&&P.q.list)||[]).forEach(function(q,i){if(q&&q.st===1)L.push({q:q,i:i,w:0})});
  ((P.wq&&P.wq.list)||[]).forEach(function(q,i){if(q&&q.st===1)L.push({q:q,i:i,w:1})});
  /* biten görevler (ödülü bekleyen) üstte */
  return L.filter(function(o){return bitti(o.q)}).concat(L.filter(function(o){return !bitti(o.q)}))}
function bul(w,i){var P=PP();if(!P)return null;var l=w?(P.wq&&P.wq.list):(P.q&&P.q.list);return(l&&l[i])||null}

/* ---------- ödül alma ---------- */
function al(w,i){var q=bul(w,i);if(!q||!bitti(q)||!D||!D.claimQ)return'';var t=D.claimQ(q);if(!t)return'';delete parla[q.id];son={id:q.id,ad:kisa(q),t:t};sig='';ciz();return t}

/* ---------- takipçi ---------- */
function stil(){if($('gvstil'))return;var s=document.createElement('style');s.id='gvstil';s.textContent=
 '#gvt{position:fixed;left:max(10px,env(safe-area-inset-left));top:120px;z-index:6;width:min(250px,44vw);display:none;color:#f4edfa;font:600 .74rem/1.3 var(--fh,system-ui),system-ui,sans-serif;background:linear-gradient(90deg,#160d20eb,#160d20b0);border-left:3px solid var(--ac,#ffd23f);border-radius:3px;box-shadow:0 4px 14px #0006;user-select:none;-webkit-user-select:none;touch-action:manipulation;pointer-events:auto;overflow:hidden}'
+'#gvt.on{display:block}#gvt button{font:inherit}'
+'#gvt .gvh{display:flex;align-items:center;gap:6px;width:100%;padding:6px 9px;border:0;background:none;color:inherit;cursor:pointer;font-weight:800;text-align:left}'
+'#gvt .gvh small{opacity:.7;font-weight:600}#gvt .gvh .gvo{margin-left:auto;opacity:.75;font-size:.7rem}#gvt .gvh .gvz{color:#ffd23f}'
+'#gvt .gvr{display:block;width:100%;padding:5px 9px 7px;border:0;border-top:1px solid #ffffff14;background:none;color:inherit;text-align:left;cursor:pointer}'
+'#gvt .gvn{display:flex;gap:6px;align-items:baseline}#gvt .gvn b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}'
+'#gvt .gvn em{font-style:normal;font-weight:800;color:#cfc6e6;font-variant-numeric:tabular-nums}'
+'#gvt .gvb{height:4px;border-radius:2px;background:#ffffff1f;margin-top:4px;overflow:hidden}#gvt .gvb i{display:block;height:100%;background:#5be39a;transition:width .3s}'
+'#gvt .gvr.bit{background:linear-gradient(90deg,#ffd23f2e,#ffd23f08)}#gvt .gvr.bit em{color:#ffd23f}#gvt .gvr.bit .gvb i{background:#ffd23f}'
+'#gvt .gval{display:block;width:calc(100% - 18px);margin:0 9px 8px;min-height:32px;border:0;border-radius:3px;background:linear-gradient(#ffe066,#f2b51d);color:#2a1a05;font-weight:800;font-size:.8rem;cursor:pointer;box-shadow:0 2px 0 #9a6a07}'
+'#gvt .gval:active{transform:translateY(1px);box-shadow:none}#gvt .gvm{display:block;width:100%;padding:4px 9px 6px;border:0;border-top:1px solid #ffffff14;background:none;color:#cfc6e6;text-align:left;cursor:pointer}'
+'#gvt.hot .gvh{animation:gvp 1s ease-in-out infinite}@keyframes gvp{50%{color:#ffd23f;text-shadow:0 0 10px #ffd23f}}#gvt .gvr.yeni{animation:gvy 1.4s ease-out 2}@keyframes gvy{0%{background:#5be39a55}}'
+'body:has(.pan.on) #gvt,body:has(#tut.big:not([style*="none"])) #gvt,body.menude #gvt,body.incele #gvt,body.balikta #gvt,body.gizle-gorev #gvt{display:none!important}body.gizle-hud #gvt{opacity:0!important;pointer-events:none!important}'
+'@media (prefers-reduced-motion:reduce){#gvt,#gvt *{animation:none!important;transition:none!important}}'
/* görev ekranı (#npc içinde) */
+'.gvk{border-radius:12px;padding:12px;margin:0 0 10px;background:#ffffff0d;border:1.5px solid #ffffff1f}.gvk.yeni{border-color:#5be39a;background:linear-gradient(#5be39a1f,#ffffff08)}.gvk.bit{border-color:#ffd23f;background:linear-gradient(#ffd23f26,#ffffff08)}'
+'.gvk-u{display:flex;gap:10px;align-items:center;margin-bottom:6px}.gvk-ic{font-size:1.6rem;width:46px;height:46px;display:grid;place-items:center;border-radius:12px;background:#0005;flex:none}'
+'.gvk-u small{display:block;color:#a9a3cf;font-weight:800;font-size:.7rem;letter-spacing:.04em;text-transform:uppercase}.gvk-u b{font-size:1rem;line-height:1.25}'
+'.gvk-s{display:grid;grid-template-columns:84px 1fr;gap:8px;padding:6px 0;border-top:1px solid #ffffff12;font-size:.85rem;line-height:1.35}.gvk-s>span{color:#a9a3cf;font-weight:800}.gvk .bar{margin-top:5px}'
+'.gvk-al{width:100%;margin-top:10px;min-height:42px;font-size:.95rem}.gvk-not{margin:8px 0 0;font-size:.78rem;color:#a9a3cf;line-height:1.35}'
+'.gvok{display:flex;gap:10px;align-items:center;padding:10px 12px;margin:0 0 10px;border-radius:12px;background:#5be39a1f;border:1.5px solid #5be39a;font-weight:700}.gvok.al{background:#ffd23f1f;border-color:#ffd23f}.gvok b{display:block;font-size:1rem}.gvok small{color:#cfc6e6;font-weight:600}'
+'.gvbos{text-align:center;padding:18px 8px;color:#cfc6e6}.gvbos b{display:block;font-size:1.05rem;color:#fff;margin-bottom:4px}';
 document.head.appendChild(s)}
function mk(){stil();if(el&&el.isConnected)return;el=document.createElement('div');el.id='gvt';el.setAttribute('role','region');el.setAttribute('aria-label','Görevler');document.body.appendChild(el);
  ['pointerdown','touchstart','mousedown'].forEach(function(t){el.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
  el.addEventListener('click',function(e){var b=e.target.closest('[data-gv]');if(!b)return;e.stopPropagation();e.preventDefault();var a=b.dataset.gv;
    if(a==='tog'){kap=kap?0:1;try{localStorage.setItem('yd-gvk',kap?'1':'0')}catch(x){}sig='';ciz()}
    else if(a==='al'){al(+b.dataset.w,+b.dataset.i)}
    else ekran()})}
function dokundu(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'}
/* sol sütunda üstteki öğelerin altına, alttaki joystick ve sohbetin üstüne yerleş */
function yerlestir(){if(!el||!el.classList.contains('on'))return;var W=innerWidth,H=innerHeight,ust=96,alt=H-150;
  ['#hud .top','#tut','#xc','#orhud','#kuh','#zn'].forEach(function(s){var e=document.querySelector(s);if(!e||!dokundu(e)||(s==='#tut'&&e.classList.contains('big')))return;var r=e.getBoundingClientRect();if(r.right<W*.5&&r.top<H*.55&&r.bottom+8>ust)ust=r.bottom+8});
  ['#joy','#log','#chbox','#dock'].forEach(function(s){var e=document.querySelector(s);if(!e||!dokundu(e))return;var r=e.getBoundingClientRect();if(r.left<W*.5&&r.top>ust+40&&r.top-8<alt)alt=r.top-8});
  el.style.top=Math.round(ust)+'px';el.style.maxHeight=Math.max(34,Math.round(alt-ust))+'px';return alt-ust}
function ciz(){var P=PP(),G=GG();if(!el)return;
  var hud=$('hud'),gor=!!(P&&G&&(G.mode==='world'||G.mode==='dungeon')&&(!hud||hud.classList.contains('on'))),L=gor?liste():[];
  if(!L.length){if(el.classList.contains('on')){el.classList.remove('on');el.innerHTML='';sig=''}return}
  el.classList.add('on');var yer=yerlestir()||200,dar=yer<84,max=Math.max(1,Math.floor((yer-34)/46)),nb=L.filter(function(o){return bitti(o.q)}).length;
  var s=JSON.stringify([kap,dar,max,yeniId,L.map(function(o){return[o.w,o.i,o.q.id,o.q.have,o.q.n]})]);if(s===sig)return;sig=s;
  /* yer darsa (telefon yatay + rehber açık gibi) tek satır: dokununca görev ekranı, hazır ödül varsa yanında Ödülü al */
  if(dar){var o0=L[0];el.classList.toggle('hot',nb>0);el.innerHTML='<div style="display:flex;align-items:center"><button type="button" class="gvh" data-gv="ac" style="flex:1">📜 Görevler <small>'+L.length+'</small></button>'+(nb?'<button type="button" class="gval" data-gv="al" data-w="'+o0.w+'" data-i="'+o0.i+'" style="width:auto;margin:3px 6px 3px 0;min-height:28px;padding:0 10px">🎁 Ödülü al</button>':'')+'</div>';return}
  var h='<button type="button" class="gvh" data-gv="tog" aria-expanded="'+(kap?'false':'true')+'">📜 Görevler <small>'+L.length+'</small>'+(nb?' <span class="gvz">🎁 '+nb+' ödül hazır</span>':'')+'<span class="gvo">'+(kap?'▸':'▾')+'</span></button>';
  if(!kap){L.slice(0,max).forEach(function(o){var q=o.q,b=bitti(q),p=Math.min(100,q.have/q.n*100);
      h+='<button type="button" class="gvr'+(b?' bit':'')+(q.id===yeniId?' yeni':'')+'" data-gv="ac" aria-label="'+esc(kisa(q))+', '+q.have+' / '+q.n+'"><span class="gvn"><b>'+(IC[q.t]||'📜')+' '+esc(kisa(q))+'</b><em>'+(b?'✅':q.have+'/'+q.n)+'</em></span><span class="gvb"><i style="width:'+p+'%"></i></span></button>';
      if(b)h+='<button type="button" class="gval" data-gv="al" data-w="'+o.w+'" data-i="'+o.i+'">🎁 Ödülü al</button>'});
    if(L.length>max)h+='<button type="button" class="gvm" data-gv="ac">+'+(L.length-max)+' görev daha · hepsini gör</button>'}
  else if(nb){var o=L[0];h+='<button type="button" class="gval" data-gv="al" data-w="'+o.w+'" data-i="'+o.i+'">🎁 Ödülü al</button>'}
  el.classList.toggle('hot',nb>0);el.innerHTML=h}
function tick(){try{if(D&&D.G){mk();ciz();yerlestir()}else if(el)el.classList.remove('on')}catch(e){}
  if(ekranAcik&&!acikMi())ekranAcik=0}

/* ---------- görev ekranı (#p-npc) ---------- */
function acikMi(){var p=$('p-npc'),t=$('npt');return !!(p&&p.classList.contains('on')&&t&&t.textContent.indexOf('Görev')>=0&&$('npc')&&$('npc').querySelector('.gvsc'))}
function kart(o,yeni){var q=o.q,b=bitti(q),p=Math.min(100,q.have/q.n*100);
  return'<div class="gvk'+(b?' bit':yeni?' yeni':'')+'"><div class="gvk-u"><span class="gvk-ic">'+(IC[q.t]||'📜')+'</span><div><small>'+(o.w?'Haftalık sözleşme'+(q.tt?' · '+esc(q.tt):''):'Günlük görev')+'</small><b>'+esc(hedef(q))+'</b></div></div>'
   +'<div class="gvk-s"><span>📍 Nerede</span><div>'+esc(nerede(q))+'</div></div>'
   +'<div class="gvk-s"><span>📊 İlerleme</span><div><b>'+q.have+' / '+q.n+'</b>'+(b?' · ✅ Tamamlandı':'')+'<div class="bar"><i style="width:'+p+'%;background:'+(b?'#ffd23f':'#5be39a')+'"></i></div></div></div>'
   +'<div class="gvk-s"><span>🎁 Ödül</span><div>'+esc(odul(q))+'</div></div>'
   +(b?'<button type="button" class="btn gvk-al" data-gal="'+o.w+':'+o.i+'">🎁 Ödülü al</button>':'<p class="gvk-not">Görev bitince ödülün kendiliğinden verilmez: ekrandaki görev listesinden ya da buradan “🎁 Ödülü al” dersin.</p>')+'</div>'}
/* yeni: az önce kabul edilen görev ({w,i}) ya da boş (görev listesi) */
function ekran(yeni){if(!D)return;var P=PP();if(!P)return;
  var L=liste(),bas=null,h='<div class="gvsc">';
  if(yeni){bas=L.filter(function(o){return o.w===yeni.w&&o.i===yeni.i})[0]||null;if(bas)h+='<div class="gvok"><span style="font-size:1.6rem">📜</span><div><b>Görev alındı!</b><small>Takip ekranın solunda. Bitince ödülünü “🎁 Ödülü al” ile alırsın.</small></div></div>'}
  if(son){h+='<div class="gvok al"><span style="font-size:1.6rem">🎁</span><div><b>Ödül alındı: '+esc(son.ad)+'</b><small>'+esc(son.t)+'</small></div></div>';son=null}
  if(bas){h+=kart(bas,1);L=L.filter(function(o){return o!==bas})}
  if(L.length){if(bas)h+='<h3 style="margin:14px 0 6px">Diğer görevlerin</h3>';L.forEach(function(o){h+=kart(o,0)})}
  else if(!bas)h+='<div class="gvbos"><b>Şu an alınmış görevin yok</b>Yeni görevi 🏛 Maceracı Loncası\'ndaki panodan alırsın. Günde en fazla 3 günlük görev, ayrıca haftalık sözleşmeler var.</div>';
  h+='<div class="row" style="margin-top:6px;gap:6px">'+(yeni?'<button type="button" class="btn" data-gx="git">⚔️ Maceraya çık</button><button type="button" class="btn alt" data-gx="pano">📋 Panoya dön</button>':'<button type="button" class="btn" data-gx="git">Kapat</button>')+'</div></div>';
  D.openPan('p-npc');$('npt').innerHTML=yeni?'📜 Yeni Görev':'📜 Görevlerim';var n=$('npc');n.innerHTML=h;n.scrollTop=0;ekranAcik=1;
  n.querySelectorAll('[data-gal]').forEach(function(b){b.onclick=function(){var a=b.dataset.gal.split(':');b.disabled=true;al(+a[0],+a[1]);ekran(yeni)}});
  n.querySelectorAll('[data-gx]').forEach(function(b){b.onclick=function(){if(b.dataset.gx==='pano'&&D.openNpc)D.openNpc('guild');else D.closePan()}})}

/* ---------- game.js çağırır ---------- */
/* loncada "Kabul" basıldı: görev ekranını aç */
function kabul(q,w){var P=PP();if(!P||!q)return;var l=w?(P.wq&&P.wq.list):(P.q&&P.q.list),i=l?l.indexOf(q):-1;yeniId=q.id;sig='';clearTimeout(kabul.t);kabul.t=setTimeout(function(){yeniId='';sig=''},6000);
  if(i<0){if(D.openNpc)D.openNpc('guild');return}ekran({w:w?1:0,i:i})}
/* görev hedefi tamamlandı (qProg): ödül bekliyor */
function bitti2(q){if(!q)return;parla[q.id]=1;sig='';try{if(D.banner)D.banner('📜 Görev tamamlandı!','🎁 Ödülünü almak için soldaki görev listesinde “Ödülü al” de.')}catch(e){}
  try{var G=GG();if(G&&D.floatTxt)D.floatTxt(G.px,G.py-96,'📜 Görev tamam!','#ffd23f')}catch(e){}ciz()}
function init(api){D=api;try{kap=localStorage.getItem('yd-gvk')==='1'?1:0}catch(e){}mk();sig='';
  var b=$('igv');if(b)b.onclick=function(){if(D&&D.G)ekran()};
  clearInterval(tk);tk=setInterval(tick,500);tick()}
/* bilgisayarda J: görev ekranını aç / kapat */
addEventListener('keydown',function(e){if((e.key!=='j'&&e.key!=='J')||e.ctrlKey||e.metaKey||e.altKey||!D||!D.G)return;var t=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(t)||(e.target&&e.target.isContentEditable))return;var hud=$('hud');if(!hud||!hud.classList.contains('on'))return;
  if(acikMi()){D.closePan();return}if(document.querySelector('.pan.on'))return;ekran()});
window.YGV={init:init,kabul:kabul,bitti:bitti2,ekran:ekran,al:al,
  /* testler için */
  _liste:liste,_kisa:kisa,_nerede:nerede,_odul:odul};
})();
