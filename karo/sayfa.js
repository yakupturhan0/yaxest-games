const $=id=>document.getElementById(id);

const c=$('c'),x=c.getContext('2d');
let W=360,H=600,rh=150,state='menu',best=0,sc=0,rows=[],overAt=0,bad=-1,hue=0;
try{best=+localStorage.getItem('yk3-best')||0}catch(e){}$('bs').textContent=best;
function rs(){const d=Math.min(devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||360;H=r.height||600;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);rh=H/4}
addEventListener('resize',rs);
const rnd=p=>{let l;do{l=Math.floor(Math.random()*4)}while(l===p);return l};
function start(){sc=0;rows=[];bad=-1;let y=H-rh*2.3,p=-1;for(let i=0;i<5;i++){p=rnd(p);rows.push({lane:p,y:y-i*rh,hit:0})}state='play';$('big').textContent=0;$('ov').classList.add('hid')}
function over(why){state='over';overAt=performance.now()+500;if(sc>best){best=sc;try{localStorage.setItem('yk3-best',best)}catch(e){}}$('bs').textContent=best;
  try{navigator.vibrate&&navigator.vibrate(100)}catch(e){}$('ot').textContent=why;$('op').innerHTML='Skor <b>'+sc+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
const speed=()=>H*(.5+Math.min(1.1,sc*.012));
function update(dt){if(state!=='play')return;const v=speed()*dt;for(const r of rows)r.y+=v;
  const top=rows.reduce((m,r)=>Math.min(m,r.y),1e9);if(top>-rh*.5){rows.push({lane:rnd(rows[rows.length-1].lane),y:top-rh,hit:0})}
  for(const r of rows)if(!r.hit&&r.y>=H){bad=r.lane;return over('Karo kaçtı!')}
  rows=rows.filter(r=>r.y<H+rh)}
function tap(px){if(state!=='play')return;const lane=Math.min(3,Math.max(0,Math.floor(px/(W/4))));
  let low=null;for(const r of rows)if(!r.hit&&(!low||r.y>low.y))low=r;if(!low)return;
  if(low.lane===lane){low.hit=1;sc++;hue=(hue+7)%360;$('big').textContent=sc}else{bad=lane;over('Yanlış şerit!')}}
/* ---- görünüm: konser salonu, piyano tuşları ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#4a0a0c','#2a0507','#120203']);x.fillRect(0,0,W,H);for(let X=-40;X<W;X+=74){x.fillStyle=OY.lin(x,X,0,X+74,0,['rgba(0,0,0,.75)','rgba(190,35,30,.75)','rgba(255,90,60,.4)','rgba(110,15,15,.6)','rgba(0,0,0,.75)']);x.fillRect(X,0,74,H*.82)}
 for(let i=0;i<Math.ceil(W/190);i++){x.fillStyle=OY.lin(x,0,0,0,150,['#7a1210','#b3261c','#4a0808']);x.beginPath();x.moveTo(i*190-10,0);x.lineTo(i*190+200,0);x.quadraticCurveTo(i*190+95,230,i*190-10,0);x.fill();x.fillStyle='#e0a52a';x.beginPath();x.moveTo(i*190,10);x.quadraticCurveTo(i*190+95,226,i*190+190,10);x.quadraticCurveTo(i*190+95,204,i*190,10);x.fill()}
 x.save();x.beginPath();x.rect(0,H*.82,W,H*.18);x.clip();OY.dose(x,OY.doku('ahsap','#4a2410','#9a5a2a'),0,H*.82,W,H*.18,.9);x.fillStyle=OY.lin(x,0,H*.82,0,H,['rgba(0,0,0,.7)','rgba(0,0,0,.15)']);x.fillRect(0,H*.82,W,H);x.restore();
 for(const[a,b]of[[.12,.3],[.88,.7]]){x.fillStyle=OY.lin(x,0,0,0,H,['rgba(255,230,170,.4)','rgba(255,220,150,.05)']);OY.yol(x,[W*a-14,0,W*a+14,0,W*b+W*.12,H,W*b-W*.12,H]);x.fill()}},{yan:.25});
const KR={};
function karoHaz(){KR.k=W+'|'+H;const lw=W/4,w=lw-8,h=rh-8;KR.zem=OY.tuval(W,H,x=>{for(let i=0;i<4;i++){OY.dose(x,OY.doku('kagit','#f3ecdc','#fbf7ee',3),i*lw,0,lw,H,.9);x.fillStyle=OY.lin(x,i*lw,0,i*lw+lw,0,['rgba(60,40,20,.4)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(60,40,20,.28)']);x.fillRect(i*lw,0,lw,H)}x.fillStyle=OY.lin(x,0,0,0,H*.3,['rgba(40,10,5,.6)','rgba(40,10,5,0)']);x.fillRect(0,0,W,H*.3)});
 KR.t=['#c2281c','#e89a00','#0f8f6a','#1f5fc4'].map(c=>OY.tuval(w,h+4,x=>{x.fillStyle='rgba(50,30,10,.4)';OY.rr(x,2,6,w-4,h-2,9);x.fill();x.fillStyle=OY.koyu(c,.55);OY.rr(x,0,0,w,h,9);x.fill();x.fillStyle=OY.lin(x,0,0,0,h,[OY.acik(c,.22),c,OY.koyu(c,.22)]);OY.rr(x,0,0,w,h-9,9);x.fill();x.save();OY.rr(x,0,0,w,h-9,9);x.clip();x.fillStyle='rgba(255,255,255,.14)';OY.yol(x,[0,0,w*.62,0,w*.2,h,0,h]);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.fillRect(0,0,w,3);x.fillStyle='rgba(255,255,255,.22)';OY.rr(x,w*.1,h*.06,w*.09,h*.5,w*.05);x.fill();x.restore()}));
 KR.b=OY.tuval(w,h,x=>{x.fillStyle='rgba(60,40,15,.16)';OY.rr(x,0,0,w,h,9);x.fill();x.fillStyle=OY.lin(x,0,0,0,18,['rgba(60,40,15,.3)','rgba(60,40,15,0)']);OY.rr(x,0,0,w,18,9);x.fill()})}
function render(){const t=OY.dt(),lw=W/4;if(KR.k!==W+'|'+H)karoHaz();x.drawImage(KR.zem,0,0,W,H);
  for(const r of rows){if(r.hit){x.drawImage(KR.b,r.lane*lw+4,r.y+4,lw-8,rh-8);if(!r.fx){r.fx=1;OY.sac((r.lane+.5)*lw,r.y+rh*.5,14,{renk:['#ffb400','#fff','#ffdf8a'],hiz:260,yer:500,omur:.55,boy:5,tip:'kare'})}}else x.drawImage(KR.t[r.lane],r.lane*lw+4,r.y+4,lw-8,rh-4)}
  if(bad>=0&&state==='over'){x.fillStyle='rgba(190,20,10,.5)';x.fillRect(bad*lw,0,lw,H)}OY.parca(x,t)}
let last=0;function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);render()}
c.addEventListener('pointerdown',e=>{e.preventDefault();const r=c.getBoundingClientRect();tap(e.clientX-r.left)});
addEventListener('keydown',e=>{const k=['a','s','d','f'].indexOf(e.key.toLowerCase());if(k>=0&&state==='play')tap((k+.5)*W/4);else if(e.key==='Enter'&&state!=='play'&&performance.now()>overAt)start()});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
rs();start();state='menu';$('ov').classList.remove('hid');requestAnimationFrame(loop);
