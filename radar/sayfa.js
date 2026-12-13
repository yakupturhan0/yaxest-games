const x=G.x;let ang,spd,tgt,fakes,lives,hits,flash,dir;
function newT(){const a=G.rnd(0,6.28);const w=Math.max(.32,.75-hits*.018);tgt={a,w};fakes=[];if(hits>=5){const n=Math.min(3,1+Math.floor((hits-5)/6));for(let i=0;i<n;i++)fakes.push({a:a+G.rnd(1.2,5),w:.4})}}
function diff(a,b){let d=(a-b)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;return d}
function tap(){if(G.state!=='play')return;
 for(const f of fakes)if(Math.abs(diff(ang,f.a))<f.w/2){bad();return}
 if(Math.abs(diff(ang,tgt.a))<tgt.w/2){hits++;G.setScore(hits);spd=Math.min(5.2,2.2+hits*.09);if(hits%7===0&&dir>0)dir=1;if(hits>12&&hits%4===0)dir*=-1;flash=.25;G.sfx('good');try{YS.note(60+hits%7*2,.25,.1)}catch(e){}newT()}else bad()}
function bad(){lives--;flash=-.3;G.sfx('bad');if(lives<=0)G.over()}
/* ---- görünüm: denizaltı radar ekranı ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.doku('metal','#2b3432','#46524e',3),0,0,W,H,1.2);x.fillStyle=OY.lin(x,0,0,0,H,['rgba(0,0,0,.2)','rgba(0,0,0,.65)']);x.fillRect(0,0,W,H);const n=Math.ceil(W/240),r=OY.rng(4);
 for(let i=0;i<=n;i++)for(let j=0;j<Math.ceil(H/240);j++){const X=i*240-60,Y=j*240+70;x.fillStyle='rgba(0,0,0,.28)';x.fillRect(X,Y-14,236,5);x.fillRect(X-4,Y-14,5,240);for(const[a,b]of[[14,6],[216,6],[14,200],[216,200]]){x.fillStyle='rgba(0,0,0,.5)';x.beginPath();x.arc(X+a,Y+b+1.5,6,0,7);x.fill();x.fillStyle='#69756f';x.beginPath();x.arc(X+a,Y+b,5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.arc(X+a-1.5,Y+b-1.5,2,0,7);x.fill()}
  const gx=X+118,gy=Y+104,R=56;if(r()<.5&&W>800&&(gx<A.x-50||gx>A.x+A.w+50)){x.fillStyle='#0f1413';x.beginPath();x.arc(gx,gy,R+8,0,7);x.fill();x.fillStyle='#e8e2cf';x.beginPath();x.arc(gx,gy,R,0,7);x.fill();x.fillStyle='#2a2a2a';for(let k=0;k<21;k++){x.save();x.translate(gx,gy);x.rotate(-2.3+k*.23);x.fillRect(-1.2,-R+5,2.4,k%5?6:12);x.restore()}x.save();x.translate(gx,gy);x.rotate(-1.8+r()*3.4);x.fillStyle='#c22a18';OY.yol(x,[-3,10,3,10,0,-R+12]);x.fill();x.restore();x.fillStyle='#222';x.beginPath();x.arc(gx,gy,6,0,7);x.fill()}}},{yan:.15});
const RD={};
function hazirla(R){RD.R=R;const S=R+46;RD.ekran=OY.tuval(S*2,S*2,(x)=>{x.translate(S,S);x.fillStyle='rgba(0,0,0,.5)';x.beginPath();x.arc(0,8,R+36,0,7);x.fill();
  x.save();x.beginPath();x.arc(0,0,R+34,0,7);x.clip();OY.dose(x,OY.doku('metal','#5a6460','#a5b0aa'),-S,-S,S*2,S*2,.7);x.fillStyle=OY.lin(x,-R,-R,R,R,['rgba(255,255,255,.45)','rgba(0,0,0,.1)','rgba(0,0,0,.65)']);x.fillRect(-S,-S,2*S,2*S);x.restore();
  for(let i=0;i<12;i++){const a=i*.5236,X=Math.cos(a)*(R+24),Y=Math.sin(a)*(R+24);x.fillStyle='#2b322f';x.beginPath();x.arc(X,Y+1,5,0,7);x.fill();x.fillStyle='#c4cdc8';x.beginPath();x.arc(X,Y,4.2,0,7);x.fill();x.fillStyle='#4a524e';x.save();x.translate(X,Y);x.rotate(a*3);x.fillRect(-3.5,-.8,7,1.6);x.restore()}
  x.fillStyle='#06110c';x.beginPath();x.arc(0,0,R+14,0,7);x.fill();x.fillStyle=OY.rad(x,0,0,R+12,['#1c6a43','#0f4a2d','#062416','#020c07']);x.beginPath();x.arc(0,0,R+12,0,7);x.fill();
  x.strokeStyle='rgba(120,255,170,.22)';x.lineWidth=1.2;for(let i=1;i<=3;i++){x.beginPath();x.arc(0,0,R*i/4,0,7);x.stroke()}for(let i=0;i<6;i++){x.save();x.rotate(i*Math.PI/6);x.fillStyle='rgba(120,255,170,.14)';x.fillRect(-R,-.6,2*R,1.2);x.restore()}
  for(let i=0;i<72;i++){x.save();x.rotate(i*Math.PI/36);x.fillStyle='rgba(150,255,190,.5)';x.fillRect(R-(i%6?20:26),-.7,i%6?5:10,1.4);x.restore()}
  const r=OY.rng(21);x.fillStyle='rgba(120,255,170,.12)';for(const[a,d,s]of[[.7,.75,.3],[3.8,.7,.36],[5.2,.45,.16]]){x.beginPath();for(let k=0;k<18;k++){const t=k/18*6.283,q=R*s*(.6+r()*.5);x.lineTo(Math.cos(a)*R*d+Math.cos(t)*q,Math.sin(a)*R*d+Math.sin(t)*q)}x.save();x.clip();x.fillRect(-R*.96,-R*.96,R*1.92,R*1.92);x.restore()}});
 RD.sup=OY.tuval(R*2,R*2,x=>{x.translate(R,R);for(let i=0;i<60;i++){x.fillStyle='rgba(120,255,170,'+(.42*Math.pow(1-i/60,1.6))+')';x.beginPath();x.moveTo(0,0);x.arc(0,0,R,-(i+1)*.021,-i*.021+.004);x.fill()}},1);
 RD.cam=OY.tuval(S*2,S*2,x=>{x.translate(S,S);x.fillStyle=OY.lin(x,-R,-R,R*.3,R*.3,['rgba(255,255,255,.2)','rgba(255,255,255,0)']);x.beginPath();x.arc(0,0,R+10,0,7);x.arc(R*.35,R*.4,R*1.15,0,7,true);x.fill('evenodd')},1)}
G.run({key:'radar',init(){ang=0;spd=2.2;hits=0;lives=3;flash=0;dir=1;newT()},
 down(){tap()},key_(e,d){if(d&&(e.key===' '||e.key==='Enter')){tap();return true}},
 update(dt){ang+=spd*dt*dir;flash+=flash>0?-dt:flash<0?dt:0},
 draw(){const t=OY.dt(),cx=G.W/2,cy=G.H*.46,R=Math.min(G.W*.44,G.H*.34)-18;if(RD.R!==R)hazirla(R);if(!tgt)return;
  OY.koy(x,RD.ekran,cx,cy);
  const arc=(a,w,col,ic)=>{x.lineCap='butt';x.strokeStyle=OY.alfa(col,.28);x.lineWidth=26;x.beginPath();x.arc(cx,cy,R,a-w/2,a+w/2);x.stroke();x.strokeStyle=col;x.lineWidth=14;x.beginPath();x.arc(cx,cy,R,a-w/2,a+w/2);x.stroke();x.strokeStyle=ic;x.lineWidth=4;x.beginPath();x.arc(cx,cy,R,a-w/2,a+w/2);x.stroke();
   const n=5;x.fillStyle=col;x.save();x.translate(cx+Math.cos(a)*R*.66,cy+Math.sin(a)*R*.66);x.globalAlpha=.55+.45*Math.sin(G.t*5+a);OY.yol(x,col==='#ff4a30'?[-7,6,7,6,0,-8]:[-11,-2,11,-2,7,6,-7,6]);x.fill();if(col!=='#ff4a30')x.fillRect(-3,-8,6,6);x.restore();x.globalAlpha=1};
  x.save();x.translate(cx,cy);x.rotate(ang);if(dir<0)x.scale(1,-1);x.drawImage(RD.sup,-R,-R,2*R,2*R);x.fillStyle='#d8ffe6';x.fillRect(0,-1.6,R,3.2);x.restore();
  for(const f of fakes)arc(f.a,f.w,'#ff4a30','#ffd0c4');arc(tgt.a,tgt.w,flash>0?'#eaffef':'#3df08a','#eaffef');
  const ux=cx+Math.cos(ang)*R,uy=cy+Math.sin(ang)*R,s=OY.isik(26,'#9dffc4',.9);x.drawImage(s,ux-26,uy-26,52,52);x.fillStyle='#fff';x.beginPath();x.arc(ux,uy,4,0,7);x.arc(cx,cy,5,0,7);x.fill();
  if(flash>0&&!RD.v){RD.v=1;OY.sac(ux,uy,16,{renk:['#9dffc4','#fff'],hiz:160,yer:0,omur:.5,boy:4,tip:'isik'})}if(flash<=0)RD.v=0;OY.parca(x,t);
  OY.koy(x,RD.cam,cx,cy);OY.canlar(x,Math.max(0,lives),3,cx,cy+R+86,13);if(flash<0){x.fillStyle='rgba(224,43,32,'+(-flash)+')';x.fillRect(0,0,G.W,G.H)}}
});
