const x=G.x;let sc,phase,t,wait,winner,mode,tapA,tapB,msg;
function startRound(){phase='ready';t=0;wait=G.rnd(1.4,4);msg=''; mode=G.pick(['react','react','race']);tapA=0;tapB=0}
function award(p,why){if(phase==='res')return;phase='res';t=0;winner=p;sc[p]++;msg=why;G.sfx(p?'ok':'good');if(sc[p]>=3){setTimeout(()=>G.over('Oyuncu '+(p+1)+' kazandı!'),900)}}
function press(p){if(G.state!=='play')return;
 if(phase==='ready'||phase==='wait'){if(mode==='react'){award(1-p,'Erken bastı!');return}}
 if(phase==='go'&&mode==='react'){award(p,'Hızlı!');return}
 if(phase==='go'&&mode==='race'){if(p===0)tapA++;else tapB++;G.sfx('tap');if(tapA>=15)award(0,'Yarışı aldı');else if(tapB>=15)award(1,'Yarışı aldı')}}
/* ---- görünüm: kovboy kasabasında öğle düellosu ---- */
OY.sahne((x,W,H)=>{OY.dose(x,OY.doku('kum','#a8743a','#e0b06a'),0,0,W,H,1.4);const r=OY.rng(4);for(let i=0;i<60;i++){const X=r()*W,Y=r()*H,s=3+r()*9;x.fillStyle='rgba(80,45,15,.4)';x.beginPath();x.ellipse(X,Y+s*.4,s*1.2,s*.6,0,0,7);x.fill();x.fillStyle='#b98a52';x.beginPath();x.ellipse(X,Y,s,s*.65,r(),0,7);x.fill()}x.fillStyle='rgba(60,25,5,.35)';x.fillRect(0,0,W,H)},{yan:.35});
const DU={};
function yarim(p){const w=G.W,h=G.H/2;return OY.tuval(w,h,x=>{const y=h*.66;x.fillStyle=OY.lin(x,0,0,0,y,p?['#24305e','#7a3f5a','#e0803f']:['#2e86c9','#8cc6e8','#f6dfae']);x.fillRect(0,0,w,y);x.fillStyle=p?'#ffcf7a':'#fff4cf';x.beginPath();x.arc(w*.42,h*.3,h*.07,0,7);x.fill();
  x.fillStyle=p?'#7a3430':'#c98552';for(const[a,b,c]of[[.02,.28,.2],[.3,.16,.12],[.82,.3,.16]]){OY.yol(x,[w*a-w*.02,y,w*a+w*.03,y-h*b,w*(a+c)-w*.03,y-h*b,w*(a+c)+w*.03,y]);x.fill()}
  const ev=(X,W2,H2,c,ts)=>{x.save();x.translate(X,y);x.beginPath();x.rect(0,-H2,W2,H2);x.clip();OY.dose(x,OY.doku('ahsap',OY.koyu(c,.4),c,3),0,-H2,W2,H2,.5);x.restore();x.fillStyle='rgba(0,0,0,.25)';for(let k=1;k<8;k++)x.fillRect(X,y-H2+k*H2/8,W2,1.6);x.fillStyle='#2a1608';x.fillRect(X+W2*.38,y-H2*.42,W2*.24,H2*.42);for(const q of[.1,.7]){x.fillStyle=p?'#ffca5a':'#3a4a52';x.fillRect(X+W2*q,y-H2*.75,W2*.2,H2*.22)}x.fillStyle=OY.koyu(c,.5);x.fillRect(X-4,y-H2*.5,W2+8,H2*.06);x.fillRect(X-2,y-H2*.5,4,H2*.5);x.fillRect(X+W2-2,y-H2*.5,4,H2*.5);if(ts){x.fillStyle='#f2e3c0';x.fillRect(X+W2*.16,y-H2*.98,W2*.68,H2*.16);x.fillStyle='#5a2a10';x.font='900 '+H2*.12+'px "Bricolage Grotesque",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ts,X+W2/2,y-H2*.9)}};
  ev(-w*.04,w*.3,h*.42,'#9a6136');ev(w*.74,w*.3,h*.36,'#80502c','SALOON');
  x.save();x.beginPath();x.rect(0,y,w,h-y);x.clip();OY.dose(x,OY.doku('kum',p?'#7a4a24':'#b98548',p?'#b5733a':'#ecc07a'),0,y,w,h-y,.8);x.fillStyle=OY.lin(x,0,y,0,h,['rgba(60,25,5,.5)','rgba(60,25,5,.05)']);x.fillRect(0,y,w,h-y);x.fillStyle='rgba(90,50,20,.22)';OY.yol(x,[w*.42,y,w*.45,y,w*.28,h,w*.14,h]);x.fill();OY.yol(x,[w*.55,y,w*.58,y,w*.86,h,w*.72,h]);x.fill();x.restore();
  x.fillStyle='#3f6b2e';for(const[X,s]of[[w*.33,h*.1],[w*.66,h*.08]]){OY.rr(x,X-s*.16,y-s,s*.32,s*1.05,s*.16);x.fill();OY.rr(x,X-s*.5,y-s*.7,s*.2,s*.4,s*.1);x.fill();x.fillRect(X-s*.45,y-s*.42,s*.4,s*.16);OY.rr(x,X+s*.3,y-s*.85,s*.2,s*.42,s*.1);x.fill();x.fillRect(X,y-s*.55,s*.45,s*.16)}})}
DU.kov=(p,d)=>OY.hafiza('kov'+p+d,()=>OY.tuval(110,150,x=>{x.translate(55,78);const c=p?'#a32418':'#2a5f9e';x.fillStyle='rgba(40,15,0,.45)';x.beginPath();x.ellipse(0,66,38,8,0,0,7);x.fill();if(d===2){x.translate(0,14);x.rotate(.18)}
  x.fillStyle='#2b3a55';OY.yol(x,[-16,18,16,18,20,62,6,62,0,32,-6,62,-20,62]);x.fill();x.fillStyle='#4a2812';OY.rr(x,-24,54,19,13,4);x.fill();OY.rr(x,5,54,19,13,4);x.fill();
  x.fillStyle=c;x.save();x.translate(-19,-18);x.rotate(d===1?.2:.35);OY.rr(x,-7,0,13,34,6);x.fill();x.fillStyle='#e8b48a';x.beginPath();x.arc(0,36,6,0,7);x.fill();x.restore();x.save();x.translate(19,-18);x.rotate(d===1?-1.5:-.35);x.fillStyle=c;OY.rr(x,-6,0,13,34,6);x.fill();x.fillStyle='#e8b48a';x.beginPath();x.arc(0,36,6,0,7);x.fill();if(d===1){x.fillStyle='#2a2d31';x.fillRect(-2,38,6,22);x.fillRect(-9,36,13,7);x.fillStyle='#ffdf7a';OY.yildizYol(x,12,.4,6);x.save();x.translate(1,68);OY.yildizYol(x,13,.4,6);x.fill();x.restore()}x.restore();
  x.fillStyle=OY.lin(x,-20,0,20,0,[OY.acik(c,.12),OY.koyu(c,.3)]);OY.rr(x,-21,-24,42,46,11);x.fill();x.fillStyle='#4a2c14';OY.yol(x,[-21,-18,-9,-24,-5,22,-21,22]);x.fill();OY.yol(x,[21,-18,9,-24,5,22,21,22]);x.fill();x.fillStyle='#ffc637';x.save();x.translate(-13,-6);OY.yildizYol(x,6,.5);x.fill();x.restore();x.fillStyle='#2a1608';x.fillRect(-20,16,40,7);x.fillStyle='#ffc637';x.fillRect(-5,15,10,9);
  x.fillStyle='#e8b48a';OY.rr(x,-13,-50,26,28,11);x.fill();x.fillStyle='#e0d4b8';OY.yol(x,[-15,-27,15,-27,0,-10]);x.fill();x.fillStyle='#2a1a10';x.beginPath();x.arc(-5,-38,2,0,7);x.arc(5,-38,2,0,7);x.fill();x.fillRect(-8,-43,6,2);x.fillRect(2,-43,6,2);x.fillStyle='#4a2c14';x.beginPath();x.ellipse(0,-30.500,8,2.6,0,0,7);x.fill();
  x.fillStyle='#3a2010';x.beginPath();x.ellipse(0,-47,31,6.500,0,0,7);x.fill();x.fillStyle=OY.lin(x,-16,0,16,0,['#7a4c26','#4a2a12']);x.beginPath();x.moveTo(-17,-48);x.quadraticCurveTo(-16,-73,-6,-70);x.quadraticCurveTo(0,-66,6,-70);x.quadraticCurveTo(16,-73,17,-48);x.fill();x.fillStyle=c;x.fillRect(-17,-53,34,5)}));
DU.lam=(c)=>OY.hafiza('lam'+c,()=>OY.tuval(120,120,x=>{x.translate(60,60);x.fillStyle=OY.rad(x,0,0,60,[OY.alfa(c,.9),OY.alfa(c,.3),OY.alfa(c,0)]);x.fillRect(-60,-60,120,120);x.fillStyle='#1c1410';x.beginPath();x.arc(0,0,25,0,7);x.fill();x.fillStyle=OY.rad(x,0,0,21,[OY.acik(c,.75),c,OY.koyu(c,.35)],-6,-7);x.beginPath();x.arc(0,0,21,0,7);x.fill()}));
G.run({key:'duello',init(){sc=[0,0];startRound()},
 down(a,b){press(b<G.H/2?1:0)},
 key_(e,d){if(!d)return;if(e.key==='a'||e.key==='A'){press(1);return true}if(e.key==='l'||e.key==='L'||e.key===' '){press(0);return true}},
 update(dt){t+=dt;if(phase==='ready'&&t>wait*.35){phase='wait'}if(phase==='wait'&&t>wait){phase='go';t=0;G.sfx('good')}
  if(phase==='res'&&t>1.3&&sc[0]<3&&sc[1]<3)startRound()},
 draw(){const h=G.H/2;OY.dt();if(DU.k!==G.W+'|'+G.H){DU.k=G.W+'|'+G.H;DU.y=[yarim(0),yarim(1)]}if(!sc)return;
  for(const p of[0,1]){x.save();if(p===1){x.translate(G.W,h);x.rotate(Math.PI)}else x.translate(0,h);
   const go=phase==='go'&&mode==='react',son=phase==='res',kz=son&&winner===p;x.drawImage(DU.y[p],0,0,G.W,h);
   if(son){x.fillStyle=kz?'rgba(20,150,80,.42)':'rgba(20,5,0,.62)';x.fillRect(0,0,G.W,h)}else if(go){x.fillStyle='rgba(30,220,110,.38)';x.fillRect(0,0,G.W,h)}
   OY.koy(x,DU.kov(p,son?(kz?1:2):phase==='go'?1:0),G.W*.5,h*.62,0,Math.min(1.25,h/330));
   if(!son)OY.koy(x,DU.lam(phase==='go'?'#22d66f':'#e0301c'),G.W*.14,h*.2,0,.8);
   x.fillStyle='#0a0a0a';OY.yol(x,[0,h*.84,G.W,h*.79,G.W,h,0,h]);x.fill();
   G.text('Oyuncu '+(p+1),G.W*.5,h*.1,20,'#fff');G.text(sc[p],G.W*.86,h*.2,64,'#ffb400');
   let m=son?(kz?'KAZANDIN! '+msg:'Kaybettin'):mode==='react'?(go?'ŞİMDİ!':phase==='go'?'':'Yeşili bekle…'):(phase==='go'?'DOKUN DOKUN! '+(p?tapB:tapA)+'/15':'Hızlı dokunma yarışı…');
   G.text(m,G.W/2,h*.91,go?34:24,go||kz?'#3df08a':'#fff');x.restore()}}
});
