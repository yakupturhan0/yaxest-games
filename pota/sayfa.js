const x=G.x;let ball,hoop,lives,streak,drag,t0,rimL,rimR,sc,mov,msg,msgT,inAbove;
let GR=1400,SPM=1050;function phys(){GR=G.H*2.2;SPM=G.H*1.65}
function reset(){ball={x:G.W/2,y:G.H*.82,vx:0,vy:0,fly:false,r:15,rot:0};inAbove=false}
function pos(){hoop.y=G.H*.3;hoop.w=Math.max(68,96-sc*2)}
/* ---- görünüm: sokak sahası, tuğla duvar, deri top ---- */
OY.sahne((x,W,H,A)=>{const y=A.y+A.h*.76;OY.dose(x,OY.tugla('#8a4632','#4a3a34',6,10),0,0,W,y,1.1);
 x.fillStyle=OY.lin(x,0,0,0,y,['rgba(30,14,30,.75)','rgba(80,34,20,.25)','rgba(20,8,6,.55)']);x.fillRect(0,0,W,y);
 x.fillStyle='rgba(255,180,0,.8)';if(W>800)for(const[a,b]of[[-.62,.16],[-.42,.05]]){const X=A.x+A.w/2+A.w*a*2;OY.yol(x,[X,y,X+y*.5,0,X+y*.5+A.w*b,0,X+A.w*b,y]);x.fill()}
 x.fillStyle=OY.rad(x,A.x+A.w/2,A.y+A.h*.2,A.h*.7,['rgba(255,214,140,.55)','rgba(255,160,60,.15)','rgba(0,0,0,0)']);x.fillRect(0,0,W,y);
 x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,y-16,W,16);OY.dose(x,OY.doku('asfalt','#3a3f45','#5d646c'),0,y,W,H-y,.9);x.fillStyle='rgba(225,230,235,.7)';const cx=A.x+A.w/2;OY.yol(x,[cx-A.w*.34,y,cx-A.w*.325,y,cx-A.w*.47,H,cx-A.w*.5,H]);x.fill();OY.yol(x,[cx+A.w*.325,y,cx+A.w*.34,y,cx+A.w*.5,H,cx+A.w*.47,H]);x.fill();x.save();x.translate(cx,A.y+A.h*.86);x.scale(1,.28);x.beginPath();x.arc(0,0,A.w*.28,0,7);x.arc(0,0,A.w*.26,0,7,true);x.fill();x.restore();
 x.fillStyle=OY.lin(x,0,y,0,H,['rgba(0,0,0,.35)','rgba(0,0,0,0)','rgba(0,0,0,.45)']);x.fillRect(0,y,W,H-y)},{yan:.3});
const PO={};
function hazirla(){PO.k=G.W+'|'+G.H;const r=15;PO.top=OY.tuval(40,40,(x,w)=>{x.translate(20,20);x.save();x.beginPath();x.arc(0,0,r,0,7);x.clip();x.fillStyle='#d9691c';x.fillRect(-r,-r,30,30);const g=OY.rng(3);x.fillStyle='rgba(90,30,0,.35)';for(let i=0;i<150;i++){x.beginPath();x.arc((g()-.5)*30,(g()-.5)*30,.55,0,7);x.fill()}x.strokeStyle='#2b1206';x.lineWidth=1.5;x.beginPath();x.moveTo(-r,0);x.lineTo(r,0);x.moveTo(0,-r);x.lineTo(0,r);x.moveTo(-11,-r);x.quadraticCurveTo(-3,0,-11,r);x.moveTo(11,-r);x.quadraticCurveTo(3,0,11,r);x.stroke();x.restore()});
 PO.isik=OY.tuval(40,40,x=>{x.translate(20,20);x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=OY.rad(x,0,0,r*1.05,['rgba(255,240,200,.5)','rgba(255,220,160,.1)','rgba(0,0,0,.05)','rgba(0,0,0,.55)'],-5,-6);x.fill()})}
function pano(w){const k=Math.round(w);return OY.hafiza('pano'+k,()=>OY.tuval(k*1.5+30,k*1.1+70,(x,W,H)=>{const bw=k*1.5,bh=k*.95;x.translate(15,10);x.fillStyle='#3a3f46';x.fillRect(bw/2-9,bh-10,18,60);x.fillStyle='rgba(0,0,0,.4)';OY.rr(x,5,8,bw,bh,5);x.fill();x.save();OY.rr(x,0,0,bw,bh,5);x.clip();x.fillStyle=OY.lin(x,0,0,bw,bh,['#f7f4ee','#d9d5cc']);x.fillRect(0,0,bw,bh);x.fillStyle='#c5301f';const m=bh*.07;x.fillRect(0,0,bw,m);x.fillRect(0,bh-m,bw,m);x.fillRect(0,0,m,bh);x.fillRect(bw-m,0,m,bh);const a=bw*.31,b=bh*.36,e=bw*.38,d=bh*.46;x.fillRect(a,b,e,m*.8);x.fillRect(a,b+d-m*.8,e,m*.8);x.fillRect(a,b,m*.8,d);x.fillRect(a+e-m*.8,b,m*.8,d);x.fillStyle='rgba(255,255,255,.35)';OY.yol(x,[bw*.55,0,bw*.8,0,bw*.45,bh,bw*.2,bh]);x.fill();x.restore();x.fillStyle='#4a5058';OY.rr(x,bw/2-13,bh-12,26,16,3);x.fill()}))}
G.run({key:'pota',resize(){phys();if(hoop){pos();if(!ball.fly)reset()}},
 init(){phys();sc=0;lives=3;streak=0;hoop={x:G.W/2,y:0,w:96,dir:1};mov=false;pos();reset();drag=null;msgT=0},
 down(a,b){if(ball.fly)return;drag={x:a,y:b}},move(a,b){if(drag){drag.cx=a;drag.cy=b}},
 up(a,b){if(!drag||ball.fly)return;const dx=drag.x-a,dy=b-drag.y;drag=null;const l=Math.hypot(dx,dy);if(l<25||dy<10)return;const sp=Math.min(SPM,l*SPM/170);ball.vx=dx/l*sp;ball.vy=-dy/l*sp;ball.fly=true;G.sfx('jump')},
 update(dt){msgT-=dt;if(sc>=5){mov=true;hoop.x+=hoop.dir*(60+Math.min(120,sc*6))*dt;if(hoop.x>G.W-hoop.w/2-14)hoop.dir=-1;if(hoop.x<hoop.w/2+14)hoop.dir=1}
  if(!ball.fly)return;
  const st=4;for(let i=0;i<st;i++){const h=dt/st;const py=ball.y;ball.vy+=GR*h;ball.x+=ball.vx*h;ball.y+=ball.vy*h;ball.rot+=ball.vx*h*.02;
   const L=hoop.x-hoop.w/2,Rr=hoop.x+hoop.w/2,Y=hoop.y;
   if(ball.vy>0&&py<Y&&ball.y>=Y&&ball.x>L+4&&ball.x<Rr-4)inAbove=true;
   if(ball.vy>0&&inAbove&&ball.y>Y+30&&ball.x>L&&ball.x<Rr){score();return}
   for(const ex of[L,Rr]){const dx=ball.x-ex,dy=ball.y-Y,d=Math.hypot(dx,dy);if(d<ball.r+4&&d>0){const nx=dx/d,ny=dy/d;ball.x=ex+nx*(ball.r+4);ball.y=Y+ny*(ball.r+4);const vn=ball.vx*nx+ball.vy*ny;if(vn<0){ball.vx-=1.6*vn*nx;ball.vy-=1.6*vn*ny;ball.vx*=.8;ball.vy*=.8;G.sfx('tap')}}}
   if(ball.y<G.H*.08&&Math.abs(ball.x-hoop.x)<hoop.w){}
   if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx)*.7}if(ball.x>G.W-ball.r){ball.x=G.W-ball.r;ball.vx=-Math.abs(ball.vx)*.7}
   if(ball.y>G.H+40){miss();return}}},
 draw(){const t=OY.dt();if(!hoop||!ball)return;if(PO.k!==G.W+'|'+G.H)hazirla();const L=hoop.x-hoop.w/2,Rr=hoop.x+hoop.w/2,Y=hoop.y,w=hoop.w;
  const im=pano(w);x.drawImage(im,hoop.x-w*.75-15,Y-w*.95-6,im.W,im.H);
  const ic=inAbove&&ball.fly,sl=ic?Math.max(-6,Math.min(6,ball.vx*.02)):0;
  x.strokeStyle='#8a2510';x.lineWidth=5;x.beginPath();x.ellipse(hoop.x,Y,w/2,6,0,Math.PI,0);x.stroke();
  const top=()=>{const g=OY.golge(40,12,.45);if(!ball.fly)x.drawImage(g,ball.x-20,ball.y+9,40,12);OY.koy(x,PO.top,ball.x,ball.y,ball.rot);OY.koy(x,PO.isik,ball.x,ball.y)};
  if(ic)top();
  x.strokeStyle='rgba(250,248,240,.92)';x.lineWidth=1.8;x.beginPath();const n=7,b=w*.27,h=50;for(let i=0;i<=n;i++){const u=i/n-.5,u2=(i+1)/n-.5,u0=(i-1)/n-.5;for(const v of[u2,u0]){if(v<-.51||v>.51)continue;x.moveTo(hoop.x+u*w,Y+3);x.quadraticCurveTo(hoop.x+(u+v)*.5*w*.72+sl,Y+20,hoop.x+v*b*2*.9+sl,Y+h+(ic?6:0))}}x.stroke();x.beginPath();x.ellipse(hoop.x+sl,Y+h*.45,w*.36,4,0,0,Math.PI);x.stroke();
  x.strokeStyle='#ff6a2a';x.lineWidth=6;x.lineCap='round';x.beginPath();x.ellipse(hoop.x,Y,w/2,6,0,0,Math.PI);x.stroke();x.strokeStyle='rgba(255,220,180,.7)';x.lineWidth=1.6;x.beginPath();x.ellipse(hoop.x,Y-1,w/2,5,0,.4,2.2);x.stroke();
  if(drag&&drag.cx!=null){const dx=drag.x-drag.cx,dy=drag.cy-drag.y,l=Math.hypot(dx,dy);if(l>25&&dy>10){const sp=Math.min(SPM,l*SPM/170);let vx=dx/l*sp,vy=-dy/l*sp,X=ball.x,Yb=ball.y;x.fillStyle='#ffb400';for(let i=0;i<22;i++){for(let j=0;j<3;j++){vy+=GR*.012;X+=vx*.012;Yb+=vy*.012}x.globalAlpha=1-i/24;x.beginPath();x.arc(X,Yb,4.5-i*.12,0,7);x.fill()}x.globalAlpha=1}}
  if(!ic)top();
  if(msgT>.85&&!PO.v){PO.v=1;OY.sac(G.W/2,Y+50,18,{renk:['#ffb400','#fff','#ff6a2a'],hiz:240,yer:500,omur:.7,boy:5,tip:'kare'})}if(msgT<.5)PO.v=0;OY.parca(x,t);
  OY.canlar(x,Math.max(0,lives),3,G.W/2,G.H-26,12);if(streak>1)G.text('x'+streak,G.W-44,G.H*.12,30,'#ffb400');
  if(msgT>0)G.text(msg,G.W/2,G.H*.55,42,'rgba(255,180,0,'+Math.min(1,msgT*2)+')');
  if(G.state==='play'&&sc===0&&!ball.fly)G.text('Geri çek ↓ ve bırak',G.W/2,G.H*.68,20,'#fff')}
});
function score(){sc++;streak++;const bonus=streak>1?streak:1;G.setScore(G.score+2+bonus);G.sfx('good');try{YS.note(72,.4,.1);YS.note(79,.5,.08)}catch(e){}msg=streak>2?'Seri x'+streak+'!':'Sayı!';msgT=.9;reset();hoop.x=G.W/2+(sc>2?G.rnd(-G.W*.3,G.W*.3):0)}
function miss(){streak=0;lives--;G.sfx('bad');if(lives<=0)return G.over();reset()}
