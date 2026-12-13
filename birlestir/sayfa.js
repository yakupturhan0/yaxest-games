const g=document.getElementById('g'),S=document.getElementById('s'),B=document.getElementById('b'),W=document.getElementById('w');
/* ---- görünüm: ahşap, taş ve altın taşlar ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.doku('mermer','#cfc6b6','#ece6da',4),0,0,W,H,1.4);x.fillStyle=OY.rad(x,W/2,H*.45,Math.max(W,H)*.6,['rgba(255,240,210,.2)','rgba(0,0,0,0)','rgba(40,25,10,.45)']);x.fillRect(0,0,W,H)},{yan:0});
OY.css('br-tahta',OY.tuval(400,400,x=>{OY.dose(x,OY.doku('ceviz'),0,0,400,400,.8);x.fillStyle=OY.lin(x,0,0,400,400,['rgba(255,220,170,.2)','rgba(0,0,0,.3)']);x.fillRect(0,0,400,400)}));
const col={};[[2,'cam','#d7b07a','#f2d9a8'],[4,'ahsap','#b98548','#e0b070'],[8,'ahsap','#8a5226','#c07a3e'],[16,'ceviz','#5a3216','#8a5226'],[32,'tas','#7d8187','#aeb2b7'],[64,'tas','#4d5157','#7a7f86'],[128,'mermer','#2a6a8a','#5aa0c0'],[256,'mermer','#1f4f8a','#4a7ac8'],[512,'mermer','#6a2a8a','#9a5ac0'],[1024,'metal','#c98a10','#ffd45a'],[2048,'metal','#e0a010','#fff0a0']].forEach(([v,d,a,b],i)=>{col[v]='url('+OY.tuval(120,120,x=>{OY.dose(x,OY.doku(d,a,b,i+2),0,0,120,120,.5);const k=12;x.fillStyle='rgba(255,255,255,.4)';OY.yol(x,[0,0,120,0,120-k,k,k,k]);x.fill();x.fillStyle='rgba(255,255,255,.15)';OY.yol(x,[0,0,k,k,k,120-k,0,120]);x.fill();x.fillStyle='rgba(0,0,0,.2)';OY.yol(x,[120,0,120,120,120-k,120-k,120-k,k]);x.fill();x.fillStyle='rgba(0,0,0,.4)';OY.yol(x,[0,120,k,120-k,120-k,120-k,120,120]);x.fill();if(v>=1024){x.fillStyle='rgba(255,255,255,.5)';OY.yol(x,[20,12,50,12,24,108,0,108]);x.fill()}}).toDataURL()+') center/cover'});
let m,sc,best=0,over;
try{best=+localStorage.getItem('yb-best')||0}catch(e){}B.textContent=best;
function add(){const e=[];m.forEach((r,i)=>r.forEach((v,j)=>v||e.push([i,j])));if(!e.length)return;const [i,j]=e[Math.floor(Math.random()*e.length)];m[i][j]=Math.random()<.9?2:4}
function init(){m=[0,0,0,0].map(()=>[0,0,0,0]);sc=0;over=false;W.textContent='';add();add();draw()}
function draw(){g.innerHTML='';m.flat().forEach(v=>{const t=document.createElement('div');t.className='t';if(v){t.textContent=v;t.style.background=col[v]||col[2048];t.dataset.v=v}g.appendChild(t)});S.textContent=sc;
if(sc>best){best=sc;B.textContent=best;try{localStorage.setItem('yb-best',best)}catch(e){}}}
function slide(r){const a=r.filter(v=>v),o=[];for(let i=0;i<a.length;i++){if(a[i]==a[i+1]){o.push(a[i]*2);sc+=a[i]*2;i++}else o.push(a[i])}while(o.length<4)o.push(0);return o}
function rot(x){return x[0].map((_,i)=>x.map(r=>r[i]).reverse())}
function move(dir){if(over)return;let x=m;for(let i=0;i<dir;i++)x=rot(x);const n=x.map(slide);let y=n;for(let i=0;i<(4-dir)%4;i++)y=rot(y);
if(JSON.stringify(y)==JSON.stringify(m))return;m=y;add();draw();
const can=m.some((r,i)=>r.some((v,j)=>!v||v==r[j+1]||(m[i+1]&&m[i+1][j]==v)));
if(m.flat().includes(2048)){W.textContent='2048! Kazandın'}else if(!can){over=true;W.textContent='Oyun bitti'}}
// dir = saat yönünde döndürme sayısı: 0 sol, 3 yukarı, 2 sağ, 1 aşağı
addEventListener('keydown',e=>{const d={arrowleft:0,a:0,arrowup:3,w:3,arrowright:2,d:2,arrowdown:1,s:1}[e.key.toLowerCase()];if(d!==undefined){e.preventDefault();move(d)}});
let tx,ty;document.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY});
document.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?3:1))});
document.getElementById('r').onclick=init;init();
