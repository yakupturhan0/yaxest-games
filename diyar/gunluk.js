/* Yaxest Diyarı · Günlük Giriş Takvimi (YGT)
   Her gerçek günde (Türkiye gece yarısı, YRT: cihaz saatinden bağımsız) bir ödül. 7 günlük döngü; gün kaçırmak ilerlemeyi SİFIRLAMAZ, sıradaki gün beklenir.
   Durum: P.dl = {d: son alınan gün numarası, s: sıradaki adım 0-6, n: toplam alınan}. Altın ödülleri seviyeyle büyür. */
(function(){'use strict';
var D=function(){return window.__yd||{}},P=function(){return D().P},G=function(){return D().G};
var R=[{ic:'🪙',t:'Altın',g:1500},{ic:'⚗️',t:'3 Can İksiri',m:['pt_m',3]},{ic:'💎',t:'25 Elmas',e:25},{ic:'🪙',t:'Altın + 2 Büyük İksir',g:4000,m:['pt_b',2]},{ic:'🎁',t:'Nadir Sandık',b:2},{ic:'💎',t:'40 Elmas',e:40},{ic:'👑',t:'Destansı Sandık + 60 Elmas',b:3,e:60}];
function mul(){var p=P();return 1+Math.floor(((p&&p.lv)||1)/10)*.5}
function gtxt(r){return r.g?Math.round(r.g*mul()).toLocaleString('tr-TR')+' altın'+(r.m?' + 2 Büyük İksir':''):r.t}
function rt(){return window.YRT&&YRT.ok}
function today(){return YRT.day()}
function st(){var p=P();if(!p)return null;p.dl=p.dl||{d:0,s:0,n:0};return p.dl}
/* hesaplı oyuncu: takvimin adımını ve elmasını sunucu tutar (elmas.js, YGM) */
function SV(){return !!(window.YGM&&YGM.on())}
var bekle=0;
function can(){var s=st();return !!(s&&rt()&&s.d!==today()&&!(SV()&&YGM.st().cd))}
function give(r){var p=P(),out=[];if(r.g){var g=Math.round(r.g*mul());p.gold=(p.gold||0)+g;out.push('🪙 '+g.toLocaleString('tr-TR'))}
  if(r.m){var Y=D().Y,mt=Y&&Y.MATS[r.m[0]];p[r.m[0]]=(p[r.m[0]]||0)+r.m[1];out.push(r.m[1]+' × '+(mt?mt.n:r.m[0]))}
  if(r.e){if(!SV())p.gem=(p.gem|0)+r.e;out.push('💎 '+r.e)}
  if(r.b!=null&&window.YX3&&YX3.giveBox){YX3.giveBox(r.b,'Günlük Giriş');out.push(r.b===3?'Destansı Sandık':'Nadir Sandık')}
  return out.join(' · ')}
function claim(){if(!can()||bekle)return;
  if(SV()){if(!YGM.net()){try{D().say('📅 Günlük ödül için çok oyunculu dünyaya bağlan.','sys')}catch(e){}return}bekle=1;
    YGM.req({t:'gc'}).then(function(x){bekle=0;var s=st();if(!x.ok){if(x.e==='alindi'){s.d=today();if(x.s!=null)s.s=x.s;try{D().saveNow()}catch(e){}}try{D().say(YGM.msg(x.e),'sys')}catch(e){}draw();return}s.s=x.s;yerel()});return}
  yerel()}
function yerel(){var s=st(),r=R[s.s];var txt=give(r);s.d=today();s.n=(s.n||0)+1;var was=s.s;s.s=(s.s+1)%7;try{D().saveNow()}catch(e){}
  try{D().say('📅 Günlük giriş ödülü ('+(was+1)+'. gün): '+txt,'sys')}catch(e){}try{if(D().floatTxt&&G())D().floatTxt(G().px,G().py-60,'📅 '+(was+1)+'. gün ödülü!','#ffd77a')}catch(e){}
  draw()}
var css='#ygt{position:fixed;inset:0;z-index:66;display:none;align-items:center;justify-content:center;background:rgba(5,3,15,.62);padding:12px;padding-top:max(12px,env(safe-area-inset-top))}#ygt.on{display:flex}'+
'#ygt .c{width:min(640px,100%);max-height:100%;overflow:auto;background:linear-gradient(#2c1d10,#1a1109);border:2px solid #c99a45;border-radius:18px;padding:14px 16px 16px;color:#f3e2bd;font:14px/1.4 system-ui,sans-serif;box-shadow:0 14px 44px rgba(0,0,0,.6);text-align:center}'+
'#ygt h3{margin:0;font:900 20px Cinzel,Georgia,serif;color:#ffd77a}#ygt p{margin:4px 0 10px;color:#d9c59c;font-size:13px}'+
'#ygt .g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}#ygt .d{position:relative;border-radius:12px;border:1.5px solid rgba(201,154,69,.45);background:rgba(255,255,255,.04);padding:8px 3px 7px;min-width:0}'+
'#ygt .d b{display:block;font:800 11px "Chakra Petch",system-ui;color:#c9b386;letter-spacing:.04em}#ygt .d i{display:block;font-style:normal;font-size:26px;line-height:1.25;margin:2px 0}#ygt .d small{display:block;font-size:10.5px;line-height:1.2;color:#f3e2bd;word-break:break-word}'+
'#ygt .d.ok{opacity:.5}#ygt .d.ok:after{content:"✓";position:absolute;right:5px;top:3px;color:#7fe07f;font-weight:900}#ygt .d.now{border-color:#ffd77a;background:rgba(255,215,122,.14);box-shadow:0 0 0 2px rgba(255,215,122,.35),0 0 18px rgba(255,200,90,.35);animation:ygtp 1.4s ease-in-out infinite}'+
'#ygt .d.nx{border-style:dashed}#ygt .d.d7{background:linear-gradient(rgba(170,90,255,.18),rgba(255,255,255,.03))}@keyframes ygtp{50%{transform:translateY(-2px)}}'+
'#ygt .r{display:flex;gap:8px;justify-content:center;margin-top:12px}#ygt button{min-height:42px;border-radius:12px;padding:0 20px;font:800 15px system-ui,sans-serif;border:0;cursor:pointer}#ygt .k{background:#3a2a18;color:#f3e2bd;border:1px solid #8a6a35}#ygt .a{background:linear-gradient(#ffd77a,#d9a441);color:#2a1608}#ygt .a:disabled{opacity:.45;cursor:default}'+
'@media (max-width:520px){#ygt .g{grid-template-columns:repeat(4,1fr)}}@media (max-height:420px){#ygt p{display:none}#ygt .d i{font-size:20px}#ygt .d{padding:5px 2px}#ygt h3{font-size:17px}}';
var el=null;
function build(){if(el)return;var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);el=document.createElement('div');el.id='ygt';el.setAttribute('role','dialog');el.setAttribute('aria-label','Günlük giriş ödülü');document.body.appendChild(el);
  el.addEventListener('click',function(e){if(e.target===el)close()});el.addEventListener('keydown',function(e){e.stopPropagation()},true)}
function draw(){build();var s=st()||{s:0,n:0},c=can(),full=!c&&s.s===0&&(s.n||0)>0;
  var left=rt()?Math.ceil(YRT.untilTomorrow()/36e5):0;
  el.innerHTML='<div class="c"><h3>📅 Günlük Giriş Ödülü</h3><p>Her gün gir, ödülünü al. Gün kaçırırsan ilerlemen silinmez; 7. gün Destansı Sandık!</p><div class="g">'+
   R.map(function(r,i){var cls=full||i<s.s?'ok':(c&&i===s.s?'now':'');
     return'<div class="d'+(i===6?' d7':'')+' '+cls+'"><b>'+(i+1)+'. GÜN</b><i>'+r.ic+'</i><small>'+gtxt(r)+'</small></div>'}).join('')+'</div>'+
   '<div class="r"><button class="k" type="button" data-x>Kapat</button><button class="a" type="button" data-a'+(c?'':' disabled')+'>'+(c?'Ödülü al':(!rt()?'Saat doğrulanıyor…':'Yarın gel · ~'+left+' sa'))+'</button></div></div>';
  el.querySelector('[data-x]').onclick=close;var a=el.querySelector('[data-a]');if(a)a.onclick=claim;el.classList.add('on')}
function close(){if(el)el.classList.remove('on')}
/* oyuna girdikten sonra, ekranda başka pencere yokken günde bir kez kendiliğinden aç */
var t0=Date.now(),shownFor=-1;
setInterval(function(){try{var g=G(),p=P();if(!g||!p||g.mode!=='world'||g.paused||!can())return;if(shownFor===today())return;
  if(p.lv<2&&Date.now()-t0<90e3)return;if(document.querySelector('.pan.on,#yshop.on,#ybug.on,#ydv.on,#akpan[style*="flex"]'))return;
  if(document.getElementById('cre')&&document.getElementById('cre').offsetParent)return;
  shownFor=today();draw()}catch(e){}},3000);
function addBtn(){var m=document.querySelector('#p-menu .row');if(!m||document.getElementById('mgt'))return;var b=document.createElement('button');b.className='btn';b.id='mgt';b.type='button';b.textContent='📅 Günlük ödül';m.insertBefore(b,m.firstChild);b.onclick=function(){try{D().closePan()}catch(e){}draw()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();
window.YGT={open:draw,close:close,can:can,claim:claim,R:R};
})();
