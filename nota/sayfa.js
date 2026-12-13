const x=G.x;let seq,pos,phase,lit,timer,round,step,pads;
const COLS=['#e8371f','#ffb400','#1fae62','#2b7bea'],NOTES=[60,64,67,72];
function layout(){const s=Math.min(G.W*.42,G.H*.26);pads=[];const cx=G.W/2,cy=G.H*.5;for(let i=0;i<4;i++)pads.push({x:cx+(i%2?1:-1)*(s*.54),y:cy+(i<2?-1:1)*(s*.54),s:s})}
function play(i,d){lit=i;timer=d||.35;try{YS.note(NOTES[i],.6,.18)}catch(e){}}
function next(){seq.push(G.ri(0,3));phase='show';step=0;timer=.7;lit=-1;round=seq.length}
/* ---- görünüm: konser sahnesi, ahşap gövdeli ışıklı ritim makinesi ---- */
OY.sahne((x,W,H,A)=>{const n=Math.ceil(W/70);for(let i=0;i<n;i++){const w=W/n;x.fillStyle=OY.lin(x,i*w,0,(i+1)*w,0,['#2c0606','#8c1d14','#b02a1c','#5a0f0b','#2c0606']);x.fillRect(i*w,0,w+1,H)}x.fillStyle=OY.lin(x,0,0,0,H,['rgba(0,0,0,.75)','rgba(0,0,0,.15)','rgba(0,0,0,.4)']);x.fillRect(0,0,W,H);
 for(const u of[.18,.5,.82]){x.fillStyle=OY.lin(x,0,0,0,H*.9,['rgba(255,225,150,.42)','rgba(255,210,120,0)']);OY.yol(x,[W*u-14,0,W*u+14,0,W*u+W*.14,H*.9,W*u-W*.14,H*.9]);x.fill()}
 OY.dose(x,OY.doku('ahsap','#3a200f','#7a4a24'),0,H*.88,W,H*.12,.9);x.fillStyle=OY.lin(x,0,H*.88,0,H,['rgba(0,0,0,.7)','rgba(0,0,0,.1)']);x.fillRect(0,H*.88,W,H*.12);
 x.fillStyle='#6e120d';const m=Math.ceil(W/180);for(let i=0;i<m;i++){const w=W/m;x.fillStyle=OY.lin(x,0,40,0,140,['#4a0a07','#a8281a','#6e120d']);x.beginPath();x.moveTo(i*w,0);x.lineTo((i+1)*w,0);x.lineTo((i+1)*w,70);x.quadraticCurveTo((i+.5)*w,150,i*w,70);x.fill();x.fillStyle='#e0a21a';x.beginPath();x.moveTo(i*w,70);x.quadraticCurveTo((i+.5)*w,150,(i+1)*w,70);x.lineTo((i+1)*w,78);x.quadraticCurveTo((i+.5)*w,160,i*w,78);x.fill()}},{yan:.15});
const NT={};
function hazirla(){NT.p=pads;const s=pads[0].s,T=s*2.3;NT.gov=OY.tuval(T+20,T+20,(x,w)=>{x.translate(10,6);x.fillStyle='rgba(0,0,0,.5)';OY.rr(x,-4,8,T+8,T,22);x.fill();x.save();OY.rr(x,0,0,T,T,20);x.clip();OY.dose(x,OY.doku('ceviz','#3d2110','#8a5429'),0,0,T,T,.8);x.fillStyle=OY.lin(x,0,0,T,T,['rgba(255,220,170,.35)','rgba(0,0,0,0)','rgba(0,0,0,.5)']);x.fillRect(0,0,T,T);x.restore();const m=s*.07;x.save();OY.rr(x,m,m,T-2*m,T-2*m,14);x.clip();OY.dose(x,OY.doku('metal','#1d2023','#383d42'),0,0,T,T,.7);x.fillStyle=OY.lin(x,0,0,T,T,['rgba(255,255,255,.12)','rgba(0,0,0,.35)']);x.fillRect(0,0,T,T);x.restore();
   for(const X of[m*1.9,T-m*1.9])for(const Y of[m*1.9,T-m*1.9]){x.fillStyle='#0c0d0e';x.beginPath();x.arc(X,Y+1,4.5,0,7);x.fill();x.fillStyle='#aab0b6';x.beginPath();x.arc(X,Y,3.8,0,7);x.fill();x.fillStyle='#4c5157';x.fillRect(X-3,Y-.7,6,1.4)}});
 NT.pad=COLS.map(c=>[0,1].map(on=>OY.tuval(s+60,s+60,x=>{x.translate(30,30);if(on){x.fillStyle=OY.rad(x,s/2,s/2,s/2+30,[OY.alfa(c,1),OY.alfa(c,.7),OY.alfa(c,0)]);x.fillRect(-30,-30,s+60,s+60)}const k=on?3:0,z=s-8;x.fillStyle='#08090a';OY.rr(x,2,4,s-4,s-4,16);x.fill();x.fillStyle=OY.koyu(c,.65);OY.rr(x,4,6,z,z-2,14);x.fill();x.fillStyle=on?OY.rad(x,s/2,s/2,s*.62,['#ffffff',OY.acik(c,.55),c]):OY.lin(x,0,0,z,z,[OY.acik(c,.12),OY.koyu(c,.22),OY.koyu(c,.42)]);OY.rr(x,4,2+k,z,z-5,14);x.fill();x.fillStyle=OY.lin(x,0,0,0,z*.5,['rgba(255,255,255,.4)','rgba(255,255,255,0)']);OY.rr(x,10,7+k,z-12,z*.36,10);x.fill()})))}
G.run({key:'nota',resize(){layout()},
 init(){layout();seq=[];next();pos=0;G.setScore(0)},
 down(a,b){if(phase!=='in')return;for(let i=0;i<4;i++){const p=pads[i];if(Math.abs(a-p.x)<p.s/2&&Math.abs(b-p.y)<p.s/2){press(i);return}}},
 key_(e,d){if(!d||phase!=='in')return;const i='1234'.indexOf(e.key);if(i>=0){press(i);return true}const m={ArrowUp:0,ArrowRight:1,ArrowLeft:2,ArrowDown:3}[e.key];if(m!=null){press(m);return true}},
 update(dt){timer-=dt;
  if(phase==='show'){if(timer<=0){if(lit>=0){lit=-1;timer=Math.max(.12,.22-round*.004)}else if(step<seq.length){play(seq[step],Math.max(.2,.4-round*.012));step++;timer=Math.max(.2,.4-round*.012)}else{phase='in';pos=0;lit=-1}}}
  else if(phase==='in'){if(lit>=0&&timer<=0)lit=-1}
  else if(phase==='ok'&&timer<=0){next()}},
 draw(){const t=OY.dt();if(!pads)return;if(NT.p!==pads)hazirla();OY.koy(x,NT.gov,G.W/2,G.H*.5+4);
  for(let i=0;i<4;i++){const p=pads[i],on=lit===i;OY.koy(x,NT.pad[i][on?1:0],p.x,p.y);if(on&&NT.son!==i+'|'+step+'|'+pos){NT.son=i+'|'+step+'|'+pos;OY.sac(p.x,p.y,14,{renk:[OY.acik(COLS[i],.5),'#fff'],hiz:200,yer:-60,omur:.8,boy:4,tip:'isik'})}if(lit<0)NT.son=''}
  OY.parca(x,t);G.text(phase==='show'?'Dinle…':phase==='in'?'Sıra sende':'',G.W/2,G.H*.2,28,'#fff');G.text('Tur '+round,G.W/2,G.H*.86,20,'#ffd9a0')}
});
function press(i){play(i,.25);if(seq[pos]!==i){G.sfx('bad');phase='dead';setTimeout(()=>G.over('Yanlış nota'),350);return}pos++;if(pos>=seq.length){G.setScore(seq.length);G.bump();phase='ok';timer=.7;G.sfx('good')}}
