/* Yaxest Diyarı · KAYIP KENT ESTHAR açılış hikâyesi (window.YHK)
   Açılış animasyonundan (intro.js "Maceraya Başla") sonra ilk girişte kendiliğinden oynar; sonra lobiden ve açılışın son ekranından
   "📜 Esthar'ın Hikâyesi" ile yeniden izlenir. Altı sahne, her biri piksel sanatla canlı çizilir (240×135 iç çözünürlük, keskin büyütme).
   Kontrol: dokun / Boşluk / Enter = sıradaki satır, Atla = sona geç. Ses ayarına (yd-ses) uyar, hareketi azalt açıkken sahneler durağandır.
   Hafıza Kristallerinin (antik.js MEM) sırrını vermez: Ilvan'ın adı ve sonu kristallerde açılır. */
(function(){
'use strict';
if(window.YHK)return;
var KEY='yd-hk',W=240,H=135;
var SC=[
 {k:'kent',t:['Haritalar çizilmeden çok önce, dağların ardında Esthar vardı.','Kuleleri gökten ışık toplardı. Esthar\'da gece hiç düşmezdi.']},
 {k:'cekirdek',t:['Bilginleri tek bir rüyanın peşine düştü: hiç tükenmeyen bir güç.','Dünyanın kalbine kadar kazdılar ve onu buldular. Atan, ısınan, düşünen bir taş: Çekirdek.']},
 {k:'sizinti',t:['Çekirdek uyandığı gece hayvanlar sustu.','Sonra kızıl bir ışık sızdı. Dokunduğu toprak sessizce yarıldı.']},
 {k:'dunya',t:['Yarıklardan aşağı merdivenler indi; zindanlar açıldı.','İçlerinden çıkanlara artık hayvan denemezdi. Bugün kılıç kaldırdığın her canavar, o gecenin mirası.']},
 {k:'kubbe',t:['Esthar kendini bir kubbeyle mühürledi ve tarihten silindi.','Kubbe kapanırken içeride kalan son bekçinin adını kimse hatırlamıyor.']},
 {k:'bugun',t:['Şimdi kubbe çatlıyor. Ormanın derinliklerinde göğe mavi bir ışık vuruyor.','Mühür tek başına gelene açılmaz. Yanına bir yol arkadaşı al.']}
];
var root=null,cv=null,x=null,low=null,lx=null,raf=0,si=0,li=0,typed=0,tLine=0,tScene=0,t0=0,done=false,auto=0,au=null,onEnd=null;
var reduce=false;try{reduce=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}

/* ---------- yardımcılar ---------- */
function R(a,b){return a+Math.random()*(b-a)}
function hs(n){var s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)}
function rect(c,X,Y,w,h){x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h))}
function sky(top,bot){var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,W,H)}
function stars(t,n,a){for(var i=0;i<n;i++){var sx=hs(i)*W,sy=hs(i+50)*H*.6,tw=.5+.5*Math.sin(t*2+i);x.globalAlpha=(a||1)*(.35+.65*tw);rect('#fff',sx,sy,1,1)}x.globalAlpha=1}
function glow(X,Y,r,c,a){var g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a==null?1:a;x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2);x.globalAlpha=1}
function lerp(a,b,k){return a+(b-a)*k}
function towers(base,col,win,t,lit){for(var i=0;i<14;i++){var tw=8+hs(i+3)*10,th=24+hs(i+9)*58,tx=6+i*17+hs(i)*4,ty=base-th;rect(col,tx,ty,tw,th);
  rect(col,tx+tw/2-1,ty-6,2,6);if(lit){for(var wy=ty+4;wy<base-4;wy+=6)for(var wx=tx+2;wx<tx+tw-2;wx+=4){if(hs(wx*7+wy)>.45){x.globalAlpha=lit*(.55+.45*Math.sin(t*1.5+wx+wy));rect(win,wx,wy,2,2)}}x.globalAlpha=1}}}

/* Kızıl Sızıntı çatlakları: her izleyişte yeniden, düzensiz rastgele yürüyüş + dallar (simetrik desen oluşmasın) */
var CR=[];
function cracks(){CR=[];var base=Math.random()*6.283;for(var c=0;c<7;c++){var a=base+c*.9+R(-.35,.35),px=R(-3,3),py=R(-3,3),P=[[px,py]],L=6+Math.floor(R(0,7));
  for(var q=0;q<L;q++){a+=R(-.7,.7);var st=R(4,11);px+=Math.cos(a)*st;py+=Math.sin(a)*st*.7;P.push([px,py]);
   if(Math.random()<.28){var b=a+R(-1.2,1.2),bx=px,by=py,B=[[bx,by]];for(var z=0;z<2+Math.floor(R(0,3));z++){b+=R(-.6,.6);var s2=R(3,7);bx+=Math.cos(b)*s2;by+=Math.sin(b)*s2*.7;B.push([bx,by])}CR.push(B)}}
  CR.push(P)}}
/* ---------- sahneler ---------- */
var D={
 kent:function(t){sky('#060a24','#1b2a5e');stars(t,70);glow(W/2,H*.9,120,'rgba(120,220,255,.35)');
  for(var i=0;i<5;i++){var bx=30+i*45+hs(i)*10,a=.18+.12*Math.sin(t*1.2+i*1.7);x.globalAlpha=a;var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(170,240,255,0)');g.addColorStop(1,'rgba(170,240,255,.9)');x.fillStyle=g;x.fillRect(bx,0,4,H*.75);x.globalAlpha=1}
  towers(H*.86,'#0b1430','#9ff0ff',t,1);rect('#070b1c',0,H*.86,W,H);
  for(var k=0;k<26;k++){var px=hs(k+80)*W,py=H*.85-((t*12+hs(k+90)*H)%(H*.8));x.globalAlpha=.6;rect('#bff6ff',px,py,1,1)}x.globalAlpha=1},
 cekirdek:function(t){sky('#0c0605','#24130c');
  x.fillStyle='#160b07';x.beginPath();x.moveTo(0,0);for(var i=0;i<=12;i++)x.lineTo(i*20,18+hs(i)*20);x.lineTo(W,0);x.fill();
  x.beginPath();x.moveTo(0,H);for(var j=0;j<=12;j++)x.lineTo(j*20,H-14-hs(j+20)*18);x.lineTo(W,H);x.fill();
  var beat=Math.pow(Math.max(0,Math.sin(t*3.2)),8),s=16+beat*3,cx=W/2,cy=H*.52;
  glow(cx,cy,70+beat*20,'rgba(110,230,255,.55)');
  x.fillStyle='#bff6ff';x.beginPath();x.moveTo(cx,cy-s*1.4);x.lineTo(cx+s,cy);x.lineTo(cx,cy+s*1.4);x.lineTo(cx-s,cy);x.closePath();x.fill();
  x.fillStyle='#5fd9ee';x.beginPath();x.moveTo(cx,cy-s*1.4);x.lineTo(cx+s,cy);x.lineTo(cx,cy);x.closePath();x.fill();
  x.strokeStyle='rgba(191,246,255,'+(.25+beat*.5)+')';x.lineWidth=1;x.beginPath();x.arc(cx,cy,s*2+beat*10,0,6.3);x.stroke();
  for(var k=0;k<5;k++){var fx=40+k*40,fy=H-26;rect('#0a0503',fx,fy-10,4,10);rect('#0a0503',fx-1,fy-13,6,4)}},
 sizinti:function(t){var k=Math.min(1,t/5);sky('#0c0605','#2a0c0a');
  x.fillStyle='#160b07';x.beginPath();x.moveTo(0,H);for(var j=0;j<=12;j++)x.lineTo(j*20,H-14-hs(j+20)*18);x.lineTo(W,H);x.fill();
  var cx=W/2,cy=H*.52,beat=Math.pow(Math.max(0,Math.sin(t*4.4)),6),s=16+beat*4;
  var r=Math.round(lerp(110,255,k)),g=Math.round(lerp(230,60,k)),b=Math.round(lerp(255,50,k));
  glow(cx,cy,80+beat*30,'rgba('+r+','+g+','+b+',.6)');
  x.fillStyle='rgb('+r+','+g+','+b+')';x.beginPath();x.moveTo(cx,cy-s*1.4);x.lineTo(cx+s,cy);x.lineTo(cx,cy+s*1.4);x.lineTo(cx-s,cy);x.closePath();x.fill();
  x.strokeStyle='rgba(255,70,50,.85)';x.lineWidth=1;var grow=Math.min(1,t/4);
  for(var c=0;c<CR.length;c++){var P=CR[c],n=Math.max(1,Math.floor(P.length*grow));x.beginPath();x.moveTo(cx+P[0][0],cy+P[0][1]);for(var q=1;q<n;q++)x.lineTo(cx+P[q][0],cy+P[q][1]);x.stroke()}
  for(var p=0;p<40;p++){var pxx=cx+(hs(p)-.5)*W*.9,pyy=H-((t*18+hs(p+30)*H)%H);x.globalAlpha=.7*k;rect('#ff5a3d',pxx,pyy,1,2)}x.globalAlpha=1},
 dunya:function(t){sky('#2a0a12','#8a2a1a');glow(W*.7,H*.55,70,'rgba(255,120,60,.45)');
  x.fillStyle='#1a0a0c';x.beginPath();x.moveTo(0,H*.62);for(var i=0;i<=12;i++)x.lineTo(i*20,H*.55+hs(i+40)*14);x.lineTo(W,H);x.lineTo(0,H);x.fill();
  var dx=W*.42,dy=H*.7;rect('#050203',dx-18,dy-6,36,18);for(var s2=0;s2<4;s2++)rect('#3a1410',dx-16+s2*3,dy-4+s2*4,32-s2*6,2);
  glow(dx,dy,30,'rgba(255,60,40,.55)');
  for(var m=0;m<4;m++){var mx=dx-40+m*26+Math.sin(t+m)*2,my=dy+4-Math.min(16,t*5)+hs(m)*4,sz=8+hs(m+7)*6;rect('#0d0405',mx,my-sz,sz,sz);rect('#0d0405',mx+sz*.2,my-sz-3,3,3);rect('#0d0405',mx+sz*.6,my-sz-3,3,3);
   var bl=Math.sin(t*3+m*2)>-.8?1:0;if(bl){rect('#ff3b2f',mx+sz*.25,my-sz*.7,1,1);rect('#ff3b2f',mx+sz*.65,my-sz*.7,1,1)}}
  x.strokeStyle='rgba(255,80,50,.7)';x.beginPath();x.moveTo(0,H*.8);x.lineTo(W*.2,H*.75);x.lineTo(W*.32,H*.82);x.lineTo(dx-18,dy);x.stroke()},
 kubbe:function(t){var k=Math.min(1,t/6);sky('#05060f','#141a33');stars(t,40,1-k*.5);
  towers(H*.86,'#0b1430','#9ff0ff',t,1-k*.85);rect('#070b1c',0,H*.86,W,H);
  var cx=W/2,cy=H*.86,rr=W*.46,a=lerp(.02,1,k)*Math.PI/2;
  x.strokeStyle='rgba(160,230,255,'+(.5+.3*Math.sin(t*2))+')';x.lineWidth=2;x.beginPath();x.arc(cx,cy,rr,Math.PI,Math.PI+a);x.stroke();x.beginPath();x.arc(cx,cy,rr,-a,0);x.stroke();
  x.globalAlpha=.12*k;x.fillStyle='#9fe8ff';x.beginPath();x.arc(cx,cy,rr,Math.PI,0);x.fill();x.globalAlpha=1;
  var fx=W*.06,fy=H*.86;rect('#000',fx,fy-12,4,12);rect('#000',fx-1,fy-16,6,5);
  x.fillStyle='rgba(5,6,15,'+(k*.5)+')';x.fillRect(0,0,W,H)},
 bugun:function(t){sky('#050816','#14203a');stars(t,60);
  var px=W*.68,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(191,246,255,0)');g.addColorStop(.5,'rgba(191,246,255,.85)');g.addColorStop(1,'rgba(95,217,238,.95)');
  x.globalAlpha=.75+.25*Math.sin(t*2.4);x.fillStyle=g;x.fillRect(px-2,0,4,H*.78);x.globalAlpha=1;glow(px,H*.78,40,'rgba(95,217,238,.6)');
  for(var i=0;i<30;i++){var tx=i*9-4+hs(i)*5,th=18+hs(i+60)*30,ty=H*.86;x.fillStyle=i%2?'#08121c':'#0b1824';x.beginPath();x.moveTo(tx,ty);x.lineTo(tx+6,ty-th);x.lineTo(tx+12,ty);x.fill()}
  rect('#050a10',0,H*.86,W,H);
  var w=Math.min(1,t/7),hx=lerp(W*.08,W*.44,w);for(var h2=0;h2<2;h2++){var bx=hx+h2*11,by=H*.86,step=Math.sin(t*6+h2*2)>0?1:0;rect('#000',bx,by-12,5,9);rect('#000',bx+.5,by-16,4,4);rect('#000',bx+step,by-3,2,3);rect('#000',bx+3-step,by-3,2,3);if(h2===0)rect('#000',bx+5,by-14,1,8)}
  for(var s=0;s<30;s++){var sx=(hs(s)*W+t*6)%W,sy=(hs(s+20)*H+t*14)%H;x.globalAlpha=.55;rect('#e6f4ff',sx,sy,1,1)}x.globalAlpha=1}
};

/* ---------- ses: alçak ambiyans + sahneye göre nabız ---------- */
function audioOn(){try{if(localStorage.getItem('yd-ses')==='0')return}catch(e){}
 try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var a=new C(),m=a.createGain();m.gain.value=0;m.connect(a.destination);
  var o1=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter();o1.type='sawtooth';o2.type='sine';o1.frequency.value=55;o2.frequency.value=82.4;f.type='lowpass';f.frequency.value=320;
  o1.connect(f);o2.connect(f);f.connect(m);o1.start();o2.start();m.gain.linearRampToValueAtTime(.05,a.currentTime+2.5);au={a:a,m:m,f:f,o1:o1}}catch(e){au=null}}
function beat(){if(!au)return;try{var a=au.a,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(70,a.currentTime);o.frequency.exponentialRampToValueAtTime(38,a.currentTime+.25);g.gain.setValueAtTime(.18,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.35);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.4)}catch(e){}}
function audioScene(){if(!au)return;try{var k=SC[si].k,t=au.a.currentTime;au.f.frequency.linearRampToValueAtTime(k==='sizinti'||k==='dunya'?700:k==='bugun'?420:320,t+1.5);au.o1.frequency.linearRampToValueAtTime(k==='sizinti'||k==='dunya'?49:55,t+1.5)}catch(e){}}
function audioOff(){if(!au)return;try{var a=au.a;au.m.gain.linearRampToValueAtTime(0,a.currentTime+.8);setTimeout(function(){try{a.close()}catch(e){}},900)}catch(e){}au=null}

/* ---------- arayüz ---------- */
var CSS='#yhk{position:fixed;inset:0;z-index:2147482990;background:#000;color:#fff4d6;font-family:"Chakra Petch",system-ui,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:manipulation;opacity:0;transition:opacity .8s}#yhk.on{opacity:1}'+
'#yhk canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;object-fit:cover}'+
'#yhk .vg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(0,0,0,.75));pointer-events:none}'+
'#yhk .tx{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 9vh);transform:translateX(-50%);width:min(88vw,760px);text-align:center;font-size:clamp(1.05rem,2.6vw,1.6rem);line-height:1.5;text-shadow:0 2px 0 #000,0 0 18px rgba(0,0,0,.9);min-height:3em}'+
'#yhk .tx span{opacity:.35}#yhk .ch{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 6vh);transform:translateX(-50%);font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:.3em;font-size:clamp(.72rem,1.6vw,.95rem);color:#d9a441;text-transform:uppercase;opacity:.9;white-space:nowrap}'+
'#yhk .sk{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));min-height:40px;padding:8px 16px;border-radius:999px;border:1px solid rgba(255,244,214,.35);background:rgba(0,0,0,.45);color:#fff4d6;font:600 .9rem inherit;cursor:pointer}'+
'#yhk .dots{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 3.5vh);transform:translateX(-50%);display:flex;gap:6px}#yhk .dots i{width:18px;height:3px;background:rgba(255,244,214,.25)}#yhk .dots i.on{background:#d9a441}'+
'#yhk .hint{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:calc(env(safe-area-inset-bottom,0px) + 3vh);font-size:.78rem;color:rgba(255,244,214,.55)}'+
'#yhk .end{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px;background:radial-gradient(ellipse at 50% 60%,rgba(20,40,60,.35),rgba(0,0,0,.82))}#yhk .end.on{display:flex}'+
'#yhk .end small{font-family:Cinzel,Georgia,serif;letter-spacing:.35em;color:#5fd9ee;font-size:.8rem}'+
'#yhk .end h1{margin:0;font-family:Cinzel,Georgia,serif;font-weight:900;font-size:clamp(2rem,7vw,4.2rem);line-height:1;background:linear-gradient(180deg,#e9fbff,#7fe0f2 55%,#2a8aa0);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 24px rgba(95,217,238,.45))}'+
'#yhk .end p{margin:0;max-width:44ch;color:#cfe7ee;font-size:clamp(.9rem,2vw,1.05rem)}'+
'#yhk .end .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px}#yhk .end button{min-height:48px;padding:12px 26px;border-radius:14px;border:0;font:800 1.05rem "Chakra Petch",sans-serif;cursor:pointer}#yhk .end .go{background:linear-gradient(180deg,#ffe9a8,#f2c35e 50%,#b07a22);color:#2a1606;box-shadow:0 6px 0 #6b4314}#yhk .end .al{background:rgba(255,255,255,.1);color:#fff4d6;border:1px solid rgba(255,244,214,.3)}'+
'#yhk.bitti .sk,#yhk.bitti .hint,#yhk.bitti .dots{display:none}'+
'@media (orientation:portrait){#yhk canvas{object-fit:cover}}';

function build(){var st=document.getElementById('yhk-css');if(!st){st=document.createElement('style');st.id='yhk-css';st.textContent=CSS;document.head.appendChild(st)}
 root=document.createElement('div');root.id='yhk';root.setAttribute('role','dialog');root.setAttribute('aria-label','Kayıp Kent Esthar hikâyesi');
 root.innerHTML='<canvas width="'+W+'" height="'+H+'"></canvas><div class="vg"></div><div class="ch" id="yhkch"></div><div class="tx" id="yhktx" aria-live="polite"></div><button class="sk" type="button" id="yhksk">Atla ›</button><div class="dots" id="yhkd">'+SC.map(function(){return'<i></i>'}).join('')+'</div><div class="hint">Dokun: devam</div>'+
  '<div class="end" id="yhke"><small>DİYARIN UNUTULMUŞ KALBİ</small><h1>Kayıp Kent Esthar</h1><p>Haritada işareti yok. Göğe vuran mavi ışığı ara; seviye 12 olduğunda ve yanında bir yol arkadaşın varken kapı sana açılır.</p><div class="row"><button class="go" type="button" id="yhkgo">⚔ Maceraya Başla</button><button class="al" type="button" id="yhkrp">↻ Tekrar izle</button></div></div>';
 document.body.appendChild(root);cv=root.querySelector('canvas');x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 root.addEventListener('click',function(e){if(e.target.closest('#yhksk')){finish();return}if(e.target.closest('#yhkgo')){close();return}if(e.target.closest('#yhkrp')){restart();return}if(!done)next()});
 document.addEventListener('keydown',key,true)}
function key(e){if(!root)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(done)close();else finish()}else if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(done)close();else next()}}
var CH=['I · Işığın Kenti','II · Çekirdek','III · Kızıl Sızıntı','IV · Değişen Dünya','V · Kubbe','VI · Bugün'];
function setScene(i){si=i;li=0;typed=0;tScene=performance.now();tLine=tScene;root.querySelector('#yhkch').textContent=CH[i];
 root.querySelectorAll('#yhkd i').forEach(function(d,k){d.classList.toggle('on',k<=i)});audioScene()}
function next(){var L=SC[si].t[li];if(typed<L.length){typed=L.length;return}
 if(li<SC[si].t.length-1){li++;typed=0;tLine=performance.now();return}
 if(si<SC.length-1){setScene(si+1);return}finish()}
function finish(){done=true;root.classList.add('bitti');root.querySelector('#yhke').classList.add('on');root.querySelector('#yhktx').textContent='';root.querySelector('#yhkch').textContent='';try{localStorage.setItem(KEY,'1')}catch(e){}var g=root.querySelector('#yhkgo');if(g)g.focus()}
function restart(){done=false;cracks();root.classList.remove('bitti');root.querySelector('#yhke').classList.remove('on');setScene(0)}
var lastBeat=0;
function frame(){raf=requestAnimationFrame(frame);var n=performance.now(),ts=reduce?2:(n-tScene)/1000;
 try{D[SC[si].k](ts)}catch(e){}
 if(!reduce&&(SC[si].k==='cekirdek'||SC[si].k==='sizinti')){var ph=Math.sin(ts*(SC[si].k==='cekirdek'?3.2:4.4));if(ph>.98&&n-lastBeat>500){lastBeat=n;beat()}}
 if(done)return;
 var L=SC[si].t[li],want=Math.min(L.length,Math.floor((n-tLine)/32));if(reduce)want=L.length;if(want>typed)typed=want;
 var tx=root.querySelector('#yhktx'),sh=L.slice(0,typed),rest=L.slice(typed);tx.innerHTML=esc(sh)+'<span>'+esc(rest)+'</span>';
 if(typed>=L.length&&n-tLine>L.length*32+2600){next()}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function play(opt){opt=opt||{};if(root)return;onEnd=opt.onEnd||null;cracks();build();done=false;audioOn();setScene(0);requestAnimationFrame(function(){root.classList.add('on')});frame()}
function close(){if(!root)return;cancelAnimationFrame(raf);audioOff();document.removeEventListener('keydown',key,true);var r=root;root=null;r.classList.remove('on');setTimeout(function(){r.remove()},800);try{localStorage.setItem(KEY,'1')}catch(e){}if(onEnd)try{onEnd()}catch(e){}}
function seen(){try{return localStorage.getItem(KEY)==='1'}catch(e){return true}}
window.YHK={play:play,close:close,seen:seen,auto:function(){if(!seen())play()}};
})();
