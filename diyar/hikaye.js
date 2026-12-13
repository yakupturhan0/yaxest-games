/* Yaxest Diyarı · KAYIP KENT ESTHAR açılış hikâyesi (window.YHK)
   Açılış animasyonundan (intro.js "Maceraya Başla") sonra ilk girişte kendiliğinden oynar; sonra lobiden ve açılışın son ekranından
   "📜 Esthar'ın Hikâyesi" ile yeniden izlenir. Altı sahne; her biri oyunun içinde çekilmiş hareketli film (sahne/hk-*.mp4), üstüne ışık ve parçacık çizilir.
   Kontrol: dokun / Boşluk / Enter = sıradaki satır, Atla = sona geç. Ses ayarına (yd-ses) uyar, hareketi azalt açıkken sahneler durağandır.
   Hafıza Kristallerinin (antik.js MEM) sırrını vermez: Ilvan'ın adı ve sonu kristallerde açılır. */
(function(){
'use strict';
if(window.YHK)return;
var KEY='yd-hk',W=480,H=270;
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
/* her sahne oyunun kendi 3B dünyasından bir kare; üstüne ışık ve parçacık çizilir */
var IMG={kent:['kent','50% 60%'],cekirdek:['cek','58% 40%'],sizinti:['lav','50% 40%'],dunya:['dunya','50% 60%'],kubbe:['kapi','54% 50%'],bugun:['orman2','46% 60%']};
function toz(t,n,col,vy){x.fillStyle=col;for(var i=0;i<n;i++){var px=(hs(i)*W+Math.sin(t+i)*6+W)%W,py=((hs(i+40)*H-t*vy*(.5+hs(i+9)))%H+H)%H;x.globalAlpha=.25+.5*Math.abs(Math.sin(t*1.5+i));x.fillRect(px,py,1+hs(i+3),1+hs(i+3))}x.globalAlpha=1}
function isin(px,w,t,a){var g=x.createLinearGradient(px-w*3,0,px+w*3,0);g.addColorStop(0,'rgba(110,225,255,0)');g.addColorStop(.5,'rgba(215,250,255,'+a*(.8+.2*Math.sin(t*2.4))+')');g.addColorStop(1,'rgba(110,225,255,0)');x.fillStyle=g;x.fillRect(px-w*3,0,w*6,H)}
var D={
 kent:function(t){for(var i=0;i<5;i++)isin(90+i*80+hs(i)*20,3+hs(i+2)*3,t+i,.35);toz(t,50,'#bff6ff',10)},
 cekirdek:function(t){var b=Math.pow(Math.max(0,Math.sin(t*3.2)),8);glow(W*.56,H*.46,110+b*40,'rgba(200,90,255,.55)',.5+b*.5);toz(t,40,'#e8b8ff',14)},
 sizinti:function(t){var b=Math.pow(Math.max(0,Math.sin(t*4.4)),6);glow(W*.5,H*.7,170+b*50,'rgba(255,60,30,.55)',.55+b*.45);toz(t,80,'#ff8a4a',30)},
 dunya:function(t){glow(W*.5,H*.5,150,'rgba(90,255,120,.22)',.7+.3*Math.sin(t*2));toz(t,40,'#a8ffb0',8)},
 kubbe:function(t){var k=Math.min(1,t/6);x.lineWidth=2;x.strokeStyle='rgba(160,235,255,'+(.45+.25*Math.sin(t*2))+')';x.beginPath();x.arc(W/2,H*.98,W*.4,Math.PI,Math.PI+k*Math.PI/2);x.stroke();x.beginPath();x.arc(W/2,H*.98,W*.4,-k*Math.PI/2,0);x.stroke();x.globalAlpha=.13*k;x.fillStyle='#9fe8ff';x.beginPath();x.arc(W/2,H*.98,W*.4,Math.PI,0);x.fill();x.globalAlpha=1;toz(t,40,'#e6f4ff',-12)},
 bugun:function(t){isin(W*.74,5,t,.95);glow(W*.74,H*.66,90,'rgba(95,217,238,.55)');toz(t,60,'#e6f4ff',-10)}
};

/* ---------- ses: alçak ambiyans + sahneye göre nabız ---------- */
function audioOn(){try{if(localStorage.getItem('yd-ses')==='0')return}catch(e){}
 try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;var a=new C(),m=a.createGain();m.gain.value=0;m.connect(a.destination);
  var o1=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter();o1.type='sawtooth';o2.type='sine';o1.frequency.value=55;o2.frequency.value=82.4;f.type='lowpass';f.frequency.value=320;
  o1.connect(f);o2.connect(f);f.connect(m);o1.start();o2.start();m.gain.linearRampToValueAtTime(.05,a.currentTime+2.5);au={a:a,m:m,f:f,o1:o1}}catch(e){au=null}}
function beat(){if(!au)return;try{var a=au.a,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(70,a.currentTime);o.frequency.exponentialRampToValueAtTime(38,a.currentTime+.25);g.gain.setValueAtTime(.18,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.35);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.4)}catch(e){}}
function audioScene(){if(!au)return;try{var k=SC[si].k,t=au.a.currentTime;au.f.frequency.linearRampToValueAtTime(k==='sizinti'||k==='dunya'?700:k==='bugun'?420:320,t+1.5);au.o1.frequency.linearRampToValueAtTime(k==='sizinti'||k==='dunya'?49:55,t+1.5)}catch(e){}}
function audioOff(){if(!au)return;try{var a=au.a;au.m.gain.linearRampToValueAtTime(0,a.currentTime+.8);setTimeout(function(){try{a.close()}catch(e){}},900)}catch(e){}au=null}

/* ---------- seslendirme: sounds/*.mp3, sahne başına bir dosya. b: ikinci satırın başladığı an (sn), s: süre, v: ses dengesi. Çalamazsa yazı kendi hızında akar ---------- */
var SES=[{f:'ilk',b:5.4,s:11.31,v:.8},{f:'ikinci',b:5,s:13.24,v:.9},{f:'ucuncu',b:3.95,s:9.48,v:1},{f:'dorduncu',b:4.1,s:11.96,v:.65},{f:'besinci',b:6.85,s:12.2,v:1},{f:'altinci',b:5.3,s:9.95,v:.7}];
var an=null,sesli=false,no=0;
function sesYol(i){return'sounds/'+SES[i].f+'.mp3?v=20261212a'}
function sesCal(i){var ben=++no;sesli=false;try{if(localStorage.getItem('yd-ses')==='0'){an&&an.pause();return}}catch(e){}
 try{if(!an)an=new Audio();var kes=function(){if(ben===no)sesli=false};an.onerror=kes;an.src=sesYol(i);an.volume=SES[i].v;sesli=true;var p=an.play();p&&p.catch(kes);if(SES[i+1]){var y=new Audio();y.preload='auto';y.src=sesYol(i+1)}}catch(e){sesli=false}}
function sesSus(){no++;sesli=false;if(an)an.pause()}
function gorun(){if(!root||!an||!sesli)return;if(document.hidden)an.pause();else if(!done&&!an.ended){var p=an.play();p&&p.catch(function(){sesli=false})}}

/* ---------- arayüz ---------- */
var CSS='#yhk{position:fixed;inset:0;z-index:2147482990;background:#120a1b;color:#fff;font-family:"Mona Sans","Chakra Petch",system-ui,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:manipulation;opacity:0;transition:opacity .8s;cursor:pointer}#yhk.on{opacity:1}'+
'#yhk canvas,#yhk .pl,#yhk .vg{position:absolute;inset:0;width:100%;height:100%}#yhk .pl{object-fit:cover;opacity:0;transition:opacity 1.3s}#yhk .pl.on{opacity:1}#yhk canvas{pointer-events:none;object-fit:cover}'+
'#yhk .vg{background:linear-gradient(#120a1bcc,transparent 24%),linear-gradient(transparent 46%,#1c0f29f2 88%);pointer-events:none}'+
'#yhk .ch{position:absolute;left:max(5vw,20px);top:calc(env(safe-area-inset-top,0px) + 28px);font-weight:800;font-stretch:76%;font-size:clamp(1.1rem,2.6vw,1.6rem);padding-right:90px}'+
'#yhk .tx{position:absolute;left:max(5vw,20px);bottom:calc(env(safe-area-inset-bottom,0px) + 9vh);width:min(88vw,900px);font-weight:700;font-stretch:88%;font-size:clamp(1.2rem,3vw,2.1rem);line-height:1.28;text-shadow:0 2px 14px #000b;min-height:2.6em}#yhk .tx span{opacity:0}'+
'#yhk button{font:800 1.1rem "Mona Sans",sans-serif;font-stretch:80%;border:0;background:none;color:#fff;cursor:pointer}#yhk .sk{position:absolute;right:max(18px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));min-height:44px;padding:0 10px;font-size:1rem}'+
'#yhk .dots{position:absolute;left:0;right:0;bottom:0;display:flex;gap:3px}#yhk .dots i{flex:1;height:4px;background:#fff3}#yhk .dots i.on{background:#ff7eb9}#yhk .hint{position:absolute;right:max(5vw,20px);bottom:calc(env(safe-area-inset-bottom,0px) + 20px);font-size:.9rem;color:#e3d3ec}'+
'#yhk .end{position:absolute;inset:0;display:none;flex-direction:column;align-items:flex-start;justify-content:center;gap:16px;padding:24px max(6vw,24px);background:linear-gradient(95deg,#2a1538f5 15%,#5c2d6488 55%,#93448a22)}#yhk .end.on{display:flex}#yhk .end small{color:#ff9fcb;font-weight:700;font-size:1rem}#yhk .end h1{margin:0;font-weight:900;font-stretch:75%;font-size:clamp(2.8rem,9vw,6.4rem);line-height:.88;max-width:9ch}#yhk .end p{margin:0;max-width:44ch;color:#f0e2f4;font-size:clamp(1rem,2vw,1.15rem);line-height:1.5}'+
'#yhk .end .row{display:flex;flex-direction:column;width:min(100%,360px)}#yhk .end button{min-height:52px;padding:0 18px;text-align:left}#yhk .end button:hover,#yhk .end .go{background:linear-gradient(90deg,#fff 50%,#fff0);color:#2a1838;outline:0}#yhk .end .row:hover .go:not(:hover){background:none;color:#fff}#yhk.bitti .sk,#yhk.bitti .hint,#yhk.bitti .dots{display:none}'+
'@media(max-height:480px){#yhk .end{gap:8px}#yhk .end h1{font-size:2.6rem;max-width:none}#yhk .end button{min-height:44px}}';

function build(){var st=document.getElementById('yhk-css');if(!st){st=document.createElement('style');st.id='yhk-css';st.textContent=CSS;document.head.appendChild(st)}
 root=document.createElement('div');root.id='yhk';root.setAttribute('role','dialog');root.setAttribute('aria-label','Kayıp Kent Esthar hikâyesi');
 root.innerHTML=SC.map(function(q){var g=IMG[q.k];return'<video class="pl" muted playsinline loop preload="none" poster="sahne/'+g[0]+'.webp?v=20261212" data-src="sahne/hk-'+q.k+'.mp4?v=20261212k" style="object-position:'+g[1]+'"></video>'}).join('')+'<canvas width="'+W+'" height="'+H+'"></canvas><div class="vg"></div><div class="ch" id="yhkch"></div><div class="tx" id="yhktx" aria-live="polite"></div><button class="sk" type="button" id="yhksk">Atla</button><div class="dots" id="yhkd">'+SC.map(function(){return'<i></i>'}).join('')+'</div><div class="hint">Dokun: devam</div>'+
  '<div class="end" id="yhke"><small>Diyarın unutulmuş kalbi</small><h1>Kayıp Kent Esthar</h1><p>Haritada işareti yok. Göğe vuran mavi ışığı ara; seviye 12 olduğunda ve yanında bir yol arkadaşın varken kapı sana açılır.</p><div class="row"><button class="go" type="button" id="yhkgo">Maceraya Başla</button><button class="al" type="button" id="yhkrp">Tekrar izle</button></div></div>';
 document.body.appendChild(root);cv=root.querySelector('canvas');x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 root.addEventListener('click',function(e){if(e.target.closest('#yhksk')){finish();return}if(e.target.closest('#yhkgo')){close();return}if(e.target.closest('#yhkrp')){restart();return}if(!done)next()});
 document.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',gorun)}
function key(e){if(!root)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(done)close();else finish()}else if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(done)close();else next()}}
var CH=['I · Işığın Kenti','II · Çekirdek','III · Kızıl Sızıntı','IV · Değişen Dünya','V · Kubbe','VI · Bugün'];
function setScene(i){si=i;li=0;typed=0;tScene=performance.now();tLine=tScene;root.querySelectorAll('.pl').forEach(function(p,k){p.classList.toggle('on',k===i);p.muted=true;if((k===i||k===i+1)&&!p.src){p.preload='auto';p.src=p.dataset.src}if(k===i){try{p.currentTime=0}catch(e){}if(!reduce){var pr=p.play();pr&&pr.catch(function(){})}}else if(k!==i-1)p.pause()});root.querySelector('#yhkch').textContent=CH[i];
 root.querySelectorAll('#yhkd i').forEach(function(d,k){d.classList.toggle('on',k<=i)});audioScene();sesCal(i)}
function next(){var L=SC[si].t[li];if(typed<L.length){typed=L.length;return}
 if(li<SC[si].t.length-1){li++;typed=0;tLine=performance.now();if(sesli&&an.currentTime<SES[si].b)try{an.currentTime=SES[si].b}catch(e){}return}
 if(si<SC.length-1){setScene(si+1);return}finish()}
function finish(){done=true;sesSus();root.classList.add('bitti');root.querySelector('#yhke').classList.add('on');root.querySelector('#yhktx').textContent='';root.querySelector('#yhkch').textContent='';try{localStorage.setItem(KEY,'1')}catch(e){}var g=root.querySelector('#yhkgo');if(g)g.focus()}
function restart(){done=false;cracks();root.classList.remove('bitti');root.querySelector('#yhke').classList.remove('on');setScene(0)}
var lastBeat=0,bit=0;
function frame(){raf=requestAnimationFrame(frame);var n=performance.now(),ts=reduce?2:(n-tScene)/1000;
 x.clearRect(0,0,W,H);try{D[SC[si].k](ts)}catch(e){}
 if(!reduce&&(SC[si].k==='cekirdek'||SC[si].k==='sizinti')){var ph=Math.sin(ts*(SC[si].k==='cekirdek'?3.2:4.4));if(ph>.98&&n-lastBeat>500){lastBeat=n;beat()}}
 if(done)return;
 if(sesli&&n-tScene>4000&&an.currentTime===0)sesSus(),tLine=n;
 var Q=SES[si],sn=sesli?an.currentTime:0;if(sesli&&li===0&&sn>=Q.b){li=1;typed=0;tLine=n}
 var bas=li?Q.b:0,sur=((li?Q.s:Q.b)-bas)*.8;var L=SC[si].t[li],want=sesli?Math.max(0,Math.min(L.length,Math.floor((sn-bas)/sur*L.length))):Math.min(L.length,Math.floor((n-tLine)/32));if(reduce)want=L.length;if(want>typed)typed=want;
 var tx=root.querySelector('#yhktx'),sh=L.slice(0,typed),rest=L.slice(typed);tx.innerHTML=esc(sh)+'<span>'+esc(rest)+'</span>';
 if(sesli){if(an.ended){if(!bit)bit=n;if(n-bit>900){bit=0;typed=L.length;next()}}else bit=0}else if(typed>=L.length&&n-tLine>L.length*32+2600){next()}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function play(opt){opt=opt||{};if(root)return;onEnd=opt.onEnd||null;cracks();build();done=false;audioOn();setScene(0);requestAnimationFrame(function(){root.classList.add('on')});frame()}
function close(){if(!root)return;cancelAnimationFrame(raf);audioOff();sesSus();document.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',gorun);var r=root;root=null;r.querySelectorAll('video').forEach(function(p){p.pause()});r.classList.remove('on');setTimeout(function(){r.remove()},800);try{localStorage.setItem(KEY,'1')}catch(e){}if(onEnd)try{onEnd()}catch(e){}}
function seen(){try{return localStorage.getItem(KEY)==='1'}catch(e){return true}}
window.YHK={play:play,close:close,seen:seen,auto:function(){if(!seen())play()}};
})();
