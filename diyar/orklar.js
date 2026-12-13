/* Yaxest Diyarı · ORK SAVAŞ KAMPI (window.YOR)
   Her 3 saatte bir haritanın başka bir yerine bir ork savaş kampı kurulur (zaman bloğuna bağlı: herkes aynı yeri görür).
   Kamp: kazık çit, çadırlar, ateş, kafatası totemi. Yaklaşınca 3 dalga gelir:
     1) Ork Akıncıları  2) Ork Zorbaları + Akıncılar  3) Ork Savaş Reisi (boss) + korumaları
   Orklar oyuncunun seviyesine göre güçlenir; kamp Sv 8'de açılır (altında orklar saldırmaz), Sv 15 altında dalgalar küçüktür.
   Ekranın üstünde pusula: kampa uzaklık ve yön. Kamp yıkılınca altın, XP, kristal, sandık; günün ilk zaferi ek ödül.
   Durum: P.or = {n: toplam zafer, w: yıkılan son blok, d: gün, dn: o gün ilk ödül alındı mı}
   Çizim: yeni ork sprite'ları (tinyrpg.js, YTR) — Zorba koyu deri, Reis kızıl savaş boyalı. */
(function(){
'use strict';
var TS=48,BLOCK=3*3600e3,MINLV=8,lockT=-1,D=null,Y=null,G=null,P=null,S={id:-1,c:null,wv:0,over:0,ms:[],t:0,boss:null},hud=null,lastHud='',annT=0;
var MT={
 orkakinci:{n:'Ork Akıncı',c:'#6aa84f',hm:1.3,dm:1.15,sp:128,sz:17,xp:1.8,g:2},
 orkzorba:{n:'Ork Zorba',c:'#5d7a6a',hm:3.4,dm:1.6,sp:82,sz:22,xp:3.2,g:3.2},
 orkreis:{n:'Ork Savaş Reisi',c:'#c0503a',hm:15,dm:2.1,sp:96,sz:30,xp:15,g:18,boss:1}};
function api(){D=window.__yd;if(!D)return false;Y=D.Y;G=D.G;P=D.P;return !!(Y&&G&&P)}
function reg(){if(!Y||!Y.MON)return;for(var k in MT)if(!Y.MON[k])Y.MON[k]=MT[k]}
function rnow(){return window.YRT?YRT.now():Date.now()}
function bid(n){return Math.floor((n||rnow())/BLOCK)}
function hsh(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
/* kamp yeri: bu blok için mevcut canavar kamplarından biri (yürünebilir olduğu kesin), kasabadan 26-75 karo uzakta */
function pick(id){if(!G.camps||!G.camps.length)return null;var cx=Y.CX*TS,cy=Y.CY*TS,L=G.camps.filter(function(c){var d=Math.hypot(c.x-cx,c.y-cy)/TS/(Y.WF||1);var ag=window.YAK&&YAK.gate&&YAK.gate();return d>26&&d<75&&c.z!==3&&c.z!==4&&!c.antik&&!(ag&&Math.hypot(c.x-ag.x,c.y-ag.y)<TS*12)});if(!L.length)return null;
  L.sort(function(a,b){return(a.x-b.x)||(a.y-b.y)});var c=L[Math.floor(hsh(id,7)*L.length)];return{x:c.x,y:c.y,camp:c,lv:c.lv}}
function plv(){return Math.max(3,Math.min(99,P.lv|0))}
function St(){var o=P.or;if(!o||typeof o!=='object')o=P.or={};o.n=o.n|0;var dk=window.YRT?YRT.day():new Date().toDateString();if(o.d!==dk){o.d=dk;o.dn=0}return o}
function cleared(){return St().w===S.id}
/* ---- dalgalar ---- */
function spawn(type,n,ring,mul){var c=S.c,lv=plv()+(type==='orkreis'?2:type==='orkzorba'?1:0);
  for(var i=0;i<n;i++){var a=(i/n)*6.283+hsh(S.id,i+n)*0.8,r=ring*TS*(0.8+Math.random()*.4),x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;
    var m=D.mkMon(type,lv,x,y,null);m.oi=1;m.sx=c.x;m.sy=c.y;m.agro=1;m.hit=1.2;
    if(mul){m.hp=m.max=Math.round(m.max*mul);}
    if(type==='orkzorba'){m.elite=1;m.n='Ork Zorba'}
    if(type==='orkreis'){m.n='👑 Ork Savaş Reisi';m.boss=1;S.boss=m}
    G.mons.push(m);S.ms.push(m)}}
function wave(k){S.wv=k;S.t=0;
  var sm=P.lv<15;
  if(k===1){spawn('orkakinci',sm?4:6,4);D.banner('⚔ ORK SAVAŞ KAMPI','1. dalga: Ork Akıncıları!')}
  else if(k===2){spawn('orkzorba',sm?2:3,5);spawn('orkakinci',sm?2:4,6);D.banner('⚔ 2. DALGA','Ork Zorbaları geliyor!')}
  else if(k===3){spawn('orkreis',1,2,1);spawn('orkzorba',2,4);D.banner('👑 ORK SAVAŞ REİSİ','Kampın lideri savaşa girdi!');try{if(window.YF)YF.shake(10,.5)}catch(e){}}
  try{if(window.YSes&&YSes.sfx)YSes.sfx('boss',100)}catch(e){}}
function alive(){return S.ms.filter(function(m){return!m.dead})}
function clearMons(){var set=S.ms;G.mons=G.mons.filter(function(m){return set.indexOf(m)<0});S.ms=[];S.boss=null;S.wv=0}
/* kamp yakınındaki normal kamp canavarlarını geçici olarak sustur (kampı orklar tutuyor) */
function hush(){if(!S.c||!G.spawns)return;G.spawns.forEach(function(s){if(Math.hypot(s.x-S.c.x,s.y-S.c.y)<TS*7){if(s.m){var j=G.mons.indexOf(s.m);if(j>=0)G.mons.splice(j,1);s.m=null}s.rt=Math.max(s.rt||0,30)}})}
function win(){if(window.YRT&&!YRT.ok){S.over=1;try{YRT.sync()}catch(e){}if(!S.wn){S.wn=1;D.say('⏳ Ödül için gerçek saat doğrulanıyor (internet gerekli)...','sys')}setTimeout(win,2000);return}S.over=1;if(St().w===S.id)return;var o=St(),lv=plv(),gold=Math.round(120*lv+600),xp=Math.round(60*lv*lv/4+400),cr=3+Math.floor(lv/15),ex=[];
  o.n++;o.w=S.id;P.gold+=gold;P.crystal=(P.crystal||0)+cr;try{D.giveXp(xp)}catch(e){}
  if(!o.dn){o.dn=1;ex.push('🎁 günün ilk zaferi: Nadir sandık');try{window.YX3&&YX3.giveBox(2,'ork kampı')}catch(e){}}
  if(o.n%5===0){ex.push('🏅 '+o.n+'. zafer: Ender sandık');try{window.YX3&&YX3.giveBox(1,'ork kampı')}catch(e){}}
  D.saveNow();D.banner('🔥 ORK KAMPI YIKILDI!','+🪙'+gold+' · +'+xp+' XP · +'+cr+' 💎');
  D.say('🔥 Ork Savaş Kampı yıkıldı! +🪙'+gold+', +'+xp+' XP, +'+cr+' kristal'+(ex.length?' · '+ex.join(' · '):'')+' · Toplam zafer: '+o.n,'sys');
  try{D.floatTxt(G.px,G.py-70,'+🪙'+gold,'#ffd23f')}catch(e){}try{if(window.YSes&&YSes.sfx)YSes.sfx('level',100)}catch(e){}
  for(var i=0;i<10;i++)setTimeout(function(){try{if(window.YSN)YSN.launch(1)}catch(e){}},i*240)}
function tick(dt){if(!api())return;reg();var id=bid();
  if(S.id!==id||!S.c){if(S.ms.length)clearMons();S={id:id,c:pick(id),wv:0,over:0,ms:[],t:0,boss:null};if(!S.c)return;if(cleared())S.over=1;
    if(!S.over&&Date.now()-annT>60e3){annT=Date.now();setTimeout(function(){try{D.say('⚔ Gözcüler '+dirTxt()+' yönünde bir Ork Savaş Kampı gördü! Pusulayı takip et.','sys')}catch(e){}},4000)}}
  var _ag=window.YAK&&YAK.gate&&YAK.gate();if(_ag&&S.c&&!S.wv&&Math.hypot(S.c.x-_ag.x,S.c.y-_ag.y)<TS*12){S.c=pick(id);if(!S.c){ui();return}}
  if(G.mode!=='world'||!S.c){ui();return}
  var d=Math.hypot(G.px-S.c.x,G.py-S.c.y);
  var low=P.lv<MINLV&&!S.wv;
  if(low&&d<TS*12&&lockT!==S.id){lockT=S.id;D.say('🛡 Ork Savaş Kampı seni henüz rakip saymıyor. Seviye '+MINLV+' olunca orklar meydan okumanı kabul eder.','sys')}
  if(!S.over&&!low){if(d<TS*16)hush();
    if(S.wv===0&&d<TS*7&&G.dead<=0)wave(1);
    else if(S.wv>0){S.t+=dt;var a=alive();
      if(d>TS*30){clearMons();D.say('Ork kampından uzaklaştın, orklar toparlandı. Geri dönüp yeniden saldırabilirsin.','sys')}
      else if(a.length===0&&!S.pend){if(S.wv<3){S.pend=1;setTimeout(function(){S.pend=0;if(!S.over&&S.wv>0&&alive().length===0)wave(S.wv+1)},1800)}else{S.wv=4;win()}}}}
  ui()}
function kill(m){if(!m||!m.oi)return;if(m.type==='orkreis'){try{if(window.YF){YF.burst(m.x,m.y-20,'#ff6a3d',30);YF.shake(9,.4)}}catch(e){}}}
/* ---- yön ve pusula ---- */
function dirTxt(){if(!S.c||!Y)return'';var a=Math.atan2(S.c.y-(G?G.py:Y.CY*TS),S.c.x-(G?G.px:Y.CX*TS)),i=Math.round(((a+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8;return['doğu','güneydoğu','güney','güneybatı','batı','kuzeybatı','kuzey','kuzeydoğu'][i]}
function mk(){if(hud)return;var st=document.createElement('style');st.textContent='#orhud{position:fixed;left:50%;top:calc(86px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:29;display:none;align-items:center;gap:8px;padding:5px 12px 5px 8px;border-radius:12px;background:linear-gradient(#3a1d12ee,#22100aee);border:1.5px solid #c8743a;color:#ffe0c0;font:700 12px "Chakra Petch",system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.45);pointer-events:none;white-space:nowrap}#orhud .ar{display:inline-block;width:18px;height:18px;line-height:18px;text-align:center;font-size:14px;color:#ffb36b;transition:transform .2s}#orhud .bar{width:70px;height:6px;border-radius:3px;background:#0006;overflow:hidden}#orhud .bar i{display:block;height:100%;background:linear-gradient(90deg,#ff6a3d,#ffb36b)}';document.head.appendChild(st);
  hud=document.createElement('div');hud.id='orhud';document.body.appendChild(hud)}
function ui(){if(!hud)mk();var pb=document.getElementById('poib');if(!S.c||!G||G.mode!=='world'||!P){hud.style.display='none';return}var cov=(pb&&pb.classList.contains('on'))||document.querySelector('.pan.on')||['tut','ygt','ydv','yshop'].some(function(i){var e=document.getElementById(i);return e&&e.offsetParent!==null&&(i!=='tut'||e.classList.contains('big'))});
  var d=Math.hypot(G.px-S.c.x,G.py-S.c.y),html;
  if(S.over){if(d>TS*40){hud.style.display='none';return}html='🔥 Ork kampı yıkıldı · yenisi '+left()+' sonra'}
  else if(S.wv>0&&S.wv<4){var a=alive(),wv=Math.floor(S.wv);html='⚔ Dalga '+wv+'/3 · '+a.length+' ork kaldı';if(S.boss&&!S.boss.dead){var p=Math.max(0,S.boss.hp/S.boss.max);html+=' · Reis <span class="bar"><i style="width:'+Math.round(p*100)+'%"></i></span>'}}
  else{var ang=Math.atan2(S.c.y-G.py,S.c.x-G.px)*180/Math.PI;html='<span class="ar" style="transform:rotate('+Math.round(ang)+'deg)">➤</span>Ork Savaş Kampı · '+(P.lv<MINLV?'🔒 Sv '+MINLV+'+ · ':'')+Math.round(d/TS*2)+' m · '+dirTxt()}
  if(html!==lastHud){hud.innerHTML=html;lastHud=html}hud.style.display=cov?'none':'flex'}
function left(){var r=BLOCK-(rnow()%BLOCK),h=Math.floor(r/3600e3),m=Math.floor(r%3600e3/60e3);return(h?h+' sa ':'')+m+' dk'}
/* ---- kamp çizimi (dünya koordinatında; game.js çizim kancası) ---- */
function draw(ctx,t){if(!S.c||!G||G.mode!=='world')return;var cx=S.c.x,cy=S.c.y;if(Math.abs(cx-G.px)>1400||Math.abs(cy-G.py)>1000)return;
  var R=TS*5.2,i,a,x,y,broken=S.over;
  ctx.save();
  /* toprak alanı */ctx.fillStyle='rgba(92,62,36,.28)';ctx.beginPath();ctx.ellipse(cx,cy,R*1.05,R*.82,0,0,6.283);ctx.fill();
  /* kazık çit (girişler açık) */
  for(i=0;i<34;i++){a=i/34*6.283;if(Math.abs(Math.sin(a))<.16)continue;x=cx+Math.cos(a)*R;y=cy+Math.sin(a)*R*.78;var h=broken&&(i%3===0)?8:18+(i%2)*4;
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(Math.round(x-3),Math.round(y-2),8,4);ctx.fillStyle=broken?'#4a3424':'#6b4a2c';ctx.fillRect(Math.round(x-3),Math.round(y-h),6,h);ctx.fillStyle=broken?'#5a4030':'#8a6238';ctx.fillRect(Math.round(x-3),Math.round(y-h),2,h);
    if(!broken){ctx.fillStyle='#c9b48a';ctx.fillRect(Math.round(x-2),Math.round(y-h-3),4,3)}}
  /* çadırlar */
  [[-1.9,-1.2,'#7a3b24'],[1.8,-1.0,'#5d6a2e'],[-.2,1.6,'#6a2a20']].forEach(function(T,k){var tx=cx+T[0]*TS,ty=cy+T[1]*TS;tent(ctx,tx,ty,T[2],broken)});
  /* ateş */
  var fx=cx-TS*.2,fy=cy-TS*.1;ctx.fillStyle='#3a2a20';for(i=0;i<6;i++){a=i/6*6.283;ctx.fillRect(Math.round(fx+Math.cos(a)*11-3),Math.round(fy+Math.sin(a)*6-2),6,4)}
  if(!broken){for(i=0;i<3;i++){var fl=Math.sin(t*9+i*2)*3;ctx.fillStyle=['#ff5a1f','#ffa23a','#ffe08a'][i];ctx.fillRect(Math.round(fx-6+i*3+fl*.3),Math.round(fy-12-i*4+fl),8-i*2,12-i*2)}
    var gl=ctx.createRadialGradient(fx,fy-6,2,fx,fy-6,60);gl.addColorStop(0,'rgba(255,150,60,.35)');gl.addColorStop(1,'rgba(255,150,60,0)');ctx.fillStyle=gl;ctx.fillRect(fx-60,fy-66,120,120)}
  else{ctx.fillStyle='rgba(120,120,120,.5)';for(i=0;i<3;i++){var ph=(t*.4+i/3)%1;ctx.globalAlpha=(1-ph)*.6;ctx.fillRect(Math.round(fx-3+Math.sin(ph*6)*4),Math.round(fy-10-ph*40),5+ph*6,5+ph*6)}ctx.globalAlpha=1}
  /* kafatası totemi + sancak */
  var tx2=cx+TS*1.1,ty2=cy+TS*.7;ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(tx2-6,ty2-2,14,4);ctx.fillStyle='#5a3a22';ctx.fillRect(tx2-3,ty2-46,6,46);
  if(!broken){ctx.fillStyle='#e8e0cc';ctx.fillRect(tx2-6,ty2-54,12,10);ctx.fillStyle='#1a1410';ctx.fillRect(tx2-4,ty2-51,3,3);ctx.fillRect(tx2+1,ty2-51,3,3);ctx.fillStyle='#d8cfb8';ctx.fillRect(tx2-4,ty2-45,8,3);
    var wv=Math.sin(t*3)*2;ctx.fillStyle='#9a2a1a';ctx.beginPath();ctx.moveTo(tx2+3,ty2-44);ctx.lineTo(tx2+22+wv,ty2-40);ctx.lineTo(tx2+18+wv,ty2-33);ctx.lineTo(tx2+22+wv,ty2-26);ctx.lineTo(tx2+3,ty2-28);ctx.closePath();ctx.fill();ctx.fillStyle='#f2c25a';ctx.fillRect(tx2+9+Math.round(wv/2),ty2-38,5,5)}
  else{ctx.fillStyle='#e8e0cc';ctx.fillRect(tx2+6,ty2-6,12,8)}
  ctx.restore()}
function tent(ctx,x,y,col,broken){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,y+2,30,8,0,0,6.283);ctx.fill();
  if(broken){ctx.fillStyle='#3a2a1e';ctx.fillRect(x-24,y-6,48,8);ctx.fillStyle=col;ctx.globalAlpha=.6;ctx.fillRect(x-20,y-10,30,6);ctx.globalAlpha=1;return}
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-28,y);ctx.lineTo(x,y-38);ctx.lineTo(x+28,y);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.moveTo(x-28,y);ctx.lineTo(x,y-38);ctx.lineTo(x-8,y);ctx.closePath();ctx.fill();
  ctx.fillStyle='#1c120c';ctx.beginPath();ctx.moveTo(x-7,y);ctx.lineTo(x,y-16);ctx.lineTo(x+7,y);ctx.closePath();ctx.fill();
  ctx.fillStyle='#5a3a22';ctx.fillRect(x-1,y-44,2,8);ctx.fillStyle='#d8cfb8';ctx.fillRect(x-4,y-30,3,2);ctx.fillRect(x+2,y-24,3,2)}
var lastT=0;
setInterval(function(){var n=performance.now(),dt=lastT?Math.min(.5,(n-lastT)/1000):.25;lastT=n;try{tick(dt)}catch(e){if(!window.__orErr){window.__orErr=1;console.error('YOR',e)}}},250);
window.YOR={tick:tick,draw:draw,kill:kill,state:function(){return S},types:MT,
  dbg:{force:function(){if(!api())return;S.c={x:G.px+TS*12,y:G.py,lv:P.lv};S.over=0;St().w=-1}}};
})();
