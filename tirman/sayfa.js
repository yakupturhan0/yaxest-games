const x=G.x;let p,plats,cam,topY,tx,maxH;
function add(y){const lv=Math.min(1,maxH/4000),t=Math.random();const type=t<.12*lv?'break':t<.28*lv?'move':'norm';plats.push({x:G.rnd(10,G.W-70),y,w:62,type,dx:G.rnd(40,80)*(Math.random()<.5?-1:1),spring:type==='norm'&&Math.random()<.08})}
/* ---- görünüm: gökyüzü adaları ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#1b6fc2','#4aa3e6','#a5daf5','#e6f5f2']);x.fillRect(0,0,W,H);x.fillStyle=OY.rad(x,W*.8,H*.18,H*.4,['rgba(255,250,220,.9)','rgba(255,245,200,.25)','rgba(255,245,200,0)']);x.fillRect(0,0,W,H);
 OY.dag(x,W,H,H*.9,H*.34,'#86b3cc','#f6fcff',6);OY.bulut(x,W*.15,H*.68,H*.26,'#ffffff',3);OY.bulut(x,W*.85,H*.6,H*.24,'#ffffff',7);OY.bulut(x,W*.1,H*.99,H*.3,'#d8ecf7',4);OY.bulut(x,W*.8,H*1.02,H*.36,'#d8ecf7',5);x.fillStyle='rgba(20,80,140,.16)';x.fillRect(0,0,W,H)},{yan:.04});
const TR={};
TR.ada=(w)=>OY.hafiza('ada'+w,()=>OY.tuval(w+8,40,x=>{x.translate(4,4);const r=OY.rng(w+3);x.beginPath();x.moveTo(2,5);x.lineTo(w-2,5);x.quadraticCurveTo(w-4,16,w*.72,19);x.lineTo(w*.6,29);x.lineTo(w*.5,22);x.lineTo(w*.38,33);x.lineTo(w*.27,19);x.quadraticCurveTo(3,16,2,5);OY.dolDoku(x,OY.doku('toprak','#5a3a22','#94683f'),0,0,w,36,.4);x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.moveTo(w*.5,8);x.lineTo(w-2,5);x.quadraticCurveTo(w-4,16,w*.72,19);x.lineTo(w*.6,29);x.lineTo(w*.5,22);x.fill();
  x.fillStyle='#3f8f2a';OY.rr(x,0,0,w,10,5);x.fill();for(let X=3;X<w-3;X+=4.5){const h=4+r()*6;OY.yol(x,[X-2,8,X+3,8,X+.5,9+h]);x.fill()}x.fillStyle='#7ed145';OY.rr(x,0,0,w,6,4);x.fill();x.fillStyle='#a5e86a';for(let X=3;X<w-2;X+=5)OY.yol(x,[X,3,X+3,3,X+1+r()*2,-3-r()*1]),x.fill();if(w<70){x.fillStyle='#fff';x.beginPath();x.arc(w*.8,0,2,0,7);x.fill();x.fillStyle='#ffb400';x.beginPath();x.arc(w*.8,0,1,0,7);x.fill()}}));
TR.hav=OY.tuval(70,34,x=>{x.translate(4,6);x.fillStyle=OY.lin(x,0,0,0,12,['#dfe6ee','#8d98a5','#4d5763']);OY.rr(x,0,0,62,12,6);x.fill();x.fillStyle='#ffb400';for(let X=8;X<54;X+=12){OY.yol(x,[X+3,3,X+8,3,X+5,9,X,9]);x.fill()}for(const X of[12,50]){x.fillStyle='#2f3740';OY.yol(x,[X-6,12,X+6,12,X+3,18,X-3,18]);x.fill();x.fillStyle=OY.rad(x,X,20,9,['#fff','#5fd0ff','rgba(60,170,255,0)']);x.fillRect(X-9,14,18,14)}});
TR.kir=OY.tuval(70,26,x=>{x.translate(4,4);x.save();x.beginPath();x.moveTo(0,1);x.lineTo(26,0);x.lineTo(30,6);x.lineTo(33,0);x.lineTo(62,1);x.lineTo(60,12);x.lineTo(36,12);x.lineTo(31,8);x.lineTo(28,13);x.lineTo(2,12);x.closePath();x.clip();OY.dose(x,OY.doku('ahsap','#6b4020','#c88e52'),0,0,62,14,.35);x.fillStyle=OY.lin(x,0,0,0,13,['rgba(255,240,200,.4)','rgba(0,0,0,0)','rgba(0,0,0,.5)']);x.fillRect(0,0,62,14);x.restore();x.fillStyle='rgba(40,20,8,.8)';OY.yol(x,[12,1,15,6,11,12,13,6]);x.fill();OY.yol(x,[48,12,45,7,50,1,47,7]);x.fill();x.fillStyle='#3d3d3d';x.beginPath();x.arc(5,6,1.6,0,7);x.arc(57,6,1.6,0,7);x.fill()});
TR.yay=OY.tuval(26,16,x=>{x.translate(13,0);x.fillStyle='#d0281c';OY.rr(x,-10,0,20,4,2);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-8,.6,16,1.2);x.lineWidth=2.2;for(let i=0;i<3;i++){x.strokeStyle=i%2?'#8b929a':'#c9d0d6';x.beginPath();x.ellipse(0,6+i*3,7,1.7,0,0,7);x.stroke()}});
TR.can=[0,1].map(z=>OY.tuval(50,54,x=>{x.translate(25,25);x.fillStyle='#2b2320';OY.rr(x,-9+(z?-2:0),z?12:9,7,7,3);x.fill();OY.rr(x,3+(z?1:0),z?11:9,7,7,3);x.fill();
  x.fillStyle='#e8a21c';x.save();x.translate(-11,0);x.rotate(z?1.2:.3);x.beginPath();x.ellipse(0,4,3.6,8,0,0,7);x.fill();x.restore();x.save();x.translate(11,0);x.rotate(z?-1.2:-.3);x.beginPath();x.ellipse(0,4,3.6,8,0,0,7);x.fill();x.restore();
  x.fillStyle=OY.lin(x,-12,-12,12,14,['#ffd75a','#f09a00']);OY.rr(x,-12,-13,24,27,11);x.fill();x.fillStyle='#fff3cf';x.beginPath();x.ellipse(0,6,7.5,7,0,0,7);x.fill();x.fillStyle='#d0281c';OY.rr(x,-12.500,-15,25,8,[8,8,2,2]);x.fill();x.fillStyle='#8f1710';x.fillRect(-12.5,-9,25,2.4);x.fillStyle='#fff';x.beginPath();x.ellipse(-4,-2.500,3.8,4.3,0,0,7);x.ellipse(5,-2.500,3.8,4.3,0,0,7);x.fill();x.fillStyle='#171310';x.beginPath();x.arc(-3,-2+(z?1:-1.5),2,0,7);x.arc(6,-2+(z?1:-1.500),2,0,7);x.fill();x.fillStyle='#7a3a08';x.beginPath();x.ellipse(1,4.500,3,z?2.6:1.3,0,0,7);x.fill()}));
TR.bul=OY.tuval(150,70,x=>OY.bulut(x,75,48,78,'#ffffff',6),1);
G.run({key:'tirman',init(){p={x:G.W/2,y:G.H*.7,vy:-640,vx:0};cam=0;maxH=0;tx=p.x;plats=[{x:G.W/2-40,y:G.H*.8,w:80,type:'norm'}];topY=G.H*.8;while(topY>-G.H){topY-=G.rnd(55,95);add(topY)}},
 down(a){tx=a},move(a){tx=a},
 key_(e,d){if(!d)return;if(e.key==='ArrowLeft'){tx=p.x-120;return true}if(e.key==='ArrowRight'){tx=p.x+120;return true}},
 update(dt){const gap=Math.min(118,70+maxH/70);
  p.vy+=1550*dt;p.y+=p.vy*dt;p.x+=(tx-p.x)*Math.min(1,dt*9);if(p.x<-10)p.x=G.W+10;if(p.x>G.W+10)p.x=-10;
  for(const q of plats){if(q.type==='move'){q.x+=q.dx*dt;if(q.x<0||q.x>G.W-q.w)q.dx*=-1}
   if(!q.gone&&p.vy>0&&p.y+14>q.y&&p.y+14<q.y+16+p.vy*dt&&p.x>q.x-8&&p.x<q.x+q.w+8){if(q.type==='break'){q.gone=true;G.sfx('bad')}else{p.vy=q.spring?-1100:-640;G.sfx(q.spring?'good':'jump')}}}
  const h=Math.max(0,-(p.y-G.H*.7)+cam);if(p.y<G.H*.4){const d=G.H*.4-p.y;p.y+=d;cam+=d;for(const q of plats)q.y+=d;topY+=d}
  const sc=Math.floor(cam/10);if(sc>G.score)G.setScore(sc);maxH=cam;
  while(topY>-60){topY-=G.rnd(gap*.6,gap);add(topY)}plats=plats.filter(q=>q.y<G.H+40&&!q.gone);
  if(p.y>G.H+30)G.over()},
 draw(){const t=OY.dt();
  x.globalAlpha=.6;for(let i=0;i<7;i++){const s=.55+(i%3)*.3,cy=((i*151+cam*(.15+i%3*.12))%(G.H+160))-80;x.drawImage(TR.bul,(i*113)%(G.W+80)-110,cy,150*s,70*s)}x.globalAlpha=1;
  if(!plats)return;for(const q of plats){if(q.gone)continue;if(q.type==='move')x.drawImage(TR.hav,q.x-4,q.y-6,70,34);else if(q.type==='break')x.drawImage(TR.kir,q.x-4,q.y-4,70,26);else{const a=TR.ada(q.w);x.drawImage(a,q.x-4,q.y-4,a.W,a.H)}if(q.spring)x.drawImage(TR.yay,q.x+q.w/2-13,q.y-12,26,16)}
  if(p){if(G.state==='play'&&p.vy<TR.vy-300)OY.sac(p.x,p.y+14,8,{renk:['#fff','#e6f5f2','#cfe8d0'],hiz:90,yer:120,omur:.45,boy:4});TR.vy=p.vy;OY.parca(x,t);const v=p.vy,sq=Math.max(-.14,Math.min(.16,-v/5200));OY.koy(x,TR.can[v<0?0:1],p.x,p.y,Math.max(-.3,Math.min(.3,(tx-p.x)*.004)),1-sq,1+sq)}}
});
