/* Yaxest Diyarı · Arkadaşını Davet Et (YDV)
   Her hesabın 6 harfli davet kodu var (sunucu üretir: 'rfc'). Yeni oyuncu (sv ≤ 10) kodu bir kez girer ('rfr') →
   5.000 altın + 50 elmas + 3 Dönüş Parşömeni. Davet edilen 15. seviyeye ulaşınca davet edene 15.000 altın + 150 elmas (en fazla 10 arkadaş).
   Ödüller sunucunun hediye kuyruğundan gelir (hileyle tetiklenemez). Bağlantı: yaxestgames.com/diyar/?davet=KOD */
(function(){'use strict';
var D=function(){return window.__yd||{}},P=function(){return D().P};
var LK='yd-davet',info=null,el=null,pend=null;
try{var q=new URLSearchParams(location.search).get('davet');if(q&&/^[A-Za-z0-9]{6,8}$/.test(q))localStorage.setItem(LK,q.toUpperCase())}catch(e){}
function saved(){try{return localStorage.getItem(LK)||''}catch(e){return''}}
function on(){return !!(window.YNet&&YNet.on&&YNet.on())}
function link(c){return'https://yaxestgames.com/diyar/?davet='+c}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var ERR={auth:'Davet sistemi için hesabınla giriş yapmalısın.',hizli:'Biraz bekleyip tekrar dene.',kod:'Bu davet kodu bulunamadı. Harfleri kontrol et.',kullanildi:'Bu hesapta zaten bir davet kodu kullanıldı.',lv:'Davet kodu yalnızca 10. seviyeye kadar girilebilir.',kendi:'Kendi kodunu kullanamazsın.',sus:'Hesabın güvenlik incelemesinde.',dolu:'Bu kodun sahibi en fazla davet sayısına ulaşmış.',dogrula:'Davet kodu için önce e-posta adresini doğrulamalısın. Doğrulama bağlantısını e-postana gönderdik; bağlantıya tıkladıktan sonra oyuna yeniden girip kodu tekrar gir.',ag:'Bu ağdan çok sayıda davet kodu kullanıldı. Bir süre sonra tekrar dene.'};
var css='#ydv{position:fixed;inset:0;z-index:66;display:none;align-items:center;justify-content:center;background:rgba(5,3,15,.62);padding:12px;padding-top:max(12px,env(safe-area-inset-top))}#ydv.on{display:flex}'+
'#ydv .c{width:min(540px,100%);max-height:100%;overflow:auto;background:linear-gradient(#2c1d10,#1a1109);border:2px solid #c99a45;border-radius:18px;padding:14px 16px;color:#f3e2bd;font:14px/1.45 system-ui,sans-serif;box-shadow:0 14px 44px rgba(0,0,0,.6)}'+
'#ydv h3{margin:0 0 2px;font:900 19px Cinzel,Georgia,serif;color:#ffd77a}#ydv p{margin:4px 0;color:#d9c59c;font-size:13px}#ydv h4{margin:12px 0 4px;font:800 13px "Chakra Petch",system-ui;color:#e0b35a;letter-spacing:.06em;text-transform:uppercase}'+
'#ydv .code{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}#ydv .code b{font:900 30px "Chakra Petch",monospace;letter-spacing:.22em;color:#fff3c4;background:rgba(0,0,0,.35);border:1.5px dashed #c99a45;border-radius:12px;padding:4px 14px;user-select:all}'+
'#ydv .rw{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}#ydv .rw div{background:rgba(255,255,255,.05);border:1px solid rgba(201,154,69,.35);border-radius:12px;padding:8px 10px;font-size:12.5px}#ydv .rw div i{font-style:normal;display:block;font-weight:800;color:#ffe3a3;margin-bottom:2px}'+
'#ydv .bar{height:10px;border-radius:6px;background:rgba(0,0,0,.4);overflow:hidden;margin:6px 0 2px}#ydv .bar span{display:block;height:100%;background:linear-gradient(90deg,#d9a441,#ffd77a)}'+
'#ydv ul{margin:4px 0;padding-left:18px;font-size:12.5px}#ydv input{flex:1;min-width:120px;height:40px;border-radius:10px;border:1px solid #8a6a35;background:rgba(0,0,0,.35);color:#fff;padding:0 10px;font:800 16px "Chakra Petch",monospace;letter-spacing:.16em;text-transform:uppercase}'+
'#ydv button{min-height:40px;border-radius:10px;padding:0 14px;font:800 14px system-ui,sans-serif;border:0;cursor:pointer}#ydv .a{background:linear-gradient(#ffd77a,#d9a441);color:#2a1608}#ydv .k{background:#3a2a18;color:#f3e2bd;border:1px solid #8a6a35}#ydv .m{min-height:18px;font-size:12.5px;margin-top:4px}#ydv .m.er{color:#ff8a7a}#ydv .m.ok{color:#8fe08f}'+
'#ydv .r{display:flex;justify-content:flex-end;margin-top:10px}@media (max-width:460px){#ydv .rw{grid-template-columns:1fr}#ydv .code b{font-size:24px}}';
function build(){if(el)return;var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);el=document.createElement('div');el.id='ydv';el.setAttribute('role','dialog');el.setAttribute('aria-label','Arkadaşını davet et');document.body.appendChild(el);
  el.addEventListener('click',function(e){if(e.target===el)close()});el.addEventListener('keydown',function(e){e.stopPropagation()},true);el.addEventListener('keyup',function(e){e.stopPropagation()},true)}
function canRedeem(){var p=P();return p&&(p.lv||1)<=10&&!p.rfd&&!(info&&info.used)}
function draw(msg,kind){build();var p=P();
  if(!on()){el.innerHTML='<div class="c"><h3>🤝 Arkadaşını davet et</h3><p>Davet sistemi çok oyunculu dünyaya bağlıyken çalışır. Bir dünyaya bağlanıp tekrar dene.</p><div class="r"><button class="k" type="button" data-x>Kapat</button></div></div>';el.querySelector('[data-x]').onclick=close;el.classList.add('on');return}
  var c=info&&info.code,n=info?info.n:0,d=info?info.d:0,mx=info?info.max:10;
  var h='<div class="c"><h3>🤝 Arkadaşını davet et</h3><p>Kodunu paylaş. Arkadaşın oyuna başlarken bu kodu girsin, ikiniz de kazanın.</p>'+
   '<div class="code">'+(c?'<b>'+esc(c)+'</b><button class="a" type="button" data-s>Paylaş</button><button class="k" type="button" data-c>Bağlantıyı kopyala</button>':'<span>Kod alınıyor…</span>')+'</div>'+
   '<div class="rw"><div><i>Arkadaşın hemen alır</i>5.000 🪙 · 50 💎 · 3 Dönüş Parşömeni</div><div><i>Sen alırsın (her arkadaş için)</i>Arkadaşın 15. seviyeye ulaşınca 15.000 🪙 · 150 💎</div></div>'+
   '<h4>İlerlemen · '+d+' / '+mx+' tamamlandı</h4><div class="bar"><span style="width:'+Math.round(100*Math.min(d,mx)/mx)+'%"></span></div><p>'+n+' arkadaş kodunu girdi.</p>'+
   (info&&info.l&&info.l.length?'<ul>'+info.l.map(function(x){return'<li>'+esc(x.n)+(x.d?' · ✅ ödül alındı':' · ⏳ 15. seviye bekleniyor')+'</li>'}).join('')+'</ul>':'');
  var mm='<div class="m'+(kind?' '+kind:'')+'">'+esc(msg||'')+'</div>';
  if(canRedeem()){/* yeni oyuncu için kod girme bölümü en üstte */
    var rd='<h4 style="margin-top:6px">Davet kodun var mı?</h4><p>10. seviyeye kadar bir kez girebilirsin: 5.000 🪙 · 50 💎 · 3 Dönüş Parşömeni.</p><div class="code"><input id="ydvi" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KOD" value="'+esc(pend||saved())+'"><button class="a" type="button" data-r>Kodu kullan</button></div>'+mm;
    h=h.replace('<div class="code">',rd+'<h4>Senin davet kodun</h4><div class="code">');mm=''}
  h+=mm+'<div class="r"><button class="k" type="button" data-x>Kapat</button></div></div>';
  el.innerHTML=h;el.classList.add('on');
  el.querySelector('[data-x]').onclick=close;
  var bs=el.querySelector('[data-s]'),bc=el.querySelector('[data-c]'),br=el.querySelector('[data-r]');
  if(bs)bs.onclick=share;if(bc)bc.onclick=copy;if(br)br.onclick=redeem}
function txt(){return'Yaxest Diyarı\'nda benimle oyna! Davet kodum: '+info.code+' (başlarken gir, 5.000 altın + 50 elmas kazan) '+link(info.code)}
function copy(){if(!info)return;var t=txt();try{navigator.clipboard.writeText(t).then(function(){draw('Bağlantı kopyalandı, istediğin yere yapıştır.','ok')},function(){fallback(t)})}catch(e){fallback(t)}}
function fallback(t){draw('Kopyalanamadı. Kodun: '+info.code+' · '+link(info.code),'')}
function share(){if(!info)return;var t=txt();if(navigator.share){navigator.share({title:'Yaxest Diyarı',text:t}).catch(function(){})}else copy()}
function redeem(){var i=document.getElementById('ydvi'),v=(i&&i.value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.length<6){draw('Kod 6 karakter olmalı.','er');return}pend=v;try{YNet.send({t:'rfr',code:v})}catch(e){}var m=el.querySelector('.m');if(m)m.textContent='Kontrol ediliyor…'}
function ask(){if(on())try{YNet.send({t:'rfc'})}catch(e){}}
function open(){draw();ask()}
function close(){if(el)el.classList.remove('on')}
function net(m){if(m.t==='rfc'){if(m.e)return;info=m;var p=P();if(p&&m.used){p.rfd=1}if(el&&el.classList.contains('on'))draw();autoPrompt();return}
  if(m.t==='rfr'){if(m.ok){var p=P();if(p){p.rfd=1;try{D().saveNow()}catch(e){}}try{localStorage.removeItem(LK)}catch(e){}pend=null;if(info)info.used=1;draw('🎉 Kod kabul edildi'+(m.by?' ('+m.by+' seni davet etti)':'')+'! Hoş geldin hediyen çantana geldi.','ok')}
    else{if(m.e==='kullanildi'||m.e==='lv'){var p2=P();if(p2&&m.e==='kullanildi')p2.rfd=1;try{localStorage.removeItem(LK)}catch(e){}}if(m.e==='dogrula'&&window.YXAcct&&YXAcct.verify&&!vsent){vsent=1;YXAcct.verify().catch(function(){vsent=0})}draw(ERR[m.e]||'Kod kullanılamadı.','er')}}}
var vsent=0;
/* ?davet=KOD ile gelen yeni oyuncuya, dünyaya bağlanınca bir kez sor */
var asked=false;function autoPrompt(){if(asked||!saved()||!canRedeem())return;var g=D().G;if(!g||g.mode!=='world')return;if(document.querySelector('#ygt.on,.pan.on,#yshop.on'))return;asked=true;draw('Bir arkadaşın seni davet etti! Kodu kullanarak hoş geldin hediyeni al.','ok')}
setInterval(function(){if(!on()||!P())return;if(!info){ask();return}if(saved()&&!asked)autoPrompt()},5000);
function addBtn(){var m=document.querySelector('#p-menu .row');if(!m||document.getElementById('mdv'))return;var b=document.createElement('button');b.className='btn';b.id='mdv';b.type='button';b.textContent='🤝 Arkadaşını davet et';var ref=document.getElementById('mgt');m.insertBefore(b,ref?ref.nextSibling:m.firstChild);b.onclick=function(){try{D().closePan()}catch(e){}open()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else setTimeout(addBtn,0);
window.YDV={open:open,close:close,net:net,_info:function(){return info}};
})();
