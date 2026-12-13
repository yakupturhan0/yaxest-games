const x=G.x;let balls,booms,lvl,need,used,popped,done,wait;
const CL=['#ff4a30','#ffc928','#2fd58a','#3f9bff','#9a78ff','#ff8a1f'];
function load(){const n=Math.min(10+lvl*4,50);need=Math.min(n-1,Math.ceil(n*(.3+Math.min(.35,lvl*.03))));balls=[];booms=[];used=false;popped=0;done=false;wait=0;
 for(let i=0;i<n;i++){const a=G.rnd(0,6.28),s=G.rnd(40,90);balls.push({x:G.rnd(20,G.W-20),y:G.rnd(G.H*.18,G.H*.88),vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:9,c:G.pick(CL)})}}
function boom(px,py,c){booms.push({x:px,y:py,r:5,max:Math.min(70,48+lvl*1.5),ph:0,c,t:0})}
/* ---- görünüm: Boğaz üstünde havai fişek gecesi ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#040816','#0a1838','#1c3560','#49587e']);x.fillRect(0,0,W,H);OY.yildizlar(x,W,H*.7,240,3);x.fillStyle=OY.rad(x,W*.82,H*.16,H*.2,['rgba(255,245,215,.5)','rgba(255,245,215,.08)','rgba(255,245,215,0)']);x.fillRect(0,0,W,H*.5);x.fillStyle='#fbf2d6';x.beginPath();x.arc(W*.82,H*.16,H*.045,0,7);x.fill();x.fillStyle='rgba(180,165,130,.35)';for(const[a,b,s]of[[-.3,-.2,.25],[.3,.2,.18],[.05,.45,.14]]){x.beginPath();x.arc(W*.82+a*H*.045,H*.16+b*H*.045,s*H*.045,0,7);x.fill()}
 const y=H*.84,r=OY.rng(14),f=(X,s,c)=>{x.fillStyle=c;x.fillRect(X-s,y-s*.75,s*2,s*.75);x.beginPath();x.arc(X,y-s*.7,s*.72,Math.PI,0);x.fill();x.fillRect(X-1,y-s*1.65,2,s*.3);for(const k of[-.75,.75]){x.beginPath();x.arc(X+k*s,y-s*.62,s*.3,Math.PI,0);x.fill()}for(const k of[-1.25,1.25]){x.fillRect(X+k*s-s*.05,y-s*1.9,s*.1,s*1.9);OY.yol(x,[X+k*s-s*.06,y-s*1.9,X+k*s+s*.06,y-s*1.9,X+k*s,y-s*2.25]);x.fill()}};
 OY.tepe(x,W,y,y,H*.1,4,'#16243f',3);for(let X=0;X<W;){const w=10+r()*22,h=H*(.02+r()*.06);x.fillStyle='#0a1222';x.fillRect(X,y-h,w,h);if(r()<.3){OY.yol(x,[X,y-h,X+w/2,y-h-8,X+w,y-h]);x.fill()}x.fillStyle='rgba(255,200,90,.75)';for(let k=0;k<4;k++)if(r()<.6)x.fillRect(X+3+r()*(w-6),y-h+4+r()*(h-8),2,2.5);X+=w}
 f(W*.2,H*.06,'#0a1222');f(W*.64,H*.075,'#0a1222');
 x.fillStyle=OY.lin(x,0,y,0,H,['#0d1c3a','#050a18']);x.fillRect(0,y,W,H-y);for(let i=0;i<260;i++){const Y=y+r()*(H-y);x.fillStyle=r()<.4?'rgba(255,200,110,.22)':'rgba(120,160,220,.14)';x.fillRect(r()*W,Y,6+r()*30*(Y-y)/(H-y)+4,1.4)}},{yan:.3});
const ZN={};
ZN.top=CL.map(c=>OY.tuval(34,34,x=>{x.translate(17,17);x.fillStyle=OY.rad(x,0,0,17,[OY.alfa(c,.5),OY.alfa(c,.2),OY.alfa(c,0)]);x.fillRect(-17,-17,34,34);x.fillStyle=OY.rad(x,0,0,9.5,[OY.acik(c,.6),c,OY.koyu(c,.45)],-3,-3.5);x.beginPath();x.arc(0,0,9,0,7);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,0,9,2.6,-.5,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(-3.2,-4.3,2.4,1.3,-.7,0,7);x.fill()}));
ZN.pat=c=>OY.hafiza('pt'+c,()=>OY.tuval(200,200,x=>{x.translate(100,100);const r=OY.rng(5),R=99;x.fillStyle=OY.rad(x,0,0,R,[OY.alfa(OY.acik(c,.8),.85),OY.alfa(c,.5),OY.alfa(c,.34),OY.alfa(c,.28)]);x.beginPath();x.arc(0,0,R,0,7);x.fill();for(let i=0;i<46;i++){const a=i/46*6.283+r()*.1,l=R*(.6+r()*.38);x.fillStyle=OY.alfa(i%3?OY.acik(c,.35):'#ffffff',.75);OY.yol(x,[Math.cos(a)*14-Math.sin(a)*.7,Math.sin(a)*14+Math.cos(a)*.7,Math.cos(a)*l,Math.sin(a)*l,Math.cos(a)*14+Math.sin(a)*.7,Math.sin(a)*14-Math.cos(a)*.7]);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(Math.cos(a)*l,Math.sin(a)*l,1.7,0,7);x.fill()}}));
G.run({key:'zincir',init(){lvl=0;load()},
 down(a,b){if(used||G.state!=='play')return;used=true;boom(a,b,'#fff');G.sfx('pop')},
 key_(e,d){if(d&&e.key===' '&&!used){used=true;boom(G.W/2,G.H/2,'#fff');return true}},
 update(dt){for(const b of balls){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<b.r||b.x>G.W-b.r)b.vx*=-1;if(b.y<G.H*.15||b.y>G.H-b.r)b.vy*=-1;b.x=G.clamp(b.x,b.r,G.W-b.r);b.y=G.clamp(b.y,G.H*.15,G.H-b.r)}
  for(const e of booms){e.t+=dt;if(e.ph===0){e.r+=(e.max-e.r)*Math.min(1,dt*9);if(e.r>e.max-1.5){e.ph=1;e.hold=.9}}else if(e.ph===1){e.hold-=dt;if(e.hold<=0)e.ph=2}else{e.r-=e.max*dt*2.2;if(e.r<=0)e.dead=true}
   if(e.ph<2)for(const b of balls){if(!b.dead&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+b.r){b.dead=true;popped++;boom(b.x,b.y,b.c);G.sfx('pop');try{YS.note(60+Math.min(24,popped*2),.3,.08)}catch(er){}}}}
  balls=balls.filter(b=>!b.dead);booms=booms.filter(e=>!e.dead);
  if(used&&!done&&!booms.length){done=true;if(popped>=need){lvl++;G.setScore(lvl);G.bump();G.pause('Bölüm tamam!','<b>'+popped+'</b> top patlattın','Sonraki',()=>load())}else{G.sfx('bad');G.over('Yetmedi')}}},
 draw(){const t=OY.dt();if(!balls)return;
  x.globalCompositeOperation='lighter';for(const e of booms){if(!e.fx){e.fx=1;OY.sac(e.x,e.y,12,{renk:[e.c,'#fff'],hiz:220,yer:160,omur:1,boy:4,tip:'isik'})}x.globalAlpha=Math.min(1,e.r/e.max+.15)*.95;const q=e.r/99;OY.koy(x,ZN.pat(e.c),e.x,e.y,e.t*.3,q)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
  for(const b of balls){const h=Math.hypot(b.vx,b.vy)||1;x.globalAlpha=.3;x.drawImage(ZN.top[CL.indexOf(b.c)],b.x-b.vx/h*7-12,b.y-b.vy/h*7-12,24,24);x.globalAlpha=1;OY.koy(x,ZN.top[CL.indexOf(b.c)],b.x,b.y)}
  OY.parca(x,t);G.text('Patlat: '+popped+' / '+need,G.W/2,G.H*.125,22,popped>=need?'#5ff0a0':'#fff');
  if(!used&&G.state==='play')G.text('Bir kez dokun!',G.W/2,G.H*.95,20,'#ffb400')}
});
