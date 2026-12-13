const x=G.x;let ball,anch,cam,att,maxX,nextAx,hold;
function genAnchor(){const gap=G.rnd(120,170)+Math.min(100,maxX/40);nextAx+=gap;anch.push({x:nextAx,y:G.rnd(G.H*.12,G.H*.34)})}
function nearest(){let b=null,bd=1e9;for(const a of anch){if(a.x<ball.x-30)continue;const d=Math.hypot(a.x-ball.x,a.y-ball.y);if(d<300&&d<bd){bd=d;b=a}}return b}
/* ---- görünüm: gün batımında kanyon ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#1b2350','#6a3a6b','#d9603f','#ffb45a','#ffe1a0']);x.fillRect(0,0,W,H);
 x.fillStyle=OY.rad(x,W*.62,H*.62,H*.5,['rgba(255,244,200,.95)','rgba(255,190,90,.45)','rgba(255,150,60,0)']);x.fillRect(0,0,W,H);x.fillStyle='#fff3c8';x.beginPath();x.arc(W*.62,H*.62,H*.055,0,7);x.fill();
 OY.bulut(x,W*.2,H*.3,H*.22,'#f0926a',3);OY.bulut(x,W*.8,H*.2,H*.18,'#c9667a',8);OY.bulut(x,W*.5,H*.42,H*.16,'#ffc27a',5);
 OY.tepe(x,W,H,H*.78,H*.12,6,'#a8503f',3)},{yan:.35});
const SK={};
function sirt(h,col,seed,ust){return OY.tuval(900,h,(x,w)=>{const r=OY.rng(seed),n=14,P=[];for(let i=0;i<n;i++)P.push(.25+r()*.75);x.fillStyle=OY.lin(x,0,0,0,h,[ust,col]);x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=3){const u=X/w*n,i=u|0,f=u-i,a=P[i%n],b=P[(i+1)%n],k=f<.72?a:a+(b-a)*(f-.72)/.28;x.lineTo(X,h*(1-.85*k)+Math.sin(X*.35+k*9)*2)}x.lineTo(w,h);x.fill();x.globalCompositeOperation='source-atop';for(let y=0;y<h;y+=9){x.fillStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,190,120,.07)';x.fillRect(0,y,w,3+r()*4)}},1)}
function hazirla(){SK.H=G.H;SK.a=sirt(G.H*.36,'#7a3434',5,'#c0623f');SK.b=sirt(G.H*.26,'#3a1a26',9,'#7d3a35');
 SK.kanca=OY.tuval(34,46,x=>{x.translate(17,23);x.lineWidth=6;x.strokeStyle='#2e2622';x.beginPath();x.arc(0,0,9,0,7);x.stroke();x.lineWidth=4;x.strokeStyle=OY.lin(x,-9,-9,9,9,['#f4ead8','#8d8378','#4a423c']);x.beginPath();x.arc(0,-.5,9,0,7);x.stroke();x.fillStyle=OY.lin(x,-6,0,6,0,['#c4b9a8','#5e564e']);OY.rr(x,-5,-23,10,14,3);x.fill()});
 SK.zincir=OY.tuval(10,22,x=>{for(const[y,q]of[[5,0],[16,1]]){x.lineWidth=2.6;x.strokeStyle=q?'#6f675e':'#a39888';x.beginPath();x.ellipse(5,y,q?1.2:3.2,6.4,0,0,7);x.stroke()}});
 SK.adam=OY.tuval(52,64,x=>{x.translate(26,30);x.lineCap='round';x.lineJoin='round';
  x.strokeStyle='#1d2a4a';x.lineWidth=7;x.beginPath();x.moveTo(-2,10);x.lineTo(-9,20);x.lineTo(-14,27);x.moveTo(3,10);x.lineTo(8,20);x.lineTo(4,28);x.stroke();
  x.strokeStyle='#3a2414';x.lineWidth=7;x.beginPath();x.moveTo(-14,27);x.lineTo(-17,28);x.moveTo(4,28);x.lineTo(8,30);x.stroke();
  x.strokeStyle='#e8b48a';x.lineWidth=5;x.beginPath();x.moveTo(-5,-2);x.lineTo(-3,-14);x.lineTo(0,-26);x.moveTo(6,-2);x.lineTo(5,-14);x.lineTo(1,-26);x.stroke();
  x.fillStyle=OY.lin(x,-10,0,10,0,['#ffc23a','#e08a00']);OY.rr(x,-9,-5,18,18,6);x.fill();x.fillStyle='#8a5200';x.fillRect(-9,9,18,3.5);
  x.fillStyle='#e8b48a';x.beginPath();x.arc(0,-10,7.5,0,7);x.fill();x.fillStyle='#33200f';x.beginPath();x.arc(0,-12,7.8,Math.PI*.95,Math.PI*2.1);x.fill();x.fillStyle='#e02b20';x.fillRect(-8,-13,16,3.4);x.fillStyle='#1a1208';x.beginPath();x.arc(3,-8.5,1.3,0,7);x.arc(6.2,-8.5,1.1,0,7);x.fill()})}
G.run({key:'sallan',
 init(){anch=[{x:G.W*.32,y:G.H*.2}];nextAx=anch[0].x;maxX=0;for(let i=0;i<8;i++)genAnchor();
  const L=150;ball={x:anch[0].x-L*.7,y:anch[0].y+L*.7,vx:0,vy:0};att=anch[0];att.L=L;cam=0;hold=false},
 down(){hold=true;if(att)return;const a=nearest();if(a){att=a;att.L=Math.hypot(a.x-ball.x,a.y-ball.y);G.sfx('tap')}},
 up(){hold=false;if(att){att=null;G.sfx('jump')}},
 key_(e,d){if(e.key===' '||e.key==='ArrowUp'){if(d&&!hold)this.down();else if(!d)this.up();return true}},
 update(dt){const g=1100;
  for(let i=0;i<4;i++){const h=dt/4;ball.vy+=g*h;ball.x+=ball.vx*h;ball.y+=ball.vy*h;
   if(att){const dx=ball.x-att.x,dy=ball.y-att.y,l=Math.hypot(dx,dy);if(l>att.L){const nx=dx/l,ny=dy/l;ball.x=att.x+nx*att.L;ball.y=att.y+ny*att.L;const vn=ball.vx*nx+ball.vy*ny;if(vn>0){ball.vx-=nx*vn;ball.vy-=ny*vn}}}
   if(ball.y<14){ball.y=14;if(ball.vy<0)ball.vy*=-.5}}
  cam+=((ball.x-G.W*.3)-cam)*Math.min(1,dt*5);
  while(nextAx<cam+G.W*2.2)genAnchor();
  const d=Math.max(0,Math.floor((ball.x-G.W*.3)/10));if(d>maxX/10|0){if(d%25===0&&d>0)G.sfx('good')}if(d*10>maxX){maxX=d*10;G.setScore(d)}
  if(ball.y>G.H+40)G.over()},
 draw(){if(SK.H!==G.H)hazirla();const t=OY.dt();
  for(const[im,v,y]of[[SK.a,.12,G.H*.72],[SK.b,.3,G.H*.8]]){let o=-((cam*v)%900);if(o>0)o-=900;for(;o<G.W;o+=900)x.drawImage(im,o,y,900,im.H)}
  x.save();x.translate(-cam,0);
  const near=!att&&G.state==='play'?nearest():null;
  for(const a of anch){if(a.x<cam-40||a.x>cam+G.W+40)continue;const act=a===att,nr=a===near;
   for(let y=a.y-34;y>-22;y-=20)x.drawImage(SK.zincir,a.x-5,y,10,22);
   if(act||nr){const s=OY.isik(30,act?'#ffb400':'#ffffff',.7);x.drawImage(s,a.x-30,a.y-30,60,60)}
   OY.koy(x,SK.kanca,a.x,a.y,0,act||nr?1.15:1);
   if(nr){x.fillStyle='rgba(255,255,255,.75)';const dx=ball.x-a.x,dy=ball.y-a.y,l=Math.hypot(dx,dy);for(let k=22;k<l-18;k+=14){x.beginPath();x.arc(a.x+dx/l*k,a.y+dy/l*k,2.2,0,7);x.fill()}}}
  if(att){x.lineCap='round';x.strokeStyle='#5a3417';x.lineWidth=5;x.beginPath();x.moveTo(att.x,att.y);x.lineTo(ball.x,ball.y);x.stroke();x.strokeStyle='#dcae6a';x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.moveTo(att.x,att.y);x.lineTo(ball.x,ball.y);x.stroke();x.setLineDash([])}
  if(ball){const hz=Math.hypot(ball.vx,ball.vy);if(!att&&hz>260&&G.state==='play')OY.sac(ball.x,ball.y,1,{renk:['#ffe1a0','#fff'],hiz:20,yer:0,omur:.35,boy:3});
   OY.parca(x,t);const an=att?Math.atan2(att.x-ball.x,-(att.y-ball.y)):Math.max(-.9,Math.min(.9,ball.vx/700));OY.koy(x,SK.adam,ball.x,ball.y+2,an)}
  x.restore();
  if(G.state==='play'&&G.t<5)G.text(att?'Dokun: bırak ve fırla':'Basılı tut: kancaya tutun',G.W/2,G.H*.62,18,'#fff')}
});
