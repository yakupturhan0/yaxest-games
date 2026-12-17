/* Yaxest Diyarı · Piksel Macera görünümü (YPX)
   Karakter ve canavar sprite'ları: "Ninja Adventure" paketi, Pixel-boy & AAA, CC0 (px/LICENSE-NinjaAdventure-CC0.txt).
   Menüden "Görünüm: Piksel" açılınca kahramanlar ve canavarlar 16×16 sprite'larla, keskin (bulanıksız) büyütülerek çizilir.
   Sayfa düzeni: sütunlar yön (aşağı, yukarı, sol, sağ); karakterde 0-3 yürüme, 4 saldırı; canavarda 0-3 yürüme. */
(function(){
var META={"S":{"C:Knight":[0,0,64,112],"C:RedGladiator":[64,0,64,112],"C:GladiatorBlue":[128,0,64,112],"C:KnightGold":[192,0,64,112],"C:SorcererBlack":[256,0,64,112],"C:SorcererOrange":[320,0,64,112],"C:Monk":[384,0,64,112],"C:Princess":[448,0,64,112],"C:Hunter":[512,0,64,112],"C:Woman":[576,0,64,112],"C:NinjaDark":[640,0,64,112],"C:NinjaRed":[704,0,64,112],"C:Master":[768,0,64,112],"C:Boy":[832,0,64,112],"C:Skeleton":[896,0,64,112],"C:SkeletonDemon":[960,0,64,112],"C:Statue":[0,112,64,112],"M:Slime":[64,112,64,64],"M:Beast2":[128,112,64,64],"M:Beast":[192,112,64,64],"M:Mole2":[256,112,64,64],"M:Cyclope2":[320,112,64,64],"M:Mouse":[384,112,64,64],"M:Butterfly":[448,112,64,64],"M:Racoon":[512,112,64,64],"M:SpiderRed":[576,112,64,64],"M:Bamboo":[640,112,64,64],"M:BlueBat":[704,112,64,64],"M:Lizard2":[768,112,64,64],"M:Bear":[832,112,64,64],"M:Spirit":[896,112,64,64],"M:Dragon":[960,112,64,64],"M:Slime2":[0,224,64,64],"M:ButterflyBlue":[64,224,64,64],"M:Octopus2":[128,224,64,64],"M:Mushroom":[192,224,64,64],"M:Reptile2":[256,224,64,64],"M:Mollusc":[320,224,64,64],"M:GoldRacoon":[384,224,64,64],"M:Snake3":[448,224,64,64],"M:Larva":[512,224,64,64],"M:Eye":[576,224,64,64],"M:Owl":[640,224,64,64],"M:Grey Trex":[704,224,64,64],"M:Reptile":[768,224,64,64],"M:Panda":[832,224,64,64],"M:Flam2":[896,224,64,64],"M:SkullBlue":[960,224,64,64],"M:Mole":[0,288,64,64],"M:AxolotBlue":[64,288,64,64],"M:Larva2":[128,288,64,64],"M:Snake":[192,288,64,64],"M:TRex":[256,288,64,64],"M:BambooYellow":[320,288,64,64],"M:Spirit2":[384,288,64,64],"M:KappaGreen":[448,288,64,64],"M:Lizard":[512,288,64,64],"M:Owl2":[576,288,64,64],"M:GreenOctopus":[640,288,64,64],"M:Flam":[704,288,64,64],"M:Axolot":[768,288,64,64],"M:Cyclope":[832,288,64,64],"M:DragonYellow":[896,288,64,64],"M:Eye2":[960,288,64,64],"M:Snake4":[0,352,64,64]},"CH":{"savasci":"C:Knight","savasci_f":"C:RedGladiator","tank":"C:GladiatorBlue","tank_f":"C:KnightGold","buyucu":"C:SorcererBlack","buyucu_f":"C:SorcererOrange","sifaci":"C:Monk","sifaci_f":"C:Princess","okcu":"C:Hunter","okcu_f":"C:Woman","suikastci":"C:NinjaDark","suikastci_f":"C:NinjaRed","yaxest":"C:Master","def":"C:Boy"},"MO":{"slime":"M:Slime","wolf":"M:Beast2","boar":"M:Beast","golem":"M:Mole2","alpha":"M:Beast2","skel":"C:Skeleton","lich":"C:SkeletonDemon","guardian":"M:Cyclope2","rabbit":"M:Mouse","bee":"M:Butterfly","fox":"M:Racoon","spider":"M:SpiderRed","treant":"M:Bamboo","bat":"M:BlueBat","scorpion":"M:Lizard2","bear":"M:Bear","wraith":"M:Spirit","drake":"M:Dragon","goldslime":"M:Slime2","queen":"M:ButterflyBlue","leviathan":"M:Octopus2","mushroom":"M:Mushroom","frog":"M:Reptile2","snail":"M:Mollusc","goblin":"M:GoldRacoon","snake":"M:Snake3","beetle":"M:Larva","wisp":"M:Eye","harpy":"M:Owl","gargoyle":"M:Grey Trex","icewolf":"M:Reptile","yeti":"M:Panda","frostwraith":"M:Flam2","iceelem":"M:SkullBlue","mammoth":"M:Mole","frostdrake":"M:AxolotBlue","sandworm":"M:Larva2","cobra":"M:Snake","mummy":"C:Statue","sandelem":"M:TRex","sphinx":"M:BambooYellow","djinn":"M:Spirit2","bogtoad":"M:KappaGreen","leech":"M:Lizard","croc":"M:Reptile2","hag":"M:Owl2","fenbeast":"M:GreenOctopus","swampdrake":"M:Dragon","magmaslime":"M:Flam","imp":"M:Axolot","lavagolem":"M:Cyclope","hellhound":"M:Beast","salamander":"M:Lizard2","lavadrake":"M:DragonYellow","warden":"M:Cyclope","frostking":"M:SkullBlue","pharaoh":"M:Eye2","hydra":"M:Snake4","magmalord":"M:Flam","stormtitan":"M:Cyclope2","elder":"M:Grey Trex","voidlord":"M:Beast2"}},img=new Image(),ok=false;img.onload=function(){ok=true};/* açılış sırası: atlas yalnız 2B için; 3B açıksa 3B hazır olduktan sonra iner */(window.Y3B?Y3B.sonra:function(f){f()})(function(){img.src='px/px-atlas.png?v=1'});
var on=true;try{on=localStorage.getItem('yd-pix')!=='0'}catch(e){}/* varsayılan: piksel */
/* 11 Aralık: oyuncular kendi tasarladığı karakteri görmek istedi. Varsayılan yeniden 'own' (kendi tasarımın pikselleşir);
   herkes bir kez 'own'a alınır, Ayarlar → Piksel karakter ile Asker/Kahraman seçilebilir. */
var pk='own';try{if(localStorage.getItem('yd-pixk3')!=='1'){localStorage.setItem('yd-pixk','own');localStorage.setItem('yd-pixk3','1')}pk=localStorage.getItem('yd-pixk')||'own'}catch(e){}
/* ---------- pikselleştirici: herhangi bir vektör çizimi küçük tuvale çizip keskin kenarlı, kısıtlı renkli piksel sprite'a çevirir ---------- */
var PXC=new Map();
function pixelize(key,bx,by,bw,bh,k,draw){var e=PXC.get(key);if(e)return e;var w=Math.ceil(bw/k),h=Math.ceil(bh/k),cv=document.createElement('canvas');cv.width=w+2;cv.height=h+2;var g=cv.getContext('2d');g.save();g.translate(1,1);g.scale(1/k,1/k);g.translate(-bx,-by);try{draw(g)}catch(er){}g.restore();
  var id=g.getImageData(0,0,w+2,h+2),d=id.data,W2=w+2,H2=h+2,sol=new Uint8Array(W2*H2);
  for(var i=0;i<d.length;i+=4){var a=d[i+3];if(a<100){d[i+3]=0;continue}var f=255/a;d[i]=Math.min(255,Math.round(d[i]*f/20)*20);d[i+1]=Math.min(255,Math.round(d[i+1]*f/20)*20);d[i+2]=Math.min(255,Math.round(d[i+2]*f/20)*20);d[i+3]=255;sol[i>>2]=1}
  /* bina/eşya (k>=3): üst-sol kenarda ışık, alt-sağ kenarda gölge, ince taş/ahşap greni; böylece düz vektör renkleri elle çizilmiş piksel hissine döner */
  if(k>=3){var cp=new Uint8ClampedArray(d);for(var y=0;y<H2;y++)for(var x=0;x<W2;x++){var j=y*W2+x;if(!sol[j])continue;var q=j*4,t=0,up=y===0||!sol[j-W2],lf=x===0||!sol[j-1],dn=y===H2-1||!sol[j+W2],rt=x===W2-1||!sol[j+1];
      if(up)t+=30;else if(y>1&&!sol[j-W2*2])t+=12;if(lf)t+=16;if(dn)t-=36;if(rt)t-=24;
      var hh=((x*73856093)^(y*19349663))>>>0;hh=(hh%97)/97;if(hh>.86)t+=9;else if(hh<.12)t-=9;
      cp[q]=Math.max(0,Math.min(255,d[q]+t));cp[q+1]=Math.max(0,Math.min(255,d[q+1]+t));cp[q+2]=Math.max(0,Math.min(255,d[q+2]+t*.9))}
    d.set(cp)}
  /* Kış Şenliği: büyük yapı ve ağaçların üst kenarlarında kar örtüsü (çatı, dal, tabela) */
  if(k>=3&&bw>=70&&bh>=60&&window.YSN&&YSN.on()){var sc2=new Uint8ClampedArray(d);for(var y=0;y<H2;y++)for(var x=0;x<W2;x++){var j=y*W2+x;if(!sol[j])continue;var ud=9;for(var u=1;u<=4;u++){if(y-u<0||!sol[j-W2*u]){ud=u;break}}
      var hh2=(((x*2654435761)^(y*40503))>>>0)%100/100,sn=ud===1||(ud===2&&hh2<.55)||(ud===3&&hh2<.18);
      if(sn){var q=j*4,sh2=ud===1?0:ud===2?-8:-18;sc2[q]=244+sh2;sc2[q+1]=249+sh2;sc2[q+2]=255+(sh2>>1)}}
    d.set(sc2)}
  /* 1 piksellik koyu dış çizgi */for(var y=0;y<H2;y++)for(var x=0;x<W2;x++){var j=y*W2+x;if(sol[j])continue;if((x>0&&sol[j-1])||(x<W2-1&&sol[j+1])||(y>0&&sol[j-W2])||(y<H2-1&&sol[j+W2])){var q=j*4;d[q]=22;d[q+1]=15;d[q+2]=38;d[q+3]=255}}
  g.putImageData(id,0,0);e={c:cv,bx:bx-k,by:by-k,k:k};PXC.set(key,e);if(PXC.size>900){var it=PXC.keys();for(var n=0;n<150;n++)PXC.delete(it.next().value)}return e}
/* kendi tasarımın: klasik karakter çiziminden piksel sprite (4 yürüme karesi + duruş + saldırı), sola bakınca aynalanır */
function selfHero(c,x,y,o){if(!window.YL||!o.ap)return false;var key;try{key=JSON.stringify(o.ap)}catch(e){return false}var fr=o.atk?5:(o.mv?Math.floor(o.t*9)%4:4);
  var e=pixelize('h|'+key+'|'+fr,-44,-104,88,118,2.6,function(g){YL.hero(g,0,0,o.ap,fr===4?0:fr===5?.35:fr*.1745,fr<4,1)});
  c.save();c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(x,y-2,15,5,0,0,6.283);c.fill();if(o.alpha!=null)c.globalAlpha*=o.alpha;var flip=(o.fx||0)<-.2;
  c.imageSmoothingEnabled=false;var w=e.c.width*e.k,h=e.c.height*e.k,dx=Math.round(x+e.bx),dy=Math.round(y+e.by-2);
  if(flip){c.translate(x*2,0);c.scale(-1,1)}c.drawImage(e.c,dx,dy,w,h);if(o.flash){c.globalCompositeOperation='lighter';c.globalAlpha*=o.flash;c.drawImage(e.c,dx,dy,w,h)}c.restore();return true}
function dirOf(fx,fy){return Math.abs(fx)>Math.abs(fy)*1.05?(fx<0?2:3):(fy<0?1:0)}
function blit(c,key,col,row,x,y,sc,alpha,flash){var r=META.S[key];if(!r||!ok)return false;var sx=r[0]+col*16,sy=r[1]+row*16;
  c.save();c.imageSmoothingEnabled=false;if(alpha!=null)c.globalAlpha*=alpha;var w=16*sc,dx=Math.round(x-w/2),dy=Math.round(y-w);c.drawImage(img,sx,sy,16,16,dx,dy,w,w);
  if(flash){c.globalCompositeOperation='lighter';c.globalAlpha*=flash;c.drawImage(img,sx,sy,16,16,dx,dy,w,w)}c.restore();return true}
function chKey(cls,ap,founder){if(founder)return META.CH.yaxest;var f=ap&&ap.g==='f';return META.CH[(cls||'def')+(f?'_f':'')]||META.CH[cls]||META.CH.def}
/* kahraman: ayak noktası (x,y) */
function hero(c,x,y,o){/* varsayılan: kendi tasarımın pikselleşir; istenirse paket karakteri ya da animasyonlu Asker. o.pk: başka oyuncunun kendi seçimi */var pk0=pk;pk=o.pk||pk;try{return heroK(c,x,y,o)}finally{pk=pk0}}
function heroK(c,x,y,o){if(pk==='soldier'&&window.YTR&&YTR.ready()&&YTR.hero(c,x,y,o,o.st))return true;if(pk==='own'||(o.ap&&o.ap.body==='svg'))return selfHero(c,x,y,o);var k=chKey(o.cls,o.ap,o.founder),d=dirOf(o.fx||0,o.fy||1),row=o.atk?4:(o.mv?Math.floor(o.t*9)%4:0);
  c.save();c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(x,y-2,15,5,0,0,6.283);c.fill();c.restore();
  return blit(c,k,d,row,x,y+2,4,o.alpha,o.flash)}
/* canavar: konumu ve hareketi izlenir, yön hareketten (durunca oyuncuya doğru) */
function mon(c,m,t,px,py){if(window.YTR&&YTR.mon(c,m,t,px,py))return true;var k=META.MO[m.type];if(!k||!ok)return false;var vx=m.x-(m._qx==null?m.x:m._qx),vy=m.y-(m._qy==null?m.y:m._qy);m._qx=m.x;m._qy=m.y;var mv=Math.abs(vx)+Math.abs(vy)>.15;
  if(mv){m._qd=dirOf(vx,vy)}else if(m._qd==null||Math.random()<.02)m._qd=dirOf(px-m.x,py-m.y);
  var sc=Math.max(3,Math.round(m.sz*2.3/16));if(m.boss)sc=Math.max(sc,7);else if(m.elite)sc+=1;var fr=Math.floor(t*(mv?8:3.5)+(m.bob||0)*3)%4;
  c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(m.x,m.y+m.sz*.55,sc*6,sc*2,0,0,6.283);c.fill();c.restore();
  if(m.elite||m.boss){c.save();c.globalAlpha=.35+.15*Math.sin(t*4);c.fillStyle=m.boss?'rgba(255,157,61,.5)':'rgba(192,124,255,.5)';c.beginPath();c.ellipse(m.x,m.y+m.sz*.55,sc*8,sc*2.8,0,0,6.283);c.fill();c.restore()}
  return blit(c,k,m._qd,fr,m.x,m.y+m.sz*.6,sc,m.slow>0?.85:null,m.hit>0?Math.min(.8,m.hit/5):0)}
function set(v){on=!!v;try{localStorage.setItem('yd-pix',on?'1':'0')}catch(e){}}
function cached(c,key,x,y,bx,by,bw,bh,draw){var e=pixelize(key,bx,by,bw,bh,3,draw);c.save();c.imageSmoothingEnabled=false;c.drawImage(e.c,Math.round(x+e.bx),Math.round(y+e.by),e.c.width*3,e.c.height*3);c.restore()}
/* NPC ve köylüler (YA.person) de pikselleşir: duruşta 4, yürürken 4 kare */
if(window.YA&&YA.person&&!YA.person.__px){var OP=YA.person;YA.person=function(ctx,x,y,o,t,mv){if(!on||ctx.__px)return OP.apply(this,arguments);var k;try{k=JSON.stringify(o)}catch(e){return OP.apply(this,arguments)}var fr=mv?Math.floor(t*9)%4:Math.floor(t*1.6)%4,tt=mv?fr*.1745:fr*.62;
  cached(ctx,'p|'+k+'|'+(mv?1:0)+'|'+fr,x,y,-42,-104,84,124,function(g){g.__px=1;OP.call(YA,g,0,0,o,tt,mv)})};YA.person.__px=1}
/* svg karakter resmi sonradan yüklenirse boş piksel kopyaları at */addEventListener('yl-img',function(){PXC.forEach(function(v,k){if(k.charAt(0)==='h')PXC.delete(k)})});
window.YPX={cached:cached,pk:function(v){if(v){pk=v;try{localStorage.setItem('yd-pixk',v)}catch(e){}}return pk},clear:function(){PXC.clear()},on:function(){return on&&ok},want:function(){return on},set:set,hero:hero,mon:mon,ready:function(){return ok}};
})();
