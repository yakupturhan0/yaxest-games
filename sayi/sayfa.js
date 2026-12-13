const $=id=>document.getElementById(id);

/* ---- görünüm: sınıf tahtası ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.doku('beton','#c9bea4','#ddd3bb',5),0,0,W,H,1.2);x.fillStyle='rgba(60,40,20,.15)';x.fillRect(0,0,W,H);
 const m=W>800?A.x-40:8,w=W>800?A.w+80:W-16,y=A.y+12,h=A.h*.62;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(m+6,y+10,w,h);OY.dose(x,OY.doku('ahsap','#5a3417','#9a6236'),m-14,y-14,w+28,h+28,.6);x.save();x.beginPath();x.rect(m,y,w,h);x.clip();OY.dose(x,OY.doku('beton','#1e3a2c','#2a4a38',9),m,y,w,h,1.4);const r=OY.rng(3);x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=18;x.lineCap='round';for(let i=0;i<9;i++){x.beginPath();x.moveTo(m+r()*w,y+r()*h);x.quadraticCurveTo(m+r()*w,y+r()*h,m+r()*w,y+r()*h);x.stroke()}x.fillStyle='rgba(255,255,255,.55)';x.font='700 26px "Bricolage Grotesque",sans-serif';x.globalAlpha=.25;for(const[s,a,b]of[['7 × 8 = 56',.08,.2],['12 + 9',.72,.82],['π',.85,.25],['√49',.1,.85],['3²',.6,.12]]){x.fillText(s,m+w*a,y+h*b)}x.restore();
 x.fillStyle='#6b4022';x.fillRect(m-20,y+h+10,w+40,16);x.fillStyle='#f4f1ea';x.fillRect(m+w*.2,y+h+2,40,9);x.fillStyle='#ffd45a';x.fillRect(m+w*.2+50,y+h+3,30,8);x.fillStyle='#3a3a3a';OY.rr(x,m+w*.7,y+h-4,60,14,3);x.fill();x.fillStyle='#c9b48e';x.fillRect(m+w*.7,y+h-8,60,6)},{yan:.2});
OY.css('sy-kagit',OY.tuval(256,128,x=>{OY.dose(x,OY.doku('kagit'),0,0,256,128,.7);x.fillStyle='rgba(80,120,200,.18)';for(let y=22;y<128;y+=18)x.fillRect(0,y,256,1.5);x.fillStyle=OY.lin(x,0,0,0,128,['rgba(255,255,255,.4)','rgba(0,0,0,0)','rgba(0,0,0,.12)']);x.fillRect(0,0,256,128)},1));
OY.css('sy-tebesir',OY.tuval(400,16,x=>{x.fillStyle='#ffb400';x.fillRect(0,0,400,16);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,2,400,4)},1));
let state='menu',best=0,sc=0,ans=0,T=6,left=0,overAt=0,raf=0,lt=0;
try{best=+localStorage.getItem('ys-best')||0}catch(e){}$('bs').textContent=best;
const R=n=>Math.floor(Math.random()*n);
function gen(){let q,t,a,b;
  if(sc<5){a=1+R(20);b=1+R(20);q=a+' + '+b;t=a+b}
  else if(sc<12){a=10+R(40);if(R(2)){b=1+R(a-1);q=a+' − '+b;t=a-b}else{b=10+R(40);q=a+' + '+b;t=a+b}}
  else{const k=R(3);if(k===0){a=2+R(11);b=2+R(11);q=a+' × '+b;t=a*b}else if(k===1){a=30+R(70);b=1+R(a-1);q=a+' − '+b;t=a-b}else{a=20+R(80);b=20+R(80);q=a+' + '+b;t=a+b}}
  const o=new Set([t]);while(o.size<4){const x=t+(R(2)?1:-1)*(1+R(10));if(x>=0)o.add(x)}
  const arr=[...o].sort(()=>Math.random()-.5);ans=arr.indexOf(t);
  $('q').textContent=q;$('pad').innerHTML=arr.map((n,i)=>`<button class="o" data-i="${i}">${n}</button>`).join('');
  T=Math.max(2.2,6-sc*.1);left=T}
function start(){sc=0;$('big').textContent='0';state='play';$('ov').classList.add('hid');gen();lt=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function over(why){state='over';cancelAnimationFrame(raf);overAt=performance.now()+500;if(sc>best){best=sc;try{localStorage.setItem('ys-best',best)}catch(e){}}$('bs').textContent=best;
  try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}$('ot').textContent=why;$('op').innerHTML='Skor <b>'+sc+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function tick(n){if(state!=='play')return;left-=Math.min(.05,(n-lt)/1000);lt=n;$('bar').style.width=Math.max(0,left/T*100)+'%';if(left<=0)return over('Süre doldu!');raf=requestAnimationFrame(tick)}
function pick(i){if(state!=='play')return;if(i===ans){sc++;$('big').textContent=sc;gen()}else over('Yanlış sonuç!')}
$('pad').onpointerdown=e=>{const b=e.target.closest('.o');if(!b)return;e.preventDefault();pick(+b.dataset.i)};
addEventListener('keydown',e=>{if(e.key==='Enter'&&state!=='play'&&performance.now()>overAt)start();const k=['1','2','3','4'].indexOf(e.key);if(k>=0)pick(k)});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
