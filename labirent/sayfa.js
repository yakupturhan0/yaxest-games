const x=G.x;let N,cs,ox,oy,walls,seen,px,py,tx,ty,exit,time,lvl,joy,keys={},ex;
function carve(){walls=[];for(let r=0;r<N;r++){walls.push([]);for(let c=0;c<N;c++)walls[r].push({n:1,e:1,s:1,w:1,v:0})}
 const st=[[0,0]];walls[0][0].v=1;while(st.length){const [c,r]=st[st.length-1];const nb=[];
  if(r>0&&!walls[r-1][c].v)nb.push([c,r-1,'n','s']);if(c<N-1&&!walls[r][c+1].v)nb.push([c+1,r,'e','w']);if(r<N-1&&!walls[r+1][c].v)nb.push([c,r+1,'s','n']);if(c>0&&!walls[r][c-1].v)nb.push([c-1,r,'w','e']);
  if(!nb.length){st.pop();continue}const [nc,nr,a,b]=G.pick(nb);walls[r][c][a]=0;walls[nr][nc][b]=0;walls[nr][nc].v=1;st.push([nc,nr])}
 // biraz duvar kır
 for(let i=0;i<N*2;i++){const c=G.ri(0,N-2),r=G.ri(0,N-2);walls[r][c].e=0;walls[r][c+1].w=0}}
function load(){N=Math.min(5+lvl,16);carve();cs=Math.min(G.W*.94/N,G.H*.62/N);ox=(G.W-cs*N)/2;oy=G.H*.26;seen=[];for(let r=0;r<N;r++)seen.push(new Array(N).fill(0));
 px=cs*.5;py=cs*.5;exit=[N-1,N-1];time=N*5+8+Math.max(0,14-lvl*2);joy=null}
function wallHit(nx,ny){const r0=cs*.2,c=Math.floor(nx/cs),r=Math.floor(ny/cs);if(c<0||r<0||c>=N||r>=N)return true;const w=walls[r][c],lx=nx-c*cs,ly=ny-r*cs;
 if(w.w&&lx<r0)return true;if(w.e&&lx>cs-r0)return true;if(w.n&&ly<r0)return true;if(w.s&&ly>cs-r0)return true;return false}
/* ---- görünüm: meşale ışığında zindan ---- */
OY.sahne((x,W,H)=>{OY.dose(x,OY.tugla('#39362f','#0d0c0b',11,6),0,0,W,H,1.2);x.fillStyle='rgba(6,6,10,.72)';x.fillRect(0,0,W,H);
 for(const[X,Y]of W>800?[[W*.12,H*.4],[W*.88,H*.4]]:[]){x.fillStyle=OY.rad(x,X,Y,H*.42,['rgba(255,190,80,.75)','rgba(255,120,20,.28)','rgba(255,90,0,0)']);x.fillRect(X-H*.42,Y-H*.42,H*.84,H*.84);x.fillStyle='#2a1a0c';OY.yol(x,[X-9,Y+10,X+9,Y+10,X+4,Y+90,X-4,Y+90]);x.fill();x.fillStyle='#4a4a4e';OY.yol(x,[X-16,Y+4,X+16,Y+4,X+11,Y+24,X-11,Y+24]);x.fill();for(const[q,c]of[[1,'#ff6a00'],[.7,'#ffb400'],[.4,'#fff0b0']]){x.fillStyle=c;x.beginPath();x.moveTo(X-18*q,Y+4);x.bezierCurveTo(X-26*q,Y-30*q,X-4*q,Y-34*q,X+2*q,Y-70*q);x.bezierCurveTo(X+10*q,Y-36*q,X+26*q,Y-28*q,X+18*q,Y+4);x.fill()}}},{yan:.1});
const LB={};
function hazirla(){LB.w=walls;LB.cs=cs;const L=cs*N,p=cs*.5,th=Math.max(4,cs*.17),zem=OY.doku('tas','#453a2e','#80705a',6),duv=OY.tugla('#8c7f70','#39322b',4,6);
 LB.harita=OY.tuval(L+2*p,L+2*p,x=>{x.translate(p,p);OY.dose(x,zem,0,0,L,L,.5);const r=OY.rng(N*9+lvl);
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){x.fillStyle=r()<.5?'rgba(0,0,0,.1)':'rgba(255,220,170,.06)';x.fillRect(b*cs+1,a*cs+1,cs-2,cs-2);if(r()<.1){x.fillStyle='rgba(60,90,30,.45)';for(let k=0;k<7;k++){x.beginPath();x.arc(b*cs+r()*cs,a*cs+r()*cs,1+r()*3,0,7);x.fill()}}if(r()<.05){x.fillStyle='#b9ae98';x.save();x.translate((b+.5)*cs,(a+.6)*cs);x.rotate(r()*6);x.fillRect(-cs*.12,-1.2,cs*.24,2.4);x.beginPath();x.arc(-cs*.12,-1.5,2,0,7);x.arc(-cs*.12,1.500,2,0,7);x.arc(cs*.12,-1.5,2,0,7);x.arc(cs*.12,1.5,2,0,7);x.fill();x.restore()}}
  const S=[];for(let a=0;a<N;a++)for(let b=0;b<N;b++){const w=walls[a][b],X=b*cs,Y=a*cs;if(w.n)S.push([X-th/2,Y-th/2,cs+th,th]);if(w.w)S.push([X-th/2,Y-th/2,th,cs+th]);if(b===N-1&&w.e)S.push([X+cs-th/2,Y-th/2,th,cs+th]);if(a===N-1&&w.s)S.push([X-th/2,Y+cs-th/2,cs+th,th])}
  x.fillStyle='rgba(0,0,0,.5)';for(const s of S)x.fillRect(s[0]+2,s[1]+th*.75,s[2],s[3]);
  x.beginPath();for(const s of S)x.rect(s[0],s[1]+th*.3,s[2],s[3]);x.fillStyle='#1e1813';x.fill();
  x.save();x.beginPath();for(const s of S)x.rect(s[0],s[1],s[2],s[3]);x.clip();OY.dose(x,duv,-p,-p,L+2*p,L+2*p,.4);x.restore();x.fillStyle='rgba(255,235,200,.22)';for(const s of S)x.fillRect(s[0],s[1],s[2],1.5);
  const ex=(exit[0]+.5)*cs,ey=(exit[1]+.5)*cs,q=cs*.32;x.fillStyle=OY.rad(x,ex,ey,cs*.55,['rgba(90,255,150,.75)','rgba(60,220,120,.3)','rgba(60,220,120,0)']);x.fillRect(ex-cs*.55,ey-cs*.55,cs*1.1,cs*1.1);x.fillStyle='#4a3a28';OY.rr(x,ex-q,ey-q,q*2,q*2,[q,q,2,2]);x.fill();x.fillStyle=OY.lin(x,0,ey-q,0,ey+q,['#d6ffe2','#3fe081','#128a48']);OY.rr(x,ex-q*.75,ey-q*.72,q*1.5,q*1.72,[q*.75,q*.75,0,0]);x.fill()});
 LB.ks=8;LB.sis=document.createElement('canvas');LB.sis.width=LB.sis.height=N*LB.ks;LB.sx=LB.sis.getContext('2d');LB.boy=N;
 LB.adam=OY.tuval(cs*.8,cs*.8,(x,w)=>{x.translate(w/2,w/2);x.scale(cs/60,cs/60);x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(2,4,13,11,0,0,7);x.fill();x.fillStyle='#5a3417';x.beginPath();x.arc(0,0,11,0,7);x.fill();x.fillStyle='#e8b48a';x.beginPath();x.arc(7,-9,3.2,0,7);x.arc(7,9,3.2,0,7);x.fill();x.fillStyle='#6b4522';x.fillRect(7,-10.2,11,2.6);x.fillStyle='#c8924a';x.beginPath();x.ellipse(0,0,8.5,11,0,0,7);x.fill();x.fillStyle='#a8743a';x.beginPath();x.ellipse(0,0,5.5,6.500,0,0,7);x.fill();x.fillStyle='#3a2110';x.fillRect(-5.500,-1.500,11,3)})}
G.run({key:'labirent',resize(){if(walls){cs=Math.min(G.W*.94/N,G.H*.62/N);ox=(G.W-cs*N)/2}},
 init(){lvl=0;load()},
 down(a,b){joy={x:a,y:b,dx:0,dy:0}},move(a,b){if(joy){joy.dx=a-joy.x;joy.dy=b-joy.y;const l=Math.hypot(joy.dx,joy.dy);if(l>60){joy.x=a-joy.dx/l*60;joy.y=b-joy.dy/l*60;joy.dx=a-joy.x;joy.dy=b-joy.y}}},up(){joy=null},
 key_(e,d){const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'}[e.key];if(m){keys[m]=d;return true}},
 update(dt){time-=dt;if(time<=0)return G.over('Süre bitti');
  let vx=(keys.r?1:0)-(keys.l?1:0),vy=(keys.d?1:0)-(keys.u?1:0);if(joy){vx+=G.clamp(joy.dx/40,-1,1);vy+=G.clamp(joy.dy/40,-1,1)}
  const l=Math.hypot(vx,vy);if(l>1){vx/=l;vy/=l}const sp=cs*4.2*dt,sx=vx*sp,sy=vy*sp;
  if(!wallHit(px+sx,py))px+=sx;if(!wallHit(px,py+sy))py+=sy;
  const pc=Math.floor(px/cs),pr=Math.floor(py/cs);for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const r=pr+dr,c=pc+dc;if(r>=0&&c>=0&&r<N&&c<N)seen[r][c]=1}
  if(pc===exit[0]&&pr===exit[1]){lvl++;G.setScore(lvl);G.bump();G.pause('Çıkış bulundu!','Seviye <b>'+(lvl+1)+'</b> daha büyük','Devam',()=>load())}},
 draw(){if(!walls)return;if(LB.w!==walls||LB.cs!==cs)hazirla();const t=OY.dt(),p=cs*.5,L=cs*N,pc=px/cs,pr=py/cs,k=LB.ks,s=LB.sx,z=performance.now()/1000,tit=1+Math.sin(z*11)*.02+Math.sin(z*17)*.02;
  x.drawImage(LB.harita,ox-p,oy-p,LB.harita.W,LB.harita.H);
  s.globalCompositeOperation='source-over';s.clearRect(0,0,N*k,N*k);s.fillStyle='#040405';s.globalAlpha=1;s.fillRect(0,0,N*k,N*k);s.globalCompositeOperation='destination-out';s.fillStyle='rgba(0,0,0,.28)';for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(seen[r][c])s.fillRect(c*k,r*k,k,k);
  const R=2.6*k*tit,g=s.createRadialGradient(pc*k,pr*k,0,pc*k,pr*k,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');s.fillStyle=g;s.fillRect(0,0,N*k,N*k);
  x.imageSmoothingEnabled=true;x.drawImage(LB.sis,ox,oy,L,L);
  const PX=ox+px,PY=oy+py,dx=px-(LB.lx===undefined?px:LB.lx),dy=py-(LB.ly||py);if(Math.hypot(dx,dy)>.3&&Math.hypot(dx,dy)<cs)LB.a=Math.atan2(dy,dx);LB.lx=px;LB.ly=py;const a=LB.a||0,is=OY.isik(64,'#ff9a2a',.42),q=cs*1.5*tit;
  x.globalCompositeOperation='lighter';x.drawImage(is,PX-q,PY-q,q*2,q*2);x.globalCompositeOperation='source-over';OY.koy(x,LB.adam,PX,PY,a,1);
  const mx=PX+Math.cos(a)*cs*.28-Math.sin(a)*-cs*.15,my=PY+Math.sin(a)*cs*.28+Math.cos(a)*-cs*.15;if(Math.random()<.5)OY.sac(mx,my,1,{renk:['#ffb400','#ff7a1a'],hiz:14,yer:-60,omur:.45,boy:2,tip:'isik'});OY.parca(x,t);const i2=OY.isik(20,'#ffd26a',1);x.drawImage(i2,mx-8,my-8,16,16);
  G.text(Math.ceil(time)+' sn',G.W/2,G.H*.2,26,time<8?'#ff5a3c':'#ffd9a0')}
});
