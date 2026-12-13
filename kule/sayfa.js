const c=document.getElementById('c'),x=c.getContext('2d'),$=id=>document.getElementById(id);
const WW=300,BH=18,PERF=6;
let W=300,H=500,s=1;
let blocks=[{x:85,w:130}],cur={x:0,w:130,dir:1,spd:0},cam=0,camT=0,state='menu',best=0,combo=0,slices=[],flash=0,msgT=0,overAt=0;
try{best=+localStorage.getItem('ykl-best')||0}catch(e){}
$('bs').textContent=best;
function rs(){const dpr=Math.min(window.devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||300;H=r.height||500;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);s=W/WW}
addEventListener('resize',rs);
const hue=i=>(i*9+200)%360;
function speedFor(n){return Math.min(260,95+n*4.2)}
function newCur(){const top=blocks[blocks.length-1];const fromLeft=blocks.length%2===0;
  cur={w:top.w,x:fromLeft?-top.w-10:WW+10,dir:fromLeft?1:-1,spd:speedFor(blocks.length-1)}}
function start(){blocks=[{x:(WW-130)/2,w:130}];slices=[];combo=0;cam=0;camT=0;flash=0;state='play';newCur();setScore();$('msg').textContent='';$('ov').classList.add('hid')}
function setScore(){$('big').textContent=blocks.length-1}
function say(t){$('msg').textContent=t;msgT=1}
function drop(){
  if(state!=='play')return;
  const top=blocks[blocks.length-1],l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w),ov=r-l;
  if(ov<=0){slices.push({x:cur.x,w:cur.w,y:blocks.length,vy:0,h:hue(blocks.length)});return over()}
  if(Math.abs(cur.x-top.x)<=PERF){
    combo++;flash=1;
    let w=top.w;if(combo>=3&&w<200){w=Math.min(200,w+8)}
    blocks.push({x:combo>=3?top.x-(w-top.w)/2:top.x,w});say(combo>=3?'Mükemmel x'+combo+' · kule genişledi!':'Mükemmel!');
  }else{
    combo=0;
    if(cur.x<top.x)slices.push({x:cur.x,w:top.x-cur.x,y:blocks.length,vy:0,h:hue(blocks.length)});
    else slices.push({x:top.x+top.w,w:cur.x+cur.w-(top.x+top.w),y:blocks.length,vy:0,h:hue(blocks.length)});
    blocks.push({x:l,w:ov});
  }
  const n=blocks.length-1;if(n>best){best=n;$('bs').textContent=best}
  setScore();camT=Math.max(0,blocks.length-8);newCur();
}
function over(){state='over';overAt=performance.now()+500;const n=blocks.length-1;
  try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
  try{localStorage.setItem('ykl-best',best)}catch(e){}$('bs').textContent=best;
  $('ot').textContent='Kule yıkıldı';$('op').innerHTML='Yükseklik <b>'+n+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar kur';$('ov').classList.remove('hid')}
function update(dt){
  if(state==='play'){cur.x+=cur.dir*cur.spd*dt;
    const lo=-cur.w-10,hi=WW+10;if(cur.x<lo){cur.x=lo;cur.dir=1}else if(cur.x>hi){cur.x=hi;cur.dir=-1}}
  cam+=(camT-cam)*Math.min(1,dt*5);flash=Math.max(0,flash-dt*3);
  if(msgT>0){msgT-=dt*.8;if(msgT<=0)$('msg').textContent=''}
  for(const p of slices){p.vy+=900*dt;p.fy=(p.fy||0)+p.vy*dt}
  slices=slices.filter(p=>p.fy<H/s+200);
}
function sy(i){return H*.78-(i-cam)*BH*s-BH*s}
/* ---- görünüm: şehir şantiyesi, katlar ve vinç ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#2a74c0','#6fb2e2','#cfe4ea','#f7dcae']);x.fillRect(0,0,W,H);x.fillStyle=OY.rad(x,W*.8,H*.52,H*.5,['rgba(255,240,190,.9)','rgba(255,220,150,.25)','rgba(255,220,150,0)']);x.fillRect(0,0,W,H);OY.bulut(x,W*.12,H*.5,H*.15,'#ffffff',3);OY.bulut(x,W*.9,H*.4,H*.14,'#ffffff',6);
 const sir=(c,alt,yk,seed,pen)=>{const r=OY.rng(seed);let X=-20;while(X<W){const w=34+r()*62,h=H*yk*(.45+r()*.55);x.fillStyle=c;x.fillRect(X,alt-h,w,H);if(r()<.4)OY.yol(x,[X+w*.2,alt-h,X+w*.8,alt-h,X+w*.6,alt-h-16,X+w*.4,alt-h-16]),x.fill();if(r()<.3)x.fillRect(X+w*.5-1.5,alt-h-44,3,44);x.fillStyle=pen;for(let a=X+7;a<X+w-8;a+=12)for(let b=alt-h+10;b<H;b+=16)if(r()<.55)x.fillRect(a,b,6,8);X+=w+2+r()*12}};sir('#9fb8c8',H*.92,.44,4,'rgba(255,255,255,.2)');sir('#6f8ea3',H*.97,.36,9,'rgba(255,236,180,.4)');sir('#3f5d73',H*1.02,.26,14,'rgba(255,214,120,.6)')},{yan:.4});
const KL={};
function kuleHaz(){KL.s=s;const b=BH*s,pw=16*s;KL.K=Math.min(devicePixelRatio||1,2);
 KL.kat=[['#b0452c','#7a2c1a'],['#e6d3a6','#a98f5c'],['#2f7d86','#1c4f57'],['#e8a024','#9c6410'],['#5f7488','#39495a'],['#efe9dd','#a89f8c']].map(([c,k],v)=>OY.tuval(246*s,b,x=>{x.fillStyle=c;x.fillRect(0,0,246*s,b);if(v===0||v===3){for(let r=0;r<6;r++)for(let q=-1;q<246/7;q++){x.fillStyle=(q+r)%3?'rgba(0,0,0,.1)':'rgba(255,255,255,.1)';x.fillRect((q*7+(r%2)*3.5)*s,r*3*s,6.4*s,2.5*s)}}else{OY.dose(x,OY.doku('beton',OY.koyu(c,.1),c,v),0,0,246*s,b,.5)}
  x.fillStyle=OY.acik(c,.4);x.fillRect(0,0,246*s,2*s);x.fillStyle=k;x.fillRect(0,b-2.6*s,246*s,2.6*s);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,2*s,246*s,1.1*s);const r=OY.rng(v+2);for(let q=0;q<16;q++){const X=q*pw+3.6*s,Y=4.4*s,w=8.8*s,h=9*s,y=r()<.3;x.fillStyle=k;x.fillRect(X-s,Y-.8*s,w+2*s,h+1.8*s);x.fillStyle=y?OY.lin(x,0,Y,0,Y+h,['#fff0b8','#ffc24a']):OY.lin(x,0,Y,0,Y+h,['#bfe4f7','#3a6f96','#1f4461']);x.fillRect(X,Y,w,h);x.fillStyle='rgba(255,255,255,.45)';OY.yol(x,[X,Y,X+w*.45,Y,X+w*.1,Y+h,X,Y+h]);x.fill();x.fillStyle=k;x.fillRect(X+w/2-.5*s,Y,s,h);x.fillStyle=OY.acik(c,.35);x.fillRect(X-1.4*s,Y+h,w+2.8*s,1.2*s)}}));
 KL.kan=OY.tuval(26,30,x=>{x.translate(13,0);x.fillStyle='#ffb400';OY.rr(x,-9,0,18,11,3);x.fill();x.fillStyle='#0a0a0a';OY.yol(x,[-4,0,1,0,-3,11,-8,11]);x.fill();OY.yol(x,[5,0,9,0,5,11,1,11]);x.fill();x.fillStyle='#4a525a';x.fillRect(-2,11,4,7);x.lineWidth=3;x.strokeStyle='#4a525a';x.beginPath();x.arc(0,22,5,-1.2,2.8);x.stroke()})}
function katCiz(X,w,y,i,al){const im=KL.kat[((i*7)%6+6)%6],b=BH*s,off=((X%16)+16)%16;const sw=Math.min(w,246-off);x.drawImage(im,off*s*KL.K,0,Math.max(1,sw*s*KL.K),im.height,X*s,y,w*s,b);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X*s,y,1.6*s,b);x.fillStyle='rgba(0,0,0,.3)';x.fillRect((X+w)*s-2.4*s,y,2.4*s,b)}
KL.bul=OY.tuval(180,80,x=>OY.bulut(x,90,56,92,'#ffffff',6),1);
function render(){const t=OY.dt();x.clearRect(0,0,W,H);if(KL.s!==s)kuleHaz();if(!blocks)return;
  x.globalAlpha=.4;for(let i=0;i<5;i++){const q=.5+(i%3)*.35,cy=((i*211+cam*BH*s*(.25+i%3*.15))%(H+420))-260;if(cam>1||cy<H*.35)x.drawImage(KL.bul,(i*157)%(W+60)-90,cy,180*q,80*q)}x.globalAlpha=1;
  const base=sy(0)+BH*s;if(base<H){const z=OY.hafiza('zem'+W+H,()=>OY.tuval(W,H*.3,(x,w,h)=>{OY.dose(x,OY.doku('beton','#8d8a84','#b7b3aa'),0,0,w,18,.6);x.fillStyle='#6f6c66';x.fillRect(0,18,w,5);OY.dose(x,OY.doku('asfalt'),0,23,w,h,.6);x.fillStyle='#ffb400';for(let X=0;X<w;X+=70){OY.yol(x,[X+6,60,X+44,60,X+40,66,X+2,66]);x.fill()}}));x.drawImage(z,0,base,W,H*.3)}
  for(let i=0;i<blocks.length;i++){const b=blocks[i],y=sy(i);if(y>H+BH*s||y<-BH*s)continue;katCiz(b.x,b.w,y,i);if(i&&blocks[i-1].w>b.w+.5){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(b.x*s,y+BH*s,b.w*s,2*s)}
    if(i===0){x.fillStyle='#2a1a10';x.fillRect((b.x+b.w/2-7)*s,y+4*s,14*s,14*s);x.fillStyle='#8fd0ee';x.fillRect((b.x+b.w/2-5.5)*s,y+6*s,5*s,12*s);x.fillRect((b.x+b.w/2+.5)*s,y+6*s,5*s,12*s);x.fillStyle='#c2281c';OY.yol(x,[(b.x+b.w/2-11)*s,y+5*s,(b.x+b.w/2+11)*s,y+5*s,(b.x+b.w/2+8)*s,y+s,(b.x+b.w/2-8)*s,y+s]);x.fill()}}
  if(flash>0){const i=blocks.length-1,b=blocks[i],y=sy(i);x.fillStyle='rgba(255,255,255,'+flash*.7+')';x.fillRect(b.x*s,y,b.w*s,BH*s);if(KL.f!==i){KL.f=i;for(const q of[b.x,b.x+b.w])OY.sac(q*s,y+BH*s*.5,12,{renk:['#ffb400','#fff','#ffdf8a'],hiz:240,yer:400,omur:.6,boy:4})}}
  if(state==='play'){const y=sy(blocks.length),m=(cur.x+cur.w/2)*s;x.fillStyle='#2f363d';x.fillRect(m-1.5,0,3,Math.max(0,y-34));x.fillStyle='rgba(47,54,61,.9)';OY.yol(x,[m-1,y-14,m+1,y-14,cur.x*s+8,y+1,cur.x*s+5,y+1]);x.fill();OY.yol(x,[m-1,y-14,m+1,y-14,(cur.x+cur.w)*s-5,y+1,(cur.x+cur.w)*s-8,y+1]);x.fill();x.drawImage(KL.kan,m-13,y-40,26,30);katCiz(cur.x,cur.w,y,blocks.length)}
  for(const p of slices){const y=sy(p.y)+p.fy;if(!p.fx){p.fx=1;OY.sac((p.x+p.w/2)*s,y,8,{renk:['#c9c2b4','#8d867a'],hiz:120,yer:600,omur:.6,boy:4,tip:'kare'})}x.save();x.translate((p.x+p.w/2)*s,y+BH*s/2);x.rotate(p.fy*.0016*(p.x<150?-1:1));x.translate(-(p.x+p.w/2)*s,-BH*s/2);katCiz(p.x,p.w,0,p.y);x.restore()}
  OY.parca(x,t)}
let last=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);render()}
c.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
addEventListener('keydown',e=>{if(e.key===' '||e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();if(state==='play')drop();else if(performance.now()>overAt)start()}});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
rs();requestAnimationFrame(loop);
