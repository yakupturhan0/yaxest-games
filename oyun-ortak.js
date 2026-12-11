/* Yaxest oyunları ortak çizim ve arayüz yardımcıları (window.OY).
   - Doku ve kukla (sprite) üreticileri: hepsi bir kez çizilip bellekte tutulur, oyun karesinde yalnızca drawImage yapılır.
   - Sahne: oyunun arkasındaki tam ekran resim; yalnızca açılışta ve boyut değişince çizilir.
   - Kabuk: çapraz geçiş, menü kapakları, emoji yerine simge. Oyun kurallarına dokunmaz. */
(function(){
'use strict';
if(window.OY)return;
var OY=window.OY={},DPR=Math.min(window.devicePixelRatio||1,2);
OY.dpr=DPR;

/* ---------- renk ---------- */
function rgb(c){if(Array.isArray(c))return c;if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
 var m=c.match(/[\d.]+/g);return m?[+m[0],+m[1],+m[2]]:[255,255,255]}
OY.rgb=rgb;
OY.alfa=function(c,a){c=rgb(c);return'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'};
OY.kar=function(a,b,t){a=rgb(a);b=rgb(b);return'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')'};
OY.acik=function(c,t){return OY.kar(c,'#ffffff',t)};
OY.koyu=function(c,t){return OY.kar(c,'#000000',t)};
OY.rng=function(s){s=s|0||1;return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* ---------- tuval ---------- */
/* w,h mantıksal ölçü; fn(x,w,h) bir kez çizer */
OY.tuval=function(w,h,fn,k){k=k||DPR;var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*k));c.height=Math.max(1,Math.ceil(h*k));c.W=w;c.H=h;var x=c.getContext('2d');x.scale(k,k);if(fn)fn(x,w,h);return c};
/* ortadan çiz */
OY.koy=function(x,c,px,py,aci,ol,oly){var w=c.W,h=c.H;if(!aci&&ol===undefined){x.drawImage(c,px-w/2,py-h/2,w,h);return}
 x.save();x.translate(px,py);if(aci)x.rotate(aci);if(ol!==undefined)x.scale(ol,oly===undefined?ol:oly);x.drawImage(c,-w/2,-h/2,w,h);x.restore()};
/* anahtarla önbellek */
var cep={};OY.hafiza=function(k,fn){return cep[k]||(cep[k]=fn())};OY.unut=function(){cep={}};
OY.lin=function(x,x0,y0,x1,y1,st){var g=x.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<st.length;i++)g.addColorStop(st.length>1?i/(st.length-1):0,st[i]);return g};
OY.rad=function(x,cx,cy,r,st,fx,fy){var g=x.createRadialGradient(fx===undefined?cx:fx,fy===undefined?cy:fy,0,cx,cy,r);for(var i=0;i<st.length;i++)g.addColorStop(i/(st.length-1),st[i]);return g};
OY.yol=function(x,n,kapat){x.beginPath();for(var i=0;i<n.length;i+=2)i?x.lineTo(n[i],n[i+1]):x.moveTo(n[0],n[1]);if(kapat!==false)x.closePath()};
OY.rr=function(x,X,Y,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h)};

/* ---------- gürültü ve dokular ---------- */
/* karo gibi tekrarlanabilen fbm: n×n, px×py taban kafes */
function gurultu(n,px,py,okt,seed){var out=new Float32Array(n*n),amp=1,top=0;
 for(var o=0;o<okt;o++){var r=OY.rng(seed+o*101),L=new Float32Array(px*py);for(var i=0;i<L.length;i++)L[i]=r();
  for(var y=0;y<n;y++){var fy=y/n*py,y0=fy|0,ty=fy-y0;ty=ty*ty*(3-2*ty);var y1=(y0+1)%py;y0%=py;
   for(var x=0;x<n;x++){var fx=x/n*px,x0=fx|0,tx=fx-x0;tx=tx*tx*(3-2*tx);var x1=(x0+1)%px;x0%=px;
    var a=L[y0*px+x0],b=L[y0*px+x1],c=L[y1*px+x0],d=L[y1*px+x1];out[y*n+x]+=amp*(a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty)}}
  top+=amp;amp*=.5;px=Math.min(n,px*2);py=Math.min(n,py*2)}
 for(var k=0;k<out.length;k++)out[k]/=top;return out}
OY.gurultu=gurultu;
function pikselle(n,fn){var c=document.createElement('canvas');c.width=c.height=n;c.W=c.H=n;var x=c.getContext('2d'),im=x.createImageData(n,n),d=im.data;for(var i=0,y=0;y<n;y++)for(var X=0;X<n;X++,i+=4){var p=fn(X,y);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=p[3]===undefined?255:p[3]}x.putImageData(im,0,0);return c}
OY.pikselle=pikselle;
function ara(a,b,t){t=t<0?0:t>1?1:t;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
/* 256'lık, kenarları tutan doku. tip + iki renk */
var DK={
 ahsap:{a:'#5a3417',b:'#b8763c'},ceviz:{t:'ahsap',a:'#2e180c',b:'#6e4222'},cam:{t:'ahsap',a:'#a8763e',b:'#e0b877'},
 tas:{a:'#4a4b4f',b:'#8d8f94'},toprak:{a:'#3a2414',b:'#6f4a2b'},kum:{a:'#c9a566',b:'#ecd49a'},beton:{a:'#8b8d8f',b:'#aeb0b1'},kar:{a:'#cfe0ee',b:'#ffffff'},
 metal:{a:'#6f767f',b:'#a9b1ba'},kumas:{a:'#0f5a35',b:'#1b7a4a'},deri:{a:'#3d2012',b:'#6b3d22'},kagit:{a:'#e6dcc2',b:'#f7f1df'},
 buz:{a:'#8cc4e4',b:'#dff3ff'},mermer:{a:'#d7d4cf',b:'#f7f5f2'},cim:{a:'#2f6b22',b:'#5fa336'},su:{a:'#0d4f86',b:'#2a8bc4'},lav:{a:'#5a0d02',b:'#ff9a1f'},asfalt:{a:'#2b2d31',b:'#44474d'},karbon:{a:'#131416',b:'#26282c'}};
OY.doku=function(ad,a,b,seed){var D=DK[ad]||{a:'#444',b:'#888'},tip=D.t||ad,k='dk|'+ad+'|'+a+'|'+b+'|'+seed;
 return OY.hafiza(k,function(){var A=rgb(a||D.a),B=rgb(b||D.b),n=256,s=seed||7,f,g,h;
  if(tip==='ahsap'){f=gurultu(n,2,12,4,s);g=gurultu(n,4,128,2,s+9);return pikselle(n,function(x,y){var i=y*n+x,v=.5+.5*Math.sin((f[i]*9)*6.283);v=v*.55+g[i]*.45;return ara(A,B,v)})}
  if(tip==='metal'){f=gurultu(n,2,128,2,s);g=gurultu(n,4,4,3,s+3);return pikselle(n,function(x,y){var i=y*n+x;return ara(A,B,f[i]*.6+g[i]*.4)})}
  if(tip==='kumas'){f=gurultu(n,8,8,3,s);g=gurultu(n,128,128,1,s+2);return pikselle(n,function(x,y){var i=y*n+x,w=((x+y)%4<2?.06:0);return ara(A,B,f[i]*.5+g[i]*.45+w)})}
  if(tip==='mermer'){f=gurultu(n,4,4,5,s);g=gurultu(n,3,3,4,s+5);return pikselle(n,function(x,y){var i=y*n+x,v=1-Math.abs(Math.sin((x+y)/n*6.283+f[i]*9));return ara(B,A,Math.pow(v,5)*1.6+g[i]*.35)})}
  if(tip==='buz'){f=gurultu(n,4,4,5,s);h=gurultu(n,8,8,4,s+3);var c=pikselle(n,function(x,y){var i=y*n+x;var v=1-Math.min(1,Math.abs(h[i]-.5)*14);return ara(ara(A,B,f[i]*1.3-.15),[255,255,255],v*.35)});return c}
  if(tip==='lav'){f=gurultu(n,5,5,5,s);return pikselle(n,function(x,y){var v=1-Math.abs(f[y*n+x]-.5)*5;return v>0?ara(A,B,v):ara(A,[25,8,6],Math.min(1,-v))})}
  if(tip==='su'){f=gurultu(n,5,5,4,s);g=gurultu(n,9,9,3,s+4);return pikselle(n,function(x,y){var i=y*n+x,v=1-Math.min(1,Math.abs(f[i]-g[i])*9);return ara(ara(A,B,f[i]),[210,245,255],v*v*.45)})}
  if(tip==='cim'){f=gurultu(n,6,6,4,s);var cc=pikselle(n,function(x,y){return ara(A,B,f[y*n+x]*1.2-.1)}),x=cc.getContext('2d'),r=OY.rng(s);for(var q=0;q<2600;q++){var px=r()*n,py=r()*n,u=3+r()*6,e=(r()-.5)*4;x.fillStyle=OY.alfa(r()<.5?A:B,.5);for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){if(px+ox*n<-9||px+ox*n>n+9||py+oy*n<-9||py+oy*n>n+9)continue;x.beginPath();x.moveTo(px+ox*n-.9,py+oy*n);x.lineTo(px+ox*n+.9,py+oy*n);x.lineTo(px+ox*n+e,py+oy*n-u);x.fill()}}return cc}
  if(tip==='karbon'){return pikselle(n,function(x,y){var u=((x>>2)+(y>>2))%4,v=(u<2?(x%4):(y%4))/3;return ara(A,B,v*.8+(u<2?.1:0))})}
  f=gurultu(n,tip==='deri'?24:6,tip==='deri'?24:6,5,s);g=gurultu(n,128,128,1,s+1);var ag={tas:.3,toprak:.4,kum:.45,beton:.3,kar:.25,kagit:.25,deri:.1,asfalt:.6}[tip]||.3;
  return pikselle(n,function(x,y){var i=y*n+x;return ara(A,B,(f[i]-.5)*1.5*(1-ag)+.5+(g[i]-.5)*ag)})})};
/* dokuyu dikdörtgene döşe. ol: ölçek */
OY.dose=function(x,d,X,Y,w,h,ol){x.save();var p=x.createPattern(d,'repeat');x.translate(X,Y);ol=ol||.5;x.scale(ol,ol);x.fillStyle=p;x.fillRect(0,0,w/ol,h/ol);x.restore()};
/* geçerli yolu dokuyla doldur */
OY.dolDoku=function(x,d,X,Y,w,h,ol){x.save();x.clip();OY.dose(x,d,X,Y,w,h,ol);x.restore()};
/* tuğla duvar dokusu (256×256 karo) */
OY.tugla=function(a,harc,seed,sat){sat=sat||8;return OY.hafiza('tg|'+a+harc+seed+sat,function(){var n=256,c=pikselle(n,function(){return rgb(harc||'#3a3430')}),x=c.getContext('2d'),r=OY.rng(seed||3),h=n/sat,w=h*2,g=gurultu(n,48,48,2,5);
 for(var y=0;y<sat;y++)for(var i=-1;i<n/w;i++){var X=i*w+(y%2?w/2:0),Y=y*h,t=r(),col=OY.kar(OY.koyu(a,.28),OY.acik(a,.12),i<0||X+w>n?.5:t);for(var o=0;o<2;o++){var xx=X+(o?n:0);if(xx>n)continue;x.fillStyle=col;x.fillRect(xx+1.5,Y+1.5,w-3,h-3);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(xx+1.5,Y+1.5,w-3,2);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(xx+1.5,Y+h-4.500,w-3,3)}}
 var im=x.getImageData(0,0,n,n),d=im.data;for(var k=0;k<g.length;k++){var f=.75+g[k]*.5;d[k*4]*=f;d[k*4+1]*=f;d[k*4+2]*=f}x.putImageData(im,0,0);return c})};

/* ---------- kuklalar ---------- */
/* ışıklı küre (top). desen(x,R): kürenin üstüne ek çizim (kırpılmış) */
OY.kure=function(R,col,desen,golgesiz){return OY.tuval(R*2+8,R*2+8,function(x,w){x.translate(w/2,w/2);x.save();x.beginPath();x.arc(0,0,R,0,7);x.clip();x.fillStyle=col;x.fillRect(-R,-R,2*R,2*R);if(desen)desen(x,R);
 x.fillStyle=OY.rad(x,0,0,R*1.05,['rgba(255,255,255,.5)','rgba(255,255,255,.12)','rgba(0,0,0,0)','rgba(0,0,0,.42)'],-R*.38,-R*.42);x.fillRect(-R,-R,2*R,2*R);
 x.fillStyle=OY.rad(x,R*.35,R*.55,R*.7,['rgba(255,255,255,.16)','rgba(255,255,255,0)']);x.fillRect(-R,-R,2*R,2*R);x.restore();
 x.fillStyle='rgba(255,255,255,.75)';x.save();x.translate(-R*.36,-R*.44);x.rotate(-.6);x.beginPath();x.ellipse(0,0,R*.2,R*.1,0,0,7);x.fill();x.restore()})};
/* yumuşak ışık lekesi */
OY.isik=function(R,col,g){return OY.hafiza('is|'+R+col+g,function(){return OY.tuval(R*2,R*2,function(x){x.fillStyle=OY.rad(x,R,R,R,[OY.alfa(col,g||.9),OY.alfa(col,(g||.9)*.42),OY.alfa(col,.1),OY.alfa(col,0)]);x.fillRect(0,0,2*R,2*R)},1)})};
/* yer gölgesi */
OY.golge=function(w,h,a){return OY.hafiza('gl|'+w+h+a,function(){return OY.tuval(w,h,function(x){x.translate(w/2,h/2);x.scale(1,h/w);x.fillStyle=OY.rad(x,0,0,w/2,['rgba(0,0,0,'+(a||.5)+')','rgba(0,0,0,'+(a||.5)*.5+')','rgba(0,0,0,0)']);x.fillRect(-w/2,-w/2,w,w)},1)})};
/* kabartmalı kutu: üst ışık, alt gölge; çizgi yok */
OY.kutu=function(x,X,Y,w,h,r,col,der){der=der||Math.max(3,h*.14);x.fillStyle=OY.koyu(col,.45);OY.rr(x,X,Y,w,h,r);x.fill();x.fillStyle=OY.lin(x,0,Y,0,Y+h-der,[OY.acik(col,.28),col,OY.koyu(col,.1)]);OY.rr(x,X,Y,w,h-der,r);x.fill();
 x.fillStyle='rgba(255,255,255,.28)';OY.rr(x,X+r*.5,Y+1.5,w-r,Math.max(2,h*.1),Math.max(1,h*.05));x.fill()};
/* kalp */
OY.kalpYol=function(x,s){x.beginPath();x.moveTo(0,s*.9);x.bezierCurveTo(-s*1.5,-s*.1,-s*.8,-s*1.15,0,-s*.4);x.bezierCurveTo(s*.8,-s*1.15,s*1.5,-s*.1,0,s*.9)};
OY.kalp=function(s,dolu){return OY.hafiza('kp|'+s+dolu,function(){return OY.tuval(s*2.6,s*2.6,function(x,w){x.translate(w/2,w/2+s*.1);OY.kalpYol(x,s);x.fillStyle=dolu?OY.lin(x,0,-s,0,s,['#ff5a3c','#e02b20','#9c1210']):'rgba(0,0,0,.4)';x.fill();if(dolu){x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(-s*.42,-s*.35,s*.2,s*.12,-.7,0,7);x.fill()}})})};
/* can göstergesi: ortası px */
OY.canlar=function(x,n,top,px,py,s){s=s||11;for(var i=0;i<top;i++)OY.koy(x,OY.kalp(s,i<n),px+(i-(top-1)/2)*s*2.5,py)};
/* yıldız */
OY.yildizYol=function(x,R,ic,n){n=n||5;x.beginPath();for(var i=0;i<n*2;i++){var q=i%2?R*(ic||.45):R,a=i*Math.PI/n-Math.PI/2;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath()};
OY.yildiz=function(R){return OY.hafiza('yl|'+R,function(){return OY.tuval(R*2.4,R*2.4,function(x,w){x.translate(w/2,w/2);x.lineJoin='round';OY.yildizYol(x,R,.5);x.fillStyle='#b56a00';x.fill();x.save();x.translate(0,-R*.06);OY.yildizYol(x,R*.94,.5);x.fillStyle=OY.lin(x,0,-R,0,R,['#fff3b0','#ffcf3a','#f59a00']);x.fill();x.restore();for(var i=0;i<5;i++){var a=i*1.2566-Math.PI/2;x.fillStyle='rgba(255,255,255,.28)';OY.yol(x,[0,0,Math.cos(a)*R*.9,Math.sin(a)*R*.9-R*.06,Math.cos(a-.628)*R*.45,Math.sin(a-.628)*R*.45]);x.fill()}})})};

/* ---------- parçacık ---------- */
var P=[];OY.parcalar=P;
/* n parça saç. o:{renk:[..],hiz,omur,boy,yer(çekim),aci,yay,tip:'nokta'|'kare'|'isik'|'duman'} */
OY.sac=function(px,py,n,o){o=o||{};if(P.length>260)n=Math.min(n,4);var R=o.renk||['#fff'];for(var i=0;i<n;i++){var a=(o.aci===undefined?Math.random()*6.283:o.aci+(Math.random()-.5)*(o.yay===undefined?1:o.yay)),h=(o.hiz||160)*(.3+Math.random()*.7);
 P.push({x:px,y:py,vx:Math.cos(a)*h,vy:Math.sin(a)*h,g:o.yer===undefined?500:o.yer,t:0,o:(o.omur||.6)*(.6+Math.random()*.4),b:(o.boy||4)*(.5+Math.random()*.7),r:R[(Math.random()*R.length)|0],k:o.tip||'nokta',d:Math.random()*6,dv:(Math.random()-.5)*14})}};
OY.parca=function(x,dt){for(var i=P.length-1;i>=0;i--){var p=P[i];p.t+=dt;if(p.t>=p.o){P[i]=P[P.length-1];P.pop();continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.d+=p.dv*dt;var u=1-p.t/p.o;
 if(p.k==='isik'){x.globalCompositeOperation='lighter';x.globalAlpha=u;var s=OY.isik(24,p.r,.9),z=p.b*4*u;x.drawImage(s,p.x-z,p.y-z,z*2,z*2);x.globalCompositeOperation='source-over'}
 else if(p.k==='duman'){x.globalAlpha=u*.5;var s2=OY.isik(24,p.r,.8),z2=p.b*(2+(1-u)*4);x.drawImage(s2,p.x-z2,p.y-z2,z2*2,z2*2)}
 else if(p.k==='kare'){x.globalAlpha=Math.min(1,u*2);x.save();x.translate(p.x,p.y);x.rotate(p.d);x.fillStyle=p.r;x.fillRect(-p.b,-p.b*.6,p.b*2,p.b*1.2);x.restore()}
 else{x.globalAlpha=Math.min(1,u*1.6);x.fillStyle=p.r;x.beginPath();x.arc(p.x,p.y,p.b*(.4+u*.6),0,7);x.fill()}}
 x.globalAlpha=1};
/* tuvali CSS değişkenine ver (--ad) */
OY.css=function(ad,c){document.documentElement.style.setProperty('--'+ad,'url('+c.toDataURL()+')')};
/* kareler arası süre (çizim içinde bir kez çağır) */
var sonT=0;OY.dt=function(){var n=performance.now(),d=Math.min(.05,(n-sonT)/1000);sonT=n;return d};
/* yazı */
OY.yazi=function(x,s,px,py,b,col,hiza,w){x.font=(w||800)+' '+Math.round(b)+'px "Bricolage Grotesque",system-ui,sans-serif';x.textAlign=hiza||'center';x.textBaseline='middle';x.fillStyle=col||'#fff';x.fillText(s,px,py)};
/* gök: düşey geçiş + yıldız/bulut yardımcıları (yalnızca sahnede kullan) */
OY.yildizlar=function(x,W,H,n,seed){var r=OY.rng(seed||4);for(var i=0;i<n;i++){var b=r();x.fillStyle='rgba(255,255,255,'+(.15+b*b*.8)+')';var q=.5+r()*1.4*b;x.beginPath();x.arc(r()*W,r()*H,q,0,7);x.fill()}};
OY.bulut=function(x,px,py,s,col,seed){var r=OY.rng(seed||2);for(var i=0;i<9;i++){var a=(i/8-.5)*2,h=(1-a*a),q=s*(.2+h*.22+r()*.06),X=px+a*s*.85,Y=py-h*s*.16;x.fillStyle=OY.rad(x,X,Y-q*.2,q,[OY.alfa(col,.95),OY.alfa(col,.8),OY.alfa(col,0)]);x.beginPath();x.arc(X,Y,q,0,7);x.fill()}};
/* dağ/tepe silueti */
OY.tepe=function(x,W,H,taban,yuk,adim,col,seed){var r=OY.rng(seed||1),a=r()*9,b=r()*9,c=r()*9;x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(var X=0;X<=W+adim;X+=adim){var v=Math.sin(X*.004+a)*.5+Math.sin(X*.011+b)*.3+Math.sin(X*.027+c)*.2;x.lineTo(X,taban-yuk*(.5+v*.5))}x.lineTo(W,H);x.fill()};
/* sivri dağ sırası: iki yüzlü gölge, isteğe bağlı kar */
OY.dag=function(x,W,H,taban,yuk,col,kar,seed){var r=OY.rng(seed||1),X=-W*.1;while(X<W*1.1){var h=yuk*(.45+r()*.55),w=h*(.75+r()*.35),tx=X+w*.5+(r()-.5)*w*.2,ty=taban-h,g=r();x.fillStyle=OY.acik(col,.14);OY.yol(x,[X-w*.35,taban,tx,ty,tx,taban]);x.fill();x.fillStyle=OY.koyu(col,.25);OY.yol(x,[tx,ty,tx+w*.85,taban,tx,taban]);x.fill();x.fillStyle=OY.acik(col,.14);OY.yol(x,[tx,ty,tx+w*.12,ty+h*.4,tx-w*.05,ty+h*.7,tx-w*.1,taban,tx-w*.3,taban]);x.fill();
 if(kar){x.fillStyle=kar;var k=h*(.22+g*.1),a=.85*w/h,b=(tx-X+w*.35)/h;OY.yol(x,[tx,ty,tx+k*a,ty+k,tx+k*a*.6,ty+k*.8,tx+k*.1,ty+k*1.25,tx-k*b*.4,ty+k*.8,tx-k*b,ty+k]);x.fill();x.fillStyle='rgba(20,60,100,.22)';OY.yol(x,[tx,ty,tx+k*a,ty+k,tx+k*a*.6,ty+k*.8,tx+k*.1,ty+k*1.25]);x.fill()}X+=w*(.5+r()*.35)}x.fillStyle=OY.koyu(col,.1);x.fillRect(0,taban-1,W,H-taban+1)};
/* kenar karartma */
OY.vinyet=function(x,W,H,a){x.fillStyle=OY.rad(x,W/2,H/2,Math.hypot(W,H)*.55,['rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,'+(a||.5)+')']);x.fillRect(0,0,W,H)};

/* ---------- sahne ---------- */
/* fn(x,W,H,R): R oyun alanının ekrandaki yeri {x,y,w,h}. secenek.yan: alan dışını karartma (0..1) */
var sahneFn=null,sahneOp=null,sahneEl=null,sahneC=null,sahneOnce='';
OY.sahne=function(fn,op){sahneFn=fn;sahneOp=op||{};if(!document.body){document.addEventListener('DOMContentLoaded',function(){sahneCiz(true)});return}sahneCiz(true)};
function sahneCiz(zorla){if(!sahneFn)return;if(!sahneEl){sahneEl=document.createElement('div');sahneEl.id='oy-sahne';document.body.insertBefore(sahneEl,document.body.firstChild);var kok=sahneEl.attachShadow?sahneEl.attachShadow({mode:'open'}):sahneEl;sahneC=document.createElement('canvas');sahneC.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';kok.appendChild(sahneC)}
 var W=innerWidth,H=innerHeight,w=document.getElementById('wrap')||document.querySelector('canvas'),q=w?w.getBoundingClientRect():{left:0,top:0,width:W,height:H},im=[W,H,q.left,q.top,q.width,q.height].join();if(!zorla&&im===sahneOnce)return;sahneOnce=im;
 var k=Math.min(DPR,W>900?1:1.5);sahneC.width=W*k;sahneC.height=H*k;var x=sahneC.getContext('2d');x.scale(k,k);var R={x:q.left,y:q.top,w:q.width,h:q.height};try{sahneFn(x,W,H,R)}catch(e){if(window.console)console.error(e)}
 var y=sahneOp.yan===undefined?.5:sahneOp.yan;if(y&&R.w<W-4){x.fillStyle='rgba(0,0,0,'+y+')';x.fillRect(0,0,R.x,H);x.fillRect(R.x+R.w,0,W,H)}}
OY.sahneYenile=function(){sahneCiz(true)};
var sT=0;addEventListener('resize',function(){clearTimeout(sT);sT=setTimeout(function(){sahneCiz(false)},120)});
addEventListener('load',function(){sahneCiz(false);setTimeout(function(){sahneCiz(false)},600);
 /* mağazadan alınan görünüm (filtre) sahneye de uygulansın */
 var t=null;document.querySelectorAll('canvas').forEach(function(c){if(!t||c.width*c.height>t.width*t.height)t=c});t=t||document.getElementById('wrap');
 if(t)new MutationObserver(function(){if(sahneEl)sahneEl.style.filter=t.style.filter}).observe(t,{attributes:true,attributeFilter:['style']})});

/* ---------- tycoon sahnesi ----------
   o.bg(x,W,H): sabit arka plan (bir kez). o.spr[i](x): bina çizimi, 0,0 orta, taban y=+26 civarı (64'lük kutu).
   o.yuru{emoji:fn}: yürüyenler. o.altin(x): altın fırsat. o.fx(x,W,H,t,S,k): ön plan efektleri (isteğe bağlı). */
/* yürüyen kişi (44'lük kutu, 0,0 orta): o={g:gömlek,p:pantolon,t:ten,s:saç,sp:şapka rengi,yz:yan bakış} */
OY.kisi=function(x,o){var t=o.t||'#e0b48a';x.fillStyle=o.p||'#2b3550';x.fillRect(-5,6,4,11);x.fillRect(1,6,4,11);x.fillStyle='#151515';x.fillRect(-6,16,6,3);x.fillRect(1,16,6,3);
 x.fillStyle=o.g||'#3f7fd0';OY.rr(x,-7,-5,14,13,4);x.fill();x.fillStyle=t;x.fillRect(-9,-3,3,9);x.fillRect(6,-3,3,9);x.beginPath();x.arc(0,-11,6,0,7);x.fill();
 x.fillStyle=o.s||'#3a2414';x.beginPath();x.arc(0,-12.5,6.2,3.1,6.3);x.fill();if(o.sp){x.fillStyle=o.sp;x.beginPath();x.arc(0,-13,6.8,3.14,0);x.fill();x.fillRect(-8,-13,16,2.5)}
 x.fillStyle='#151515';x.fillRect(1.5,-12,2,2);if(o.ek)o.ek(x)};
OY.tycIkon=function(){if(OY.tycIkon.ok)return;OY.tycIkon.ok=1;var I=function(ad,f){OY.css('tk-'+ad,OY.tuval(48,48,function(x){x.translate(24,24);x.lineJoin=x.lineCap='round';f(x)},2))},A='#ffb400',B='#fff';
 I('tap',function(x){x.fillStyle=B;OY.rr(x,-5,-20,10,26,5);x.fill();OY.rr(x,-12,-2,26,22,8);x.fill();x.fillStyle=A;x.beginPath();x.arc(0,-16,8,0,7);x.globalAlpha=.5;x.fill()});
 I('off',function(x){x.fillStyle=A;x.beginPath();x.arc(0,0,17,0,7);x.fill();x.fillStyle='#0a0a0a';x.beginPath();x.arc(8,-7,15,0,7);x.fill()});
 I('ev',function(x){OY.yildizYol(x,19,.48);x.fillStyle=A;x.fill()});
 I('up',function(x){x.fillStyle=B;x.fillRect(-18,6,8,12);x.fillRect(-6,-2,8,20);x.fillStyle=A;x.fillRect(6,-12,8,30);OY.yol(x,[-18,-6,-2,-18,-6,-10,4,-20,6,-12,14,-20]);});
 I('jb',function(x){x.fillStyle=A;OY.yol(x,[4,-20,-12,3,-1,3,-5,20,12,-4,1,-4]);x.fill()});
 I('buy',function(x){x.fillStyle=A;OY.yol(x,[-16,-6,16,-6,12,18,-12,18]);x.fill();x.strokeStyle=B;x.lineWidth=4;x.beginPath();x.arc(0,-6,8,3.14,0);x.stroke()});
 I('earn',function(x){for(var i=0;i<3;i++){x.fillStyle=i%2?'#e08f00':A;x.beginPath();x.ellipse(0,12-i*9,15,6,0,0,7);x.fill();x.fillRect(-15,6-i*9,30,6)}x.fillStyle='#ffe28a';x.beginPath();x.ellipse(0,-12,15,6,0,0,7);x.fill()});
 I('pr',function(x){x.fillStyle=A;OY.yildizYol(x,20,.3,4);x.fill();x.fillStyle=B;x.save();x.translate(12,-12);OY.yildizYol(x,7,.3,4);x.fill();x.restore()});
 I('ach',function(x){x.fillStyle=A;x.beginPath();x.moveTo(-12,-16);x.lineTo(12,-16);x.quadraticCurveTo(12,4,0,6);x.quadraticCurveTo(-12,4,-12,-16);x.fill();x.fillRect(-3,5,6,8);x.fillRect(-9,13,18,5)});
 I('lock',function(x){x.fillStyle='#777';OY.rr(x,-12,-3,24,20,3);x.fill();x.strokeStyle='#777';x.lineWidth=4;x.beginPath();x.arc(0,-4,8,3.14,0);x.stroke()})};
OY.tyc=function(C,o){OY.tycIkon();var spr=o.spr.map(function(f){return OY.tuval(80,80,function(x){x.translate(40,44);x.lineJoin=x.lineCap='round';f(x)},2)}),
 sil=spr.map(function(c){return OY.tuval(80,80,function(x){x.drawImage(c,0,0,80,80);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,80,80)},1)}),url=[],wk={},bg=null,bk='',gl=OY.isik(40,'#ffd45a',.9);
 C.ikon=function(i){return url[i]||(url[i]=spr[i].toDataURL())};
 for(var k in o.yuru)wk[k]=OY.tuval(44,44,(function(f){return function(x){x.translate(22,24);x.lineJoin=x.lineCap='round';f(x)}})(o.yuru[k]),2);
 var al=OY.tuval(60,60,function(x){x.translate(30,30);o.altin(x)},2);
 C.sahne=function(x,W,H,t,env,S,E){if(bk!==W+'|'+H){bk=W+'|'+H;bg=OY.tuval(W,H,function(c){o.bg(c,W,H)},Math.min(2,OY.dpr))}x.drawImage(bg,0,0,W,H);
  var gece=(1-env.day)*(o.gece===undefined?.35:o.gece);if(gece>.01){x.fillStyle='rgba(8,12,40,'+gece+')';x.fillRect(0,0,W,H)}
  var k=Math.max(.8,Math.min(2.2,H/220));if(o.arka)o.arka(x,W,H,t,S,k);
  for(var i=0;i<spr.length;i++){var p=E.slot(i),n=S.n[i],s=64*k*(.62+Math.log2(n+1)*.07)*(1+(E.pulse[i]||0)*.2);
   if(n>0){var cnt=Math.min(3,Math.ceil(Math.log10(n+1)+.5));for(var c=cnt-1;c>=0;c--){x.globalAlpha=c?.7:1;x.drawImage(spr[i],p[0]-s*.625+c*s*.22,p[1]-s*.69-c*s*.1,s*1.25,s*1.25)}x.globalAlpha=1;
    var tx=String(n);x.font='900 '+Math.round(11*k)+'px "Bricolage Grotesque",system-ui';var tw=x.measureText(tx).width+12*k,by=p[1]+s*.48;x.fillStyle='#0a0a0a';OY.yol(x,[p[0]-tw/2+4*k,by,p[0]+tw/2+4*k,by,p[0]+tw/2-4*k,by+15*k,p[0]-tw/2-4*k,by+15*k]);x.fill();x.fillStyle='#ffb400';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,p[0],by+7.5*k)}
   else if(i===0||S.n[i-1]>0){var py=p[1]+s*.4;x.fillStyle='rgba(10,10,10,.55)';OY.yol(x,[p[0]-s*.5,py,p[0]+s*.56,py,p[0]+s*.46,py+9*k,p[0]-s*.6,py+9*k]);x.fill();x.fillStyle='rgba(255,180,0,'+(.6+.3*Math.sin(t*4))+')';OY.yol(x,[p[0]-s*.5,py,p[0]+s*.56,py,p[0]+s*.5,py+4*k,p[0]-s*.54,py+4*k]);x.fill();x.globalAlpha=.5+.12*Math.sin(t*4);x.drawImage(spr[i],p[0]-s*.625,p[1]-s*.69,s*1.25,s*1.25);x.globalAlpha=1}}
  E.walkers.forEach(function(w){var im=wk[w.e];if(!im)return;var z=40*k*.9,yy=w.y+(k-1)*0+Math.abs(Math.sin(t*8+w.ph))*-3*k;x.save();x.translate(w.x,yy);if(w.s<0)x.scale(-1,1);x.drawImage(im,-z/2,-z*.6,z,z);x.restore()});
  if(o.fx)o.fx(x,W,H,t,S,k);
  if(E.gold){var g=E.gold,q=.8+.2*Math.sin(t*8);x.globalCompositeOperation='lighter';x.globalAlpha=q;x.drawImage(gl,g.x-40,g.yy-40,80,80);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(al,g.x-26,g.yy-26,52,52)}}};
/* ---------- arayüz kabuğu ---------- */
var AZ=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,gec=null,gT=0;
OY.gecis=function(){if(AZ||!document.body)return;if(!gec){gec=document.createElement('div');gec.id='oy-gecis';gec.innerHTML='<i></i><i></i>';document.body.appendChild(gec)}gec.classList.remove('on');void gec.offsetWidth;gec.classList.add('on');clearTimeout(gT);gT=setTimeout(function(){gec.classList.remove('on')},520)};
/* can göstergesi (DOM): metin korunur, sfx.js sayar */
OY.canHtml=function(n,top){var h='';for(var i=0;i<top;i++)h+='<i class="oy-k'+(i<n?'':' yok')+'">'+(i<n?'❤️':'🖤')+'</i>';return h};
var EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*️?\s?/gu;
function temiz(kok){if(!kok)return;var w=document.createTreeWalker(kok,NodeFilter.SHOW_TEXT),l=[],n;while(n=w.nextNode()){if(/\p{Extended_Pictographic}/u.test(n.nodeValue))l.push(n)}
 l.forEach(function(t){if(!t.parentNode||t.parentNode.closest&&t.parentNode.closest('svg,.oy-k,#remo,.emo,[data-emo]'))return;var f=document.createDocumentFragment();t.nodeValue.split(/(\u{1FA99}|⭐️?|✨)/u).forEach(function(s){if(s==='\u{1FA99}'||/^(⭐|✨)/.test(s)){var i=document.createElement('i');i.className=s==='\u{1FA99}'?'oy-jet':'oy-yil';f.appendChild(i)}else if(s)f.appendChild(document.createTextNode(s.replace(EMO,'')))});t.parentNode.replaceChild(f,t)})}
OY.temiz=temiz;
/* ögeyi izle: emoji yazılınca simgeyle değiştir */
OY.temizle=function(el){if(!el||el.__oy)return;el.__oy=1;temiz(el);var m=false;new MutationObserver(function(){if(m)return;m=true;temiz(el);Promise.resolve().then(function(){m=false})}).observe(el,{childList:true,characterData:true,subtree:true})};
function kabuk(){
 var ov=document.getElementById('ov');if(ov){var once=ov.classList.contains('hid'),op=document.getElementById('op');
  var bak=function(){var s=op&&/^\s*(Skor|Yükseklik|Mesafe|Puan|Score)|<b>\s*-?[\d.,]+\s*<\/b>/i.test(op.innerHTML);ov.classList.toggle('son',!!s)};bak();
  if(op){new MutationObserver(bak).observe(op,{childList:true});OY.temizle(op)}
  new MutationObserver(function(){var h=ov.classList.contains('hid');if(h!==once){once=h;bak();OY.gecis()}}).observe(ov,{attributes:true,attributeFilter:['class']})}
 /* menü kapakları */
 var g=document.getElementById('ymg');if(g)g.querySelectorAll('a').forEach(function(a){var m=(a.getAttribute('href')||'').match(/\.\.\/([a-z]+)\//),i=a.querySelector('.ico');if(m&&i){i.textContent='';i.dataset.kapak='../img/kapak/'+m[1]+'.webp'}});
 var ymp=document.getElementById('ymp');if(ymp){new MutationObserver(function(){if(ymp.classList.contains('on'))ymp.querySelectorAll('[data-kapak]').forEach(function(i){i.style.background='url('+i.dataset.kapak+') center/cover';delete i.dataset.kapak})}).observe(ymp,{attributes:true,attributeFilter:['class']});OY.temizle(ymp)}
 ['ych','ymz','yoyp','yoyt','yx-toast','rov','rtoast','ttoast','yx-gift'].forEach(function(i){OY.temizle(document.getElementById(i))});
 new MutationObserver(function(l){l.forEach(function(r){r.addedNodes.forEach(function(n){if(n.nodeType===1&&/^(yoyp|yoyt|yx-toast|rtoast|yx-gift|twb)$/.test(n.id))OY.temizle(n)})})}).observe(document.body,{childList:true})}
if(document.readyState==='complete')kabuk();else addEventListener('load',kabuk);
/* yazı tipini tuvalden önce yükle */
try{document.fonts.load('800 20px "Bricolage Grotesque"','Aşğ1')}catch(e){}
})();
