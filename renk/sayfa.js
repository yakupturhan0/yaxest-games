const $=id=>document.getElementById(id);

const C=[{n:'KIRMIZI',c:'#e2261a'},{n:'MAVİ',c:'#1f6fe0'},{n:'YEŞİL',c:'#14a05a'},{n:'SARI',c:'#f5b800'}];
/* ---- görünüm: ressam atölyesi, tuval ---- */
OY.sahne((x,W,H,A)=>{OY.dose(x,OY.doku('beton','#d8d2c6','#ece7dc',3),0,0,W,H,1.3);const r=OY.rng(11),R=['#e2261a','#1f6fe0','#14a05a','#f5b800'];for(let i=0;i<70;i++){const X=r()*W,Y=r()*H,s=4+r()*26,c=R[i%4];x.fillStyle=OY.alfa(c,.5+r()*.4);x.beginPath();for(let k=0;k<12;k++){const a=k/12*6.283,q=s*(.7+r()*.5);x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.fill();for(let k=0;k<4;k++){x.beginPath();x.arc(X+(r()-.5)*s*4,Y+(r()-.5)*s*4,1+r()*s*.18,0,7);x.fill()}if(r()<.3){x.fillRect(X-s*.12,Y,s*.24,s*2+r()*60)}}
 const m=W>800?A.x+20:16,w=W>800?A.w-40:W-32,y=A.y+A.h*.1,h=A.h*.42;x.fillStyle='#6b4022';x.fillRect(m+w*.18,y+h-10,14,A.h*.5);x.fillRect(m+w*.82-14,y+h-10,14,A.h*.5);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(m+8,y+12,w,h);x.fillStyle='#c9a46a';x.fillRect(m-6,y-6,w+12,h+12);OY.dose(x,OY.doku('kumas','#ebe4d4','#fbf7ee',4),m,y,w,h,.6);x.fillStyle=OY.lin(x,m,y,m+w,y+h,['rgba(255,255,255,.3)','rgba(0,0,0,.08)']);x.fillRect(m,y,w,h);x.fillStyle='#6b4022';x.fillRect(m-12,y+h+6,w+24,12)},{yan:.05});
let state='menu',best=0,sc=0,ans=0,T=2,left=0,overAt=0,raf=0,lt=0;
try{best=+localStorage.getItem('yr-best')||0}catch(e){}$('bs').textContent=best;
$('pad').innerHTML=C.map((k,i)=>`<button class="o" data-i="${i}">${k.n}</button>`).join('');
function nextQ(){const a=Math.floor(Math.random()*4);let b=Math.floor(Math.random()*4);if(Math.random()<.78)while(b===a)b=Math.floor(Math.random()*4);
  ans=b;$('word').textContent=C[a].n;$('word').style.color=C[b].c;T=Math.max(.9,2.2-sc*.04);left=T}
function start(){sc=0;$('big').textContent='0';state='play';$('ov').classList.add('hid');nextQ();lt=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function over(why){state='over';cancelAnimationFrame(raf);overAt=performance.now()+500;if(sc>best){best=sc;try{localStorage.setItem('yr-best',best)}catch(e){}}$('bs').textContent=best;
  try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}$('ot').textContent=why;$('op').innerHTML='Skor <b>'+sc+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function tick(n){if(state!=='play')return;left-=Math.min(.05,(n-lt)/1000);lt=n;$('bar').style.width=Math.max(0,left/T*100)+'%';if(left<=0)return over('Süre doldu!');raf=requestAnimationFrame(tick)}
$('pad').onpointerdown=e=>{const b=e.target.closest('.o');if(!b||state!=='play')return;e.preventDefault();
  if(+b.dataset.i===ans){sc++;$('big').textContent=sc;nextQ()}else over('Yanlış renk!')};
addEventListener('keydown',e=>{if(e.key==='Enter'&&state!=='play'&&performance.now()>overAt)start();const k=['1','2','3','4'].indexOf(e.key);if(k>=0&&state==='play'){if(k===ans){sc++;$('big').textContent=sc;nextQ()}else over('Yanlış renk!')}});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
