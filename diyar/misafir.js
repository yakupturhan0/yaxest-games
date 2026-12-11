/* Yaxest Diyarı · Misafir modu (window.YMS)
   Yeni gelen oyuncu hesap açmadan hemen oynar ("Önce oyna, sonra karar ver"):
   - Giriş ekranındaki "Hemen oyna" düğmesi misafir modunu açar (localStorage yd-guest=1). Kayıt bu cihazda 'yd1-misafir' anahtarında tutulur.
   - Misafir tek başına dünyada oynar: sunucuya bağlanmaz (çok oyunculu, klan, pazar, düello, Esthar hesap ister).
   - Seviye 3'te (sonra 6 ve 10'da hatırlatma) şık bir davet penceresi: "Hesap aç, ilerlemen kaybolmasın + kayıt hediyesi".
   - Hesap açılınca (ya da var olan hesaba girilince) misafir karakteri hesaba taşınır; yeni hesapta kayıt hediyesi bir kez verilir:
     3.000 altın, 50 elmas, 5 Can İksiri, Nadir Sandık ve bir sonraki seviyenin yarısı kadar XP.
   - Misafir modundayken HUD'da küçük "💾 İlerlemeni kaydet" düğmesi (Sv 2'den sonra).
   Kancalar: game.js acct()/mkChar()/gate()/goGate, net.js init/pickWorld, lobby.js ayarlar ve dünya seçici. */
(function(){
'use strict';
if(window.YMS)return;
var GK='yd-guest',SK='yd1-misafir',HEDIYE={gold:3000,gem:50,pot:5};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function on(){return ls(GK)==='1'&&!(window.YXAcct&&YXAcct.state&&YXAcct.state())}
/* ---------- huni ölçümü (sunucu /mh): b=başladı, 3=Sv3, c=davette "Hesap aç", k=hesap açtı. Kimlik: bu cihazda üretilen rastgele kod (yd-gid); her olay bir kez. ---------- */
function gid(){var g=ls('yd-gid');if(!g||!/^[a-z0-9]{8,16}$/.test(g)){g='';for(var i=0;i<12;i++)g+='abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*36)];ls('yd-gid',g)}return g}
function olay(e){var f='yd-gid-'+e;if(ls(f))return;ls(f,'1');try{fetch('https://dunya.yaxestgames.com/mh',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({e:e,id:gid()})}).catch(function(){})}catch(x){}}
function D(){return window.__yd}
function P(){var d=D();return d&&d.P}

/* ---------- görünüm ---------- */
var CSS='#yms{position:fixed;inset:0;z-index:100500;display:none;align-items:center;justify-content:center;background:rgba(6,4,14,.72);font-family:"Chakra Petch",system-ui,sans-serif;color:#fff4d6;padding:16px}#yms.on{display:flex}'+
'#yms .k{width:min(94vw,460px);max-height:94vh;overflow:auto;background:linear-gradient(180deg,#3a2614,#1f140b);border:2px solid #d9a441;border-radius:18px;box-shadow:0 0 0 4px rgba(0,0,0,.4),0 24px 60px rgba(0,0,0,.6);padding:22px 20px 18px;text-align:center;animation:ymsIn .35s cubic-bezier(.2,1.3,.4,1)}'+
'@keyframes ymsIn{from{transform:scale(.85);opacity:0}}'+
'#yms .r{font-size:2.6rem;line-height:1}#yms h2{margin:8px 0 4px;font-family:Cinzel,Georgia,serif;font-weight:900;font-size:1.45rem;background:linear-gradient(180deg,#fff3c4,#f2c35e 50%,#b07a22);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'#yms p{margin:0 0 12px;color:#e8d3aa;font-size:.95rem;line-height:1.45}'+
'#yms ul{list-style:none;margin:0 0 14px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}#yms li{background:rgba(0,0,0,.28);border:1px solid rgba(217,164,65,.35);border-radius:12px;padding:9px 6px;font-weight:700;font-size:.92rem}#yms li b{display:block;font-size:1.25rem}'+
'#yms .ar{display:grid;gap:8px}#yms button{min-height:48px;border-radius:14px;border:0;font:800 1.02rem "Chakra Petch",sans-serif;cursor:pointer}#yms .go{background:linear-gradient(180deg,#ffe9a8,#f2c35e 50%,#b07a22);color:#2a1606;box-shadow:0 5px 0 #6b4314}#yms .al{background:transparent;color:#cdb994;border:1px solid rgba(217,164,65,.35)}'+
'#yms small{display:block;margin-top:10px;color:#a8946f;font-size:.78rem}'+
'#ymsb{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%);z-index:40;display:none;min-height:34px;padding:6px 14px;border-radius:999px;border:1.5px solid #d9a441;background:rgba(31,20,11,.88);color:#ffe9a8;font:800 .82rem "Chakra Petch",sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}'+
'#ymsb.vis{display:block}'+
'@media (prefers-reduced-motion:reduce){#yms .k{animation:none}}';
var el=null,btn=null;
function build(){if(el)return;var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 el=document.createElement('div');el.id='yms';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
 btn=document.createElement('button');btn.id='ymsb';btn.type='button';btn.textContent='💾 İlerlemeni kaydet · 🎁 hediye';btn.onclick=function(){davet('dugme')};document.body.appendChild(btn)}

/* ---------- davet penceresi ---------- */
var METIN={
 3:['⚔️','Harika gidiyorsun!','3. seviyeye ulaştın. Şimdi ücretsiz hesap aç: karakterin her cihazda seninle olsun, arkadaşlarınla aynı dünyada oyna. Üstüne bir de hoş geldin hediyesi var:'],
 6:['🛡️','Karakterin güçleniyor','6. seviye! Bu ilerleme şu an yalnızca bu cihazda duruyor; tarayıcı verisi silinirse kaybolur. Hesap aç, hem koru hem hediyeni al:'],
 10:['🏰','Seni bekleyen bir dünya var','10. seviyedesin. Kristal Mağara, klanlar, Oyuncu Pazarı ve Kayıp Kent Esthar hesap açınca açılıyor. Kayıt hediyen hâlâ seni bekliyor:'],
 dunya:['🌍','Diğer maceracılar seni bekliyor','Çok oyunculu dünyalar, klan, takas ve düello için ücretsiz hesap gerekiyor. Misafir karakterin hesabına taşınır, hiçbir şey kaybolmaz:'],
 dugme:['💾','İlerlemeni kaydet','Ücretsiz hesap aç: misafir karakterin olduğu gibi hesabına taşınır, her cihazdan devam edersin. Kayıt hediyesi:']};
function davet(neden){var p=P();if(!on()||!p)return;build();var m=METIN[neden]||METIN.dugme;var xp=Math.round(xpYari(p));
 el.innerHTML='<div class="k"><div class="r">'+m[0]+'</div><h2>'+m[1]+'</h2><p>'+m[2]+'</p>'+
  '<ul><li><b>🪙 '+HEDIYE.gold.toLocaleString('tr-TR')+'</b>altın</li><li><b>💎 '+HEDIYE.gem+'</b>elmas</li><li><b>🧪 '+HEDIYE.pot+'</b>can iksiri</li><li><b>🎁 Nadir</b>sandık</li><li style="grid-column:1/-1"><b>✨ +'+xp.toLocaleString('tr-TR')+' XP</b>bir sonraki seviyenin yarısı</li></ul>'+
  '<div class="ar"><button class="go" type="button" data-k>🎁 Hesap aç, hediyeyi al</button><button class="al" type="button" data-s>'+(neden==='dunya'?'Şimdilik tek başıma oynayacağım':'Sonra, oynamaya devam et')+'</button></div>'+
  '<small>Hesap açmak ücretsiz. Yalnızca e-posta ve şifre. Karakterin, seviyen ve eşyaların aynen taşınır.</small></div>';
 el.classList.add('on');var d=D();if(d&&d.G)d.G.paused=true;
 el.querySelector('[data-k]').onclick=function(){olay('c');kapat();var d2=D();if(d2&&d2.goGate)d2.goGate()};
 el.querySelector('[data-s]').onclick=function(){kapat()};
 el.querySelector('[data-k]').focus()}
function kapat(){if(!el)return;el.classList.remove('on');var d=D();if(d&&d.G&&!document.querySelector('.pan.on'))d.G.paused=false}
function xpYari(p){try{return D().Y.xpNeed(p.lv)*.5}catch(e){return 100}}

/* ---------- seviye dönüm noktaları: 3, 6, 10 (her biri bir kez) ---------- */
var GOS=[3,6,10];
setInterval(function(){var d=D(),p=d&&d.P;if(!p||!d.G)return;
 document.body.classList.toggle('ymsg',on()&&p.lv>=2);if(on()){olay('b');if(p.lv>=3)olay('3')}if(btn)btn.classList.toggle('vis',on()&&p.lv>=2&&!!document.querySelector('#hud.on'));
 if(on()){build();if(d.G.paused||document.querySelector('.pan.on')||(el&&el.classList.contains('on')))return;
  p.msg=p.msg||{};for(var i=0;i<GOS.length;i++){var g=GOS[i];if(p.lv>=g&&!p.msg[g]){p.msg[g]=1;try{d.saveNow&&d.saveNow()}catch(e){}davet(g);return}}}
 /* kayıt hediyesi: hesap açılınca, oyuna ilk girişte bir kez */
 if(p.khd===1&&!on()&&!d.G.paused){p.khd=2;ver(d,p)}},1500);
function ver(d,p){var xp=Math.round(xpYari(p));p.gold=(p.gold||0)+HEDIYE.gold;p.gem=(p.gem||0)+HEDIYE.gem;p.pt_m=(p.pt_m||0)+HEDIYE.pot;
 try{if(window.YX3&&YX3.giveBox)YX3.giveBox(2,'kayıt hediyesi')}catch(e){}try{if(d.giveXp)d.giveXp(xp)}catch(e){}try{d.saveNow&&d.saveNow()}catch(e){}
 try{d.banner&&d.banner('🎁 Hoş geldin hediyesi!','+🪙 '+HEDIYE.gold.toLocaleString('tr-TR')+' · +💎 '+HEDIYE.gem+' · Nadir Sandık · +'+xp+' XP')}catch(e){}
 try{d.say('🎁 Hesabın açıldı! Hediyen çantanda: '+HEDIYE.gold+' altın, '+HEDIYE.gem+' elmas, '+HEDIYE.pot+' Can İksiri, Nadir Sandık ve '+xp+' XP. Artık /dunya ile çok oyunculu dünyalara katılabilirsin.','sys')}catch(e){}}

/* ---------- giriş akışı ---------- */
function start(){ls(GK,'1')}
function cik(){ls(GK,null)}
/* Hesap açıldıktan / girildikten hemen sonra çağrılır: misafir karakteri hesaba taşı. Dönüş: 'tasindi' | 'hesapta-var' | '' */
/* yeni=true: hesap az önce AÇILDI (hediye hakkı). Giriş yapılırken ÇAĞRILMAMALI ta ki buluttaki kayıt indirilene kadar:
   yedek birleştirme en yeni kaydı seçer, misafirin taze kaydı gerçek karakteri ezebilirdi. */
var bekle='';
function migrate(yeni){var s=window.YXAcct&&YXAcct.state&&YXAcct.state();var g=ls(SK);if(!s)return'';ls(GK,null);bekle='';if(!g)return'';
 var key='yd1-'+s.uid,var0=ls(key);
 if(var0){/* hesapta zaten karakter var: onu kullan, misafiri yedekte tut (silme) */ls('yd1-misafir-yedek',g);ls(SK,null);bilgi('🛡️','Hesabındaki karakter yüklendi','Bu hesapta zaten bir Diyar karakterin vardı; onunla devam ediyorsun. Misafir karakterin bu cihazda yedekte saklandı.');return'hesapta-var'}
 if(yeni)olay('k');try{var p=JSON.parse(g);/* kayıt hediyesi yalnızca YENİ hesapta ve hesap başına bir kez (yd-khd-<uid>) */if(yeni&&!ls('yd-khd-'+s.uid)){p.khd=1;ls('yd-khd-'+s.uid,'1')}else if(p.khd===1)p.khd=2;p.msg=p.msg||{};delete p.nkOk;ls(key,JSON.stringify(p));ls(SK,null);return'tasindi'}catch(e){return''}}
/* Hesap kaydedildiği anda (buluta yedeklemeden ÖNCE, 'yx-acct' olayı) taşı: yedekleme başarısız olsa bile karakter kaybolmaz */
addEventListener('yx-acct',function(){if(bekle==='up'&&ls(GK)==='1'&&window.YXAcct&&YXAcct.state&&YXAcct.state())migrate(true)});
/* giriş ekranındaki "Hemen oyna" */
function bagla(){var b=document.getElementById('gguest');if(b&&!b._b){b._b=1;b.onclick=function(){start();var d=D();if(d&&d.toChar)d.toChar()}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bagla);else bagla();
function bilgi(r,h,t){build();el.innerHTML='<div class="k"><div class="r">'+r+'</div><h2>'+h+'</h2><p>'+t+'</p><div class="ar"><button class="go" type="button">Tamam</button></div></div>';el.classList.add('on');el.querySelector('button').onclick=kapat}
function hazirla(up){bekle=up?'up':'in'}
window.YMS={hazirla:hazirla,bilgi:bilgi,on:on,start:start,cik:cik,davet:davet,migrate:migrate,HEDIYE:HEDIYE};
})();
