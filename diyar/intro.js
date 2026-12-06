/* Yaxest Diyarı: her girişte oynayan giriş animasyonu (Yaxest Studio logosu + Diyar'a Hoş Geldin). Bitince oyunun ana ekranı açılır. */
(function(){
if(window.__yin)return;window.__yin=1;
var st=document.createElement('style');st.textContent="\n#yin{position:fixed;inset:0;z-index:2147483000;--bg:#0a0818;--fg:#fff4d6;--gold:#ffd23f;--ink:#14102b}\n\n#yin{background:#07050f;color:var(--fg);font-family:'Chakra Petch',system-ui,sans-serif;overflow:hidden}\n#yin #st{position:fixed;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated}\n#yin .ov{position:fixed;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center;pointer-events:none;padding-inline:max(16px,env(safe-area-inset-left,0px))}\n#yin #t1{top:42%;opacity:0}\n#yin #t1 h1{font:800 clamp(1.6rem,7vw,3.6rem)/1.1 Cinzel,serif;letter-spacing:.28em;margin:0;color:var(--fg);text-shadow:0 0 24px rgba(255,210,63,.55)}\n#yin #t1 p{margin:.8rem 0 0;font-size:clamp(.7rem,2.4vw,1rem);letter-spacing:.5em;color:#b9b2e6}\n#yin #t2{top:30%;opacity:0}\n#yin #t2 small{font-size:clamp(.7rem,2.6vw,1rem);letter-spacing:.4em;color:#ffd9a0;display:block;margin-bottom:.6rem}\n#yin #t2 h2{font:800 clamp(1.7rem,8vw,4rem)/1.1 Cinzel,serif;margin:0;color:#fff;text-shadow:0 3px 0 #7a3a10,0 0 30px rgba(255,170,60,.7)}\n#yin #t2 h2 span{display:inline-block;opacity:0;transform:translateY(14px)}\n#yin #t2 em{display:block;margin-top:1rem;font-style:normal;font-size:clamp(.8rem,2.8vw,1.1rem);color:#ffe9bf;min-height:1.4em}\n#yin #btns{bottom:max(28px,env(safe-area-inset-bottom,0px));pointer-events:auto;opacity:0;transition:opacity .8s;flex-direction:row;justify-content:center;gap:12px;flex-wrap:wrap}\n#yin #btns.on{opacity:1}\n#yin button{font:700 1rem 'Chakra Petch',sans-serif;border:0;border-radius:999px;padding:.85rem 1.6rem;cursor:pointer}\n#yin #go{background:linear-gradient(#ffd23f,#e0a020);color:#3a2408;box-shadow:0 4px 0 #8a5a10,0 0 26px rgba(255,200,70,.55)}\n#yin #go:hover{filter:brightness(1.08)}\n#yin #rp{background:rgba(255,255,255,.12);color:var(--fg)}\n#yin #skip{position:fixed;top:max(14px,env(safe-area-inset-top,0px));right:max(16px,env(safe-area-inset-right,0px));background:rgba(255,255,255,.1);color:#cfc9f5;font-size:.8rem;padding:.5rem .9rem}\n#yin #bar{position:fixed;left:0;bottom:0;height:3px;background:var(--gold);width:0;box-shadow:0 0 10px var(--gold)}\n";(document.head||document.documentElement).appendChild(st);
var root=document.createElement('div');root.id='yin';root.innerHTML="<canvas id=\"st\"></canvas><div class=\"ov\" id=\"t1\"><h1>YAXEST STUDIO</h1><p>PRESENTS</p></div><div class=\"ov\" id=\"t2\"><small>YAXEST STUDIO SUNAR</small><h2 id=\"ttl\"></h2><em id=\"sub\"></em></div><div class=\"ov\" id=\"btns\"><button id=\"go\">\u2694 Maceraya Ba\u015fla</button><button id=\"rp\">\u21bb Tekrar izle</button><button id=\"hk\">\ud83d\udcdc Esthar\u2019\u0131n Hik\u00e2yesi</button></div><button id=\"skip\">Atla \u203a</button><div id=\"bar\"></div>";
function mount(){document.body.appendChild(root);run()}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
function $$(i){return root.querySelector('#'+i)}
function run(){

var cv=$$('st'),c=cv.getContext('2d'),W,H,PX=4,rng=function(s){return function(){s=(s*16807)%2147483647;return(s-1)/2147483646}};
var T1=$$('t1'),T2=$$('t2'),BT=$$('btns'),bar=$$('bar'),sub=$$('sub');
var TITLE="DİYAR'A HOŞ GELDİN",SUBS=["Kadim ormanlar, unutulmuş mağaralar ve sınırsız maceralar seni bekliyor…","Bir kamp ateşi, bir kılıç ve büyük bir harita."];
var spans=[],ttl=$$('ttl');
TITLE.split('').forEach(function(ch){var s=document.createElement('span');s.innerHTML=ch===' '?'&nbsp;':ch;ttl.appendChild(s);spans.push(s)});
var t0=0,raf=0,done=false,TOT=13.5;
function rs(){var d=Math.min(devicePixelRatio||1,2);W=Math.ceil(innerWidth/PX);H=Math.ceil(innerHeight/PX);cv.width=W;cv.height=H}
addEventListener('resize',rs);rs();
/* parçacıklar: logo harfleri */
var parts=[],R=rng(7),LY=0;
function buildParts(){parts=[];var o=document.createElement('canvas'),x=o.getContext('2d');o.width=W;o.height=H;var h1=T1.querySelector('h1'),rc=h1.getBoundingClientRect(),cs=getComputedStyle(h1),fs=parseFloat(cs.fontSize)/PX;x.fillStyle='#fff';x.font='800 '+fs+'px Cinzel,serif';if('letterSpacing' in x)x.letterSpacing=(parseFloat(cs.letterSpacing)/PX)+'px';x.textAlign='center';x.textBaseline='middle';LY=(rc.top+rc.height/2)/PX;x.fillText('YAXEST STUDIO',(rc.left+rc.width/2+parseFloat(cs.letterSpacing)/2)/PX,LY);
 var d=x.getImageData(0,0,W,H).data;for(var y=0;y<H;y+=1)for(var xx=0;xx<W;xx+=1){if(d[(y*W+xx)*4+3]>140&&(xx+y)%2===0){var a=R()*6.28,r=Math.max(W,H)*(.4+R()*.5);parts.push({x:W/2+Math.cos(a)*r,y:H/2+Math.sin(a)*r,tx:xx,ty:y,d:R()*.9})}}}
/* sahne verisi */
var stars=[],tr=[],ff=[],R2=rng(11);
for(var i=0;i<90;i++)stars.push({x:R2(),y:R2()*.55,p:R2()*6});
for(i=0;i<14;i++)ff.push({x:R2(),y:.55+R2()*.3,p:R2()*6,s:.5+R2()});
function ridge(seed,amp,base,fr){var r=rng(seed),k=[];for(var i=0;i<12;i++)k.push(r());return function(x){var p=(x*fr)%11,i=Math.floor(p),f=p-i,a=k[i],b=k[i+1]||k[0];f=f*f*(3-2*f);return base+(a+(b-a)*f)*amp}}
var m1=ridge(3,.14,.44,2.2),m2=ridge(5,.12,.54,3),m3=ridge(9,.08,.64,4);
function lerp(a,b,t){return a+(b-a)*t}function cl(v){return Math.max(0,Math.min(1,v))}function ease(t){t=cl(t);return t*t*(3-2*t)}
function mix(a,b,t){return[Math.round(lerp(a[0],b[0],t)),Math.round(lerp(a[1],b[1],t)),Math.round(lerp(a[2],b[2],t))]}
function rgb(a,al){return'rgba('+a[0]+','+a[1]+','+a[2]+','+(al==null?1:al)+')'}
function logoPhase(t){ /* 0-4.2 */
 c.fillStyle='#07050f';c.fillRect(0,0,W,H);
 var g=c.createRadialGradient(W/2,H*.44,0,W/2,H*.44,W*.5);g.addColorStop(0,'rgba(80,60,150,'+.35*ease(t/2)+')');g.addColorStop(1,'rgba(7,5,15,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 var k=cl(t/2.4);
 for(var i=0;i<parts.length;i++){var p=parts[i],e=ease((k-p.d*.35)/.65);var x=lerp(p.x,p.tx,e),y=lerp(p.y,p.ty,e);c.fillStyle=e>.98?'#fff4d6':'rgba(255,210,63,'+(.3+e*.7)+')';c.fillRect(x|0,y|0,1,1)}
 /* altın çizgi */
 var lw=ease((t-2.2)/1)*W*.34;c.fillStyle='#ffd23f';c.fillRect(W/2-lw/2,LY+Math.max(8,W/22),lw,1);
 /* süpürme parıltı */
 var sw=(t-2.4)/1.2;if(sw>0&&sw<1){var sx=lerp(W*.2,W*.8,sw);var gg=c.createLinearGradient(sx-14,0,sx+14,0);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(.5,'rgba(255,255,255,.35)');gg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gg;c.fillRect(sx-14,LY-W/22,28,W/11)}
 T1.style.opacity=ease((t-2.4)/.8)*(1-ease((t-3.7)/.5));
}
function scene(t){ /* t: 0..9 sahne zamanı */
 var dawn=ease(t/6.5);
 var skyT=mix([14,10,38],[255,154,92],dawn),skyB=mix([36,24,78],[255,212,140],dawn),mid=mix([24,16,60],[250,120,110],dawn);
 var g=c.createLinearGradient(0,0,0,H*.7);g.addColorStop(0,rgb(skyT));g.addColorStop(.55,rgb(mid));g.addColorStop(1,rgb(skyB));c.fillStyle=g;c.fillRect(0,0,W,H);
 var sa=1-dawn;for(var i=0;i<stars.length;i++){var s=stars[i];c.fillStyle='rgba(255,255,255,'+sa*(.5+.5*Math.sin(t*2+s.p))+')';c.fillRect(s.x*W|0,s.y*H|0,1,1)}
 /* güneş */
 var sx=W*.62,sy=lerp(H*.78,H*.4,ease(t/7)),sr=Math.max(10,W*.055);var sg=c.createRadialGradient(sx,sy,0,sx,sy,sr*4);sg.addColorStop(0,'rgba(255,240,180,'+(.55*dawn+.1)+')');sg.addColorStop(1,'rgba(255,200,100,0)');c.fillStyle=sg;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,246,200,'+(.4+dawn*.6)+')';c.beginPath();c.arc(sx,sy,sr,0,6.3);c.fill();
 /* bulutlar */
 c.fillStyle='rgba(255,255,255,'+(.08+dawn*.18)+')';for(i=0;i<5;i++){var cx=((i*W*.27+t*(2+i))%(W+60))-30,cy=H*(.12+i*.07);c.fillRect(cx|0,cy|0,26+i*6,3);c.fillRect((cx+6)|0,(cy-2)|0,16+i*4,2)}
 var drift=t*3;
 function layer(fn,col,off,sp){c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(var x=0;x<=W;x+=2){var y=fn(((x+drift*sp+off)/W)%1)*H;c.lineTo(x,y)}c.lineTo(W,H);c.fill()}
 layer(m1,rgb(mix([24,18,52],[150,86,110],dawn)),0,.25);
 layer(m2,rgb(mix([18,14,42],[104,62,92],dawn)),W*.3,.5);
 /* kasaba silueti */
 var by=H*.66,cx0=W*.28;c.fillStyle=rgb(mix([12,10,30],[60,36,64],dawn));
 var hs=[[0,10,14],[16,16,20],[36,8,12],[48,22,30],[74,12,16],[90,18,22]];
 hs.forEach(function(h){var x=cx0+h[0]*(W/220),w=h[1]*(W/220),hh=h[2]*(H/160);c.fillRect(x|0,(by-hh)|0,w|0,hh|0);c.beginPath();c.moveTo(x-1,by-hh);c.lineTo(x+w/2,by-hh-w*.45);c.lineTo(x+w+1,by-hh);c.fill();
  var lit=cl((t-1.5)/2)*(1-dawn*.6);c.fillStyle='rgba(255,200,90,'+lit+')';c.fillRect((x+w*.3)|0,(by-hh*.6)|0,2,2);c.fillStyle=rgb(mix([12,10,30],[60,36,64],dawn))});
 /* kule */
 c.fillRect((cx0+W*.17)|0,(by-H*.17)|0,(W*.025)|0,(H*.17)|0);c.beginPath();c.moveTo(cx0+W*.165,by-H*.17);c.lineTo(cx0+W*.1825,by-H*.23);c.lineTo(cx0+W*.205,by-H*.17);c.fill();
 layer(m3,rgb(mix([10,8,26],[56,40,60],dawn)),W*.1,.9);
 /* ön plan çimen + ağaçlar */
 var gy=H*.78;var gr=c.createLinearGradient(0,gy,0,H);gr.addColorStop(0,rgb(mix([14,28,34],[60,120,70],dawn)));gr.addColorStop(1,rgb(mix([8,16,22],[30,70,50],dawn)));c.fillStyle=gr;c.fillRect(0,gy,W,H-gy);
 for(i=0;i<9;i++){var x=((i*W/7.3+30-t*7)%(W+40)+W+40)%(W+40)-20,s=1+(i%3)*.5,hh=H*.14*s;c.fillStyle=rgb(mix([6,14,18],[28,70,44],dawn));c.fillRect((x-2*s)|0,(gy-hh*.2)|0,(4*s)|0,(hh*.3)|0);c.beginPath();c.moveTo(x-9*s,gy-hh*.15);c.lineTo(x,gy-hh);c.lineTo(x+9*s,gy-hh*.15);c.fill();c.beginPath();c.moveTo(x-7*s,gy-hh*.4);c.lineTo(x,gy-hh*1.15);c.lineTo(x+7*s,gy-hh*.4);c.fill()}
 /* ateşböcekleri */
 ff.forEach(function(f){var x=(f.x*W+Math.sin(t*f.s+f.p)*10)|0,y=(f.y*H+Math.cos(t*f.s*1.3+f.p)*6)|0,a=(.5+.5*Math.sin(t*3+f.p))*(1-dawn*.7);c.fillStyle='rgba(255,240,140,'+a+')';c.fillRect(x,y,1,1);c.fillStyle='rgba(255,240,140,'+a*.25+')';c.fillRect(x-1,y-1,3,3)});
 /* karakter silueti: yürüyen maceracı */
 var wx=lerp(-12,W*.46,ease(t/8)),wy=gy+H*.07,fr=Math.floor(t*6)%2;c.fillStyle='#14102b';c.fillRect(wx|0,(wy-9)|0,4,6);c.fillRect((wx+.5)|0,(wy-12)|0,3,3);c.fillRect((wx+(fr?0:2))|0,(wy-3)|0,1,3);c.fillRect((wx+(fr?3:1))|0,(wy-3)|0,1,3);c.fillStyle='#ffd23f';c.fillRect((wx+4)|0,(wy-10)|0,1,7);
 /* vinyet */
 var v=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.7);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=v;c.fillRect(0,0,W,H);
}
function ui(t){ /* t: sahne zamanı */
 var n=Math.floor(cl((t-1.2)/1.6)*spans.length);
 spans.forEach(function(s,i){var k=cl((t-1.2-i*.07)/.4);s.style.opacity=k;s.style.transform='translateY('+(1-ease(k))*14+'px)'});
 T2.style.opacity=cl((t-.6)/.6);
 var ts=cl((t-3.2)/3),txt=SUBS[0],q=Math.floor(txt.length*ts);sub.textContent=txt.slice(0,q);
 if(t>7.2)BT.classList.add('on')}
function fadeOut(){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity .8s;z-index:9';document.body.appendChild(o);requestAnimationFrame(function(){o.style.opacity=1});setTimeout(function(){o.querySelector&&0;o.style.opacity=0;setTimeout(function(){o.remove()},800);start()},1500)}
function start(){cancelAnimationFrame(raf);BT.classList.remove('on');T1.style.opacity=0;T2.style.opacity=0;sub.textContent='';spans.forEach(function(s){s.style.opacity=0});buildParts();t0=performance.now();loop()}
function loop(){var t=(performance.now()-t0)/1000;bar.style.width=Math.min(100,t/TOT*100)+'%';
 if(t<4.2){logoPhase(t);T2.style.opacity=0}
 else{var st=t-4.2;scene(st);ui(st);if(st<.6){c.fillStyle='rgba(7,5,15,'+(1-st/.6)+')';c.fillRect(0,0,W,H)}}
 raf=requestAnimationFrame(loop)}
function finish(){cancelAnimationFrame(raf);bar.style.width='100%';T1.style.opacity=0;BT.classList.add('on');var t=9.5;scene(t);ui(t);spans.forEach(function(s){s.style.opacity=1;s.style.transform='none'});T2.style.opacity=1;sub.textContent=SUBS[0]}
$$('skip').onclick=finish;
$$('rp').onclick=start;
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(start);

/* bitiş: Maceraya Başla -> kararıp ana ekrana (giriş/karakter) geçer */
function leave(story){cancelAnimationFrame(raf);root.style.transition='opacity .9s';root.style.opacity=0;setTimeout(function(){root.remove()},950);/* ilk girişte (ya da istenince) Kayıp Kent Esthar hikâyesi */setTimeout(function(){try{if(window.YHK){if(story)YHK.play();else YHK.auto()}}catch(e){}},420)}
  $$('go').onclick=function(){leave(false)};var hkb=$$('hk');if(hkb)hkb.onclick=function(){leave(true)};
}
})();
