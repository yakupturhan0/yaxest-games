const x=G.x;let bl,cur,cx0,cw,floorY,topY,k,cool,warn,mx,R;
const COLS=['#e8402f','#ff8a1f','#ffc928','#1fbf85','#23c9e0','#2f7df0','#7a52d6','#b5551f','#86c81f','#dfe9f2'];
const RAD=[13,17,22,28,35,43,52,62,73,85];
function layout(){cw=Math.min(G.W-24,380);cx0=(G.W-cw)/2;floorY=G.H-22;topY=G.H*.2;k=cw/360;R=i=>RAD[i]*k}
function mkNext(){cur={lv:G.pick([0,0,0,1,1,2,3]),x:mx}}
/* ---- görünüm: yağmurlu pencere önünde cam kavanoz, jöle damlalar ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#1c2e3d','#31505f','#54707a','#6b7f80']);x.fillRect(0,0,W,H);const r=OY.rng(8);
 for(let i=0;i<46;i++){const R=10+r()*46;x.fillStyle=OY.rad(x,0,0,R,['rgba(255,220,150,.35)','rgba(255,190,110,.22)','rgba(255,190,110,0)']);x.save();x.translate(r()*W,H*(.2+r()*.5));x.fillRect(-R,-R,2*R,2*R);x.restore()}
 for(let i=0;i<420;i++){const X=r()*W,Y=r()*H*.9,s=1+r()*r()*7;x.fillStyle='rgba(10,25,35,.35)';x.beginPath();x.ellipse(X,Y+s*.25,s,s*1.15,0,0,7);x.fill();x.fillStyle=OY.lin(x,0,Y-s,0,Y+s,['rgba(20,40,55,.5)','rgba(200,225,235,.65)']);x.beginPath();x.ellipse(X,Y,s*.9,s,0,0,7);x.fill();if(s>4&&r()<.4){x.fillStyle='rgba(200,225,235,.13)';x.fillRect(X-s*.4,Y-60-r()*80,s*.8,60+r()*80)}}
 OY.dose(x,OY.doku('ceviz'),0,H-34,W,34,.8);x.fillStyle='rgba(255,220,160,.18)';x.fillRect(0,H-34,W,3)},{yan:.4});
const DM={};
function hazirla(){DM.k=k+'|'+G.H;DM.t=RAD.map((q,i)=>{const r=q*k;return OY.tuval(r*2+6,r*2+6,(x,w)=>{x.translate(w/2,w/2);const c=COLS[i];x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=OY.rad(x,0,0,r,[OY.acik(c,.22),c,c,OY.koyu(c,.38)],-r*.15,-r*.2);x.fill();
  x.fillStyle=OY.rad(x,0,r*.5,r*.75,[OY.alfa(OY.acik(c,.75),.65),OY.alfa(OY.acik(c,.6),0)]);x.save();x.beginPath();x.arc(0,0,r*.95,0,7);x.clip();x.fillRect(-r,-r,2*r,2*r);x.restore();
  const g=OY.rng(i+3);for(let b=0;b<5+i;b++){const a=g()*6.28,d=g()*r*.75,s=r*(.03+g()*.05);x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,s,0,7);x.fill()}
  x.fillStyle='rgba(255,255,255,.85)';x.save();x.translate(-r*.38,-r*.52);x.rotate(-.65);x.beginPath();x.ellipse(0,0,r*.26,r*.11,0,0,7);x.fill();x.restore();
  x.fillStyle='rgba(0,0,0,.28)';x.font='900 '+Math.round(r*.82)+'px "Bricolage Grotesque",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,0,r*.1);x.fillStyle='#fff';x.fillText(i+1,0,r*.04)})});
 const h=floorY-topY;DM.arka=OY.tuval(cw+40,h+70,(x,w,H)=>{x.translate(20,30);x.fillStyle='rgba(210,235,245,.16)';OY.rr(x,-8,-14,cw+16,h+30,[6,6,30,30]);x.fill();x.fillStyle=OY.lin(x,0,0,cw,0,['rgba(255,255,255,.25)','rgba(255,255,255,0)','rgba(255,255,255,0)','rgba(255,255,255,.12)']);x.fillRect(0,-10,cw,h+10)});
 DM.on=OY.tuval(cw+40,h+70,(x)=>{x.translate(20,30);const gl=OY.lin(x,-9,0,cw+9,0,['rgba(235,248,255,.9)','rgba(190,220,232,.55)','rgba(190,220,232,.55)','rgba(235,248,255,.9)']);x.fillStyle=gl;x.fillRect(-9,-14,9,h+18);x.fillRect(cw,-14,9,h+18);OY.rr(x,-9,h,cw+18,14,[0,0,16,16]);x.fill();OY.rr(x,-14,-24,cw+28,14,7);x.fill();
  x.fillStyle='rgba(255,255,255,.3)';OY.rr(x,14,14,10,h*.6,5);x.fill();OY.rr(x,30,14,4,h*.4,2);x.fill()})}
G.run({key:'damla',resize(){layout()},
 init(){layout();bl=[];mx=G.W/2;cool=0;warn=0;mkNext()},
 down(a){mx=a},move(a){mx=a},
 up(a){if(G.state!=='play'||cool>0||!cur)return;mx=a;const r=R(cur.lv);bl.push({x:G.clamp(mx,cx0+r,cx0+cw-r),y:topY-r,vx:0,vy:0,lv:cur.lv,r,age:0});cur=null;cool=.45;G.sfx('tap')},
 key_(e,d){if(!d)return;if(e.key==='ArrowLeft'){mx-=30;return true}if(e.key==='ArrowRight'){mx+=30;return true}if(e.key===' '||e.key==='ArrowDown'){this.up(mx);return true}},
 update(dt){cool-=dt;if(cool<=0&&!cur)mkNext();if(cur){const r=R(cur.lv);cur.x=G.clamp(mx,cx0+r,cx0+cw-r)}
  const N=3;for(let s=0;s<N;s++){const h=dt/N;
   for(const b of bl){b.vy+=1500*h;b.x+=b.vx*h;b.y+=b.vy*h;b.vx*=.998;b.age+=h;
    if(b.x<cx0+b.r){b.x=cx0+b.r;b.vx=Math.abs(b.vx)*.3}if(b.x>cx0+cw-b.r){b.x=cx0+cw-b.r;b.vx=-Math.abs(b.vx)*.3}
    if(b.y>floorY-b.r){b.y=floorY-b.r;b.vy=-Math.abs(b.vy)*.15;b.vx*=.97}}
   for(let it=0;it<2;it++)for(let i=0;i<bl.length;i++)for(let j=i+1;j<bl.length;j++){const a=bl[i],b=bl[j];if(a.dead||b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
    if(d<m&&d>.001){
     if(a.lv===b.lv&&a.lv<9){a.dead=b.dead=true;const nl=a.lv+1,r=R(nl);bl.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:0,vy:-60,lv:nl,r,age:0});G.setScore(G.score+(nl+1)*(nl+1)/2|0);G.sfx('pop');try{window.YS&&YS.note(60+nl*2,.5,.08)}catch(e){}continue}
     const nx=dx/d,ny=dy/d,o=(m-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const j2=-rv*.55;a.vx-=nx*j2;a.vy-=ny*j2;b.vx+=nx*j2;b.vy+=ny*j2}}}
   bl=bl.filter(b=>!b.dead)}
  let over=false;for(const b of bl)if(b.age>1&&b.y-b.r<topY&&Math.abs(b.vy)<60)over=true;
  warn=over?warn+dt:Math.max(0,warn-dt*2);if(warn>2)G.over()},
 draw(){if(DM.k!==k+'|'+G.H)hazirla();const t=OY.dt();
  x.drawImage(DM.arka,cx0-20,topY-30,DM.arka.W,DM.arka.H);
  if(warn>0){x.fillStyle='rgba(224,43,32,'+(.35+Math.sin(G.t*14)*.25)+')';x.fillRect(cx0,topY-3,cw,6)}else{x.fillStyle='rgba(255,255,255,.35)';for(let X=cx0+6;X<cx0+cw-8;X+=22)x.fillRect(X,topY-1.5,11,3)}
  if(cur&&G.state==='play'){const r=R(cur.lv);x.fillStyle='rgba(255,255,255,.28)';for(let Y=topY+14;Y<floorY-6;Y+=18)x.fillRect(cur.x-1.5,Y,3,8);OY.koy(x,DM.t[cur.lv],cur.x,topY-r-6)}
  for(const b of bl){if(b.age===0&&b.lv)OY.sac(b.x,b.y,10,{renk:[COLS[b.lv],OY.acik(COLS[b.lv],.5)],hiz:170,yer:500,omur:.5,boy:4});const s=b.age<.18&&b.lv?1+.18*Math.sin(b.age/.18*3.14):1,q=Math.max(-.1,Math.min(.1,b.vy/2600));OY.koy(x,DM.t[b.lv],b.x,b.y,0,s*(1-q),s*(1+q))}
  OY.parca(x,t);x.drawImage(DM.on,cx0-20,topY-30,DM.on.W,DM.on.H)}
});
