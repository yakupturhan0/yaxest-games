const x=G.x;let tubes,sel,lvl,hist,moves,cap,lay,used=0,msg='',msgT=0,hint=null,hintT=0;
const YX_=()=>window.YX;
const CL=['#e0301c','#ffc21a','#12a86b','#2f6fe0','#8a4fd0','#ff7d1a','#8fd01f','#1cc4dc','#8a5a34'];
function load(){const nc=Math.min(3+Math.floor(lvl/1.5),9);cap=4;const all=[];for(let c=0;c<nc;c++)for(let i=0;i<cap;i++)all.push(c);
 for(let i=all.length-1;i>0;i--){const j=G.ri(0,i);[all[i],all[j]]=[all[j],all[i]]}
 tubes=[];for(let c=0;c<nc;c++)tubes.push(all.slice(c*cap,c*cap+cap));tubes.push([],[]);sel=-1;hist=[];moves=0;used=0;hint=null;layout()}
function say(t){msg=t;msgT=2.2}
function cost(){const y=YX_();return y?y.tubeCost(used):0}
function pay(n){const y=YX_();if(!y||n<=0)return true;if(y.spend(n))return true;say('Yetersiz jeton: '+n+' gerekli');G.sfx('bad');return false}
function findHint(){let best=null,bs=0;for(let a=0;a<tubes.length;a++){const A=tubes[a];if(!A.length)continue;const mono=A.every(v=>v===A[0]);for(let b=0;b<tubes.length;b++){if(!ok(a,b))continue;const B=tubes[b];let sc=0;if(B.length)sc=mono&&A.length===cap?0:2;else if(!mono)sc=1;if(!sc)continue;sc+=Math.random()*.5;if(sc>bs){bs=sc;best=[a,b]}}}return best}
function layout(){if(!tubes)return;const n=tubes.length,per=n>6?Math.ceil(n/2):n,rows=n>6?2:1;const w=Math.min(G.W*.9/(per*1.35),rows===2?44:64);lay=[];
 for(let i=0;i<n;i++){const row=n>6?(i<per?0:1):0,idx=n>6?(i<per?i:i-per):i,cnt=n>6?(row?n-per:per):n;lay.push({x:(G.W-cnt*w*1.35)/2+idx*w*1.35+w*.175,y:G.H*(rows===2?(row?.52:.28):.38),w:w,h:cap*w*.78+12})}}
function ok(a,b){if(a===b||!tubes[a].length||tubes[b].length>=cap)return false;const c=tubes[a][tubes[a].length-1];return !tubes[b].length||tubes[b][tubes[b].length-1]===c}
function pour(a,b){hist.push(JSON.stringify(tubes));const c=tubes[a][tubes[a].length-1];while(tubes[a].length&&tubes[a][tubes[a].length-1]===c&&tubes[b].length<cap)tubes[b].push(tubes[a].pop());moves++;G.sfx('pop')}
function solved(){return tubes.every(t=>!t.length||(t.length===cap&&t.every(v=>v===t[0])))}
/* ---- görünüm: kimya laboratuvarı, cam tüpler ---- */
OY.sahne((x,W,H,A)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#dfe9e6','#b9cdc9','#8fa9a6']);x.fillRect(0,0,W,H);const s=58;for(let X=0;X<W;X+=s)for(let Y=0;Y<H*.74;Y+=s){x.fillStyle='rgba(255,255,255,'+(.18+((X*7+Y*13)%5)*.05)+')';x.fillRect(X+1.5,Y+1.5,s-3,s-3);x.fillStyle='rgba(40,80,80,.08)';x.fillRect(X+1.5,Y+s-5,s-3,3.5)}
 const raf=(y)=>{x.fillStyle='rgba(20,50,50,.25)';x.fillRect(0,y+14,W,18);OY.dose(x,OY.doku('cam'),0,y,W,14,.5);x.fillStyle='rgba(60,30,5,.4)';x.fillRect(0,y+11,W,3);const r=OY.rng(y|0);for(let X=30;X<W;X+=52+r()*44){if(X>A.x-30&&X<A.x+A.w+30)continue;const c=CL[(r()*9)|0],h=50+r()*46,w=30+r()*16;if(r()<.5){x.fillStyle='rgba(255,255,255,.55)';OY.yol(x,[X+w*.36,y-h,X+w*.64,y-h,X+w*.64,y-h*.55,X+w,y,X,y,X+w*.36,y-h*.55]);x.fill();x.fillStyle=c;OY.yol(x,[X+w*.3,y-h*.4,X+w*.7,y-h*.4,X+w*.94,y-2,X+w*.06,y-2]);x.fill()}else{x.fillStyle=OY.lin(x,X,0,X+w,0,['#8a5a2a','#5a3614','#3a2008']);OY.rr(x,X,y-h*.75,w,h*.75,5);x.fill();x.fillRect(X+w*.3,y-h,w*.4,h*.3);x.fillStyle='#f4efe2';x.fillRect(X+3,y-h*.5,w-6,h*.3);x.fillStyle=c;OY.yol(x,[X+8,y-h*.28,X+w/2,y-h*.45,X+w-8,y-h*.28]);x.fill()}x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X+w*.2,y-h*.6,3,h*.4)}};if(W>800){raf(H*.3);raf(H*.56)}
 OY.dose(x,OY.doku('mermer','#4a5256','#69747a'),0,H*.74,W,H*.26,1);x.fillStyle=OY.lin(x,0,H*.74,0,H,['rgba(0,0,0,.05)','rgba(0,0,0,.55)']);x.fillRect(0,H*.74,W,H*.26);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(0,H*.74,W,3);
 x.fillStyle='rgba(8,24,26,.5)';x.fillRect(A.x,0,A.w,H*.74)},{yan:0});
const TP={};
function tupCiz(w,h){const k=w.toFixed(1)+'|'+h.toFixed(1);if(TP.k===k)return;TP.k=k;const sekil=(x,g)=>{x.beginPath();x.moveTo(-g,-6);x.lineTo(-g,h-w/2);x.arc(w/2,h-w/2,w/2+g,Math.PI,0,true);x.lineTo(w+g,-6);x.closePath()};
 TP.arka=OY.tuval(w+24,h+30,x=>{x.translate(12,14);sekil(x,3);x.fillStyle='rgba(225,245,250,.3)';x.fill()});
 TP.on=OY.tuval(w+24,h+30,x=>{x.translate(12,14);sekil(x,3);const g=OY.lin(x,-3,0,w+3,0,['rgba(255,255,255,.75)','rgba(255,255,255,.1)','rgba(255,255,255,0)','rgba(255,255,255,.04)','rgba(255,255,255,.5)']);x.fillStyle=g;x.fill();x.fillStyle='rgba(255,255,255,.55)';OY.rr(x,w*.14,6,w*.12,h*.62,w*.06);x.fill();x.fillStyle=OY.lin(x,-8,0,w+8,0,['#fff','#c9dce0','#f4fbfc','#b4ccd2']);OY.rr(x,-7,-11,w+14,8,4);x.fill()});
 TP.sek=sekil}
G.run({key:'tup',resize(){layout()},
 init(){lvl=0;load()},
 update(dt){if(msgT>0)msgT-=dt;if(hintT>0){hintT-=dt;if(hintT<=0)hint=null}},
 down(a,b){if(b>G.H*.8&&b<G.H*.88){const k=a<G.W/4?'u':a<G.W/2?'r':a<G.W*3/4?'p':'h';
   if(k==='u'&&hist.length){tubes=JSON.parse(hist.pop());sel=-1;moves=Math.max(0,moves-1);G.sfx('tap')}
   else if(k==='r'){load()}
   else if(k==='p'){if(tubes.length>=14){say('En fazla 14 tüp');return}const c=cost();if(!pay(c))return;hist.push(JSON.stringify(tubes));tubes.push([]);used++;layout();G.sfx('tap');if(c>0)say('−'+c+' jeton')}
   else if(k==='h'){const hp=findHint();if(!hp){say('Hamle kalmadı: geri al ya da tüp ekle');return}const hc=YX_()?YX_().hintCost():0;if(!pay(hc))return;hint=hp;hintT=3;G.sfx('good')}return}
  for(let i=0;i<lay.length;i++){const L=lay[i];if(a>L.x-8&&a<L.x+L.w+8&&b>L.y-8&&b<L.y+L.h+8){
    if(sel<0){if(tubes[i].length){sel=i;G.sfx('tap')}}else{if(sel===i)sel=-1;else if(ok(sel,i)){pour(sel,i);sel=-1;if(solved()){lvl++;G.setScore(lvl);G.bump();G.pause('Sıralandı!','Hamle <b>'+moves+'</b>','Sonraki seviye',()=>load())}}else{G.sfx('bad');sel=tubes[i].length?i:-1}}return}}sel=-1},
 draw(){const t=OY.dt();if(!tubes||!lay.length)return;tupCiz(lay[0].w,lay[0].h);const z=performance.now()/1000;
  const sat=[...new Set(lay.map(l=>l.y))];for(const y of sat){const l=lay.filter(q=>q.y===y),a=l[0].x-16,b=l[l.length-1].x+l[0].w+16,yy=y+lay[0].h*.78;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(a,yy+16,b-a,12);const r=OY.hafiza('raf'+Math.round(b-a),()=>OY.tuval(b-a,22,(x,w)=>{x.save();OY.rr(x,0,0,w,22,4);x.clip();OY.dose(x,OY.doku('cam','#8f5f30','#d3a062'),0,0,w,22,.5);x.fillStyle=OY.lin(x,0,0,0,22,['rgba(255,255,255,.35)','rgba(0,0,0,0)','rgba(0,0,0,.4)']);x.fillRect(0,0,w,22);x.restore()}));TP.r=TP.r||{};TP.r[y]=[r,a,yy]}
  for(let i=0;i<tubes.length;i++){const L=lay[i],lift=sel===i?-16:0,w=L.w,X=L.x,Y=L.y+lift;const hl=hint&&hintT>0&&(hint[0]===i||hint[1]===i);
   if(sel===i||hl){const g=OY.isik(40,hl&&hint[1]===i?'#22d68a':'#ffb400',.95);x.drawImage(g,X-w*.7,Y-20,w*2.4,L.h+40)}
   x.drawImage(TP.arka,X-12,Y-14,w+24,L.h+30);
   const sh=(L.h-12)/cap,n=tubes[i].length;if(n){x.save();x.translate(X,Y);TP.sek(x,-1);x.clip();x.translate(-X,-Y);tubes[i].forEach((c,k)=>{const y0=k===0?Y+L.h+2:Y+L.h-8-k*sh,y1=Y+L.h-8-(k+1)*sh;x.fillStyle=CL[c];x.fillRect(X-2,y1,w+4,y0-y1+1)});const yt=Y+L.h-8-n*sh,c=CL[tubes[i][n-1]];x.fillStyle=OY.acik(c,.35);x.beginPath();x.ellipse(X+w/2,yt,w/2,w*.1,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<3;k++){const u=(z*.35+k*.37+i*.21)%1;x.beginPath();x.arc(X+w*(.3+.22*k),Y+L.h-8-u*n*sh,1.6+k*.5,0,7);x.fill()}x.restore()}
   x.drawImage(TP.on,X-12,Y-14,w+24,L.h+30)}
  for(const y of sat){const q=TP.r[y];x.drawImage(q[0],q[1],q[2],q[0].W,22)}
  if(TP.m!==undefined&&moves>TP.m){const s=tubes.findIndex(q=>q.length===cap&&q.every(v=>v===q[0]));if(s>=0&&TP.s!==s)OY.sac(lay[s].x+lay[s].w/2,lay[s].y,16,{renk:[CL[tubes[s][0]],'#fff'],hiz:190,yer:400,omur:.7,boy:4});TP.s=s}TP.m=moves;OY.parca(x,t);
  G.text('Hamle '+moves,G.W/2,G.H*.2,20,'#fff');
  const nm=['↶ Geri','↺ Yeniden','＋ Tüp','İpucu'],c=cost(),hc=YX_()?YX_().hintCost():0,sub=['','',c>0?c:'Bedava',hc];
  nm.forEach((n,i)=>{const bx=G.W*(i/4)+3,bw=G.W/4-6,by=G.H*.8,bh=G.H*.08;x.fillStyle=i===3?'#ffb400':'#0a0a0a';OY.yol(x,[bx+12,by,bx+bw,by,bx+bw-12,by+bh,bx,by+bh]);x.fill();const col=i===3?'#0a0a0a':'#fff',mx=G.W*((i+.5)/4);G.golgesiz=i===3;G.text(n,mx,G.H*(sub[i]!==''?.826:.84),15,col);if(sub[i]!=='')G.text(sub[i]==='Bedava'?sub[i]:sub[i]+' jeton',mx,G.H*.858,13,i===3?'#3a2800':sub[i]==='Bedava'?'#5ff0a0':'#ffb400');G.golgesiz=0});
  if(msgT>0)G.text(msg,G.W/2,G.H*.765,17,'#fff')}
});
