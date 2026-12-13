const x=G.x;let rot,spd,stuck,left,lvl,flying,cx,cy,R,t,flash,dirT;
function load(){const n=Math.min(5+lvl,14);left=n;stuck=[];flying=null;rot=0;t=0;dirT=0;
 const pre=Math.min(lvl,6);for(let i=0;i<pre;i++)stuck.push(i/pre*6.28+G.rnd(-.15,.15))}
function speed(){const base=1.5+lvl*.18;const m=lvl%3;return m===0?base:m===1?base*(1+Math.sin(t*1.6)*.7):(Math.floor(t/2)%2?-1:1)*base}
/* ---- görünüm: ahşap atölye, kütük kesiti, çelik bıçak ---- */
OY.sahne((x,W,H,A)=>{const n=Math.ceil(H/96),r=OY.rng(5);for(let i=0;i<n;i++){const d=OY.doku('ahsap','#2a170b','#553217',i%3+2);x.save();x.translate(-(r()*200),i*96);x.scale(1,1);OY.dose(x,d,0,0,W+260,94,1.5);x.restore();x.fillStyle='rgba(0,0,0,.75)';x.fillRect(0,i*96+92,W,4);x.fillStyle='rgba(255,220,170,.07)';x.fillRect(0,i*96,W,2);for(let k=0;k<W/300;k++){const X=r()*W;x.fillStyle='#0f0905';x.beginPath();x.arc(X,i*96+16,3,0,7);x.arc(X,i*96+76,3,0,7);x.fill()}}
 const cx=A.x+A.w/2;x.fillStyle=OY.rad(x,cx,A.y+A.h*.36,H*.75,['rgba(255,200,110,.45)','rgba(120,60,20,.1)','rgba(0,0,0,.8)']);x.fillRect(0,0,W,H)},{yan:.25});
const BC={};
function hazirla(){BC.R=R;const S=R+12;BC.kut=OY.tuval(S*2,S*2,x=>{x.translate(S,S);const r=OY.rng(9);x.beginPath();for(let i=0;i<60;i++){const a=i/60*6.283,q=R+(r()-.5)*3.5;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath();x.fillStyle='#3a2212';x.fill();x.save();x.clip();OY.dose(x,OY.doku('deri','#24140a','#5a381d'),-S,-S,2*S,2*S,.4);x.restore();x.save();x.beginPath();x.arc(0,0,R*.9,0,7);x.clip();OY.dose(x,OY.doku('cam','#c08f52','#e8c48a',4),-S,-S,2*S,2*S,.5);for(let i=13;i>0;i--){const q=R*.9*i/13;x.fillStyle=i%2?'rgba(120,70,25,.28)':'rgba(255,230,180,.2)';x.beginPath();for(let k=0;k<=40;k++){const a=k/40*6.283;x.lineTo(Math.cos(a)*q*(1+Math.sin(a*3+i)*.025)+R*.03,Math.sin(a)*q*(1+Math.cos(a*2+i)*.025))}x.fill()}for(let i=0;i<5;i++){const a=r()*6.28,l=R*(.4+r()*.45);x.fillStyle='rgba(60,30,10,.65)';OY.yol(x,[Math.cos(a)*R*.12,Math.sin(a)*R*.12,Math.cos(a+.02)*l*.6-2,Math.sin(a+.02)*l*.6,Math.cos(a)*l,Math.sin(a)*l,Math.cos(a-.02)*l*.6+2,Math.sin(a-.02)*l*.6+2]);x.fill()}x.restore()});
 BC.isik=OY.tuval(S*2,S*2,x=>{x.translate(S,S);x.beginPath();x.arc(0,0,R+1,0,7);x.fillStyle=OY.lin(x,-R*.7,-R*.8,R*.7,R*.8,['rgba(255,230,180,.28)','rgba(0,0,0,0)','rgba(0,0,0,.5)']);x.fill()});
 const L=R*1.05;BC.bic=OY.tuval(30,L+12,x=>{x.translate(15,4);x.fillStyle='rgba(0,0,0,.35)';OY.yol(x,[-5,L*.52,-5,L*.2,3,4,9,L*.2,9,L*.52,6,L,-3,L]);x.fill();x.fillStyle=OY.lin(x,-8,0,8,0,['#f6f9fc','#c3ccd6','#7d8894']);OY.yol(x,[0,0,7,L*.16,8,L*.52,-8,L*.52,-8,L*.2]);x.fill();x.fillStyle='rgba(70,82,96,.5)';OY.yol(x,[0,0,7,L*.16,8,L*.52,1,L*.52]);x.fill();x.fillStyle='rgba(255,255,255,.8)';OY.yol(x,[-8,L*.2,-1,L*.02,-5,L*.22,-5.500,L*.5,-8,L*.5]);x.fill();x.fillStyle=OY.lin(x,0,L*.5,0,L*.57,['#e8c25a','#8a6410']);OY.rr(x,-12,L*.51,24,L*.065,2);x.fill();x.save();OY.rr(x,-6,L*.57,12,L*.4,4);x.clip();OY.dose(x,OY.doku('ceviz'),-6,L*.57,12,L*.4,.2);x.fillStyle=OY.lin(x,-6,0,6,0,['rgba(255,255,255,.3)','rgba(0,0,0,0)','rgba(0,0,0,.55)']);x.fillRect(-6,L*.57,12,L*.4);x.restore();x.fillStyle='#e8c25a';for(const q of[.66,.77,.88]){x.beginPath();x.arc(0,L*q,1.9,0,7);x.fill()}});BC.L=L}
G.run({key:'bicak',init(){lvl=0;cx=G.W/2;cy=G.H*.36;R=Math.min(G.W*.24,G.H*.16);load();flash=0},
 resize(){cx=G.W/2;cy=G.H*.36;R=Math.min(G.W*.24,G.H*.16)},
 down(){throw_()},key_(e,d){if(d&&e.key===' '){throw_();return true}},
 update(dt){t+=dt;flash=Math.max(0,flash-dt*4);rot+=speed()*dt;
  if(flying){flying.y-=1900*dt;if(flying.y<=cy+R+8){const a=((Math.PI/2-rot)%6.2832+6.2832)%6.2832;
    for(const s of stuck){let d=Math.abs(s-a)%6.2832;if(d>3.1416)d=6.2832-d;if(d<.17){flash=1;G.sfx('bad');flying=null;return G.over()}}
    stuck.push(a);flying=null;G.setScore(G.score+1);G.sfx('tap');try{YS.note(60+stuck.length%8*2,.2,.1)}catch(e){}
    if(left<=0){lvl++;G.bump();G.pause('Tahta parçalandı!','Bölüm <b>'+(lvl+1)+'</b> geliyor','Devam',()=>load())}}}},
 draw(){const t2=OY.dt();if(!stuck)return;if(BC.R!==R)hazirla();const bic=(px,py)=>x.drawImage(BC.bic,px-15,py-4,30,BC.L+12);
  x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(cx+10,cy+18,R+6,R+6,0,0,7);x.fill();
  x.save();x.translate(cx,cy);x.rotate(rot);for(const a of stuck){x.save();x.rotate(a-Math.PI/2);bic(0,R-R*.28);x.restore()}x.restore();
  const kz=flash>0?(Math.random()-.5)*5*flash:0;OY.koy(x,BC.kut,cx+kz,cy+kz,rot);OY.koy(x,BC.isik,cx+kz,cy+kz);
  if(BC.n!==undefined&&stuck.length>BC.n&&G.state==='play'&&BC.l===lvl)OY.sac(cx,cy+R,14,{renk:['#e8c48a','#b8834a','#6b4522'],hiz:220,aci:1.57,yay:2.4,yer:900,omur:.6,boy:4,tip:'kare'});BC.n=stuck.length;BC.l=lvl;
  const ky=flying?flying.y:G.H*.86;if(left>0||flying)bic(cx,ky-R*.55);OY.parca(x,t2);
  const n=left-(flying?0:1);for(let i=0;i<n;i++){x.save();x.translate(28,G.H*.9-i*20);x.rotate(Math.PI/2);x.scale(.42,.42);bic(0,-BC.L/2);x.restore()}
  G.text('Bölüm '+(lvl+1),G.W/2,G.H*.12,20,'#ffd9a0')}
});
function throw_(){if(flying||G.state!=='play'||left<=0)return;flying={y:G.H*.86};left--;G.sfx('jump')}
