const $=id=>document.getElementById(id);

const c=$('c'),x=c.getContext('2d'),GW=360;
let W=360,H=600,s=1,GH=600,state='menu',best=0,sc=0,lives=3,bl=[],pops=[],spT=0,overAt=0,shake=0;
try{best=+localStorage.getItem('yb2-best')||0}catch(e){}$('bs').textContent=best;
const COLS=['#e0301c','#1fa3dc','#1faa5c','#7a4fd0','#ff8a1f'];
function rs(){const d=Math.min(devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||360;H=r.height||600;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);s=W/GW;GH=H/s}
addEventListener('resize',rs);
function hearts(){$('lv').innerHTML=OY.canHtml(Math.max(0,lives),3)}
function start(){sc=0;lives=3;bl=[];pops=[];spT=0;shake=0;state='play';$('big').textContent=0;hearts();$('ov').classList.add('hid')}
function over(){state='over';overAt=performance.now()+500;if(sc>best){best=sc;try{localStorage.setItem('yb2-best',best)}catch(e){}}$('bs').textContent=best;
  try{navigator.vibrate&&navigator.vibrate(100)}catch(e){}$('ot').textContent='Oyun bitti';$('op').innerHTML='Skor <b>'+sc+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function lose(){lives--;shake=1;hearts();if(lives<=0)over()}
function spawn(){const r=Math.random(),t=r<.14?'b':r<.2?'g':'n',rad=t==='b'?26:22+Math.random()*12;
  bl.push({x:rad+8+Math.random()*(GW-2*rad-16),y:GH+rad+10,r:rad,t,vy:Math.min(230,80+sc*1.3)*(.85+Math.random()*.4),col:COLS[Math.floor(Math.random()*5)],ph:Math.random()*6})}
function update(dt){shake=Math.max(0,shake-dt*3);for(const p of pops)p.t+=dt*3;pops=pops.filter(p=>p.t<1);
  if(state!=='play')return;spT-=dt;if(spT<=0){spawn();spT=Math.max(.32,1-sc*.012)*(.8+Math.random()*.5)}
  for(const b of bl){b.y-=b.vy*dt;b.x+=Math.sin(b.y/40+b.ph)*12*dt}
  for(const b of bl)if(b.y+b.r<0){b.gone=1;if(b.t!=='b'){lose();if(state!=='play')break}}
  bl=bl.filter(b=>!b.gone)}
function tap(px,py){if(state!=='play')return;let best=null;for(const b of bl){const d=Math.hypot(b.x-px,b.y-py);if(d<=b.r+10&&(!best||b.y<best.y))best=b}
  if(!best)return;bl=bl.filter(b=>b!==best);pops.push({x:best.x,y:best.y,t:0,col:best.t==='b'?'#fff':best.col});
  if(best.t==='b'){lose()}else{sc+=best.t==='g'?5:1;$('big').textContent=sc}}
/* ---- görünüm: bayram yeri göğü, parlak balonlar ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#1f86d1','#62b9ec','#bfe6f7','#fbe9c0']);x.fillRect(0,0,W,H);for(let i=0;i<14;i++){x.fillStyle='rgba(255,255,255,.07)';const a=i/14*6.283;OY.yol(x,[W/2,H*.95,W/2+Math.cos(a)*W*1.5,H*.95+Math.sin(a)*W*1.5,W/2+Math.cos(a+.2)*W*1.5,H*.95+Math.sin(a+.2)*W*1.5]);x.fill()}
 OY.bulut(x,W*.16,H*.3,H*.2,'#ffffff',3);OY.bulut(x,W*.82,H*.22,H*.22,'#ffffff',6);OY.bulut(x,W*.55,H*.48,H*.16,'#ffffff',8);OY.tepe(x,W,H,H*.9,H*.1,4,'#6bb04a',5);OY.tepe(x,W,H,H*.96,H*.07,4,'#4a9036',8);
 const cad=(X,s,c)=>{const y=H*.97;x.fillStyle='#f6efe0';OY.yol(x,[X-s,y,X-s*.9,y-s*.8,X+s*.9,y-s*.8,X+s,y]);x.fill();for(let i=0;i<8;i++){x.fillStyle=i%2?'#fff8e8':c;OY.yol(x,[X,y-s*1.75,X-s*1.1+i*s*.275,y-s*.78,X-s*1.1+(i+1)*s*.275,y-s*.78]);x.fill();x.beginPath();x.arc(X-s*1.1+(i+.5)*s*.275,y-s*.78,s*.1375,0,Math.PI);x.fill()}x.fillStyle=c;OY.yol(x,[X,y-s*2.2,X+s*.35,y-s*2.07,X,y-s*1.94]);x.fill();x.fillRect(X-1.5,y-s*2.2,3,s*.5);x.fillStyle='#3a2414';OY.yol(x,[X-s*.22,y,X,y-s*.7,X+s*.22,y]);x.fill()};cad(W*.1,H*.11,'#d0281c');cad(W*.9,H*.13,'#e08a00');if(W>800){cad(W*.24,H*.09,'#1f6fb0');
 const X=W*.78,Y=H*.66,R=H*.2;x.fillStyle='#8a94a0';OY.yol(x,[X-4,Y,X+4,Y,X+R*.6,H*.97,X+R*.5,H*.97,X,Y+20,X-R*.5,H*.97,X-R*.6,H*.97]);x.fill();x.strokeStyle='#f2f4f6';x.lineWidth=5;x.beginPath();x.arc(X,Y,R,0,7);x.stroke();x.lineWidth=2;for(let i=0;i<12;i++){const a=i*.5236;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*R,Y+Math.sin(a)*R);x.stroke();x.fillStyle=COLS[i%5];OY.rr(x,X+Math.cos(a)*R-10,Y+Math.sin(a)*R,20,17,6);x.fill()}}},{yan:.05});
const BL={};
BL.bal=(c,R)=>OY.hafiza('bal'+c+Math.round(R),()=>{R=Math.round(R);return OY.tuval(R*2.1,R*4.2,(x,w)=>{x.translate(w/2,R*1.05);x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.moveTo(-.8,R);x.quadraticCurveTo(7,R*1.8,0,R*2.8);x.lineTo(1.4,R*2.8);x.quadraticCurveTo(8.4,R*1.8,.8,R);x.fill();x.fillStyle=OY.koyu(c,.35);OY.yol(x,[0,R*.9,R*.14,R*1.14,-R*.14,R*1.14]);x.fill();x.beginPath();x.moveTo(0,R);x.bezierCurveTo(R*.75,R*.62,R*.9,R*.1,R*.88,-R*.15);x.bezierCurveTo(R*.84,-R*.72,R*.45,-R,0,-R);x.bezierCurveTo(-R*.45,-R,-R*.84,-R*.72,-R*.88,-R*.15);x.bezierCurveTo(-R*.9,R*.1,-R*.75,R*.62,0,R);x.fillStyle=OY.rad(x,0,0,R*1.15,[OY.acik(c,.6),OY.acik(c,.1),c,OY.koyu(c,.42)],-R*.32,-R*.4);x.fill();x.fillStyle=OY.alfa(OY.acik(c,.6),.45);x.beginPath();x.ellipse(R*.42,R*.35,R*.12,R*.34,.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(-R*.36,-R*.5,R*.13,R*.26,.6,0,7);x.fill()})});
BL.bom=R=>OY.hafiza('bom'+Math.round(R),()=>OY.tuval(R*2.8,R*2.8,(x,w)=>{x.translate(w/2,w/2+R*.1);x.fillStyle=OY.rad(x,R*.75,-R*1.1,R*.5,['#fff','#ffcf3a','rgba(255,90,20,0)']);x.fillRect(R*.2,-R*1.5,R,R);x.lineWidth=R*.11;x.strokeStyle='#c9a064';x.beginPath();x.moveTo(R*.3,-R*.75);x.quadraticCurveTo(R*.45,-R*1.15,R*.75,-R*1.05);x.stroke();x.fillStyle='#3b3f46';x.save();x.rotate(.38);OY.rr(x,-R*.22,-R*1.05,R*.44,R*.3,3);x.fill();x.restore();x.fillStyle=OY.rad(x,0,0,R,['#7a828c','#2c3036','#0c0d0f'],-R*.35,-R*.4);x.beginPath();x.arc(0,0,R*.92,0,7);x.fill();x.fillStyle='#f0ece2';x.beginPath();x.arc(0,-R*.08,R*.38,0,7);x.fill();OY.rr(x,-R*.2,R*.14,R*.4,R*.28,3);x.fill();x.fillStyle='#17181b';x.beginPath();x.arc(-R*.15,-R*.08,R*.11,0,7);x.arc(R*.15,-R*.08,R*.11,0,7);x.fill();x.fillRect(-R*.08,R*.24,R*.05,R*.18);x.fillRect(R*.04,R*.24,R*.05,R*.18)}));
function render(){const t=OY.dt();x.clearRect(0,0,W,H);
  x.save();if(shake>0)x.translate((Math.random()-.5)*10*shake,(Math.random()-.5)*10*shake);
  for(const b of bl){const X=b.x*s,Y=b.y*s,R=b.r*s;if(b.t==='b'){const im=BL.bom(Math.round(R));OY.koy(x,im,X,Y-R*.1,Math.sin(b.y/30+b.ph)*.15);if(Math.random()<.25)OY.sac(X+R*.75,Y-R*1.1,1,{renk:['#ffb400','#fff'],hiz:70,yer:200,omur:.35,boy:2,tip:'isik'})}
    else{const im=BL.bal(b.t==='g'?'#ffb400':b.col,Math.round(R));x.save();x.translate(X,Y);x.rotate(Math.sin(b.y/40+b.ph)*.09);x.drawImage(im,-im.W/2,-im.H/4,im.W,im.H);x.restore();if(b.t==='g')OY.yazi(x,'5',X,Y,R*.95,'#5a3200','center',900)}}
  for(const p of pops)if(!p.fx){p.fx=1;const c=p.col==='#fff'?['#ff8a1f','#ffd45a','#555']:[p.col,OY.acik(p.col,.4),'#fff'];OY.sac(p.x*s,p.y*s,18,{renk:c,hiz:300*s,yer:500,omur:.6,boy:5,tip:'kare'})}
  OY.parca(x,t);x.restore()}
let last=0;function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);render()}
c.addEventListener('pointerdown',e=>{e.preventDefault();const r=c.getBoundingClientRect();tap((e.clientX-r.left)/s,(e.clientY-r.top)/s)});
addEventListener('keydown',e=>{if(e.key==='Enter'&&state!=='play'&&performance.now()>overAt)start()});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
rs();hearts();requestAnimationFrame(loop);
