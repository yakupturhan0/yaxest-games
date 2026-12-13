const $=id=>document.getElementById(id);
const c=$('c'),x=c.getContext('2d'),GW=360,COLS=['#3df0ff','#ff5c8a','#ffd23f','#b388ff','#3ddbb0','#ff9f43'];
let W=360,H=600,s=1,Hw=600,state='menu',best=0,sc=0,overAt=0,t=0,camY=0,P=[],ST=[],MN=[],ship=null,lastIdx=-1,lastT=0,pulses=[],trail=[],stars=[],flyT=0;
try{best=+localStorage.getItem('yo-best')||0}catch(e){}$('bs').textContent=best;
function rs(){const d=Math.min(devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||360;H=r.height||600;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);s=W/GW;Hw=H/s}
addEventListener('resize',rs);
for(let i=0;i<60;i++)stars.push({x:Math.random()*GW,y:Math.random(),z:.2+Math.random()*.6,r:.6+Math.random()*1.4});
const V=()=>165+Math.min(80,sc*3),RR=()=>Math.max(34,58-sc*.8);
function pos(p){if(p.amp){p.x=p.bx+p.amp*Math.sin(t*p.sp+p.ph)}}
function genPlanet(){
  const L=P[P.length-1],R=RR(),gap=50+Math.min(110,sc*5)+Math.random()*40,d=L.R+R+gap;
  const amp=sc>=8?Math.min(40,(sc-6)*4)*(Math.random()<.6?1:0):0;
  const lo=45+amp+R*.3,hi=GW-45-amp-R*.3;let bx=lo+Math.random()*(hi-lo);
  let dx=Math.max(-d*.8,Math.min(d*.8,bx-L.bx)),dy=Math.sqrt(Math.max(40*40,d*d-dx*dx));
  bx=Math.max(lo,Math.min(hi,L.bx+dx));
  const p={bx,x:bx,y:L.y-dy,R,r:9+Math.random()*7,col:COLS[(P.length)%COLS.length],amp,sp:.7+Math.random()*.5,ph:Math.random()*6.28,got:false,idx:P.length};
  P.push(p);
  if(Math.random()<.65){const mx=(L.bx+bx)/2,my=(L.y+p.y)/2;ST.push({x:mx,y:my,got:false})}
  if(Math.random()<.4)ST.push({x:p.bx+Math.cos(1)*R,y:p.y+Math.sin(1)*R,ring:p,a:Math.random()*6.28,got:false});
  if(sc>=6&&Math.random()<.55){const px=-(p.y-L.y),py=(bx-L.bx),pl=Math.hypot(px,py)||1,sg=Math.random()<.5?1:-1,off=(30+Math.random()*30)*sg;
    MN.push({x:(L.bx+bx)/2+px/pl*off,y:(L.y+p.y)/2+py/pl*off,r:9})}
}
function start(){
  P=[];ST=[];MN=[];pulses=[];trail=[];sc=0;t=0;lastIdx=-1;lastT=-9;flyT=0;
  P.push({bx:GW/2,x:GW/2,y:Hw*.7,R:56,r:14,col:COLS[0],amp:0,sp:1,ph:0,got:true,idx:0});
  while(P[P.length-1].y>-Hw*.6)genPlanet();
  camY=P[0].y-Hw*.7;ship={x:GW/2+56,y:Hw*.7,vx:0,vy:0,orb:0,a:0,dir:1,rr:56};
  state='play';$('ov').classList.add('hid');$('big').textContent=0}
function release(){if(state!=='play'||!ship||ship.orb<0)return;const a=ship.a,d=ship.dir,v=V();
  ship.vx=-Math.sin(a)*d*v;ship.vy=Math.cos(a)*d*v;lastIdx=ship.orb;lastT=t;ship.orb=-1;flyT=0;
  pulses.push({x:ship.x,y:ship.y,age:0,col:'#fff'})}
function over(why){state='over';overAt=performance.now()+500;if(sc>best){best=sc;try{localStorage.setItem('yo-best',best)}catch(e){}}$('bs').textContent=best;
  try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}$('ot').textContent='Uzaya savruldun!';$('op').innerHTML='Skor <b>'+sc+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function update(dt){t+=dt;for(const q of pulses)q.age+=dt;pulses=pulses.filter(q=>q.age<.6);if(state!=='play')return;
  for(const p of P)pos(p);
  if(ship.orb>=0){const p=P[ship.orb],w=V()/p.R;ship.a+=ship.dir*w*dt;ship.rr+=(p.R-ship.rr)*Math.min(1,dt*9);ship.x=p.x+Math.cos(ship.a)*ship.rr;ship.y=p.y+Math.sin(ship.a)*ship.rr}
  else{ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;flyT+=dt;
    for(const p of P){if(p.idx===ship.orb)continue;if(p.idx===lastIdx&&t-lastT<.45)continue;const dx=ship.x-p.x,dy=ship.y-p.y,dd=Math.hypot(dx,dy);
      if(dd<p.R+(sc<6?16:10)){ship.orb=p.idx;ship.a=Math.atan2(dy,dx);ship.dir=(dx*ship.vy-dy*ship.vx)>0?1:-1;ship.rr=dd;
        pulses.push({x:p.x,y:p.y,age:0,col:p.col});if(!p.got){p.got=true;sc++;$('big').textContent=sc;while(P[P.length-1].y>p.y-Hw*1.2)genPlanet()}break}}}
  trail.push({x:ship.x,y:ship.y,a:1});if(trail.length>26)trail.shift();for(const q of trail)q.a-=dt*2.4;
  for(const o of ST){if(o.got)continue;if(o.ring){const p=o.ring;o.x=p.x+Math.cos(o.a)*p.R;o.y=p.y+Math.sin(o.a)*p.R}
    if(Math.hypot(ship.x-o.x,ship.y-o.y)<15){o.got=true;sc++;$('big').textContent=sc;pulses.push({x:o.x,y:o.y,age:0,col:'#ffd23f'})}}
  for(const m of MN)if(Math.hypot(ship.x-m.x,ship.y-m.y)<m.r+5)return over();
  const tg=ship.y-Hw*.62;if(tg<camY)camY+=(tg-camY)*Math.min(1,dt*3.2);
  if(ship.y>camY+Hw+20||ship.x<-25||ship.x>GW+25||flyT>3.2)over()}
/* ---- görünüm: gezegenler, roket, göktaşları ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,W*.4,H,['#02030a','#0a1226','#1a1226']);x.fillRect(0,0,W,H);const n=OY.gurultu(256,3,3,6,41);const c=OY.pikselle(256,(X,Y)=>{const b=Math.abs((X-Y)/256)*1.5,v=Math.max(0,n[Y*256+X]-.3-b*.3)*2.2;return[60+v*160,70+v*110,110+v*70,Math.min(200,v*220)]});const mm=Math.max(W,H);x.drawImage(c,0,0,mm,mm);OY.yildizlar(x,W,H,300,8)},{yan:.4});
const YR={t:[]};
[['su','#0d4f86','#3aa0d8'],['lav','#4a1408','#ff8a1f'],['kum','#b07b34','#f0cd84'],['mermer','#5c4a8f','#a594d6'],['cim','#1f6a3a','#7fc46a'],['tas','#8a4a26','#d98a4f']].forEach((d,i)=>{YR.t[i]=OY.tuval(132,100,x=>{x.translate(66,50);const R=30,c=OY.kar(d[1],d[2],.6);x.fillStyle=OY.rad(x,0,0,48,[OY.alfa(c,.7),OY.alfa(c,.5),OY.alfa(c,.12),OY.alfa(c,0)]);x.fillRect(-50,-50,100,100);const hk=on=>{x.save();x.rotate(-.35);x.beginPath();x.ellipse(0,0,54,14,0,on?0:Math.PI,on?Math.PI:6.283);x.lineWidth=6;x.strokeStyle='rgba(240,220,180,.75)';x.stroke();x.lineWidth=2;x.strokeStyle='rgba(120,90,50,.7)';x.stroke();x.restore()};if(i===2||i===3)hk(0);x.save();x.beginPath();x.arc(0,0,R,0,7);x.clip();OY.dose(x,OY.doku(d[0],d[1],d[2],i+3),-R,-R,2*R,2*R,.3);if(i===2||i===5){for(let k=0;k<7;k++){x.fillStyle=k%2?'rgba(90,40,10,.3)':'rgba(255,240,210,.25)';x.fillRect(-R,-R+k*9,2*R,4+k%3*2)}}if(i===0){x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(0,-R,R*.6,6,0,0,7);x.ellipse(0,R,R*.5,5,0,0,7);x.fill()}x.fillStyle=OY.rad(x,0,0,R*1.15,['rgba(255,255,255,.35)','rgba(255,255,255,0)','rgba(0,0,10,.35)','rgba(0,0,10,.88)'],-R*.42,-R*.45);x.fillRect(-R,-R,2*R,2*R);x.restore();if(i===2||i===3)hk(1)},3)});
YR.gem=OY.tuval(40,30,x=>{x.translate(18,15);x.fillStyle='#c22a18';OY.yol(x,[-10,-4,-15,-11,-4,-6]);x.fill();OY.yol(x,[-10,4,-15,11,-4,6]);x.fill();x.fillStyle=OY.lin(x,0,-7,0,7,['#fff','#e2e7ec','#8f9aa6']);x.beginPath();x.moveTo(17,0);x.quadraticCurveTo(8,-8,-10,-6);x.lineTo(-10,6);x.quadraticCurveTo(8,8,17,0);x.fill();x.fillStyle='#c22a18';x.beginPath();x.moveTo(17,0);x.quadraticCurveTo(13,-4,9,-5.2);x.lineTo(9,5.2);x.quadraticCurveTo(13,4,17,0);x.fill();x.fillStyle='#17384f';x.beginPath();x.arc(3,0,3.6,0,7);x.fill();x.fillStyle='#8fdcff';x.beginPath();x.arc(2.500,-.8,2,0,7);x.fill();x.fillStyle='#4a525a';x.fillRect(-13,-4,3,8)},3);
YR.tas=OY.tuval(44,44,x=>{x.translate(22,22);x.fillStyle=OY.rad(x,0,0,22,['rgba(255,60,20,.75)','rgba(255,60,20,.3)','rgba(255,60,20,0)']);x.fillRect(-22,-22,44,44);const r=OY.rng(7),P=[];for(let i=0;i<11;i++){const a=i/11*6.283,q=9+r()*3.500;P.push(Math.cos(a)*q,Math.sin(a)*q)}OY.yol(x,P);OY.dolDoku(x,OY.doku('tas','#3a2a24','#7d6456'),-12,-12,24,24,.2);x.fillStyle=OY.lin(x,-9,-9,9,9,['rgba(255,220,180,.35)','rgba(0,0,0,.6)']);OY.yol(x,P);x.fill();x.fillStyle='rgba(0,0,0,.45)';for(const[a,b,c]of[[-3,-2,2.6],[4,3,2],[2,-5,1.6]]){x.beginPath();x.arc(a,b,c,0,7);x.fill()}},3);
YR.yil=OY.yildiz(9);
function render(){const t2=OY.dt();x.clearRect(0,0,W,H);
  for(const q of stars){const yy=((q.y*Hw-camY*q.z*.5)%Hw+Hw)%Hw;x.fillStyle='rgba(255,255,255,'+(.25+q.z*.5)+')';x.fillRect(q.x*s,yy*s,q.r*s*1.2,q.r*s*1.2)}
  x.save();x.scale(s,s);x.translate(0,-camY);
  for(const p of P){if(p.y<camY-90||p.y>camY+Hw+90)continue;const cur=ship&&ship.orb===p.idx&&state==='play';
    const n=Math.round(p.R*.42),d=t*.25;x.fillStyle=cur?'#ffb400':'rgba(255,255,255,.4)';x.beginPath();for(let i=0;i<n;i++){const a=i/n*6.283+d,X=p.x+Math.cos(a)*p.R,Y=p.y+Math.sin(a)*p.R;x.moveTo(X+1.6,Y);x.arc(X,Y,cur?1.9:1.3,0,7)}x.fill();
    const k=p.r/30,im=YR.t[p.idx%6];x.drawImage(im,p.x-66*k,p.y-50*k,132*k,100*k)}
  for(const o of ST){if(!o.got){const y=o.y;OY.koy(x,YR.yil,o.x,y,Math.sin(t*2+o.x)*.3)}else if(!o.fx){o.fx=1;OY.sac(o.x,o.y,10,{renk:['#ffd45a','#fff'],hiz:130,yer:0,omur:.5,boy:3,tip:'isik'})}}
  for(const m of MN)OY.koy(x,YR.tas,m.x,m.y,t*.8+m.x);
  for(const q of pulses){const r=8+q.age*90,g=OY.isik(60,q.col==='#fff'?'#ffffff':'#ffb400',.6);x.globalAlpha=Math.max(0,1-q.age/.6);x.drawImage(g,q.x-r,q.y-r,2*r,2*r);x.globalAlpha=1}
  if(ship&&state!=='menu'){x.globalCompositeOperation='lighter';const al=OY.isik(24,'#ff9a2a',.8);for(const q of trail){if(q.a<=0)continue;x.globalAlpha=q.a*.6;const r=3+5*q.a;x.drawImage(al,q.x-r,q.y-r,2*r,2*r)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
    const ang=ship.orb>=0?ship.a+ship.dir*Math.PI/2:Math.atan2(ship.vy,ship.vx);
    if(ship.orb>=0&&state==='play'){x.fillStyle='#fff';for(let k=20;k<92;k+=11){x.globalAlpha=1-k/100;x.beginPath();x.arc(ship.x+Math.cos(ang)*k,ship.y+Math.sin(ang)*k,1.7,0,7);x.fill()}x.globalAlpha=1}
    if(state==='play'||ship.y<camY+Hw)OY.koy(x,YR.gem,ship.x,ship.y,ang,.82)}
  OY.parca(x,t2);x.restore()}
let last=0;function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(state==='menu'){t+=dt}update(dt);render()}
c.addEventListener('pointerdown',e=>{e.preventDefault();release()});
addEventListener('keydown',e=>{if(e.key===' '||e.key==='ArrowUp'||e.key==='w'){e.preventDefault();if(state==='play')release();else if(performance.now()>overAt)start()}else if(e.key==='Enter'&&state!=='play'&&performance.now()>overAt)start()});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
rs();requestAnimationFrame(loop);
