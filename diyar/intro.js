/* Yaxest Diyarı · açılış filmi: logo sahnesi (logoyaxest.png), haritada uçan kamera filmi (sahne/intro.mp4), sonra ana başlık. Bitince giriş/karakter ekranı açılır. */
(function(){
if(window.__yin)return;window.__yin=1;
/* film: sahne/intro.mp4 oyunun içinde uçan kamerayla çekildi; [saniye, bölge adı] */
var V='?v=20261212u',YOL='sahne/',T0=4.25,SON=57,PL=[[1.3,'Yaxest Diyarı'],[7,'Kasaba'],[13.5,'Kadim Orman'],[19.5,'Kuzey Yolu'],[25,'Esthar’ın Kapısı'],[31,'Buz Toprakları'],[36,'Büyük Çöl'],[41,'Karanlık Bataklık'],[46,'Lav Diyarı'],[51,'Zindanlar']];var st=document.createElement('style');st.textContent=
'#yin{position:fixed;inset:0;z-index:2147483000;background:#120a1b;color:#fff;font-family:"Mona Sans","Chakra Petch",system-ui,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}'+
'#yin .pl,#yin .fx{position:absolute;inset:0;width:100%;height:100%}#yin .pl{object-fit:cover;opacity:0;transition:opacity .7s;will-change:transform}#yin .pl.on{opacity:1}'+
'#yin .go1{position:absolute;inset:0;background:linear-gradient(95deg,#2a1538f5 12%,#5c2d6499 46%,#93448a22 80%),linear-gradient(transparent 60%,#1f1230cc);opacity:0;transition:opacity 1.2s}#yin.son .go1{opacity:1}'+
'#yin .go0{position:absolute;inset:0;background:linear-gradient(transparent 60%,#120a1bb0);pointer-events:none}'+
'#yin #kapi{position:absolute;inset:0;width:100%;height:100%;z-index:3;border:0;background:linear-gradient(#120a1b55,#120a1be6);color:#fff;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding:0 24px 14vh;font:800 clamp(1.3rem,3vw,2.2rem)/1.1 "Mona Sans",sans-serif;font-stretch:80%}#yin #kapi span{animation:ykp 1.6s ease-in-out infinite alternate}@keyframes ykp{to{opacity:.35}}#yin #skip{z-index:4}'+
'#yin .sk{position:absolute;inset:0;background:#030303;overflow:hidden;z-index:2;display:none}#yin.kart .sk{display:block}#yin .sk img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:ysk 4s cubic-bezier(.08,.8,.15,1) both}#yin .sk u{position:absolute;inset:0;background:#ffb400;animation:ysf .55s ease-out both}@keyframes ysk{0%{transform:scale(1.5) rotate(-2deg)}12%{transform:scale(1.02)}100%{transform:scale(1.07)}}@keyframes ysf{0%{opacity:1}100%{opacity:0}}@media(max-aspect-ratio:1/1){#yin .sk img{inset:auto;left:50%;top:50%;width:205vw;height:auto;margin:-57.7vw 0 0 -102.5vw;-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)}}'+
'#yin .lg{position:absolute;inset:0;width:100%;height:100%;z-index:2}#yin.son .lg{display:none}'+
'#yin .ya{position:absolute;left:max(5vw,20px);bottom:max(8vh,28px);font-size:clamp(2rem,6.4vw,5rem);font-weight:800;font-stretch:75%;line-height:1.02;text-shadow:0 2px 20px #000a;opacity:0}#yin.film .ya{animation:yiny 4.4s both}'+
'#yin .bs{position:absolute;left:max(6vw,24px);top:50%;transform:translateY(-50%);width:min(88vw,620px);visibility:hidden}#yin.son .bs{visibility:visible}#yin .bs>*{opacity:0}#yin.son .bs>*{animation:yinu .8s cubic-bezier(.1,.7,.2,1) both}#yin.son .bs>*:nth-child(2){animation-delay:.12s}#yin.son .bs>*:nth-child(3){animation-delay:.24s}'+
'#yin h2{margin:0;font-size:clamp(3.2rem,11vw,8rem);font-weight:900;font-stretch:75%;line-height:.86;letter-spacing:-.01em}#yin .bs p{margin:20px 0 26px;max-width:36ch;font-size:clamp(1rem,2.2vw,1.25rem);line-height:1.45;color:#f0e2f4}'+
'#yin button{font:800 1.15rem "Mona Sans",sans-serif;font-stretch:80%;border:0;cursor:pointer;color:#fff;background:none;text-align:left}#yin .mn button{display:block;width:min(100%,360px);min-height:52px;padding:0 18px}#yin .mn button:hover,#yin .mn button:focus-visible,#yin .mn #go{background:linear-gradient(90deg,#fff 50%,#fff0);color:#2a1838;outline:0}#yin .mn:hover #go:not(:hover){background:none;color:#fff}'+
'#yin #skip{position:absolute;top:max(14px,env(safe-area-inset-top,0px));right:max(18px,env(safe-area-inset-right,0px));min-height:44px;padding:0 10px;font-size:1rem;z-index:3;text-shadow:0 1px 6px #000}#yin.son #skip{display:none}'+
'@keyframes yinl{from{opacity:0;letter-spacing:.35em;filter:blur(8px)}to{opacity:1;letter-spacing:.02em;filter:none}}@keyframes yinc{from{transform:scaleX(0)}}@keyframes yino{from{opacity:0}}@keyframes yiny{0%{opacity:0;transform:translateX(-24px)}16%,82%{opacity:1;transform:none}100%{opacity:0}}@keyframes yinu{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}'+
'@media(max-height:480px){#yin h2{font-size:3.4rem}#yin .bs p{margin:8px 0 10px;font-size:.92rem}#yin .mn button{min-height:44px}}@media(max-width:620px){#yin .bs{top:auto;bottom:7vh;transform:none}#yin .go1{background:linear-gradient(transparent 12%,#4d2a5ab0 48%,#1f1230fa 78%)}}@media(prefers-reduced-motion:reduce){#yin *{animation-duration:.01s!important;transition-duration:.01s!important}}';
(document.head||document.documentElement).appendChild(st);
var root=document.createElement('div');root.id='yin';
root.innerHTML='<img class="pl on" alt="" src="'+YOL+'kasaba2.webp'+V+'"><video class="pl" muted playsinline preload="auto" src="'+YOL+'intro.mp4'+V+'"></video><div class="go0"></div><div class="go1"></div><div class="ya"></div><div class="sk"><img alt="Diyar’a Hoşgeldin!" src="'+YOL+'son-kart.webp'+V+'"><u></u></div><canvas class="lg"></canvas><div class="bs"><h2>YAXEST<br>DİYARI</h2><p>Sınıfını seç, kılıcını döv, surların dışına çık. Kayıp kent Esthar hâlâ bir yerlerde.</p><div class="mn"><button type="button" id="go">Maceraya Başla</button><button type="button" id="hk">Esthar’ın Hikâyesi</button><button type="button" id="rp">Filmi tekrar izle</button></div></div><button type="button" id="skip">Atla</button>';
/* ---------- stüdyo açılışı: logonun parçaları çarparak birleşir, ekran turuncuya döner, kamera logodaki "o"nun deliğinden geçip haritaya düşer ---------- */
function Logo(cv){
 var x=cv.getContext('2d'),W,H,S,D,im1=new Image(),im2=new Image(),son=-1,ctx=null,ana=null,bitti=false;
 im1.src=YOL+'logo-yaxest.webp'+V;im2.src=YOL+'logo-games.webp'+V;
 function rs(){D=Math.min(devicePixelRatio||1,1.75);W=cv.width=Math.round(innerWidth*D);H=cv.height=Math.round(innerHeight*D);S=Math.min(W/1180,H/820)}addEventListener('resize',rs);rs();
 var TR='#ffb400',AK='#f1f1f1',KA='#050505';
 function yol(p){x.beginPath();p(x)}
 var Yy=function(c){c.moveTo(485,227);c.lineTo(615,227);c.lineTo(707,318);c.lineTo(799,227);c.lineTo(909,227);c.lineTo(712,415);c.quadraticCurveTo(684,449,657,502);c.lineTo(657,393);c.closePath()},
  Tt=function(c){c.moveTo(938,227);c.lineTo(1051,227);c.lineTo(946,323);c.lineTo(841,323);c.closePath()},
  Dl=function(c){c.moveTo(849,406);c.lineTo(783,460);c.lineTo(875,460);c.lineTo(930,406);c.closePath()},
  Oo=function(c){c.moveTo(818,347);c.lineTo(1051,347);c.lineTo(876,529);c.lineTo(674,529);c.quadraticCurveTo(694,479,729,429);c.closePath();Dl(c)};
 function cl(v){return v<0?0:v>1?1:v}function cik(v){v=cl(v);return 1-Math.pow(2,-11*v)}function yum(v){v=cl(v);return v*v*(3-2*v)}function rn(n){var s=Math.sin(n*91.7)*43758.5;return s-Math.floor(s)}
 /* bir parça: dx,dy yönünden gelir, arkasında hız izi bırakır */
 function parca(p,renk,t,t0,dx,dy){var u=(t-t0)/.34;if(u<0)return;var k=1-cik(u);x.fillStyle=renk;if(k>.004)for(var i=7;i>0;i--){x.globalAlpha=.1;x.save();x.translate(dx*k*(1+i*.09),dy*k*(1+i*.09));yol(p);x.fill('evenodd');x.restore()}x.globalAlpha=1;x.save();x.translate(dx*k,dy*k);yol(p);x.fill('evenodd');x.restore()}
 function kivilcim(t,t0,px,py,renk,n,g){var u=t-t0;if(u<0||u>.85)return;x.strokeStyle=renk;x.lineCap='round';for(var i=0;i<n;i++){var a=rn(i+t0*7)*6.283,v=(250+rn(i+3)*1150)*g,q=1-Math.pow(1-u/.85,2.4),r=q*v*.5,l=Math.max(0,(1-u/.85))*v*.11,X=px+Math.cos(a)*r,Y=py+Math.sin(a)*r+u*u*240;x.globalAlpha=1-u/.85;x.lineWidth=1.5+rn(i+9)*4;x.beginPath();x.moveTo(X,Y);x.lineTo(X-Math.cos(a)*l,Y-Math.sin(a)*l);x.stroke()}x.globalAlpha=1}
 function boya(p,renk){x.fillStyle=renk;yol(p);x.fill('evenodd')}
 var V1=.55,V2=1.0,V3=1.5,V4=2.5,V5=4.3,BT=5.5;
 function ciz(t){
  if(bitti)return;if(t>=BT){bitti=true;x.clearRect(0,0,W,H);cv.style.display='none';return}
  [[V1,vur],[V2,vur],[V3,kursun],[V4,kapanis],[V5-.15,gecis]].forEach(function(q,i){if(t>=q[0]&&son<i){son=i;q[1]()}});
  var tur=t>=V3+.06&&t<V4,bg=tur?TR:KA,sars=0;[V1,V2,V3,V4].forEach(function(q,i){if(t>q)sars+=Math.exp(-(t-q)*9)*(i>1?34:20)});
  var sx=Math.sin(t*97)*sars,sy=Math.cos(t*83)*sars,mx=768,my=505,z=1,r=0;
  if(t<V3){my=378;z=1.5+t*.07}else if(tur){my=378;var a=(t-V3)/(V4-V3);z=1.95-.28*cik(a*2)+a*.12;r=-.05*(1-cik(a*1.6))}else{z=1.1-.1*cik((t-V4)*1.6)+(t-V4)*.02}
  if(t>=V5){var u=cl((t-V5)/(BT-V5-.1)),g=yum(u*1.9);mx=768+(856-768)*g;my=505+(433-505)*g;z*=Math.exp(Math.pow(u,1.7)*4.4);r=.22*yum(u)}
  if(W<H&&t<V4)z*=.92;
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.translate(W/2+sx*D,H/2+sy*D);x.rotate(r);x.scale(S*z,S*z);x.translate(-mx,-my);
  if(tur){/* logonun eğimiyle kayan şeritler */x.fillStyle='#ff9c00';for(var i=0;i<9;i++){var bx=-700+i*370+((t-V3)*(300+i%3*260))%370,w=40+rn(i+2)*150;x.beginPath();x.moveTo(bx+1100,-300);x.lineTo(bx+1100+w,-300);x.lineTo(bx+w-300,1100);x.lineTo(bx-300,1100);x.fill()}}
  if(t<V3){var is=t/.6;if(is<1.3){var gx=-500+is*2500,gr=x.createLinearGradient(gx-260,0,gx+260,0);gr.addColorStop(0,'rgba(255,180,0,0)');gr.addColorStop(.5,'rgba(255,220,140,.55)');gr.addColorStop(1,'rgba(255,180,0,0)');x.fillStyle=gr;x.fillRect(gx-260,376,520,3)}
   parca(Yy,AK,t,V1-.12,-1500,-1290);parca(Oo,AK,t,V2-.12,1500,1330);
   if(t>V3-.16){var k=(t-V3+.16)/.16,o=(1-k)*2100;x.fillStyle=TR;x.save();x.translate(o,-o*.914);yol(Tt);x.fill();x.restore();x.globalAlpha=.6;x.beginPath();x.moveTo(1051+o,227-o*.914);x.lineTo(2600+o,-1190-o*.914);x.lineTo(2540+o,-1190-o*.914);x.lineTo(960+o,310-o*.914);x.fill();x.globalAlpha=1}
   kivilcim(t,V1,690,330,'#fff',46,1);kivilcim(t,V2,740,450,'#fff',60,1.1)}
  else if(tur){boya(Yy,KA);boya(Oo,KA);boya(Tt,'#fff');kivilcim(t,V3,946,275,KA,90,1.6)}
  else{boya(Yy,AK);boya(Oo,AK);boya(Tt,TR);
   var y1=cik((t-V4-.05)*2.2),y2=yum((t-V4-.35)*2.4);
   if(im1.width){x.save();x.beginPath();x.moveTo(250,560);x.lineTo(250+1080*y1+60,560);x.lineTo(250+1080*y1-70,730);x.lineTo(250,730);x.clip();x.drawImage(im1,270-(1-y1)*140,580);x.restore()}
   if(im2.width&&y2>0){x.globalAlpha=y2;var ge=1000*(1.25-.25*y2);x.drawImage(im2,770-ge/2,732,ge,60);x.globalAlpha=1}
   var pr=(t-V4-.75)/.55;if(pr>0&&pr<1){x.globalCompositeOperation='source-atop';x.globalCompositeOperation='lighter';var qx=200+pr*1300,q=x.createLinearGradient(qx-70,0,qx+70,0);q.addColorStop(0,'rgba(255,200,80,0)');q.addColorStop(.5,'rgba(255,200,80,.3)');q.addColorStop(1,'rgba(255,200,80,0)');x.fillStyle=q;x.save();x.transform(1,0,-.9,1,480,0);x.fillRect(qx-70,200,140,620);x.restore();x.globalCompositeOperation='source-over'}
   kivilcim(t,V4,768,505,TR,70,1.8);
   if(t>=V5){x.globalCompositeOperation='destination-out';x.globalAlpha=cl((t-V5)*5);boya(Dl,'#000');x.globalAlpha=cl((t-BT+.3)/.25);x.setTransform(1,0,0,1,0,0);x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=1}}
  /* darbe parlaması */
  [[V1,.25,'#fff'],[V2,.3,'#fff'],[V3,1,'#fff'],[V4,.8,'#fff']].forEach(function(q){var u=(t-q[0])/.16;if(u>=0&&u<1){x.setTransform(1,0,0,1,0,0);x.globalAlpha=q[1]*(1-u);x.fillStyle=q[2];x.fillRect(0,0,W,H);x.globalAlpha=1}});
 }
 /* ---------- ses: tarayıcı izin verirse çalar, oyunun ses ayarına uyar ---------- */
 function ac(){try{if(localStorage.getItem('yd-ses')==='0')return}catch(e){}try{if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();ana=ctx.createDynamicsCompressor();var g=ctx.createGain();g.gain.value=.8;ana.connect(g);g.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(function(){})}catch(e){}}
 function var_(){return ctx&&ctx.state==='running'}
 function zarf(v,s){var g=ctx.createGain(),n=ctx.currentTime;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+s);g.connect(ana);return g}
 function ton(tip,f0,f1,s,v,lp){var o=ctx.createOscillator(),n=ctx.currentTime,g=zarf(v,s);o.type=tip;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+s);if(lp){var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(lp,n);f.frequency.exponentialRampToValueAtTime(90,n+s);o.connect(f);f.connect(g)}else o.connect(g);o.start();o.stop(n+s)}
 function gur(s,v,tip,f0,f1){var n=ctx.currentTime,b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*s),ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;var k=ctx.createBufferSource(),f=ctx.createBiquadFilter();k.buffer=b;f.type=tip;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+s);k.connect(f);f.connect(zarf(v,s));k.start()}
 function vur(){if(!var_())return;ton('sine',150,32,.5,1);gur(.16,.7,'lowpass',2600,200)}
 function kursun(){if(!var_())return;gur(.5,1,'lowpass',9000,120);gur(.06,.9,'highpass',3000,5000);ton('sine',190,26,.9,1.1)}
 function kapanis(){if(!var_())return;[55,55.6,82.4,110.4].forEach(function(f){ton('sawtooth',f,f*.985,2.1,.22,1700)});ton('sine',110,27,1.2,1);gur(.25,.6,'lowpass',4000,150)}
 function gecis(){if(!var_())return;var n=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();gur(1.4,.5,'bandpass',300,5000);o.type='sawtooth';o.frequency.setValueAtTime(40,n);o.frequency.exponentialRampToValueAtTime(220,n+1.1);g.gain.setValueAtTime(.001,n);g.gain.exponentialRampToValueAtTime(.16,n+1);g.gain.exponentialRampToValueAtTime(.001,n+1.35);o.connect(g);g.connect(ana);o.start();o.stop(n+1.4)}
 ac();root.addEventListener('pointerdown',ac);
 return{ciz:ciz,bas:function(){son=-1;bitti=false;cv.style.display='';ac()},sus:function(){try{ctx&&ctx.close()}catch(e){}ctx=null},hazir:function(f){var n=0,t=setTimeout(bit,1500),ok=false;function bit(){if(ok)return;ok=true;clearTimeout(t);f()}function y(){if(++n===2)bit()}[im1,im2].forEach(function(m){if(m.complete)y();else m.onload=m.onerror=y})}};
}
function $(q){return root.querySelector(q)}
function run(){
 var logo=Logo($('.lg')),vd=$('video'),ya=$('.ya'),raf=0,now=-1,bitti=false,t0=0,bas=false;vd.muted=true;
 /* müzik: sounds/intro.mp3 logoyla birlikte başlar; tarayıcı dokunmadan ses çalmıyorsa önce "Başlamak için dokun" ekranı çıkar */
 var mz=new Audio(),mzT=0,kapi=null,MS=.75;mz.preload='auto';mz.src='sounds/intro.mp3?v=20261212a';
 function sesVar(){try{return localStorage.getItem('yd-ses')!=='0'}catch(e){return true}}
 function muzCal(){clearInterval(mzT);if(!sesVar()){mz.pause();return}try{mz.currentTime=0}catch(e){}mz.volume=MS;var p=mz.play();return p}
 function muzKis(h,sn,kes){clearInterval(mzT);var b=mz.volume,t=performance.now();mzT=setInterval(function(){var u=Math.min(1,(performance.now()-t)/(sn*1000));mz.volume=Math.max(0,b+(h-b)*u);if(u>=1){clearInterval(mzT);if(kes)mz.pause()}},40)}
 function gor(){if(!root.isConnected||kapi)return;if(document.hidden)mz.pause();else if(mz.currentTime>0&&!mz.ended&&sesVar()){var p=mz.play();p&&p.catch(function(){})}}
 document.addEventListener('visibilitychange',gor);
 function kapiAc(){if(kapi||bitti||t0)return;kapi=document.createElement('button');kapi.type='button';kapi.id='kapi';kapi.innerHTML='<span>'+(matchMedia('(pointer:coarse)').matches?'Başlamak için dokun':'Başlamak için bir tuşa bas')+'</span>';kapi.onclick=kapiGec;root.insertBefore(kapi,$('#skip'));addEventListener('keydown',kapiGec,true)}
 function kapiKapa(){if(!kapi)return;removeEventListener('keydown',kapiGec,true);kapi.remove();kapi=null}
 function kapiGec(e){if(e&&e.type==='keydown'){if(/^(F\d+|Control|Alt|Meta|Shift|Tab)$/.test(e.key))return;e.preventDefault();e.stopImmediatePropagation()}kapiKapa();start()}
 function ac1(){if(!sesVar()){start();return}var b=false,p;function git(){if(!b&&!t0&&!bitti){b=true;start()}}try{mz.volume=0;p=mz.play()}catch(e){git();return}if(!p){git();return}p.then(git,function(e){if(e&&e.name==='NotAllowedError'){b=true;kapiAc()}else git()});setTimeout(git,2500)}
 var krt=0,bekT=0;function kartAc(){if(bitti||krt)return;vd.pause();root.classList.remove('film');root.classList.add('kart');krt=setTimeout(son,3600)}
 function son(){if(bitti)return;bitti=true;clearTimeout(krt);krt=0;root.classList.remove('kart');kapiKapa();muzKis(.3,1.5);root.classList.remove('film');root.classList.add('son');logo.ciz(99)}
 function atla(){if(bitti)return;if(krt){son();return}try{if(vd.readyState>0&&vd.currentTime<SON){vd.currentTime=SON;vd.play().catch(function(){});vd.classList.add('on')}}catch(e){}son()}
 function kare(){raf=requestAnimationFrame(kare);var t=(performance.now()-t0)/1000;
  if(!bas&&t>=T0-.03&&vd.readyState<3&&!vd.error&&bekT<360){bekT++;t0=performance.now()-(T0-.05)*1000;t=T0-.05}logo.ciz(t);if(!bas&&t>=T0){bas=true;root.classList.add('film');var p=vd.play();p&&p.then(function(){vd.classList.add('on')}).catch(function(){son()})}
  if(bitti||!bas)return;if(vd.error||t>T0+6&&vd.currentTime<.05){son();return}/* film açılamazsa beklemeden menü */
  var c=vd.currentTime,k=-1;for(var i=0;i<PL.length;i++)if(c>=PL[i][0]+.3)k=i;
  if(k!==now&&k>=0){now=k;ya.textContent=PL[k][1];ya.style.animation='none';void ya.offsetWidth;ya.style.animation=''}
  if(c>=SON||vd.ended)kartAc()}
 function start(){cancelAnimationFrame(raf);bitti=bas=false;now=-1;clearTimeout(krt);krt=bekT=0;root.classList.remove('son','film','kart');vd.classList.remove('on');try{vd.pause();vd.currentTime=0}catch(e){}t0=performance.now();logo.bas();var mp=muzCal();mp&&mp.catch(function(){});kare()}
 function leave(story){logo.sus();muzKis(0,.8,true);document.removeEventListener('visibilitychange',gor);removeEventListener('keydown',tus,true);root.style.transition='opacity .8s';root.style.opacity=0;setTimeout(function(){cancelAnimationFrame(raf);vd.pause();vd.removeAttribute('src');vd.load();root.remove()},850);setTimeout(function(){try{if(window.YHK){if(story)YHK.play();else YHK.auto()}}catch(e){}},380)}
 function tus(e){if(!root.isConnected)return;if(!bitti&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();e.stopPropagation();atla()}}
 addEventListener('keydown',tus,true);
 $('#skip').onclick=atla;$('#rp').onclick=start;$('#go').onclick=function(){leave(false)};$('#hk').onclick=function(){leave(true)};
 var az=false;try{az=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}if(az)son();else logo.hazir(ac1);
}
function mount(){document.body.appendChild(root);run()}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
})();
