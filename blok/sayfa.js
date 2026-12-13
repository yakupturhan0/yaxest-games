const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
const SH=[[[1]],[[1,1]],[[1],[1]],[[1,1,1]],[[1],[1],[1]],[[1,1],[1,1]],[[1,1,1],[1,1,1],[1,1,1]],[[1,0],[1,1]],[[0,1],[1,1]],[[1,1],[1,0]],[[1,1],[0,1]],[[1,0],[1,0],[1,1]],[[1,1,1],[1,0,0]],[[1,1,1,1]],[[1],[1],[1],[1]],[[1,1,1],[0,1,0]]];
const TH=[
{n:'Orman',bg:'#0b2417',ce:'#143a26',co:['#b9773a','#e0b25e','#8a4a24','#6f9a3a','#c9542c','#f0d9a0']},
{n:'Şehir',bg:'#161a2b',ce:'#222a45',co:['#3f7fd0','#e0641e','#c9ccd0','#ffb400','#2f9a86','#b0392a']},
{n:'Uzay',bg:'#05030f',ce:'#1a1240',co:['#8a5cf0','#28c4ff','#ff5a36','#ffc83a','#4fe07a','#e8f0ff']}];
let grid,tray,score=0,best=0,combo=0,over=true,drag=null,W,H,dpr,cs,bx,by,ty;
try{best=+localStorage.getItem('yb')||0}catch(e){}
const th=()=>TH[score>=800?2:score>=300?1:0];
const F=s=>'900 '+s+'px "Chakra Petch",system-ui,sans-serif';
function rs(){
  dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  cv.width=W*dpr;cv.height=H*dpr;
  cs=Math.min(56,Math.floor(Math.min((W-24)/8,(H-290)/8)));
  bx=(W-8*cs)/2;by=142;ty=by+8*cs+(H-by-8*cs)/2;
}
addEventListener('resize',rs);rs();

function newPiece(){const s=SH[Math.random()*SH.length|0];return{s,c:Math.random()*6|0,w:s[0].length,h:s.length}}
function init(){
  grid=Array.from({length:8},()=>Array(8).fill(null));
  tray=[newPiece(),newPiece(),newPiece()];
  score=0;combo=0;over=false;drag=null;
  $('ov').classList.add('hide');
}
function can(p,r,c){
  if(r<0||c<0||r+p.h>8||c+p.w>8)return false;
  for(let i=0;i<p.h;i++)for(let j=0;j<p.w;j++)if(p.s[i][j]&&grid[r+i][c+j]!==null)return false;
  return true;
}
function fits(p){for(let r=0;r<=8-p.h;r++)for(let c=0;c<=8-p.w;c++)if(can(p,r,c))return true;return false}
function put(p,r,c){
  let n=0;
  for(let i=0;i<p.h;i++)for(let j=0;j<p.w;j++)if(p.s[i][j]){grid[r+i][c+j]=p.c;n++}
  const rows=[],cols=[];
  for(let i=0;i<8;i++){
    if(grid[i].every(v=>v!==null))rows.push(i);
    if(grid.every(row=>row[i]!==null))cols.push(i);
  }
  for(const i of rows)for(let j=0;j<8;j++)grid[i][j]=null;
  for(const j of cols)for(let i=0;i<8;i++)grid[i][j]=null;
  const L=rows.length+cols.length;
  score+=n+L*10*(1+combo);
  combo=L?combo+1:0;
}
function checkOver(){
  if(tray.filter(Boolean).every(p=>!fits(p))){
    over=true;
    if(score>best){best=score;try{localStorage.setItem('yb',best)}catch(e){}}
    $('ot').textContent='Oyun bitti';
    $('ox').textContent='Puanın: '+score+'. En iyi: '+best+'.';
    $('go').textContent='Tekrar oyna';
    $('ov').classList.remove('hide');
  }
}
function snap(){
  const p=tray[drag.i];
  return{r:Math.round((drag.y-p.h*cs/2-cs*2.2-by)/cs),c:Math.round((drag.x-p.w*cs/2-bx)/cs)};
}
cv.addEventListener('pointerdown',e=>{
  if(over||e.clientY<by+8*cs)return;
  const i=Math.min(2,Math.floor(e.clientX/(W/3)));
  if(!tray[i])return;
  drag={i,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{if(drag){drag.x=e.clientX;drag.y=e.clientY}});
cv.addEventListener('pointercancel',()=>{drag=null});
cv.addEventListener('pointerup',()=>{
  if(!drag)return;
  const p=tray[drag.i],g=snap();
  if(can(p,g.r,g.c)){
    put(p,g.r,g.c);tray[drag.i]=null;
    if(tray.every(t=>!t))tray=[newPiece(),newPiece(),newPiece()];
    checkOver();
  }
  drag=null;
});

/* ---- görünüm: ahşap / beton / kristal bloklar ---- */
OY.sahne((x,W,H)=>{OY.dose(x,OY.doku('ahsap','#2c1a0e','#5b3a20',4),0,0,W,H,1.6);x.fillStyle=OY.rad(x,W/2,H*.42,Math.max(W,H)*.65,['rgba(255,210,140,.2)','rgba(0,0,0,.05)','rgba(0,0,0,.65)']);x.fillRect(0,0,W,H)},{yan:0});
const BK={s:[]};
BK.zem=[x=>{},x=>{},x=>{}];
BK.sahne=k=>{if(BK.son===k)return;BK.son=k;OY.sahne((x,W,H)=>{
 if(k===0){x.fillStyle=OY.lin(x,0,0,0,H,['#123a24','#1f5a34','#0d2a18']);x.fillRect(0,0,W,H);const r=OY.rng(5);for(let t=0;t<3;t++){const c=['#174a2b','#123b22','#0c2c18'][t];for(let X=-40;X<W+40;X+=70+r()*50){const w=26+t*16;x.fillStyle=c;x.fillRect(X,0,w*.6,H);for(let q=0;q<5;q++){x.beginPath();x.ellipse(X+(r()-.5)*90,r()*H*.35,60+r()*60,34+r()*30,0,0,7);x.fill()}}}for(let i=0;i<6;i++){x.fillStyle='rgba(255,240,170,.06)';const X=W*(i/5);OY.yol(x,[X,0,X+40,0,X-W*.12,H,X-W*.25,H]);x.fill()}}
 else if(k===1){x.fillStyle=OY.lin(x,0,0,0,H,['#16294a','#3a5a86','#c98a5a']);x.fillRect(0,0,W,H);const r=OY.rng(4);for(const[c,u,p]of[['#2c4468',.7,'rgba(255,220,140,.35)'],['#16243c',.5,'rgba(255,200,90,.7)']]){let X=-10;while(X<W){const w=50+r()*70,h=H*u*(.5+r()*.5);x.fillStyle=c;x.fillRect(X,H-h,w,h);x.fillStyle=p;for(let a=X+8;a<X+w-10;a+=14)for(let b=H-h+12;b<H;b+=20)if(r()<.5)x.fillRect(a,b,7,10);X+=w+3}}}
 else{x.fillStyle=OY.lin(x,0,0,W,H,['#05030f','#1a1240','#08051c']);x.fillRect(0,0,W,H);OY.yildizlar(x,W,H,320,5);x.fillStyle=OY.rad(x,W*.15,H*.8,H*.4,['#7a5cff','rgba(90,60,220,.5)','rgba(0,0,0,0)']);x.fillRect(0,0,W,H)}
 x.fillStyle=OY.rad(x,W/2,H*.45,Math.max(W,H)*.7,['rgba(0,0,0,0)','rgba(0,0,0,.15)','rgba(0,0,0,.6)']);x.fillRect(0,0,W,H)},{yan:0})};
BK.sahne(0);
BK.blok=(k,c,s)=>OY.hafiza('bk'+k+c+s,()=>OY.tuval(s,s,x=>{const q=s-2,r=Math.max(3,s*.12);x.save();OY.rr(x,1,1,q,q,r);x.clip();if(k===0)OY.dose(x,OY.doku('ahsap',OY.koyu(c,.35),OY.acik(c,.12),3),0,0,s,s,.28);else if(k===1)OY.dose(x,OY.doku('beton',OY.koyu(c,.14),OY.acik(c,.08),3),0,0,s,s,.4);else{x.fillStyle=c;x.fillRect(0,0,s,s);x.fillStyle=OY.acik(c,.5);OY.yol(x,[0,0,s,0,s*.62,s*.4,s*.3,s*.32]);x.fill();x.fillStyle=OY.acik(c,.2);OY.yol(x,[0,0,s*.3,s*.32,s*.36,s*.7,0,s]);x.fill();x.fillStyle=OY.koyu(c,.35);OY.yol(x,[s,0,s,s,s*.68,s*.7,s*.62,s*.4]);x.fill();x.fillStyle=OY.koyu(c,.55);OY.yol(x,[0,s,s*.36,s*.7,s*.68,s*.7,s,s]);x.fill()}
 if(k<2){const b=Math.max(3,s*.13);x.fillStyle='rgba(255,255,255,.38)';OY.yol(x,[0,0,s,0,s-b,b,b,b]);x.fill();x.fillStyle='rgba(255,255,255,.16)';OY.yol(x,[0,0,b,b,b,s-b,0,s]);x.fill();x.fillStyle='rgba(0,0,0,.2)';OY.yol(x,[s,0,s,s,s-b,s-b,s-b,b]);x.fill();x.fillStyle='rgba(0,0,0,.42)';OY.yol(x,[0,s,b,s-b,s-b,s-b,s,s]);x.fill();if(k===1){x.fillStyle='rgba(0,0,0,.25)';for(const[u,v]of[[.27,.27],[.73,.27],[.27,.73],[.73,.73]]){x.beginPath();x.arc(s*u,s*v,s*.045,0,7);x.fill()}}}x.restore()}));
BK.bos=(k,s)=>OY.hafiza('bb'+k+s,()=>OY.tuval(s,s,x=>{x.fillStyle=['rgba(0,0,0,.34)','rgba(0,0,0,.36)','rgba(255,255,255,.07)'][k];OY.rr(x,1,1,s-2,s-2,Math.max(3,s*.12));x.fill();x.fillStyle='rgba(0,0,0,.25)';OY.rr(x,1,1,s-2,s*.16,Math.max(2,s*.1));x.fill()}));
function cell(x,y,s,col,a){const k=score>=800?2:score>=300?1:0;if(a)ctx.globalAlpha=a;if(col===TH[k].ce)ctx.drawImage(BK.bos(k,s),x,y,s,s);else ctx.drawImage(BK.blok(k,col,Math.round(s)),x,y,s,s);ctx.globalAlpha=1}
function piece(p,x,y,s,a){
  const T=th();
  for(let i=0;i<p.h;i++)for(let j=0;j<p.w;j++)if(p.s[i][j])cell(x+j*s,y+i*s,s,T.co[p.c],a);
}
function draw(){
  const T=th();
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const bt=OY.dt();ctx.clearRect(0,0,W,H);BK.sahne(TH.indexOf(T));
  {const z=TH.indexOf(T),g=10,im=OY.hafiza('bt'+z+cs,()=>OY.tuval(8*cs+2*g,8*cs+2*g+6,(x,w,h)=>{x.fillStyle='rgba(0,0,0,.4)';OY.rr(x,0,6,w,h-6,10);x.fill();x.save();OY.rr(x,0,0,w,h-6,10);x.clip();OY.dose(x,OY.doku(['ahsap','beton','metal'][z],['#4a2c14','#4b525b','#1c1640'][z],['#7a4c26','#6b747e','#2f2664'][z],2),0,0,w,h,.8);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,w,h);x.restore()}));ctx.drawImage(im,bx-g,by-g,im.W,im.H)}
  if(BK.g&&!over)for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(BK.g[r][c]!==null&&grid[r][c]===null)OY.sac(bx+(c+.5)*cs,by+(r+.5)*cs,5,{renk:[T.co[BK.g[r][c]],OY.acik(T.co[BK.g[r][c]],.4)],hiz:200,yer:700,omur:.7,boy:6,tip:'kare'});BK.g=over?null:grid.map(r=>r.slice());
  ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='alphabetic';
  ctx.font=F(46);ctx.fillText(score,bx,by-26);
  ctx.textAlign='right';ctx.font=F(15);ctx.fillStyle='#fff';
  ctx.fillText((window.YT?YT('En iyi: '):'En iyi: ')+Math.max(best,score),bx+8*cs,by-50);
  ctx.fillText((window.YT?YT(T.n):T.n)+(combo>0?'   '+(window.YT?YT('Kombo x'):'Kombo x')+combo:''),bx+8*cs,by-22);
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const v=grid[r][c];
    cell(bx+c*cs,by+r*cs,cs,v===null?T.ce:T.co[v]);
  }
  if(drag&&tray[drag.i]){
    const p=tray[drag.i],g=snap();
    if(can(p,g.r,g.c))piece(p,bx+g.c*cs,by+g.r*cs,cs,.35);
  }
  tray.forEach((p,i)=>{
    if(!p||(drag&&drag.i===i))return;
    const s=cs*.6;
    piece(p,W*(i+.5)/3-p.w*s/2,ty-p.h*s/2,s);
  });
  if(drag&&tray[drag.i]){
    const p=tray[drag.i];
    piece(p,drag.x-p.w*cs/2,drag.y-p.h*cs/2-cs*2.2,cs);
  }
  OY.parca(ctx,bt);
}
function loop(){draw();requestAnimationFrame(loop)}
$('go').onclick=init;
grid=Array.from({length:8},()=>Array(8).fill(null));tray=[newPiece(),newPiece(),newPiece()];
loop();
