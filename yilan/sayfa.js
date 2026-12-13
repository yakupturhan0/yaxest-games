const c=document.getElementById('c'),x=c.getContext('2d'),N=20,S=20;
c.width=c.height=800;x.scale(2,2);
/* ---- görünüm: bahçe ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.doku('cim','#24561c','#4b8a2e',5),0,0,W,H,1);const r=OY.rng(8);for(let i=0;i<W*H/9000;i++){const X=r()*W,Y=r()*H;if(X>A.x-30&&X<A.x+A.w+30&&Y>A.y-30&&Y<A.y+A.h+30)continue;const t=r();if(t<.5){const c=['#fff','#ffd45a','#e0301c'][(r()*3)|0];for(let k=0;k<6;k++){x.fillStyle=c;x.beginPath();x.arc(X+Math.cos(k*1.047)*4,Y+Math.sin(k*1.047)*4,3,0,7);x.fill()}x.fillStyle='#c97a00';x.beginPath();x.arc(X,Y,2.6,0,7);x.fill()}else if(t<.62){const s=8+r()*16;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(X+3,Y+5,s,s*.7,0,0,7);x.fill();x.fillStyle=OY.rad(x,X,Y,s,['#c3c6c8','#8d9295','#5b6063'],X-s*.3,Y-s*.3);x.beginPath();x.ellipse(X,Y,s,s*.75,r()*3,0,7);x.fill()}else{x.fillStyle='rgba(15,50,10,.4)';x.beginPath();x.ellipse(X,Y,12+r()*18,6+r()*9,0,0,7);x.fill()}}
 const g=16;x.fillStyle='rgba(0,0,0,.4)';x.fillRect(A.x-g+4,A.y-g+10,A.w+2*g,A.h+2*g);OY.dose(x,OY.doku('cam','#6b3f1c','#a8703a'),A.x-g,A.y-g,A.w+2*g,A.h+2*g,.6);x.fillStyle='rgba(255,230,180,.25)';x.fillRect(A.x-g,A.y-g,A.w+2*g,3);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(A.x-4,A.y-4,A.w+8,A.h+8)},{yan:0});
const YL={};
YL.zem=OY.tuval(400,400,x=>{OY.dose(x,OY.doku('cim','#4a8f2c','#79bd46',3),0,0,400,400,.5);for(let i=0;i<20;i++)for(let j=0;j<20;j++)if((i+j)%2){x.fillStyle='rgba(10,50,0,.13)';x.fillRect(i*20,j*20,20,20)}x.fillStyle=OY.lin(x,0,0,0,18,['rgba(0,0,0,.4)','rgba(0,0,0,0)']);x.fillRect(0,0,400,18);x.fillStyle=OY.lin(x,0,0,14,0,['rgba(0,0,0,.3)','rgba(0,0,0,0)']);x.fillRect(0,0,14,400)},2);
YL.elma=OY.tuval(30,30,x=>{x.translate(15,16);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(2,7,9,4,0,0,7);x.fill();x.fillStyle=OY.rad(x,0,0,11,['#ff7a5a','#d0281c','#8a0f0a'],-3,-4);x.beginPath();x.moveTo(0,-5);x.bezierCurveTo(5,-9,10,-5,9,1);x.bezierCurveTo(8,7,4,9,0,7.5);x.bezierCurveTo(-4,9,-8,7,-9,1);x.bezierCurveTo(-10,-5,-5,-9,0,-5);x.fill();x.fillStyle='#5a3316';x.fillRect(-.8,-10,1.8,6);x.fillStyle='#4fae3a';x.beginPath();x.ellipse(4,-9,4.5,2.2,-.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(-4,-2,1.6,2.6,.5,0,7);x.fill()},3);
YL.bas=OY.tuval(34,30,x=>{x.translate(15,15);x.fillStyle='#d0281c';x.fillRect(10,-.8,6,1.6);OY.yol(x,[15,-.8,19,-3,18,0,19,3,15,.8]);x.fill();x.fillStyle='#1c5226';x.beginPath();x.ellipse(0,0,12,10,0,0,7);x.fill();x.fillStyle=OY.lin(x,0,-10,0,10,['#7ad04a','#4aa033','#2f7a28']);x.beginPath();x.ellipse(0,0,11,9,0,0,7);x.fill();for(const q of[-1,1]){x.fillStyle='#fff';x.beginPath();x.arc(3,q*5.4,3.5,0,7);x.fill();x.fillStyle='#0c0c0c';x.beginPath();x.arc(4.3,q*5.4,1.9,0,7);x.fill();x.beginPath();x.arc(9.5,q*2,.8,0,7);x.fill()}},3);
let sn,d,nd,ap,sc,t,best=0;
try{best=+localStorage.getItem('yy-best')||0}catch(e){}
document.getElementById('b').textContent=best;
function rnd(){do{ap={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(sn.some(p=>p.x==ap.x&&p.y==ap.y))}
function start(){sn=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];d=nd={x:1,y:0};sc=0;document.getElementById('s').textContent=0;rnd();clearInterval(t);t=setInterval(step,130);document.getElementById('r').textContent='Yeniden başlat'}
function step(){if(window.YMENU)return;d=nd;const h={x:sn[0].x+d.x,y:sn[0].y+d.y};
if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(p=>p.x==h.x&&p.y==h.y)){window.YS&&YS.play('over');return over()}
sn.unshift(h);
if(h.x==ap.x&&h.y==ap.y){window.YS&&YS.play('ok');sc++;document.getElementById('s').textContent=sc;rnd();clearInterval(t);t=setInterval(step,Math.max(60,130-sc*3))}else sn.pop();draw()}
function over(){clearInterval(t);if(sc>best){best=sc;document.getElementById('b').textContent=best;try{localStorage.setItem('yy-best',best)}catch(e){}}
x.fillStyle='rgba(10,10,10,.72)';x.fillRect(0,0,400,400);x.fillStyle='#ffb400';OY.yol(x,[78,160,344,160,322,228,56,228]);x.fill();x.fillStyle='#0a0a0a';x.font='italic 900 38px "Bricolage Grotesque",sans-serif';x.textAlign='center';x.fillText(window.YT?YT('Oyun bitti'):'Oyun bitti',200,205)}
function draw(){x.drawImage(YL.zem,0,0,400,400);OY.koy(x,YL.elma,ap.x*S+10,ap.y*S+9);
const P=sn.map(p=>[p.x*S+10,p.y*S+10]),n=P.length,ciz=(dx,dy,w,c)=>{if(n<2)return;x.lineJoin=x.lineCap='round';x.strokeStyle=c;x.lineWidth=w;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0]+dx,p[1]+dy):x.moveTo(p[0]+dx,p[1]+dy));x.stroke()};
ciz(2,4,16,'rgba(0,30,0,.3)');ciz(0,0,17,'#1c5226');ciz(0,0,14.5,'#3f9430');ciz(0,-1.5,8,'#62b840');x.lineCap='butt';if(n>1){x.setLineDash([5,5]);x.strokeStyle='#d8e86a';x.lineWidth=5;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.setLineDash([])}
OY.koy(x,YL.bas,P[0][0],P[0][1],Math.atan2(d.y,d.x))}
function turn(a,b){if(a!==-d.x||b!==-d.y)nd={x:a,y:b}}
addEventListener('keydown',e=>{const m={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[e.key.toLowerCase()];if(m){e.preventDefault();turn(...m)}});
let tx,ty;
document.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY});
document.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;Math.abs(dx)>Math.abs(dy)?turn(dx>0?1:-1,0):turn(0,dy>0?1:-1)});
document.getElementById('r').onclick=start;
sn=[{x:10,y:10}];d=nd={x:1,y:0};ap={x:5,y:5};draw();
