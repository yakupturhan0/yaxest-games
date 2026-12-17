/* Yaxest Diyarı · Animasyonlu karakterler (window.YTR)
   Sprite'lar: "Tiny RPG Character Asset Pack" (Zerie, zerie.itch.io) — oyunda kullanım serbest, paketin kendisi yeniden dağıtılamaz.
   Atlas: her kare 80x44, ayak (40,38). Satırlar: asker = bekle,yürü,saldırı1,saldırı2,saldırı3,acı,ölüm · ork = bekle,yürü,saldırı1,saldırı2,acı,ölüm
   Kahraman: varsayılan (her oyuncu, sınıfa göre renk/saldırı). Ayarlardan eski görünüme dönülebilir. Canavar: Goblin Hırsızı yerine Ork Haydut. */
(function(){
'use strict';
var FW=80,FH=44,FX=40,FY=38;
var SH={
 soldier:{src:'img/tr_soldier.png',A:{idle:[0,6,7],walk:[1,8,11],a1:[2,6,18],a2:[3,6,18],a3:[4,9,22],hurt:[5,4,12],death:[6,4,8]},atk:['a1','a2','a3']},
 orc:{src:'img/tr_orc.png',A:{idle:[0,6,7],walk:[1,8,10],a1:[2,6,16],a2:[3,6,16],hurt:[4,4,12],death:[5,4,8]},atk:['a1','a2']}};
var IM={},ok={};
Object.keys(SH).forEach(function(k){var i=new Image();i.onload=function(){ok[k]=1};IM[k]=i});
/* açılış sırası: sprite'lar yalnız 2B için; 3B açıksa 3B hazır olduktan sonra iner */(window.Y3B?Y3B.sonra:function(f){f()})(function(){Object.keys(SH).forEach(function(k){IM[k].src=SH[k].src})});
var MONT={goblin:'orc',orkakinci:'orc',orkzorba:'orc',orkreis:'orc'},MVAR={orkzorba:'zorba',orkreis:'reis'};
/* ork deri renkleri: Zorba koyu küf yeşili-gri, Reis kızıl savaş boyası */
var OSK=[[125,152,75],[66,89,22],[93,119,45],[163,190,113],[184,208,138],[36,51,5]],
    OVP={zorba:[[98,118,104],[46,60,52],[72,90,78],[132,152,138],[156,176,160],[24,32,28]],reis:[[176,78,54],[96,34,22],[136,56,38],[210,116,86],[230,146,112],[56,16,10]]},OV={};
function orcVar(v){if(!v||!ok.orc)return null;if(OV[v])return OV[v];try{var im=IM.orc,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;var g=cv.getContext('2d');g.drawImage(im,0,0);var d=g.getImageData(0,0,cv.width,cv.height),Dd=d.data,P2=OVP[v];
  for(var i=0;i<Dd.length;i+=4){if(Dd[i+3]<10)continue;for(var j=0;j<OSK.length;j++)if(Dd[i]===OSK[j][0]&&Dd[i+1]===OSK[j][1]&&Dd[i+2]===OSK[j][2]){Dd[i]=P2[j][0];Dd[i+1]=P2[j][1];Dd[i+2]=P2[j][2];break}}
  g.putImageData(d,0,0);OV[v]=cv;return cv}catch(e){return null}}
/* tek kare çiz: x,y ayak noktası */
function blit(c,k,an,fr,x,y,sc,flip,alpha,flash,img){var s=SH[k],a=s.A[an];if(!a||!ok[k])return false;fr=Math.max(0,Math.min(a[1]-1,fr|0));
  c.save();c.imageSmoothingEnabled=false;if(alpha!=null)c.globalAlpha=alpha;var X=Math.round(x),Y=Math.round(y);c.translate(X,Y);if(flip)c.scale(-1,1);
  var src=img||IM[k],sx=fr*FW,sy=a[0]*FH;
  if(flash>0){/* parlama yalnız karakterin piksellerine: küçük ara tuvalde */var b=FB||(FB=document.createElement('canvas'));b.width=FW;b.height=FH;var g=b.getContext('2d');g.clearRect(0,0,FW,FH);g.drawImage(src,sx,sy,FW,FH,0,0,FW,FH);g.globalCompositeOperation='source-atop';g.globalAlpha=Math.min(1,flash);g.fillStyle='#fff';g.fillRect(0,0,FW,FH);g.globalCompositeOperation='source-over';g.globalAlpha=1;src=b;sx=0;sy=0}
  c.drawImage(src,sx,sy,FW,FH,-FX*sc,-FY*sc,FW*sc,FH*sc);
  c.restore();return true}
var FB=null;
/* durum makinesi: st = {an, t0} */
function pick(st,k,want,t,once){if(st.an!==want){st.an=want;st.t0=t}var a=SH[k].A[want],f=Math.floor((t-st.t0)*a[2]);if(once){return f>=a[1]?-1:f}return f%a[1]}
/* ---- sınıf profilleri: renk (kumaş + zırh), saldırı türleri, hız ----
   savasci: kırmızı, kılıç savurma (1-2) · tank: mavi-altın, ağır üstten vuruş, yavaş adım
   buyucu: mor cübbe, büyü (mor ışık) · sifaci: yeşil, şifa ışığı · suikastci: koyu, yay atışı (3), hızlı adım */
var CLOTH=[[103,32,32],[143,56,56],[76,26,26]],ARM=[[96,117,129],[66,92,107],[155,173,183],[111,130,141],[127,144,154],[169,193,201]];
var CP={
 savasci:{cl:null,ar:null,atk:['a1','a2'],af:18,wf:11,glow:null},
 tank:{cl:[[46,74,140],[70,104,180],[32,52,104]],ar:[[150,128,74],[112,92,52],[214,190,120],[170,146,84],[190,166,96],[228,210,150]],atk:['a2'],af:13,wf:9,glow:null},
 buyucu:{cl:[[84,52,140],[118,80,184],[60,36,104]],ar:[[120,104,150],[86,72,118],[190,176,214],[140,124,170],[156,140,184],[206,194,226]],atk:['a1'],af:15,wf:10,glow:'rgba(186,120,255,'},
 sifaci:{cl:[[46,120,80],[70,160,108],[32,90,58]],ar:[[150,170,150],[112,134,114],[214,228,212],[170,188,170],[186,204,186],[226,238,224]],atk:['a1'],af:15,wf:10,glow:'rgba(110,240,160,'},
 kurucu:{cl:[[214,206,190],[240,234,220],[170,160,144]],ar:[[206,160,52],[158,114,28],[255,226,120],[222,178,66],[236,194,86],[255,238,160]],atk:['a1'],af:18,wf:11,glow:null},
 suikastci:{cl:[[44,38,64],[66,58,92],[30,26,44]],ar:[[70,72,86],[50,52,64],[118,120,136],[84,86,100],[96,98,112],[140,142,156]],atk:['a3'],af:24,wf:13,glow:null}};
var VAR={};
/* back=true: arka görünüş — yüz, saç ve gözler kaskın arka yüzü olur (paket yalnız yan çizim içerdiği için üretiliyor) */
var SKIN=[[242,218,210],[190,155,151]],FACE=[[98,25,20],[45,7,4]],HB=[96,117,129],HD=[66,92,107];
function same(D,i,c){return D[i]===c[0]&&D[i+1]===c[1]&&D[i+2]===c[2]}
function variant(cls,back){var p=CP[cls]||CP.savasci,key=(p.cl?cls:'savasci')+(back?'_b':'');if(VAR[key])return VAR[key];if(!ok.soldier)return IM.soldier;if(!p.cl&&!back)return IM.soldier;
  try{var im=IM.soldier,W=im.width,H=im.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d');g.drawImage(im,0,0);var d=g.getImageData(0,0,W,H),D=d.data,i,j;
    if(back){var O=new Uint8ClampedArray(D);
      for(i=0;i<O.length;i+=4){if(O[i+3]<10)continue;var face=0;
        if(same(O,i,SKIN[0])){D[i]=HB[0];D[i+1]=HB[1];D[i+2]=HB[2];continue}
        if(same(O,i,SKIN[1])||same(O,i,FACE[0])||same(O,i,FACE[1])){D[i]=HD[0];D[i+1]=HD[1];D[i+2]=HD[2];continue}
        if(O[i]===255&&O[i+1]===255&&O[i+2]===255){var px=(i/4)%W,py=((i/4)/W)|0;for(var dy=-1;dy<=1&&!face;dy++)for(var dx=-1;dx<=1;dx++){var q=((py+dy)*W+(px+dx))*4;if(q>=0&&q<O.length&&(same(O,q,SKIN[0])||same(O,q,SKIN[1])||same(O,q,FACE[0]))){face=1;break}}
          if(face){D[i]=HD[0];D[i+1]=HD[1];D[i+2]=HD[2]}}}
}
    if(p.cl)for(i=0;i<D.length;i+=4){if(D[i+3]<10)continue;var r=D[i],gg=D[i+1],b=D[i+2];
      for(j=0;j<CLOTH.length;j++)if(r===CLOTH[j][0]&&gg===CLOTH[j][1]&&b===CLOTH[j][2]){D[i]=p.cl[j][0];D[i+1]=p.cl[j][1];D[i+2]=p.cl[j][2];break}
      if(j<CLOTH.length)continue;
      for(j=0;j<ARM.length;j++)if(r===ARM[j][0]&&gg===ARM[j][1]&&b===ARM[j][2]){D[i]=p.ar[j][0];D[i+1]=p.ar[j][1];D[i+2]=p.ar[j][2];break}}
    if(back)for(i=0;i<D.length;i+=4){if(D[i+3]<10)continue;D[i]=D[i]*.92;D[i+1]=D[i+1]*.92;D[i+2]=D[i+2]*.94}/* sırt hafif gölgede */
    g.putImageData(d,0,0);VAR[key]=cv;return cv}catch(e){return IM.soldier}}
/* ---- kahraman (sen ve diğer oyuncular): st her karakterin kendi animasyon durumu ---- */
var HS={an:'idle',t0:0,atkOn:0,ai:0,hurtT:-9,lastF:0};
function hero(c,x,y,o,st){if(!ok.soldier)return false;st=st||HS;var t=o.t,k='soldier',p=CP[o.cls]||CP.savasci,A=SH[k].A,fr,an;
  if(o.atk&&!st.atkOn){st.ai=((st.ai||0)+1)%p.atk.length;st.atkT=t}st.atkOn=!!o.atk;
  if((o.flash||0)>.25&&(st.lastF||0)<=.25)st.hurtT=t;st.lastF=o.flash||0;
  var fx=o.fx||0,fy=o.fy||0;if(fx<-.05)st.flip=true;else if(fx>.05)st.flip=false;
  if(o.mv||o.atk){if(fy<-.6)st.back=true;else if(fy>-.35)st.back=false}
  var aa=p.atk[(st.ai||0)%p.atk.length],ad=A[aa][1]/p.af;
  if(o.dead){an='death';fr=pick(st,k,an,t,1);if(fr<0)fr=3}
  else if(st.atkT!=null&&t-st.atkT<ad){an=aa;st.an=an;fr=Math.floor((t-st.atkT)*p.af)}
  else if(t-(st.hurtT==null?-9:st.hurtT)<.3){an='hurt';fr=pick(st,k,an,t,1);if(fr<0)fr=3}
  else if(o.mv){an='walk';if(st.an!=='walk'){st.an='walk';st.t0=t}fr=Math.floor((t-st.t0)*p.wf*(o.run?1.8:1))%A.walk[1]}
  else{an='idle';fr=pick(st,k,an,t)}
  var sc=(o.sc||4)*((p.sc||4)/4);
  c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y-2,16*sc/4,5*sc/4,0,0,6.283);c.fill();c.restore();
  if(p.glow&&an===aa){var e=(t-st.atkT)/ad,hx=x+(st.flip?-1:1)*sc*7,hy=y-sc*10,rr=sc*(3+6*Math.sin(Math.min(1,e)*Math.PI));c.save();var gr=c.createRadialGradient(hx,hy,0,hx,hy,rr*2.2);gr.addColorStop(0,p.glow+'.85)');gr.addColorStop(1,p.glow+'0)');c.fillStyle=gr;c.fillRect(hx-rr*2.2,hy-rr*2.2,rr*4.4,rr*4.4);c.restore()}
  var r=blit(c,k,an,fr,x,y-1,sc,st.flip,o.alpha,o.flash>0?o.flash*.8:0,variant(o.founder?'kurucu':o.cls,!!st.back));
  if(r&&o.founder&&!o.dead)spark(c,x,y,sc,t);
  if(r&&st.back&&!o.dead)bag(c,x,y-1,sc,st.flip,an==='walk'?(fr%4<2?0:1):0,o.alpha);
  return r}
/* arkadan görünüşte sırt çantası: kahverengi gövde, kapak, altın toka, omuz kayışları */
function bag(c,x,y,sc,flip,bob,alpha){var X=Math.round(x),Y=Math.round(y);c.save();if(alpha!=null)c.globalAlpha=alpha;c.translate(X,Y);if(flip)c.scale(-1,1);
  var P=function(col,px,py,w,h){c.fillStyle=col;c.fillRect(px*sc,(py+bob)*sc,w*sc,h*sc)};
  P('#1a0f08',-3,-13,6,5);P('#7a4a1c',-2,-12,4,3);P('#a06a2c',-2,-12,4,1);P('#e2b54a',-1,-11,1,1);P('#3a2410',-3,-14,1,1);P('#3a2410',2,-14,1,1);
  c.restore()}
/* ---- canavar ---- */
var dying=[];
function mon(c,m,t,px,py){var k=MONT[m.type];if(!k||!ok[k])return false;var st=m._tr||(m._tr={an:'idle',t0:t,lh:m.hp,la:m.atkT||0,ht:-9,at:-9});st.seen=t;
  var vx=m.x-(st.qx==null?m.x:st.qx),vy=m.y-(st.qy==null?m.y:st.qy);st.qx=m.x;st.qy=m.y;var mv=Math.abs(vx)+Math.abs(vy)>.15;
  if(m.hp<st.lh)st.ht=t;st.lh=m.hp;if((m.atkT||0)>st.la+.5){st.at=t;st.ai=((st.ai||0)+1)%SH[k].atk.length}st.la=m.atkT||0;
  if(Math.abs(vx)>.2)st.fl=vx<0;else if(!mv)st.fl=px<m.x;
  var sc=Math.max(3,Math.round(m.sz*2.3/16));if(m.boss)sc=Math.max(sc,6);else if(m.elite)sc+=1;st.sc=sc;
  var an,fr,A=SH[k].A,aa=SH[k].atk[st.ai||0];
  if(t-st.at<A[aa][1]/A[aa][2]){an=aa;fr=Math.floor((t-st.at)*A[aa][2])}
  else if(t-st.ht<.28){an='hurt';fr=Math.floor((t-st.ht)*A.hurt[2])}
  else{an=mv?'walk':'idle';fr=pick(st,k,an,t)}
  c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(m.x,m.y+m.sz*.55,sc*6,sc*2,0,0,6.283);c.fill();c.restore();
  if(m.elite){c.save();c.globalAlpha=.35+.15*Math.sin(t*4);c.fillStyle='rgba(192,124,255,.5)';c.beginPath();c.ellipse(m.x,m.y+m.sz*.55,sc*8,sc*2.8,0,0,6.283);c.fill();c.restore()}
  if(dying.indexOf(m)<0)dying.push(m);
  return blit(c,k,an,fr,m.x,m.y+m.sz*.6,sc,st.fl,m.slow>0?.85:null,t-st.ht<.12?.7:0,orcVar(MVAR[m.type]))}
/* ölen canavarın ölüm animasyonu (oyun nesneyi listeden çıkarsa bile) */
function post(c,t){for(var i=dying.length-1;i>=0;i--){var m=dying[i],st=m._tr;if(!st){dying.splice(i,1);continue}
  if(!m.dead){if(t-(st.seen||t)>3){dying.splice(i,1)}continue}
  if(st.dt==null)st.dt=t;var k=MONT[m.type],e=t-st.dt,A=SH[k].A.death,fr=Math.floor(e*A[2]);if(e>1.3){dying.splice(i,1);continue}
  blit(c,k,'death',Math.min(fr,A[1]-1),m.x,m.y+m.sz*.6,st.sc||3,st.fl,e>.8?Math.max(0,1-(e-.8)/.5):null,0,orcVar(MVAR[m.type]))}}
/* kurucu: altın kıvılcımlar */
function spark(c,x,y,sc,t){c.save();for(var i=0;i<4;i++){var a=t*1.3+i*1.57,ph=(t*.7+i*.25)%1,px=x+Math.cos(a)*sc*7,py=y-sc*(4+ph*16);c.globalAlpha=(1-ph)*.85;c.fillStyle=i%2?'#ffe38a':'#fff6c8';c.fillRect(Math.round(px),Math.round(py),Math.max(2,sc/2),Math.max(2,sc/2))}c.restore()}
/* önizleme: karakter oluşturma ve karakter ekranında canlı (bekleme + ara sıra saldırı) */
function preview(cv,get){if(!cv)return;if(cv._trLoop)cv._trGet=get;else{cv._trGet=get;cv._trLoop=1;var st={},t0=performance.now();
  (function loop(){if(!cv.isConnected){cv._trLoop=0;return}var o=cv._trGet()||{},g=cv.getContext('2d'),t=(performance.now()-t0)/1000;g.clearRect(0,0,cv.width,cv.height);
    var sc=Math.max(3,Math.floor(Math.min(cv.width/26,cv.height/30))),ph=t%3.2;
    if(ok.soldier)hero(g,cv.width/2,cv.height-10,{cls:o.cls,founder:o.founder,t:t,fx:1,mv:ph>2.2&&ph<2.9,atk:ph>1.4&&ph<1.5,sc:sc},st);
    requestAnimationFrame(loop)})()}}
/* portre: sınıf renginde kask/yüz kırpması (HUD avatarı) */
var PC={savasci:'#7a2a2a',tank:'#2c4a8c',buyucu:'#4d2e86',sifaci:'#246a46',suikastci:'#2a2438',kurucu:'#8a6a1c'};
function portrait(cls,founder,size){if(!ok.soldier)return null;var key=founder?'kurucu':cls,im=variant(key,false),cv=document.createElement('canvas');size=size||96;cv.width=cv.height=size;var g=cv.getContext('2d');
  var gr=g.createRadialGradient(size/2,size*.4,2,size/2,size/2,size*.7);gr.addColorStop(0,'#f3e6c4');gr.addColorStop(1,PC[key]||PC.savasci);g.fillStyle=gr;g.fillRect(0,0,size,size);
  g.imageSmoothingEnabled=false;g.drawImage(im,28,12,24,24,0,size*.06,size,size);return cv.toDataURL()}
/* YH: eski YL.hero çağrılarının yerine — animasyonlu karakter açıksa onu, değilse eski çizimi kullanır */
var WST=typeof WeakMap!=='undefined'?new WeakMap():null;
window.YHero=function(c,x,y,ap,t,mv,scl,cls,fx){try{var on=window.YPX&&YPX.pk&&((ap&&ap.pk)||YPX.pk())==='soldier'&&ok.soldier;
  if(on){var d=window.__yd,me=d&&d.P&&ap&&ap===d.P.ap,cl=cls||(me?d.P.cls:(ap&&ap.cl))||'savasci',st=null;if(WST&&ap){st=WST.get(ap);if(!st){st={};WST.set(ap,st)}}
    return hero(c,x,y,{cls:cl,founder:!!(ap&&ap.fd),t:t||performance.now()/1000,mv:!!mv,fx:fx==null?1:fx,sc:Math.max(2,Math.round(4*(scl||1)))},st||{})}
  if(window.YL)YL.hero(c,x,y,ap,t,mv,scl)}catch(e){}};
window.YTR={dbg:HS,hero:hero,preview:preview,portrait:portrait,onReady:function(f){if(ok.soldier)f();else IM.soldier.addEventListener('load',function(){setTimeout(f,0)})},mon:mon,post:post,ready:function(k){return !!ok[k||'soldier']},MONT:MONT};
})();
