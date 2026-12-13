const x=G.x;let me,tx,ty,bul,t,spawn,pat,patT,hasT;
function add(a,b,vx,vy,r,col){bul.push({x:a,y:b,vx,vy,r:r||6,col:col||'#ff4a30'})}
function edge(){const s=G.ri(0,3);return s===0?[G.rnd(0,G.W),-10]:s===1?[G.W+10,G.rnd(0,G.H)]:s===2?[G.rnd(0,G.W),G.H+10]:[-10,G.rnd(0,G.H)]}
const pats=[
 ()=>{const [a,b]=edge(),n=8+Math.floor(t/12);for(let i=0;i<n;i++){const an=i/n*6.28,sp=G.rnd(110,160);add(G.rnd(G.W*.2,G.W*.8),G.rnd(G.H*.15,G.H*.4),Math.cos(an)*sp,Math.sin(an)*sp,5,'#ff9f43')}},
 ()=>{const [a,b]=edge(),dx=me.x-a,dy=me.y-b,l=Math.hypot(dx,dy),sp=170+t*1.5;for(let i=0;i<3+Math.floor(t/20);i++)setTimeout(()=>{if(G.state==='play')add(a,b,dx/l*sp,dy/l*sp,6,'#ff4a30')},i*140)},
 ()=>{const gap=G.rnd(.15,.85)*G.W,gw=Math.max(80,150-t);for(let c=0;c<G.W;c+=26){if(Math.abs(c-gap)<gw/2)continue;add(c,-10,0,130+t,6,'#9d7bff')}},
 ()=>{const cx=G.rnd(G.W*.25,G.W*.75),cy=G.rnd(G.H*.2,G.H*.45);for(let i=0;i<14;i++)setTimeout(()=>{if(G.state==='play'){const an=i*.55+G.t;add(cx,cy,Math.cos(an)*150,Math.sin(an)*150,5,'#3df0ff')}},i*90)}];
/* ---- görünüm: derin uzay, avcı gemisi, plazma mermiler ---- */
OY.sahne((x,W,H)=>{x.fillStyle='#03040a';x.fillRect(0,0,W,H);const n=OY.gurultu(256,4,4,6,11),m=OY.gurultu(256,3,3,5,31),c=OY.pikselle(256,(X,Y)=>{const i=Y*256+X,v=Math.max(0,n[i]-.38)*2.6,u=Math.max(0,m[i]-.45)*2.4;return[Math.min(255,12+v*70+u*130),Math.min(255,14+v*95+u*50),Math.min(255,26+v*150+u*20)]});x.globalAlpha=.85;const mm=Math.max(W,H);x.drawImage(c,0,0,mm,mm);x.globalAlpha=1;OY.yildizlar(x,W,H,260,9);
 const px=W*.86,py=H*.8,R=Math.min(W,H)*.3;if(W<800)return;x.save();x.beginPath();x.arc(px,py,R,0,7);x.clip();OY.dose(x,OY.doku('su','#54301e','#b5713f',5),px-R,py-R,2*R,2*R,R/128*1.3);x.fillStyle=OY.rad(x,px,py,R*1.15,['rgba(255,220,170,.35)','rgba(0,0,0,.1)','rgba(0,0,0,.92)'],px-R*.55,py-R*.55);x.fillRect(px-R,py-R,2*R,2*R);x.restore();x.fillStyle='rgba(3,4,10,.25)';x.fillRect(0,0,W,H)},{yan:.3});
const MR={};
MR.gemi=OY.tuval(46,50,x=>{x.translate(23,24);x.fillStyle='#2b313a';OY.yol(x,[-20,12,-6,-2,-6,13]);x.fill();OY.yol(x,[20,12,6,-2,6,13]);x.fill();x.fillStyle='#ffb400';OY.yol(x,[-20,12,-13,5,-11,10,-17,14]);x.fill();OY.yol(x,[20,12,13,5,11,10,17,14]);x.fill();x.fillStyle=OY.lin(x,-8,0,8,0,['#8b95a1','#eef2f6','#7a848f']);OY.yol(x,[0,-21,5,-8,7,12,4,17,-4,17,-7,12,-5,-8]);x.fill();x.fillStyle='#1b2028';OY.yol(x,[-4,17,4,17,3,20,-3,20]);x.fill();x.fillStyle=OY.lin(x,0,-12,0,2,['#bdf2ff','#1a6fa8']);x.beginPath();x.ellipse(0,-5,2.8,7,0,0,7);x.fill()});
MR.mermi=c=>OY.hafiza('mr'+c,()=>OY.tuval(40,40,x=>{x.fillStyle=OY.rad(x,20,20,20,[OY.alfa(c,.95),OY.alfa(c,.4),OY.alfa(c,.08),OY.alfa(c,0)]);x.fillRect(0,0,40,40);x.fillStyle=c;x.beginPath();x.arc(20,20,6,0,7);x.fill();x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(20,20,3,0,7);x.fill()}));
MR.y=[];for(let i=0;i<26;i++)MR.y.push([Math.random(),Math.random(),.3+Math.random()*.7]);
G.run({key:'mermi',init(){me={x:G.W/2,y:G.H*.75};tx=me.x;ty=me.y;bul=[];t=0;spawn=1.2;hasT=false},
 down(a,b){tx=a;ty=b-40;hasT=true},move(a,b){tx=a;ty=b-40},
 key_(e,d){const s=14;if(!d)return;if(e.key==='ArrowLeft'){tx-=s*4;return true}if(e.key==='ArrowRight'){tx+=s*4;return true}if(e.key==='ArrowUp'){ty-=s*4;return true}if(e.key==='ArrowDown'){ty+=s*4;return true}},
 update(dt){t+=dt;G.setScore(Math.floor(t));
  me.x+=(G.clamp(tx,10,G.W-10)-me.x)*Math.min(1,dt*14);me.y+=(G.clamp(ty,G.H*.1,G.H-10)-me.y)*Math.min(1,dt*14);
  spawn-=dt;if(spawn<=0){spawn=Math.max(.7,2.1-t*.025);const n=t>20?2:1;for(let i=0;i<n;i++)G.pick(pats)();}
  if(Math.floor(t)%10===0&&Math.floor(t)>0&&Math.floor(t-dt)%10!==0)G.sfx('good');
  for(const b of bul){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-me.x,b.y-me.y)<b.r+5){G.over();return}}
  bul=bul.filter(b=>b.x>-30&&b.x<G.W+30&&b.y>-30&&b.y<G.H+30)},
 draw(){const t2=OY.dt(),z=performance.now()/1000;
  for(const q of MR.y){const l=q[2]*22;x.fillStyle='rgba(200,225,255,'+q[2]*.35+')';x.fillRect(q[0]*G.W,((q[1]+z*q[2]*.35)%1.05)*G.H-l,1+q[2],l)}
  if(me){const tilt=Math.max(-.5,Math.min(.5,(G.clamp(tx,10,G.W-10)-me.x)*.012));const al=OY.isik(20,'#ff9a2a',1),u=9+Math.random()*5;if(G.state==='play'){x.globalCompositeOperation='lighter';x.drawImage(al,me.x-7-tilt*8,me.y+12,14,u*2.2);x.globalCompositeOperation='source-over';if(Math.random()<.4)OY.sac(me.x,me.y+20,1,{renk:['#ffb400','#ff7a1a'],hiz:60,aci:1.57,yay:.6,yer:0,omur:.4,boy:2,tip:'isik'})}OY.koy(x,MR.gemi,me.x,me.y,tilt);x.fillStyle='#fff';x.beginPath();x.arc(me.x,me.y,3,0,7);x.fill()}
  for(const b of bul){const m=MR.mermi(b.col),q=b.r/6;x.globalAlpha=.35;OY.koy(x,m,b.x-b.vx*.035,b.y-b.vy*.035,0,q*.8);x.globalAlpha=1;OY.koy(x,m,b.x,b.y,0,q)}
  if(G.state==='over'&&!MR.p){MR.p=1;OY.sac(me.x,me.y,40,{renk:['#ffb400','#ff5a1f','#fff'],hiz:260,yer:0,omur:1,boy:6,tip:'isik'})}if(G.state==='play')MR.p=0;OY.parca(x,t2);
  if(G.state==='play'&&!hasT&&t<3)G.text('Parmağınla sürükle',G.W/2,G.H*.55,20,'#fff')}
});
