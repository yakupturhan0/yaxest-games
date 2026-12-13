const c=document.getElementById('c'),x=c.getContext('2d'),$=id=>document.getElementById(id);
const COL=['#1f9bff','#ffb400'];
let W=300,H=500,LW=80,hor=100,py=400;
let dist=0,speed=14,pl=1,tgt=1,pc=0,objs=[],lastZ=0,gems=0,state='menu',best=0,pulse=0,shake=0,hint=true,overAt=0;
try{best=+localStorage.getItem('yk2-best')||0}catch(e){}
$('bs').textContent=best;
function rs(){const dpr=Math.min(window.devicePixelRatio||1,2),r=c.getBoundingClientRect();W=r.width||300;H=r.height||500;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);LW=Math.min(W*.28,H*.17);hor=H*.22;py=H*.82}
addEventListener('resize',rs);
function P(l,d){const k=1/(1+d/10);return{x:W/2+(l-1)*LW*k,y:hor+(py-hor)*k,k}}
function start(){dist=0;speed=14;pl=tgt=1;pc=0;objs=[];lastZ=30;gems=0;pulse=0;shake=0;state='play';$('ov').classList.add('hid')}
function setLane(d){if(state==='play')tgt=Math.max(0,Math.min(2,tgt+d))}
function toggle(){if(state==='play'){pc=1-pc;pulse=1;hint=false}}
function score(){return Math.floor(dist/3)+gems*10}
function row(z){
  const prog=Math.min(1,dist/1500),r=Math.random();
  if(r<.35)objs.push({t:'g',z,c:Math.random()<.5?0:1});
  else{const free=Math.floor(Math.random()*3),two=Math.random()<.1+.35*prog,one=Math.floor(Math.random()*3);
    for(let l=0;l<3;l++){if(two?l!==free:l===one)objs.push({t:'w',z,lane:l})}}
}
function spawn(){while(lastZ<dist+80){const gap=8+speed*.7;lastZ+=gap;row(lastZ);
  const gl=Math.floor(Math.random()*3);for(let i=0;i<4;i++)objs.push({t:'k',z:lastZ+gap*.3+i*2.2,lane:gl})}}
function crash(){state='over';shake=1;overAt=performance.now()+450;try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}
  if(score()>best){best=score();$('bs').textContent=best;try{localStorage.setItem('yk2-best',best)}catch(e){}}
  $('ot').textContent='Çarptın!';$('op').innerHTML='Skor <b>'+score()+'</b><br>Elmas <b>'+gems+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function update(dt){
  dist+=speed*dt;speed=14+Math.min(16,dist/140);
  pl+=(tgt-pl)*Math.min(1,dt*14);pulse=Math.max(0,pulse-dt*4);shake=Math.max(0,shake-dt*3);
  spawn();
  for(const o of objs){const d=o.z-dist;
    if(o.t==='k'){if(!o.x&&Math.abs(d)<1&&Math.abs(pl-o.lane)<.6){o.x=1;gems++;pulse=Math.max(pulse,.5)}}
    else if(o.t==='w'){if(d<.7&&d>-.7&&Math.abs(pl-o.lane)<.62)return crash()}
    else if(d<.35&&d>-.35&&o.c!==pc)return crash()}
  objs=objs.filter(o=>o.z>dist-4&&!o.x);
  $('sc').textContent=score();$('gm').textContent=gems;
}
function sym(t,cx,cy,r,col,lw){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();if(t===0)x.arc(cx,cy,r,0,7);else{x.moveTo(cx,cy-r*1.2);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r*1.2);x.lineTo(cx-r,cy);x.closePath()}x.stroke()}
function quad(a,b,cc,dd,fill){x.fillStyle=fill;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.lineTo(cc.x,cc.y);x.lineTo(dd.x,dd.y);x.closePath();x.fill()}
/* ---- görünüm: kanyon yolu, koşucu ---- */
OY.sahne((x,W,H,A)=>{const h=A.y+A.h*.22;x.fillStyle=OY.lin(x,0,0,0,h,['#2c4f8f','#b5674f','#ff9a4a','#ffd98a']);x.fillRect(0,0,W,h+2);x.fillStyle=OY.rad(x,A.x+A.w/2,h,A.h*.24,['#fff6d8','rgba(255,225,140,.95)','rgba(255,190,90,.35)','rgba(255,170,70,0)']);x.fillRect(0,0,W,h);
 const r=OY.rng(6);for(let X=-60;X<W;X+=90+r()*160){const w=80+r()*120,q=A.h*(.05+r()*.09);if(Math.abs(X+w/2-W/2)<A.w*.16)continue;x.fillStyle='#a8512c';OY.yol(x,[X-18,h,X+6,h-q,X+w*.4,h-q*1.05,X+w,h-q*.96,X+w+22,h]);x.fill();x.fillStyle='#7c3517';OY.yol(x,[X+w*.6,h-q,X+w,h-q*.96,X+w+22,h,X+w*.5,h]);x.fill();x.fillStyle='rgba(255,200,130,.3)';x.fillRect(X+3,h-q*.7,w*.6,q*.1);x.fillRect(X-6,h-q*.4,w*.65,q*.08)}
 OY.dose(x,OY.doku('kum','#b06a34','#dca062'),0,h,W,H-h,.9);x.fillStyle=OY.lin(x,0,h,0,H,['rgba(255,190,110,.55)','rgba(120,50,10,.1)','rgba(70,25,5,.45)']);x.fillRect(0,h,W,H-h)},{yan:.12});
const KS={};
KS.kak=OY.tuval(70,110,x=>{x.translate(35,108);x.fillStyle='rgba(50,20,5,.35)';x.beginPath();x.ellipse(4,0,26,5,0,0,7);x.fill();const g=OY.lin(x,-14,0,14,0,['#6fa64a','#3f7a34','#234d22']);const kol=(X,Y,w,h)=>{x.fillStyle=g;OY.rr(x,X,Y,w,h,w/2);x.fill()};kol(-11,-96,22,98);kol(-31,-66,14,34);x.fillRect(-26,-42,20,12);kol(17,-78,13,42);x.fillRect(6,-48,18,12);x.fillStyle='rgba(255,255,255,.22)';for(const X of[-6,0,5])x.fillRect(X,-88,1.4,82);x.fillStyle='#e0301c';x.beginPath();x.arc(0,-97,5,0,7);x.fill()});
KS.kay=OY.tuval(90,60,x=>{x.translate(45,56);x.fillStyle='rgba(50,20,5,.35)';x.beginPath();x.ellipse(4,0,42,6,0,0,7);x.fill();x.fillStyle='#8a4526';OY.yol(x,[-40,0,-34,-26,-12,-46,14,-42,32,-22,40,0]);x.fill();x.fillStyle='#c9784a';OY.yol(x,[-40,0,-34,-26,-12,-46,-2,-20,-10,0]);x.fill();x.fillStyle='#5e2a14';OY.yol(x,[14,-42,32,-22,40,0,18,0,10,-18]);x.fill()});
KS.san=[0,1].map(v=>OY.tuval(100,94,x=>{const on=(Y,h)=>{x.save();x.beginPath();x.rect(0,Y,100,h);x.clip();OY.dose(x,v?OY.doku('metal','#6d2a1a','#b04a2c',3):OY.doku('ahsap','#7a4a22','#c98e4e'),0,Y,100,h,.45);x.restore()};on(0,94);x.fillStyle='rgba(255,235,200,.4)';x.fillRect(0,0,100,17);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,17,100,3);x.fillStyle=OY.lin(x,0,18,0,94,['rgba(0,0,0,0)','rgba(0,0,0,.4)']);x.fillRect(0,18,100,76);if(!v){x.fillStyle='rgba(0,0,0,.3)';for(const Y of[42,67])x.fillRect(0,Y,100,2.500);x.fillStyle='#5a3316';x.fillRect(0,20,11,74);x.fillRect(89,20,11,74);OY.yol(x,[11,20,23,20,89,82,89,94,78,94,11,32]);x.fill();x.fillStyle='#d9d2c4';for(const[a,b]of[[5.500,26],[5.500,88],[94.5,26],[94.5,88]]){x.beginPath();x.arc(a,b,2,0,7);x.fill()}}else{x.fillStyle='rgba(0,0,0,.25)';for(let X=8;X<96;X+=14)x.fillRect(X,22,6,70);x.fillStyle='#ffb400';x.fillRect(0,44,100,20);x.fillStyle='#0a0a0a';for(let X=-10;X<100;X+=26){OY.yol(x,[X+10,44,X+23,44,X+13,64,X,64]);x.fill()}}}));
KS.elm=OY.tuval(40,52,x=>{x.translate(20,26);const f=['#d4fff0','#4fe8b0','#12a878','#0a7352'];OY.yol(x,[0,-24,18,-4,0,-4]);x.fillStyle=f[1];x.fill();OY.yol(x,[0,-24,-18,-4,0,-4]);x.fillStyle=f[0];x.fill();OY.yol(x,[-18,-4,0,-4,0,24]);x.fillStyle=f[1];x.fill();OY.yol(x,[18,-4,0,-4,0,24]);x.fillStyle=f[2];x.fill();x.fillStyle=f[0];OY.yol(x,[-8,-4,8,-4,0,8]);x.globalAlpha=.6;x.fill()});
KS.adam=[0,1].map(c=>[0,1].map(f=>OY.tuval(120,150,x=>{x.translate(60,148);const C=COL[c],k=OY.koyu(C,.35);const bac=(X,h,a)=>{x.save();x.translate(X,-52);x.rotate(a);x.fillStyle='#26303c';OY.rr(x,-9,0,18,h,7);x.fill();x.fillStyle='#f4f1ea';OY.rr(x,-11,h-8,22,16,6);x.fill();x.fillStyle='#c2281c';x.fillRect(-11,h+3,22,5);x.restore()};bac(-14,f?40:24,.04);bac(14,f?24:40,-.04);
 const kol=(X,a,h)=>{x.save();x.translate(X,-92);x.rotate(a);x.fillStyle=k;OY.rr(x,-8,0,16,h,8);x.fill();x.fillStyle='#e0a878';x.beginPath();x.arc(0,h,8,0,7);x.fill();x.restore()};kol(-30,f?.5:.15,f?30:38);kol(30,f?-.15:-.5,f?38:30);
 x.fillStyle=OY.lin(x,-30,0,30,0,[OY.acik(C,.18),C,k]);OY.rr(x,-29,-100,58,56,16);x.fill();x.fillStyle=OY.koyu(C,.6);OY.rr(x,-20,-95,40,42,10);x.fill();x.fillStyle='#fff';x.beginPath();if(c)OY.yol(x,[0,-91,14,-74,0,-57,-14,-74]);else{x.arc(0,-74,14,0,7)}x.fill();x.fillStyle=OY.koyu(C,.6);x.beginPath();if(c)OY.yol(x,[0,-82,7,-74,0,-66,-7,-74]);else{x.arc(0,-74,7,0,7)}x.fill();
 x.fillStyle='#e0a878';x.fillRect(-9,-108,18,12);x.fillStyle='#4a2c16';x.beginPath();x.arc(0,-122,22,0,7);x.fill();x.fillStyle='#e0a878';x.beginPath();x.arc(-22,-120,5,0,7);x.arc(22,-120,5,0,7);x.fill();x.fillStyle=C;x.beginPath();x.arc(0,-126,22.500,Math.PI,0);x.fill();x.fillRect(-22.5,-127,45,7);x.fillStyle=k;x.fillRect(-22.5,-122,45,4);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(-8,-138,7,4,-.4,0,7);x.fill()})));
function render(){const tt=OY.dt();x.clearRect(0,0,W,H);
  x.save();if(shake>0)x.translate((Math.random()-.5)*14*shake,(Math.random()-.5)*14*shake);
  const base=dist%6,bi=Math.floor(dist/6);
  for(let i=15;i>=-1;i--){const d1=Math.max(-5,i*6-base),d2=i*6+6-base;if(d2<-5)continue;const a=P(0,d1),b=P(0,d2),tek=(bi+i)&1;
    if(tek){x.fillStyle='rgba(90,40,10,.14)';x.fillRect(-20,b.y,W+40,a.y-b.y)}
    quad(P(-.62,d1),P(2.62,d1),P(2.62,d2),P(-.62,d2),tek?'#f2ece0':'#c2281c');quad(P(-.5,d1),P(2.5,d1),P(2.5,d2),P(-.5,d2),tek?'#43454b':'#3c3e44');
    if(tek)for(const l of[.5,1.5])quad(P(l-.025,d1),P(l+.025,d1),P(l+.025,d2),P(l-.025,d2),'rgba(255,255,255,.75)')}
  const list=objs.filter(o=>o.z-dist<85&&o.z-dist>-2);
  const z0=Math.ceil(dist/10)*10;for(let n=0;n<9;n++)list.push({t:'p',z:z0+n*10});
  list.sort((a,b)=>b.z-a.z);
  for(const o of list){const d=o.z-dist,al=Math.min(1,(85-d)/20);x.globalAlpha=al;
    if(o.t==='p'){const n=Math.round(o.z/10);for(const l of[-1.3,3.3]){const p=P(l,d),im=(n+(l>0?1:0))%3?KS.kak:KS.kay,h=LW*(im===KS.kak?1.1:.6)*p.k,w=h*im.W/im.H;x.drawImage(im,p.x-w/2,p.y-h,w,h)}}
    else if(o.t==='w'){const p=P(o.lane,d),w=LW*.86*p.k,h=LW*.8*p.k;x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(p.x,p.y,w*.56,h*.1,0,0,7);x.fill();x.drawImage(KS.san[(Math.round(o.z)+o.lane)&1],p.x-w/2,p.y-h,w,h)}
    else if(o.t==='g'){const a=P(-.5,d),b=P(2.5,d),h=LW*.9*a.k,C=COL[o.c],w=b.x-a.x,q=LW*.1*a.k;x.fillStyle=C;x.globalAlpha=al*.42;x.fillRect(a.x,a.y-h,w,h);x.globalAlpha=al*.3;for(let i=0;i<3;i++){const u=(dist*.08+i/3)%1;x.fillRect(a.x,a.y-h*u,w,h*.05)}x.globalAlpha=al;x.fillStyle='#23272d';x.fillRect(a.x-q,a.y-h*1.12,q*1.6,h*1.12);x.fillRect(b.x-q*.6,a.y-h*1.12,q*1.6,h*1.12);x.fillStyle=C;x.fillRect(a.x-q*1.4,a.y-h*1.22,w+q*2.8,h*.22);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(a.x-q*1.4,a.y-h*1.22,w+q*2.8,h*.05);
      x.fillStyle='#fff';for(let l=0;l<3;l++){const p=P(l,d),r=LW*.2*p.k,cy=p.y-h*.5;x.beginPath();if(o.c===0)x.arc(p.x,cy,r,0,7);else{x.moveTo(p.x,cy-r*1.2);x.lineTo(p.x+r,cy);x.lineTo(p.x,cy+r*1.2);x.lineTo(p.x-r,cy)}x.fill()}}
    else{const p=P(o.lane,d),r=LW*.2*p.k,cy=p.y-LW*.4*p.k+Math.sin(dist*.5+o.z)*3*p.k,q=Math.abs(Math.cos(dist*.12+o.z))*.6+.4;x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(p.x,p.y,r*.7,r*.2,0,0,7);x.fill();x.drawImage(KS.elm,p.x-r*q,cy-r*1.3,2*r*q,2.6*r)}
    x.globalAlpha=1}
  const pp=P(pl,0),q=LW*.5*(1+pulse*.18),bob=state==='play'?Math.abs(Math.sin(dist*.7))*8:0,cx=pp.x,by=py-bob;
  if(KS.g!==undefined&&gems>KS.g)OY.sac(cx,by-q*.7,12,{renk:['#4fe8b0','#fff'],hiz:200,yer:300,omur:.5,boy:4});KS.g=gems;if(KS.c!==undefined&&KS.c!==pc)OY.sac(cx,by-q*.6,16,{renk:[COL[pc],'#fff'],hiz:230,yer:0,omur:.45,boy:3,tip:'isik'});KS.c=pc;if(state==='play'&&bob<1.5)OY.sac(cx,py,1,{renk:['#e0b080'],hiz:50,aci:-1.57,yay:2,yer:60,omur:.5,boy:4,tip:'duman'});
  x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(cx,py+2,q*.6,q*.15,0,0,7);x.fill();
  const w=q*1.3,h=w*1.25,f=state==='play'?(Math.floor(dist*.7/Math.PI)&1):0;x.save();x.translate(cx,by+2);x.rotate((tgt-pl)*.22);x.drawImage(KS.adam[pc][f],-w/2,-h,w,h);x.restore();OY.parca(x,tt);
  if(hint&&state==='play'){const g1=objs.find(o=>o.t==='g'&&o.z-dist>0&&o.z-dist<28);if(g1&&g1.c!==pc){const y=H*.5;x.fillStyle='#0a0a0a';OY.yol(x,[W/2-150,y-24,W/2+164,y-24,W/2+150,y+24,W/2-164,y+24]);x.fill();OY.yazi(x,(window.YT?YT('DOKUN: rengini değiştir'):'DOKUN: rengini değiştir'),W/2,y,20,'#fff')}}
  x.restore();
}
let last=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(state==='play')update(dt);render()}
let sx=0,sy=0,fired=false,down=false;
c.addEventListener('pointerdown',e=>{down=true;fired=false;sx=e.clientX;sy=e.clientY;try{c.setPointerCapture(e.pointerId)}catch(_){}});
c.addEventListener('pointermove',e=>{if(!down||fired)return;const dx=e.clientX-sx;if(Math.abs(dx)>30){setLane(dx>0?1:-1);fired=true}});
c.addEventListener('pointerup',e=>{if(down&&!fired&&Math.hypot(e.clientX-sx,e.clientY-sy)<18)toggle();down=false});
c.addEventListener('pointercancel',()=>{down=false});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a'){setLane(-1);e.preventDefault()}
  else if(k==='arrowright'||k==='d'){setLane(1);e.preventDefault()}
  else if(k===' '||k==='arrowup'||k==='w'||k==='arrowdown'||k==='s'){toggle();e.preventDefault()}
  else if(k==='enter'&&state!=='play'&&performance.now()>overAt)start()});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
rs();requestAnimationFrame(loop);
