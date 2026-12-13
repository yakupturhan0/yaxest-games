const $=id=>document.getElementById(id);

const c=$('c'),x=c.getContext('2d'),GW=360,HW=46;
let W=360,H=600,s=1,state='menu',best=0,wy=0,wx=180,d=1,segs=[],trail=[],overAt=0,t=0;
try{best=+localStorage.getItem('yy2-best')||0}catch(e){}$('bs').textContent=best;
function rs(){const k=Math.min(devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||360;H=r.height||600;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);s=W/GW}
addEventListener('resize',rs);
const score=()=>Math.floor(wy/10),speed=()=>Math.min(340,170+score()*.9);
function endOf(g){return{y:g.y0+g.len,x:g.x0+g.s*g.len}}
function addSeg(){const l=segs[segs.length-1],e=endOf(l);let sl=Math.random()<.65?-l.s:l.s;const room=d=>d>0?GW-92-e.x:e.x-92;
  if(room(sl)<60)sl=-sl; /* yol her zaman ekranın içinde kalsın */
  const len=Math.max(50,Math.min(110+Math.random()*170,room(sl)));segs.push({y0:e.y,x0:e.x,s:sl,len})}function init(){segs=[{y0:-100,x0:GW/2-80,s:1,len:260}];while(endOf(segs[segs.length-1]).y<H/s+400)addSeg()}
function segAt(y){for(const g of segs)if(y>=g.y0&&y<g.y0+g.len)return g;return segs[segs.length-1]}
const cx=y=>{const g=segAt(y);return g.x0+g.s*(y-g.y0)};
function start(){wy=0;wx=GW/2;d=1;trail=[];init();state='play';$('big').textContent=0;$('ov').classList.add('hid')}
function flipDir(){if(state==='play')d=-d}
function over(){state='over';overAt=performance.now()+500;const n=score();if(n>best){best=n;try{localStorage.setItem('yy2-best',best)}catch(e){}}$('bs').textContent=best;
  try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}$('ot').textContent='Yoldan çıktın!';$('op').innerHTML='Skor <b>'+n+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function update(dt){t+=dt;if(state!=='play')return;const dy=speed()*dt;wy+=dy;wx+=d*dy;
  trail.push({x:wx,y:wy});if(trail.length>22)trail.shift();
  while(endOf(segs[segs.length-1]).y<wy+H/s+400)addSeg();while(segs.length>3&&segs[1].y0<wy-300)segs.shift();
  if(Math.abs(wx-cx(wy))>HW-7)return over();$('big').textContent=score()}
/* ---- görünüm: deniz üstünde taş yol, yuvarlanan top ---- */
OY.sahne((x,W,H)=>{OY.dose(x,OY.doku('su','#0b6a8a','#34b3c4',3),0,0,W,H,1);OY.vinyet(x,W,H,.5)},{yan:.15});
const YO={};
YO.ada=[0,1,2].map(v=>OY.tuval(110,110,x=>{x.translate(55,60);const r=OY.rng(v*7+3),sek=(k,c)=>{const q=OY.rng(v+5);x.fillStyle=c;x.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,R=k*(.85+q()*.3);x.lineTo(Math.cos(a)*R,Math.sin(a)*R*.8)}x.closePath();x.fill()};sek(50,'rgba(190,250,255,.22)');sek(43,'rgba(220,255,255,.35)');sek(37,'#dcbf82');sek(33,'#f0d9a0');
 if(v<2){sek(24,'#3d8a36');sek(19,'#57ad45');for(let i=0;i<2+v;i++){const X=(i-.5)*18,Y=-4+r()*8;x.fillStyle='rgba(0,40,30,.35)';x.beginPath();x.ellipse(X+7,Y+8,13,9,0,0,7);x.fill();for(let k=0;k<7;k++){const a=k/7*6.283+i;x.fillStyle=k%2?'#2c7a2e':'#4cae3c';x.save();x.translate(X,Y-6);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(9,-6,17,1);x.quadraticCurveTo(9,1,0,0);x.fill();x.restore()}x.fillStyle='#7a4a22';x.beginPath();x.arc(X,Y-6,2.5,0,7);x.fill()}}
 else for(let i=0;i<5;i++){const X=(r()-.5)*34,Y=(r()-.5)*24,q=6+r()*7;x.fillStyle='#4d5357';x.beginPath();x.ellipse(X,Y+2,q,q*.8,0,0,7);x.fill();x.fillStyle='#8d949a';x.beginPath();x.ellipse(X-1,Y-1,q*.8,q*.6,0,0,7);x.fill()}}));
YO.top=OY.tuval(40,40,x=>{x.translate(20,20);const c=['#d0281c','#fff','#ffb400','#fff','#1f6fb0','#fff'];for(let i=0;i<6;i++){x.fillStyle=c[i];x.beginPath();x.moveTo(0,0);x.arc(0,0,18,i*1.0472,(i+1)*1.0472);x.fill()}x.fillStyle='#fff';x.beginPath();x.arc(0,0,4,0,7);x.fill()});
YO.par=OY.tuval(40,40,x=>{x.translate(20,20);x.fillStyle=OY.rad(x,0,0,18.500,['rgba(255,255,255,.75)','rgba(255,255,255,.1)','rgba(0,0,0,.1)','rgba(0,0,0,.55)'],-7,-8);x.beginPath();x.arc(0,0,18.4,0,7);x.fill()});
function render(){const tt=OY.dt(),by=H*.74;if(!YO.su){YO.su=x.createPattern(OY.doku('su','#0b6a8a','#34b3c4',3),'repeat');YO.tas=x.createPattern(OY.tugla('#d6bf94','#8d7a58',6,7),'repeat')}
  x.save();x.translate(0,(wy*s*.7)%256);x.fillStyle=YO.su;x.fillRect(0,-256,W,H+256);x.restore();
  if(!segs.length)return;const n0=Math.floor((wy*.7-(H-by)/s-80)/170),n1=n0+Math.ceil(H/s/170)+2;for(let n=n0;n<=n1;n++){const h=((n*73+911)%97)/97,Y=by-(n*170-wy*.7)*s;x.drawImage(YO.ada[((n%3)+3)%3],(h*1.1-.2)*W,Y-55*s,110*s,110*s)}
  const camY=wy,sy=yy=>by-(yy-camY)*s,lo=camY-(H-by)/s-120,top=camY+by/s+80;
  const pts=[[cx(Math.max(lo,segs[0].y0)),Math.max(lo,segs[0].y0)]];for(const g2 of segs){const e=endOf(g2);if(e.y>lo&&e.y<top)pts.push([e.x,e.y])}pts.push([cx(top-1),top-1]);pts.sort((a,b)=>a[1]-b[1]);
  x.lineJoin='round';x.lineCap='butt';const yolu=(dx,dy,w,c)=>{x.beginPath();pts.forEach((p,i)=>{const X=p[0]*s+dx,Y=sy(p[1])+dy;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.lineWidth=w*s;x.strokeStyle=c;x.stroke()};
  yolu(26*s,44*s,2*HW,'rgba(0,40,60,.3)');yolu(0,17*s,2*HW+4,'#4f4028');yolu(0,9*s,2*HW+5,'#786340');yolu(0,0,2*HW+8,'#f3e6c6');
  x.beginPath();pts.forEach((p,i)=>{const X=p[0]*s,Y=sy(p[1]);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.save();x.translate(0,(wy*s)%256);x.lineWidth=2*HW*s;x.strokeStyle=YO.tas;x.stroke();x.restore();
  x.fillStyle='#ffb400';trail.forEach((p,i)=>{x.globalAlpha=i/trail.length*.55;x.beginPath();x.arc(p.x*s,sy(p.y),(2+i*.25)*s,0,7);x.fill()});x.globalAlpha=1;
  x.fillStyle='rgba(30,15,0,.45)';x.beginPath();x.ellipse(wx*s+4*s,by+6*s,9*s,6*s,0,0,7);x.fill();const R=9.6*s;OY.koy(x,YO.top,wx*s,by,d*wy*.06,R/18);OY.koy(x,YO.par,wx*s,by,0,R/18)}

let last=0;function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);render()}
c.addEventListener('pointerdown',e=>{e.preventDefault();flipDir()});
addEventListener('keydown',e=>{if(e.key===' '||e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(state==='play')flipDir();else if(performance.now()>overAt)start()}else if(e.key==='Enter'&&state!=='play'&&performance.now()>overAt)start()});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
rs();init();requestAnimationFrame(loop);
