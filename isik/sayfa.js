const $=id=>document.getElementById(id);

/* ---- görünüm: karanlık atölyede ampul panosu ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.tugla('#3a2a24','#16110f',4,10),0,0,W,H,1.2);x.fillStyle='rgba(8,6,5,.6)';x.fillRect(0,0,W,H);x.strokeStyle='#121212';x.lineWidth=5;x.lineCap='round';const r=OY.rng(2);for(let i=0;i<7;i++){const X=r()*W;x.beginPath();x.moveTo(X,0);x.bezierCurveTo(X+(r()-.5)*300,H*.3,X+(r()-.5)*300,H*.6,X+(r()-.5)*200,H);x.stroke()}x.fillStyle=OY.rad(x,A.x+A.w/2,A.y+A.h*.5,Math.max(A.w,A.h)*.6,['rgba(255,190,80,.22)','rgba(255,160,40,.06)','rgba(0,0,0,0)']);x.fillRect(0,0,W,H)},{yan:.2});
OY.css('is-pano',OY.tuval(420,420,x=>{OY.dose(x,OY.doku('metal','#202428','#3a4047',4),0,0,420,420,.8);x.fillStyle=OY.lin(x,0,0,420,420,['rgba(255,255,255,.12)','rgba(0,0,0,.3)']);x.fillRect(0,0,420,420);x.fillStyle='#ffb400';for(let i=0;i<420;i+=36){OY.yol(x,[i,0,i+18,0,i+6,8,i-12,8]);x.fill();OY.yol(x,[i,412,i+18,412,i+6,420,i-12,420]);x.fill()}x.fillStyle='#9aa4ae';for(const[a,b]of[[16,20],[404,20],[16,400],[404,400]]){x.beginPath();x.arc(a,b,5,0,7);x.fill()}},1));
const amp=on=>OY.tuval(100,100,x=>{x.translate(50,50);if(on){x.fillStyle=OY.rad(x,0,-6,50,['rgba(255,220,120,.95)','rgba(255,180,40,.45)','rgba(255,160,20,0)']);x.fillRect(-50,-50,100,100)}x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(2,4,31,0,7);x.fill();x.fillStyle=OY.lin(x,0,-30,0,30,['#59626b','#22272c']);x.beginPath();x.arc(0,0,31,0,7);x.fill();x.fillStyle=OY.lin(x,0,16,0,30,['#c9d0d6','#7d8790']);OY.rr(x,-11,14,22,15,3);x.fill();x.fillStyle='rgba(0,0,0,.3)';for(const y of[18,22,26])x.fillRect(-11,y,22,1.6);
 x.fillStyle=on?OY.rad(x,0,-6,26,['#fffbe8','#ffe28a','#ffb400','#e08f00'],-5,-12):OY.rad(x,0,-6,26,['rgba(220,230,235,.55)','rgba(110,120,128,.5)','rgba(60,66,72,.7)'],-6,-12);x.beginPath();x.arc(0,-6,21,0,7);x.fill();x.fillRect(-10,4,20,11);x.strokeStyle=on?'#fff':'rgba(40,30,20,.9)';x.lineWidth=1.6;x.beginPath();x.moveTo(-6,12);x.lineTo(-6,-4);x.lineTo(-3,-9);x.lineTo(0,-4);x.lineTo(3,-9);x.lineTo(6,-4);x.lineTo(6,12);x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(-9,-13,3,6,.5,0,7);x.fill()});
OY.css('is-sonuk',amp(0));OY.css('is-yanik',amp(1));
const N=5;let g=[],init=[],sol=[],lvl=1,mv=0,best=1,state='menu',lock=false;
try{best=+localStorage.getItem('yi-best')||1}catch(e){}$('bs').textContent=best;
const R=n=>Math.floor(Math.random()*n);
$('grid').innerHTML=Array.from({length:N*N},(_,i)=>`<button class="cell" data-i="${i}" aria-label="Işık ${i+1}"></button>`).join('');
const cells=[...document.querySelectorAll('.cell')];
function flipAt(i){const r=Math.floor(i/N),c=i%N;for(const[dr,dc]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N)g[rr*N+cc]^=1}}
function render(){cells.forEach((b,i)=>b.classList.toggle('on',!!g[i]));$('lvl').textContent=lvl;$('mv').textContent=mv;$('par').textContent='En az '+sol.length+' hamle'}
function gen(){do{g=Array(N*N).fill(0);const k=Math.min(2+lvl,12);sol=[];while(sol.length<k){const i=R(N*N);if(!sol.includes(i))sol.push(i)}for(const i of sol)flipAt(i)}while(g.every(v=>!v));init=g.slice();mv=0;$('msg').textContent='';render()}
function start(){lvl=1;state='play';lock=false;$('ov').classList.add('hid');gen()}
function tap(i){if(state!=='play'||lock)return;flipAt(i);mv++;render();
  if(g.every(v=>!v)){lock=true;$('msg').textContent='Seviye tamam!';lvl++;if(lvl>best){best=lvl;try{localStorage.setItem('yi-best',best)}catch(e){}}$('bs').textContent=best;setTimeout(()=>{lock=false;gen()},800)}}
$('grid').onpointerdown=e=>{const b=e.target.closest('.cell');if(!b)return;e.preventDefault();tap(+b.dataset.i)};
$('rs').onclick=()=>{if(state!=='play'||lock)return;g=init.slice();mv=0;$('msg').textContent='';render()};
addEventListener('keydown',e=>{if(e.key==='Enter'&&state!=='play')start()});
$('go').onclick=start;g=Array(N*N).fill(0);render();
