const x=G.x;let N,cs,ox,oy,mir,src,tgt,lvl,beam,hit,moves;
// mir[r][c]: 0 yok, 1 '/', 2 '\'
function trace(){beam=[];let c=src.c,r=src.r,dc=src.dc,dr=src.dr;hit=false;beam.push([c+.5,r+.5]);
 for(let i=0;i<200;i++){c+=dc;r+=dr;if(c<0||r<0||c>=N||r>=N){beam.push([c-dc*.5+.5,r-dr*.5+.5]);break}
  if(c===tgt.c&&r===tgt.r){beam.push([c+.5,r+.5]);hit=true;break}
  const m=mir[r][c];if(m){beam.push([c+.5,r+.5]);let t;if(m===1){t=dc;dc=-dr;dr=-t}else{t=dc;dc=dr;dr=t}}}
 return hit}
function load(){N=Math.min(4+Math.floor(lvl/2),8);cs=Math.min(G.W*.94/N,G.H*.66/N);ox=(G.W-cs*N)/2;oy=G.H*.2;moves=0;
 for(let t=0;t<500;t++){mir=[];for(let r=0;r<N;r++)mir.push(new Array(N).fill(0));
  src={c:0,r:G.ri(0,N-1),dc:1,dr:0};
 
  let c=src.c,r=src.r,dc=1,dr=0,placed=0;const pts=[];
  for(let k=0;k<60;k++){c+=dc;r+=dr;if(c<0||r<0||c>=N||r>=N)break;
   if(Math.random()<.35&&!mir[r][c]&&placed<2+Math.floor(lvl/1.5)){const m=G.pick([1,2]);mir[r][c]=m;placed++;let tt;if(m===1){tt=dc;dc=-dr;dr=-tt}else{tt=dc;dc=dr;dr=tt}}}
  const lc=Math.max(0,Math.min(N-1,c-dc)),lr=Math.max(0,Math.min(N-1,r-dr));
  if(placed<Math.min(2+Math.floor(lvl/2),6)||(lc===src.c&&lr===src.r))continue;
  if(mir[lr][lc])continue;tgt={c:lc,r:lr};
  if(!trace())continue;
  // décoy: miroirs inutiles
  for(let i=0;i<Math.floor(lvl/2);i++){const a=G.ri(0,N-1),b=G.ri(0,N-1);if(!mir[b][a]&&!(a===tgt.c&&b===tgt.r)&&!(a===src.c&&b===src.r))mir[b][a]=G.pick([1,2])}
  trace();
  // mélange
  let ok=false;for(let m=0;m<N*N;m++){const a=G.ri(0,N-1),b=G.ri(0,N-1);if(mir[b][a]){mir[b][a]=mir[b][a]===1?2:1}}
  if(!trace()){ok=true}if(ok)return}
 mir=[];for(let r=0;r<N;r++)mir.push(new Array(N).fill(0));src={c:0,r:0,dc:1,dr:0};tgt={c:N-1,r:0};trace()}
/* ---- görünüm: optik laboratuvarı masası ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.doku('metal','#101316','#23282d',8),0,0,W,H,1.3);const k=44,r=OY.rng(3);for(let X=k/2;X<W;X+=k)for(let Y=k/2;Y<H;Y+=k){x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.arc(X,Y+1,5,0,7);x.fill();x.fillStyle='#050607';x.beginPath();x.arc(X,Y,4.5,0,7);x.fill()}
 x.fillStyle=OY.rad(x,W/2,H*.4,H*.8,['rgba(120,190,255,.16)','rgba(0,0,0,0)','rgba(0,0,0,.7)']);x.fillRect(0,0,W,H);if(W>900)for(const[X,Y,a]of[[A.x-190,H*.3,.4],[A.x+A.w+170,H*.62,-.5],[A.x+A.w+210,H*.25,.2]]){x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='rgba(0,0,0,.5)';OY.rr(x,-94,-30,200,76,10);x.fill();x.fillStyle=OY.lin(x,0,-40,0,36,['#59626b','#2a3036','#14171a']);OY.rr(x,-100,-38,200,74,10);x.fill();x.fillStyle='#ffb400';OY.yol(x,[-60,-38,-40,-38,-62,36,-82,36]);x.fill();x.fillStyle=OY.lin(x,0,-18,0,18,['#9aa4ae','#3d454d']);x.fillRect(100,-18,34,36);x.restore()}},{yan:.3});
const LZ={};
function hazirla(){LZ.cs=cs;LZ.N=N;const c=cs;LZ.kar=OY.tuval(c,c,x=>{x.save();OY.rr(x,2,2,c-4,c-4,5);x.clip();OY.dose(x,OY.doku('metal','#2d343b','#4b545d',2),0,0,c,c,.4);x.fillStyle=OY.lin(x,0,0,c,c,['rgba(255,255,255,.1)','rgba(0,0,0,.25)']);x.fillRect(0,0,c,c);x.restore();x.fillStyle='#0b0d0f';x.beginPath();x.arc(c/2,c/2,c*.05,0,7);x.fill()});
 LZ.ayna=OY.tuval(c*1.1,c*1.1,(x,w)=>{x.translate(w/2,w/2);x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.arc(2,4,c*.34,0,7);x.fill();x.fillStyle=OY.lin(x,0,-c*.3,0,c*.3,['#39414a','#171b1f']);x.beginPath();x.arc(0,0,c*.33,0,7);x.fill();x.rotate(-Math.PI/4);const L=c*.5,h=c*.13;x.fillStyle='#1a1e22';OY.rr(x,-L-3,-h/2-3,2*L+6,h+6,4);x.fill();x.fillStyle=OY.lin(x,0,-h/2,0,h/2,['#f4fcff','#a7d8f0','#4f93b8','#d4f2ff']);OY.rr(x,-L,-h/2,2*L,h,2);x.fill();x.fillStyle='rgba(255,255,255,.85)';for(const q of[-.5,.1,.4]){OY.yol(x,[L*q,-h/2,L*q+c*.1,-h/2,L*q+c*.05,h/2,L*q-c*.05,h/2]);x.fill()}x.fillStyle='#ffb400';x.fillRect(-L-3,-h/2-3,c*.07,h+6);x.fillRect(L+3-c*.07,-h/2-3,c*.07,h+6)});
 LZ.kay=OY.tuval(c,c,x=>{x.fillStyle='rgba(0,0,0,.4)';OY.rr(x,c*.06,c*.26,c*.6,c*.56,5);x.fill();x.fillStyle=OY.lin(x,0,c*.2,0,c*.8,['#8d97a1','#3d454d','#1c2025']);OY.rr(x,c*.04,c*.22,c*.5,c*.56,5);x.fill();x.fillStyle='#ffb400';OY.yol(x,[c*.16,c*.22,c*.26,c*.22,c*.18,c*.78,c*.08,c*.78]);x.fill();x.fillStyle=OY.lin(x,0,c*.36,0,c*.64,['#c9d1d9','#59626b']);x.fillRect(c*.54,c*.36,c*.16,c*.28);x.fillStyle='#ff3a20';x.beginPath();x.arc(c*.7,c*.5,c*.07,0,7);x.fill()});
 LZ.hed=[0,1].map(v=>OY.tuval(c*1.2,c*1.2,(x,w)=>{x.translate(w/2,w/2);if(v){x.fillStyle=OY.rad(x,0,0,c*.6,['rgba(120,255,170,.9)','rgba(60,230,130,.35)','rgba(60,230,130,0)']);x.fillRect(-w/2,-w/2,w,w)}x.fillStyle='#14181b';x.beginPath();x.arc(0,2,c*.35,0,7);x.fill();x.fillStyle=OY.lin(x,-c*.3,-c*.3,c*.3,c*.3,['#b0bac4','#3c444c']);x.beginPath();x.arc(0,0,c*.34,0,7);x.fill();const q=v?['#eafff2','#6dffab','#118a4c','#f2fff7']:['#7de0ff','#2b7fae','#0f3b58','#58c4ea'];for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4;x.fillStyle=q[i%4];OY.yol(x,[0,0,Math.cos(a)*c*.26,Math.sin(a)*c*.26,Math.cos(b)*c*.26,Math.sin(b)*c*.26]);x.fill()}x.fillStyle=v?'#fff':'#c4f0ff';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;x.lineTo(Math.cos(a)*c*.12,Math.sin(a)*c*.12)}x.fill()}))}
G.run({key:'lazer',resize(){if(mir){cs=Math.min(G.W*.94/N,G.H*.66/N);ox=(G.W-cs*N)/2}},
 init(){lvl=0;load()},
 down(a,b){const c=Math.floor((a-ox)/cs),r=Math.floor((b-oy)/cs);if(c<0||r<0||c>=N||r>=N||!mir[r][c])return;mir[r][c]=mir[r][c]===1?2:1;moves++;G.sfx('tap');
  if(trace()){lvl++;G.setScore(lvl);G.bump();G.pause('Hedef vuruldu!','Hamle <b>'+moves+'</b>','Sonraki bulmaca',()=>load())}},
 draw(){const t=OY.dt();if(!mir)return;if(LZ.cs!==cs||LZ.N!==N)hazirla();
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)x.drawImage(LZ.kar,ox+c*cs,oy+r*cs,cs,cs);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const m=mir[r][c];if(m)OY.koy(x,LZ.ayna,ox+(c+.5)*cs,oy+(r+.5)*cs,m===1?0:Math.PI/2,.82)}
  OY.koy(x,LZ.hed[hit?1:0],ox+(tgt.c+.5)*cs,oy+(tgt.r+.5)*cs);x.drawImage(LZ.kay,ox+src.c*cs,oy+src.r*cs,cs,cs);
  x.save();x.translate(ox,oy);x.globalCompositeOperation='lighter';x.lineCap='round';x.lineJoin='round';const z=.8+.2*Math.sin(performance.now()/60);x.beginPath();beam.forEach((q,i)=>i?x.lineTo(q[0]*cs,q[1]*cs):x.moveTo((q[0]+.22)*cs,q[1]*cs));x.strokeStyle='rgba(255,40,10,'+.16*z+')';x.lineWidth=18;x.stroke();x.strokeStyle='rgba(255,50,20,'+.35*z+')';x.lineWidth=9;x.stroke();x.strokeStyle='#ff4a2a';x.lineWidth=4;x.stroke();x.strokeStyle='#fff0e8';x.lineWidth=1.6;x.stroke();x.restore();
  const e=beam[beam.length-1];if(e&&Math.random()<.6)OY.sac(ox+e[0]*cs,oy+e[1]*cs,1,{renk:hit?['#9dffc4','#fff']:['#ff6a3a','#ffd0a0'],hiz:90,yer:120,omur:.5,boy:2.5,tip:'isik'});OY.parca(x,t);
  G.text('Hamle '+moves,G.W/2,G.H*.91,20,'#fff')}
});
