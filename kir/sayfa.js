const x=G.x;let pad,balls,bricks,drops,lives,lvl,pw,speed,msg,msgT,serve;
const BC=['#a8322a','#c9652b','#d9a23a','#5d8a4a','#3f7f96','#6a5a8f','#3d5f9a','#8a4a3a'];
function build(){bricks=[];const cols=7,rows=Math.min(8,3+lvl),bw=(G.W-24)/cols,bh=Math.max(18,G.H*.035);
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(lvl>2&&(r+c)%5===0&&Math.random()<.5)continue;bricks.push({x:12+c*bw,y:G.H*.12+r*(bh+4),w:bw-4,h:bh,hp:(r<Math.floor(lvl/2)?2:1),col:BC[r%8]})}}
function launch(){serve=true;balls=[{x:pad.x,y:pad.y-14,vx:0,vy:0,r:7}]}
function go(){if(!serve)return;serve=false;const b=balls[0],a=G.rnd(-.5,.5);b.vx=Math.sin(a)*speed;b.vy=-Math.cos(a)*speed}
/* ---- görünüm: yıkım şantiyesi; gerçek tuğlalar, çelik top ---- */
OY.sahne((x,W,H)=>{OY.dose(x,OY.doku('beton','#26282b','#43464a',4),0,0,W,H,1.4);const r=OY.rng(12);
 x.fillStyle=OY.lin(x,0,0,0,H,['rgba(255,190,90,.32)','rgba(60,40,20,.15)','rgba(0,0,0,.75)']);x.fillRect(0,0,W,H);
 for(let i=0;i<9;i++){x.save();x.translate(r()*W,r()*H);x.rotate(r()*6);x.fillStyle='rgba(0,0,0,.3)';let X=0,Y=0;for(let k=0;k<14;k++){const w=2.6-k*.17,nx=X+10+r()*16,ny=Y+(r()-.5)*18;OY.yol(x,[X,Y-w,nx,ny-w*.8,nx,ny+w*.8,X,Y+w]);x.fill();X=nx;Y=ny}x.restore()}
 if(W>800)for(const X of[W*.06,W*.94]){x.fillStyle=OY.lin(x,X-20,0,X+20,0,['#7a4a12','#f0a52a','#7a4a12']);x.fillRect(X-9,0,18,H);x.fillStyle='rgba(0,0,0,.4)';for(let y=-30;y<H;y+=90){OY.yol(x,[X-9,y,X+9,y+30,X+9,y+55,X-9,y+25]);x.fill()}}
 x.fillStyle='#151515';for(let i=0;i<70;i++){const X=r()*W,s=8+r()*40,y=H-r()*14;OY.yol(x,[X-s,y+20,X-s*.5,y-s*.4,X+s*.2,y-s*.6,X+s,y+20]);x.fill()}},{yan:.45});
const KR={};
function tugla(w,h,col,celik){return OY.tuval(w,h,x=>{OY.rr(x,0,0,w,h,3);x.save();x.clip();OY.dose(x,celik?OY.doku('metal','#6d747c','#b9c0c7'):OY.doku('tas',OY.koyu(col,.25),OY.acik(col,.1),9),0,0,w,h,.45);x.restore();
 x.fillStyle=OY.lin(x,0,0,0,h,['rgba(255,255,255,.32)','rgba(255,255,255,.02)','rgba(0,0,0,.45)']);OY.rr(x,0,0,w,h,3);x.fill();
 if(celik){x.fillStyle='#4a5058';for(const X of[5,w-5])for(const Y of[5,h-5]){x.beginPath();x.arc(X,Y,2.4,0,7);x.fill()}x.fillStyle='rgba(255,180,0,.85)';OY.yol(x,[w*.38,0,w*.5,0,w*.36,h,w*.24,h]);x.fill();OY.yol(x,[w*.66,0,w*.78,0,w*.64,h,w*.52,h]);x.fill()}
 else{x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<3;i++){const X=w*(.22+i*.28);x.beginPath();x.ellipse(X,h*.52,w*.06,h*.2,0,0,7);x.fill()}}})}
function hazirla(){const b=bricks[0]||{w:60,h:22};KR.k=G.W+'|'+G.H;KR.t=BC.map(c=>tugla(b.w,b.h,c));KR.c=tugla(b.w,b.h,'#888',1);KR.top=OY.kure(7,'#c9d0d8');KR.top3=OY.kure(8,'#ffb400');
 KR.ped={};KR.hed={W:['#1f8f5f','W'],M:['#c98400','M'],S:['#5d4bb0','S']};for(const q in KR.hed){const c=KR.hed[q][0];KR.hed[q]=OY.tuval(34,34,x=>{x.translate(17,17);x.fillStyle=OY.koyu(c,.5);OY.rr(x,-13,-11,26,26,5);x.fill();x.fillStyle=OY.lin(x,0,-13,0,11,[OY.acik(c,.35),c]);OY.rr(x,-13,-13,26,25,5);x.fill();x.fillStyle='#fff';
  if(q==='W'){OY.yol(x,[-10,0,-5,-5,-5,-2,5,-2,5,-5,10,0,5,5,5,2,-5,2,-5,5]);x.fill()}else if(q==='M'){for(const[a,b]of[[-5,3],[5,3],[0,-5]]){x.beginPath();x.arc(a,b,3.6,0,7);x.fill()}}else{OY.yol(x,[-6,-8,6,-8,1,0,6,8,-6,8,-1,0]);x.fill()}})}}
function pedal(w){w=Math.round(w);return KR.ped[w]||(KR.ped[w]=OY.tuval(w,20,x=>{x.fillStyle='rgba(0,0,0,.45)';OY.rr(x,0,5,w,14,5);x.fill();OY.rr(x,0,0,w,14,5);x.save();x.clip();OY.dose(x,OY.doku('metal','#4f565e','#9aa2ab'),0,0,w,14,.5);x.fillStyle='#ffb400';for(let X=-10;X<w+10;X+=22){OY.yol(x,[X+7,0,X+18,0,X+11,14,X,14]);x.fill()}x.fillStyle=OY.lin(x,0,0,0,14,['rgba(255,255,255,.6)','rgba(255,255,255,0)','rgba(0,0,0,.55)']);x.fillRect(0,0,w,14);x.restore();x.fillStyle='#2a2d31';OY.rr(x,0,0,9,14,4);x.fill();OY.rr(x,w-9,0,9,14,4);x.fill()}))}
G.run({key:'kir',resize(){if(pad){pad.y=G.H-70}},
 init(){lvl=1;lives=3;speed=360;pw=84;pad={x:G.W/2,y:G.H-70,w:pw,h:14};drops=[];build();launch();msg='';msgT=0},
 down(a){pad.x=a;go()},move(a){pad.x=a},
 key_(e,d){if(!d)return;if(e.key==='ArrowLeft'){pad.x-=40;return true}if(e.key==='ArrowRight'){pad.x+=40;return true}if(e.key===' '){go();return true}},
 update(dt){pad.x=G.clamp(pad.x,pad.w/2,G.W-pad.w/2);pad.w+=(pw-pad.w)*Math.min(1,dt*6);msgT-=dt;
  if(serve){balls[0].x=pad.x;balls[0].y=pad.y-14}
  for(const b of balls){if(serve)break;const st=Math.ceil(Math.hypot(b.vx,b.vy)*dt/6);for(let s=0;s<st;s++){b.x+=b.vx*dt/st;b.y+=b.vy*dt/st;
   if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>G.W-b.r){b.x=G.W-b.r;b.vx=-Math.abs(b.vx)}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)}
   if(b.vy>0&&b.y+b.r>pad.y&&b.y<pad.y+pad.h&&Math.abs(b.x-pad.x)<pad.w/2+b.r){const rel=G.clamp((b.x-pad.x)/(pad.w/2),-1,1),a=rel*1.05,sp=Math.hypot(b.vx,b.vy);b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp;b.y=pad.y-b.r;G.sfx('tap')}
   for(const br of bricks){if(br.dead)continue;if(b.x+b.r>br.x&&b.x-b.r<br.x+br.w&&b.y+b.r>br.y&&b.y-b.r<br.y+br.h){
     const ox=Math.min(b.x+b.r-br.x,br.x+br.w-(b.x-b.r)),oy=Math.min(b.y+b.r-br.y,br.y+br.h-(b.y-b.r));if(ox<oy)b.vx*=-1;else b.vy*=-1;
     br.hp--;if(br.hp<=0){br.dead=true;G.setScore(G.score+10);G.sfx('pop');if(Math.random()<.16)drops.push({x:br.x+br.w/2,y:br.y,t:G.pick(['W','M','S'])})}else G.sfx('tap');break}}}}
  balls=balls.filter(b=>b.y<G.H+20);
  if(!balls.length&&!serve){lives--;G.sfx('bad');if(lives<=0)return G.over();launch()}
  for(const d of drops){d.y+=140*dt;if(d.y>pad.y-4&&d.y<pad.y+pad.h+10&&Math.abs(d.x-pad.x)<pad.w/2+10){d.got=true;G.sfx('gem');
    if(d.t==='W'){pw=130;setTimeout(()=>{pw=84},9000)}else if(d.t==='M'&&!serve){const b=balls[0],sp=Math.hypot(b.vx,b.vy);for(const a of[-.5,.5])balls.push({x:b.x,y:b.y,vx:Math.sin(a)*sp,vy:-Math.cos(a)*sp,r:7})}else if(d.t==='S'){for(const b of balls){b.vx*=.8;b.vy*=.8}}}}
  drops=drops.filter(d=>!d.got&&d.y<G.H+10);
  if(bricks.every(b=>b.dead)){lvl++;speed=Math.min(560,speed+25);build();launch();drops=[];msg='Seviye '+lvl;msgT=1.4}},
 draw(){const t=OY.dt();if(!bricks)return;if(KR.k!==G.W+'|'+G.H)hazirla();
  for(const br of bricks){if(br.dead){if(!br.fx){br.fx=1;OY.sac(br.x+br.w/2,br.y+br.h/2,14,{renk:[br.col,OY.koyu(br.col,.35),OY.acik(br.col,.2),'#8a8078'],hiz:190,yer:800,omur:.7,boy:5,tip:'kare'});OY.sac(br.x+br.w/2,br.y+br.h/2,3,{renk:['#b8aa98'],hiz:40,yer:-30,omur:.7,boy:9,tip:'duman'})}continue}
   const i=BC.indexOf(br.col);x.drawImage(br.hp>1?KR.c:KR.t[i],br.x,br.y,br.w,br.h)}
  OY.parca(x,t);const pd=pedal(pad.w);x.drawImage(pd,pad.x-pad.w/2,pad.y,pd.W,pd.H);
  for(const b of balls){if(!serve){x.globalAlpha=.25;x.drawImage(KR.top,b.x-b.vx*.02-11,b.y-b.vy*.02-11,22,22);x.globalAlpha=1}OY.koy(x,KR.top,b.x,b.y)}
  for(const d of drops)OY.koy(x,KR.hed[d.t],d.x,d.y,Math.sin(d.y*.04)*.2);
  OY.canlar(x,lives,3,G.W/2,G.H-26,11);
  if(serve)G.text('Dokun ve başlat',G.W/2,G.H*.62,22,'#fff');
  if(msgT>0)G.text(msg,G.W/2,G.H*.5,40,'rgba(255,180,0,'+Math.min(1,msgT)+')')}
});
