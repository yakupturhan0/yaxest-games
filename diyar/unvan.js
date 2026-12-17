/* Diyar unvan sistemi (istemci): unvanı isminin üstünde nadirliğine göre parlatır,
   seçimi sunucuya bildirir (öbür oyuncular da görür), yöneticinin verdiği unvanları
   ve tek seferlik takma ad değiştirme hakkını yönetir.
   Nadirlik: 1 yaygın · 2 nadir · 3 epik · 4 efsanevi · 5 mitik · 6 kurucu (yalnızca oyunun kurucusu). */
(function(){
'use strict';
var LBL=['','Yaygın','Nadir','Epik','Efsanevi','Mitik','Kurucu'];
var COL=['#fff','#cfcbe0','#6fc3ff','#c07cff','#ffc94a','#ff5c9a','#ffd700'];
/* başarım unvanlarının nadirliği (sunucudaki server/unvan.js BASARIM ile aynı) */
var ACHR={ilk:1,avci:1,kasap:3,madenci:1,mkral:2,gezgin:1,olu:1,gece:2,kirmizi:2,yumurta:2,zoo:3,zengin:2,sayfa:4,foto:1,pazar:1,yagmur:2,hayalet:4,kidem:2,efsane:4,yolcu:2,ayisigi:2,objektif:2,bekci:2,dev:2,gozde:2,kanfirtina:3,patron:3,kazici:3,kasif:3,kizillord:3,kulucka:3,hazine:3,bekcikabus:3,bela:4,titan:4,kanliay:4,yoldaskral:4,yaritanri:4,milyoner:4};
var S={ut:[],kur:0,nh:0,un:null,got:0,cb:null};
var FONT='"Chakra Petch",sans-serif';

function D(){return window.__yd}
function X(){try{return window.YX2&&YX2.X&&YX2.X()}catch(e){return null}}
function ACH(){try{return (window.YX2&&YX2.ACH)||[]}catch(e){return[]}}
function online(){return !!(window.YNet&&YNet.on&&YNet.on())}
function send(m){try{if(online())YNet.send(m)}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function now(){return (window.performance&&performance.now?performance.now():Date.now())/1000}

/* ---- seçili unvanı çöz (sunucu bilgisi gelmeden önce ve çevrimdışıyken) ---- */
function achT(id){var a=ACH().filter(function(x){return x.id===id})[0];return a?a.t:''}
function yerel(ti){var x=X();if(!ti)return null;
  if(ti==='kurucu')return S.kur?{t:'Kurucu',r:6}:null;
  if(ti.indexOf('a:')===0){var id=ti.slice(2);if(!x||!x.ac||!x.ac[id]||!ACHR[id])return null;return{t:achT(id),r:ACHR[id]}}
  if(ti.indexOf('g:')===0){for(var i=0;i<S.ut.length;i++)if(S.ut[i].i===ti)return{t:S.ut[i].t,r:Math.min(5,Math.max(1,S.ut[i].r|0))};return null}
  return null}
/* eski kayıtlarda yalnızca unvan yazısı (X.tt) tutuluyordu: başarım kimliğine çevir */
function eskiTi(){var x=X();if(!x||!x.tt)return '';var a=ACH().filter(function(q){return q.t===x.tt&&x.ac&&x.ac[q.id]})[0];return a?'a:'+a.id:''}
function curTi(){var x=X();return x&&typeof x.ti==='string'?x.ti:null}
function selfUn(){if(online()&&S.got)return S.un;var ti=curTi();if(ti==null)ti=eskiTi();return yerel(ti)}

/* ---- çizim ---- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function star(c,x,y,r,a){c.save();c.globalAlpha*=a;c.translate(x,y);c.beginPath();for(var i=0;i<8;i++){var q=i*Math.PI/4,l=i%2?r*.28:r;c.lineTo(Math.cos(q)*l,Math.sin(q)*l)}c.closePath();c.fill();c.restore()}
function sparkles(c,x,y,w,h,n,t,col){c.fillStyle=col;for(var i=0;i<n;i++){var p=(t*.55+i/n)%1,ang=i*2.39996+t*.3,rx=w/2+4+Math.sin(t*1.7+i)*3,ry=h/2+5;
  var sx=x+Math.cos(ang)*rx,sy=y+Math.sin(ang)*ry,a=Math.sin(p*Math.PI);star(c,sx,sy,2.2+2.4*a,a)}}
function wing(c,x,y,d,s,t,g){/* d: -1 sol, 1 sağ */c.save();c.translate(x,y);c.scale(d*s,s);var fl=Math.sin(t*2.2)*.08;c.rotate(-fl);
  for(var i=0;i<5;i++){var L=12+i*4.2,A=-.55+i*.32;c.save();c.rotate(A);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.55,-5,L,-1.5);c.quadraticCurveTo(L*.55,3.5,0,1.8);c.closePath();c.fillStyle=g;c.fill();c.lineWidth=.8;c.strokeStyle='rgba(60,30,0,.75)';c.stroke();c.restore()}
  c.restore()}
function crown(c,x,y,s,g){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-11,4);c.lineTo(-12,-6);c.lineTo(-6,-1);c.lineTo(0,-10);c.lineTo(6,-1);c.lineTo(12,-6);c.lineTo(11,4);c.closePath();
  c.fillStyle=g;c.fill();c.lineWidth=1.2;c.strokeStyle='#5a3300';c.stroke();c.fillStyle='#ff3b6b';[-12,0,12].forEach(function(px,i){c.beginPath();c.arc(px,i===1?-10:-6,1.9,0,7);c.fill()});
  c.fillStyle='#7ff9ff';c.beginPath();c.arc(0,0.5,2.1,0,7);c.fill();c.restore()}

/* unvanı (x,y) merkezine çizer. s: ölçek (3B'de uzaklığa göre) */
function draw(c,x,y,un,s,tt){if(!un||!un.t)return;s=s||1;var t=tt==null?now():tt,r=Math.max(1,Math.min(6,un.r|0)),txt=r===6?'KURUCU':un.t;
  c.save();c.textAlign='center';c.textBaseline='middle';
  if(r===6){drawKurucu(c,x,y-6*s,s,t);c.restore();return}
  var fs=(r>=4?12.5:11)*s;c.font=(r>=3?'800 ':'700 ')+fs.toFixed(1)+'px '+FONT;
  var tw=c.measureText(txt).width,w=tw+(r>=4?26:16)*s,h=(r>=4?19:16)*s,pulse=.5+.5*Math.sin(t*3);
  /* arka şerit */
  c.fillStyle=r===5?'rgba(40,4,30,.82)':r===4?'rgba(36,22,2,.8)':r===3?'rgba(26,8,44,.78)':'rgba(14,10,32,.7)';rr(c,x-w/2,y-h/2,w,h,h/2);
  if(r>=2){c.shadowColor=COL[r];c.shadowBlur=(r===2?5:r===3?7+6*pulse:r===4?12+6*pulse:16+8*pulse)*s}
  c.fill();c.shadowBlur=0;
  c.lineWidth=(r>=4?1.6:1.1)*s;
  if(r===5){var hg=c.createLinearGradient(x-w/2,0,x+w/2,0),o=(t*.35)%1;['#ff2e63','#ff7ad9','#a259ff','#ff2e63'].forEach(function(cc,i){hg.addColorStop((i/3+o)%1,cc)});c.strokeStyle=hg}
  else c.strokeStyle=r===1?'rgba(207,203,224,.45)':COL[r];
  rr(c,x-w/2,y-h/2,w,h,h/2);c.stroke();
  if(r===5){c.strokeStyle='rgba(255,160,220,.35)';c.lineWidth=.8*s;rr(c,x-w/2-2.5*s,y-h/2-2.5*s,w+5*s,h+5*s,h/2+2.5*s);c.stroke()}
  /* yazı */
  c.lineJoin='round';c.lineWidth=3*s;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(txt,x,y+.5*s);
  if(r===4){var g=c.createLinearGradient(x-tw/2,0,x+tw/2,0),sh=((t*.6)%1.6)-.3;g.addColorStop(0,'#c98a12');g.addColorStop(Math.max(0,Math.min(1,sh-.15)),'#ffd25a');g.addColorStop(Math.max(0,Math.min(1,sh)),'#fffbe0');g.addColorStop(Math.max(0,Math.min(1,sh+.15)),'#ffd25a');g.addColorStop(1,'#c98a12');c.fillStyle=g}
  else if(r===5){var g5=c.createLinearGradient(x-tw/2,0,x+tw/2,0),o5=(t*.5)%1;['#ff4d6d','#ff9ee6','#b77bff','#ff4d6d'].forEach(function(cc,i){g5.addColorStop((i/3+o5)%1,cc)});c.fillStyle=g5;c.shadowColor='#ff6fb5';c.shadowBlur=8*s}
  else c.fillStyle=r===1?'#e4e1f0':r===2?'#bfe5ff':'#e6c8ff';
  c.fillText(txt,x,y+.5*s);c.shadowBlur=0;
  if(r===3){c.fillStyle='#d9a8ff';star(c,x-w/2+5*s,y,2.4*s,.5+.5*pulse);star(c,x+w/2-5*s,y,2.4*s,1-.5*pulse)}
  if(r>=4){c.fillStyle=r===4?'#fff3b0':'#ffd1f0';c.fillText('✦',x-w/2+8*s,y+.5*s);c.fillText('✦',x+w/2-8*s,y+.5*s);sparkles(c,x,y,w,h,r===4?3:6,t,r===4?'#fff1a8':'#ffc2ec')}
  c.restore()}

function drawKurucu(c,x,y,s,t){var pulse=.5+.5*Math.sin(t*2.6),fs=16*s,txt='KURUCU';
  c.font='900 '+fs.toFixed(1)+'px '+FONT;var tw=c.measureText(txt).width,w=tw+44*s,h=24*s;
  /* arkadaki ışık hüzmeleri */
  c.save();c.translate(x,y);c.rotate(t*.35);for(var i=0;i<12;i++){c.rotate(Math.PI/6);var rg=c.createLinearGradient(0,0,0,-(w*.62));rg.addColorStop(0,'rgba(255,215,90,'+(.22+.12*pulse)+')');rg.addColorStop(1,'rgba(255,215,90,0)');c.fillStyle=rg;c.beginPath();c.moveTo(-3*s,0);c.lineTo(0,-(w*.62));c.lineTo(3*s,0);c.fill()}c.restore();
  /* hale */
  var ag=c.createRadialGradient(x,y,2,x,y,w*.62);ag.addColorStop(0,'rgba(255,200,60,'+(.35+.2*pulse)+')');ag.addColorStop(.6,'rgba(170,60,255,.14)');ag.addColorStop(1,'rgba(170,60,255,0)');c.fillStyle=ag;c.beginPath();c.ellipse(x,y,w*.62,h*1.45,0,0,7);c.fill();
  var gold=c.createLinearGradient(0,y-h,0,y+h);gold.addColorStop(0,'#fff6c2');gold.addColorStop(.45,'#ffd23f');gold.addColorStop(1,'#b8740a');
  /* kanatlar */
  c.shadowColor='#ffcf40';c.shadowBlur=10*s;wing(c,x-w/2+4*s,y+1*s,-1,s,t,gold);wing(c,x+w/2-4*s,y+1*s,1,s,t,gold);
  /* şerit: koyu mor zemin, çift altın çerçeve */
  var bg=c.createLinearGradient(0,y-h/2,0,y+h/2);bg.addColorStop(0,'#3a0b55');bg.addColorStop(1,'#12021e');c.fillStyle=bg;c.shadowBlur=(14+10*pulse)*s;rr(c,x-w/2,y-h/2,w,h,6*s);c.fill();c.shadowBlur=0;
  c.lineWidth=2*s;c.strokeStyle=gold;rr(c,x-w/2,y-h/2,w,h,6*s);c.stroke();c.lineWidth=.9*s;c.strokeStyle='rgba(255,236,160,.85)';rr(c,x-w/2+3*s,y-h/2+3*s,w-6*s,h-6*s,4*s);c.stroke();
  /* yazı: hareketli altın parıltı */
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=4*s;c.strokeStyle='rgba(40,10,0,.9)';c.strokeText(txt,x,y+1*s);
  var g=c.createLinearGradient(x-tw/2,0,x+tw/2,0),sh=((t*.5)%1.8)-.4;g.addColorStop(0,'#e39a10');g.addColorStop(Math.max(0,Math.min(1,sh-.12)),'#ffd84d');g.addColorStop(Math.max(0,Math.min(1,sh)),'#ffffff');g.addColorStop(Math.max(0,Math.min(1,sh+.12)),'#ffd84d');g.addColorStop(1,'#e39a10');
  c.fillStyle=g;c.shadowColor='#ffb300';c.shadowBlur=(8+6*pulse)*s;c.fillText(txt,x,y+1*s);c.shadowBlur=0;
  /* taç */
  c.shadowColor='#ffd23f';c.shadowBlur=12*s;crown(c,x,y-h/2-7*s,1.05*s,gold);c.shadowBlur=0;
  /* uçuşan kıvılcımlar */
  sparkles(c,x,y,w+16*s,h+16*s,9,t,'#fff2a8');c.fillStyle='#e9b8ff';for(var k=0;k<4;k++){var a=t*1.3+k*1.57;star(c,x+Math.cos(a)*(w*.55),y+Math.sin(a)*(h*.95),2.6*s,.6+.4*Math.sin(t*3+k))}}

/* isim plakasının üstüne (y: plakanın üst ucu) yerleştirir */
function above(c,x,y,un,s){if(!un)return;s=s||1;draw(c,x,y-(un.r>=6?14:un.r>=4?11:10)*s,un,s)}

/* ---- seçim ve sunucu iletişimi ---- */
function setTi(ti){var x=X();if(!x)return;x.ti=ti||'';var u=yerel(x.ti);x.tt=u?(u.r===6?'Kurucu':u.t):'';try{D().saveNow()}catch(e){}
  if(online()){S.un=u;send({t:'ti',ti:x.ti})}}
function onHi(m){var me=m&&m.me;if(!me)return;S.got=1;S.ut=me.ut||[];S.kur=me.kur?1:0;S.nh=me.nh|0;S.un=me.un||null;var x=X(),d=D(),P=d&&d.P;
  if(P&&me.n&&me.nf&&me.n!==P.nick){var o=P.nick;P.nick=me.n;P.nkOk=me.n;delete P.nickBad;try{d.saveNow();d.say('🏷️ Takma adın sunucudaki kayıtla eşitlendi: '+o+' → '+me.n,'sys')}catch(e){}}
  if(!x)return;
  if(typeof x.ti!=='string'){/* bu sistemde hiç seçim yapılmamış */if(S.kur)x.ti='kurucu';else{x.ti=eskiTi();if(x.ti)send({t:'ti',ti:x.ti})}try{d.saveNow()}catch(e){}}
  else if(x.ti&&!S.un&&x.ti!=='kurucu'&&yerel(x.ti)&&x.ti.indexOf('g:')<0)send({t:'ti',ti:x.ti})}
function hand(m){if(!m)return false;var O=window.YNet&&YNet.others?YNet.others():{},me=window.YNet&&YNet.myId?YNet.myId():null,d=D();
  if(m.t==='ti'){if(m.id===me||m.id==null){S.un=m.un||null;var x=X();if(x&&m.ti!=null&&m.ti!==x.ti){x.ti=m.ti;x.tt=S.un?S.un.t:''}}else if(O[m.id])O[m.id].un=m.un||null;return true}
  if(m.t==='unv'){S.ut=m.ut||[];if(m.yeni){try{d.say('👑 Yönetici sana yeni bir unvan verdi: '+m.yeni.t+' ('+LBL[m.yeni.r]+')','sys');d.floatTxt&&d.floatTxt(d.G.px,d.G.py-100,'👑 '+m.yeni.t,COL[m.yeni.r])}catch(e){}if(m.giy)setTi(m.yeni.i)}refresh();return true}
  if(m.t==='nkc'){var cb=S.cb;S.cb=null;if(m.ok)S.nh=m.nh|0;if(cb)cb(m);return true}
  if(m.t==='nkn'){var o=O[m.id];if(o){var eski=o.n;o.n=m.n;try{d.say('🏷️ '+eski+' takma adını '+m.n+' olarak değiştirdi.','x')}catch(e){}}return true}
  return false}
function refresh(){try{var el=document.getElementById('yun-panel');if(el&&window.YX2&&YX2.rerender)YX2.rerender()}catch(e){}}

/* tek seferlik ad değiştirme: önce hesap kilidi (Firestore), sonra sunucu */
var NKW={taken:'Bu takma ad başka bir oyuncuda.',reserved:'Bu takma ad ayrılmış.',net:'Bağlantı hatası, biraz sonra tekrar dene.'};
function adDegis(n,done){var d=D(),P=d&&d.P;n=String(n||'').trim();
  if(!P)return done('Karakter yüklenmedi.');if(!online())return done('Ad değiştirmek için çevrimiçi olmalısın.');
  if(!/^[A-Za-z0-9_ğüşöçıİĞÜŞÖÇ]{3,16}$/.test(n))return done('3-16 harf/rakam olmalı (boşluk yok).');if(n===P.nick)return done('Bu zaten senin adın.');
  if(S.nh<1&&!/^Oyuncu( [0-9a-f]{4})?$/.test(P.nick))return done('Takma ad değiştirme hakkını kullandın.');
  if(S.cb)return done('Önceki istek bekleniyor…');
  var A=window.YXAcct;if(!A||!A.claimNick)return done(NKW.net);
  A.claimNick(n).then(function(r){if(!r.ok)return done(NKW[r.why]||NKW.net);
    return A.token().then(function(s){var tm=setTimeout(function(){if(S.cb){S.cb=null;done(NKW.net)}},12000);
      S.cb=function(m){clearTimeout(tm);if(!m.ok){if(m.n!==n)A.releaseNick(n).catch(function(){});return done(m.e||'Değiştirilemedi.')}
        var o=P.nick;P.nick=m.n;P.nkOk=m.n;delete P.nickBad;try{d.saveNow()}catch(e){}A.releaseNick(o).catch(function(){});d.say('🏷️ Yeni takma adın: '+m.n,'sys');done('',m)};
      send({t:'nkc',n:n,tok:s.idToken})})}).catch(function(){S.cb=null;done(NKW.net)})}

/* ---- panel (Ekstra > Başarım sekmesi) ---- */
var CSS='@keyframes yunS{0%{background-position:0% 50%}100%{background-position:200% 50%}}@keyframes yunP{0%,100%{filter:drop-shadow(0 0 4px #ffcf40)}50%{filter:drop-shadow(0 0 12px #ffcf40)}}'+
  '.yun{display:inline-block;font-weight:800;padding:2px 10px;border-radius:999px;font-size:.82rem;white-space:nowrap}'+
  '.yun1{color:#e4e1f0;background:#1c1838;border:1px solid #5d587a}.yun2{color:#bfe5ff;background:#0c1e33;border:1px solid #6fc3ff;box-shadow:0 0 6px #6fc3ff88}'+
  '.yun3{color:#e6c8ff;background:#1d0b33;border:1px solid #c07cff;box-shadow:0 0 10px #c07cffaa}.yun4{color:#ffd25a;background:#2a1a02;border:1.5px solid #ffc94a;box-shadow:0 0 14px #ffc94acc;text-shadow:0 0 6px #ffcf40}'+
  '.yun5{color:#fff;background:linear-gradient(90deg,#ff2e63,#ff7ad9,#a259ff,#ff2e63);background-size:200% 100%;animation:yunS 3s linear infinite;border:1.5px solid #ffc2ec;box-shadow:0 0 16px #ff5c9a}'+
  '.yun6{color:#ffd84d;background:linear-gradient(#3a0b55,#12021e);border:2px solid #ffd23f;box-shadow:0 0 18px #ffcf40,inset 0 0 0 2px #12021e,inset 0 0 0 3px #ffe9a0;letter-spacing:.12em;animation:yunP 1.6s ease-in-out infinite}';
function css(){if(document.getElementById('yun-css'))return;var st=document.createElement('style');st.id='yun-css';st.textContent=CSS;document.head.appendChild(st)}
function pill(u){return'<span class="yun yun'+u.r+'">'+(u.r===6?'👑 KURUCU':esc(u.t))+'</span>'}
function panel(){css();var x=X(),d=D(),P=d&&d.P,ti=curTi(),cur=selfUn(),h='<div id="yun-panel">',on=online();if(!x)return '';
  h+='<p class="sub">Seçtiğin unvan isminin üstünde, nadirliğine göre parlayarak görünür; çevrimiçiyken öbür oyuncular da görür.</p>';
  h+='<div class="it"><span style="font-size:1.4rem">🎖️</span><div class="t"><b>Şu anki unvanın</b><br>'+(cur?pill(cur)+' <small style="color:'+COL[cur.r]+'">'+LBL[cur.r]+'</small>':'<small>Unvan seçilmedi.</small>')+'</div>'+(cur?'<button class="btn alt" data-yti="" type="button">Kaldır</button>':'')+'</div>';
  /* takma ad */
  var zorla=P&&/^Oyuncu( [0-9a-f]{4})?$/.test(P.nick),hak=S.kur?'sınırsız':String(S.nh);
  h+='<div class="it" style="flex-wrap:wrap"><span style="font-size:1.4rem">🏷️</span><div class="t"><b>Takma ad: '+esc(P?P.nick:'')+'</b><br><small>'+(on&&S.got?(zorla?'Adın geçici, ücretsiz değiştirebilirsin.':'Kalan değiştirme hakkı: '+hak):'Ad değiştirmek için çevrimiçi ol.')+'</small></div>';
  if(on&&S.got&&(zorla||S.kur||S.nh>0))h+='<div class="row" style="width:100%;gap:6px;margin-top:6px"><input id="yun-nk" maxlength="16" placeholder="Yeni takma ad" style="flex:1;min-width:0;padding:7px 9px;border-radius:10px;border:1px solid #5d587a;background:#100c24;color:#fff"><button class="btn" data-ynk type="button">Değiştir</button></div>';
  h+='<div id="yun-nkm" style="width:100%;font-size:.8rem;color:#ffb3c7;margin-top:4px"></div></div>';
  /* özel unvanlar */
  var ozel=[];if(S.kur)ozel.push({i:'kurucu',t:'Kurucu',r:6,d:'Yalnızca oyunun kurucusu taşıyabilir.'});S.ut.forEach(function(g){ozel.push({i:g.i,t:g.t,r:Math.min(5,Math.max(1,g.r|0)),d:'Yöneticinin verdiği özel unvan.'})});
  if(ozel.length){h+='<p class="sub" style="margin-top:10px">👑 Özel unvanlar</p>';ozel.forEach(function(u){var sel=ti===u.i;h+='<div class="it"><span style="font-size:1.4rem">'+(u.r===6?'👑':'💎')+'</span><div class="t">'+pill(u)+' <small style="color:'+COL[u.r]+'">'+LBL[u.r]+'</small><br><small>'+u.d+'</small></div><button class="btn '+(sel?'alt':'')+'" data-yti="'+esc(u.i)+'" type="button">'+(sel?'Seçili':'Seç')+'</button></div>'})}
  /* başarım unvanları */
  var A=ACH(),n=0;A.forEach(function(a){if(x.ac&&x.ac[a.id])n++});
  h+='<p class="sub" style="margin-top:10px">🏆 Başarım unvanları: '+n+'/'+A.length+'</p>';
  A.forEach(function(a){var ok=x.ac&&x.ac[a.id],r=ACHR[a.id]||1,id='a:'+a.id,sel=ti===id;h+='<div class="it" style="'+(ok?'':'opacity:.55')+'"><span style="font-size:1.4rem">'+(ok?'🏆':'🔒')+'</span><div class="t"><b>'+esc(a.n)+'</b> '+pill({t:a.t,r:r})+'<br><small>'+esc(a.d)+' · <span style="color:'+COL[r]+'">'+LBL[r]+'</span></small></div>'+(ok?'<button class="btn '+(sel?'alt':'')+'" data-yti="'+id+'" type="button">'+(sel?'Seçili':'Seç')+'</button>':'')+'</div>'});
  return h+'</div>'}
function bind(el,rerender){el.querySelectorAll('[data-yti]').forEach(function(b){b.onclick=function(){setTi(b.dataset.yti);rerender()}});
  var nb=el.querySelector('[data-ynk]');if(nb)nb.onclick=function(){var inp=el.querySelector('#yun-nk'),msg=el.querySelector('#yun-nkm'),v=inp?inp.value:'';
    if(!S.kur&&!(/^Oyuncu( [0-9a-f]{4})?$/.test((D().P||{}).nick||''))&&!nb.dataset.ok){nb.dataset.ok=1;nb.textContent='Emin misin? Bir kez değişir';if(msg){msg.style.color='#ffd98a';msg.textContent='Takma adını yalnızca bir kez değiştirebilirsin. Onaylamak için tekrar bas.'}return}
    nb.disabled=true;if(msg){msg.style.color='#b9b4d8';msg.textContent='Değiştiriliyor…'}
    adDegis(v,function(e){nb.disabled=false;delete nb.dataset.ok;if(e){if(msg){msg.style.color='#ffb3c7';msg.textContent=e}nb.textContent='Değiştir';return}rerender()})}}
function achUnlocked(id){var x=X();if(!x)return;if(!curTi()&&!(online()&&S.un)){setTi('a:'+id)}}

window.YUN={LBL:LBL,COL:COL,ACHR:ACHR,draw:draw,above:above,selfUn:selfUn,ti:curTi,onHi:onHi,hand:hand,panel:panel,bind:bind,setTi:setTi,adDegis:adDegis,achUnlocked:achUnlocked,S:S,_yerel:yerel};
})();
