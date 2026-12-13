const $=id=>document.getElementById(id);

let state='menu',best=0,sc=0,lives=3,p=0,dir=1,v=.8,c=.5,w=.3,overAt=0,last=0,msgT=0;
try{best=+localStorage.getItem('yh2-best')||0}catch(e){}$('bs').textContent=best;
/* ---- görünüm: okçuluk alanı ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H*.55,['#3f86c8','#9cccea','#e4efe0']);x.fillRect(0,0,W,H*.55);OY.bulut(x,W*.2,H*.18,H*.13,'#fff',2);OY.bulut(x,W*.75,H*.12,H*.11,'#fff',5);OY.tepe(x,W,H,H*.55,H*.12,4,'#6e9a58',3);OY.tepe(x,W,H,H*.6,H*.06,4,'#4f8a3a',6);OY.dose(x,OY.doku('cim','#3d7a2a','#6aa63e',4),0,H*.58,W,H*.42,1);x.fillStyle=OY.lin(x,0,H*.58,0,H,['rgba(255,240,200,.25)','rgba(0,0,0,.35)']);x.fillRect(0,H*.58,W,H*.42);
 const hed=(X,Y,R)=>{x.fillStyle='#6b4022';x.fillRect(X-R*.6,Y,R*.12,R*1.6);x.fillRect(X+R*.48,Y,R*.12,R*1.6);x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(X,Y+R*1.6,R*.9,R*.15,0,0,7);x.fill();x.fillStyle='#d9b86a';x.beginPath();x.arc(X,Y,R,0,7);x.fill();['#fff','#1b1b1b','#2f7fd0','#d0281c','#ffb400'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,R*(.9-i*.18),0,7);x.fill()})};if(W>700){hed(W*.12,H*.5,H*.09);hed(W*.88,H*.53,H*.07)}else hed(W*.5,H*.3,H*.05)},{yan:.1});
OY.css('hd-kiris',OY.tuval(512,84,x=>{OY.dose(x,OY.doku('ahsap','#5a3417','#a8693a',3),0,0,512,84,.7);x.fillStyle=OY.lin(x,0,0,0,84,['rgba(255,230,180,.35)','rgba(0,0,0,0)','rgba(0,0,0,.45)']);x.fillRect(0,0,512,84);x.fillStyle='rgba(0,0,0,.35)';for(let X=12;X<512;X+=64){x.fillRect(X,8,2,68)}}));
OY.css('hd-hedef',OY.tuval(300,68,x=>{x.fillStyle=OY.lin(x,0,0,300,0,['#1a7a3a','#2fae58','#7dff9e','#2fae58','#1a7a3a']);x.fillRect(0,0,300,68);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(150-23,0,46,68);x.fillStyle='#ffb400';x.fillRect(150-9,0,18,68);x.fillStyle=OY.lin(x,0,0,0,68,['rgba(255,255,255,.3)','rgba(0,0,0,0)','rgba(0,0,0,.3)']);x.fillRect(0,0,300,68)},1));
OY.css('hd-ok',OY.tuval(30,156,x=>{x.fillStyle='#d0281c';OY.yol(x,[15,0,27,14,20,34,15,26,10,34,3,14]);x.fill();x.fillStyle='#fff';OY.yol(x,[15,6,22,16,17,26,15,22]);x.fill();x.fillStyle=OY.lin(x,12,0,18,0,['#c98e52','#8a5a2a']);x.fillRect(12.5,20,5,112);x.fillStyle=OY.lin(x,4,0,26,0,['#e8ecf0','#8b95a1']);OY.yol(x,[15,156,28,130,15,136,2,130]);x.fill()}));
const mk=$('mk'),zone=$('zone');
function newZone(){w=Math.max(.07,.3-sc*.012);c=w/2+.03+Math.random()*(1-w-.06);zone.style.left=((c-w/2)*100)+'%';zone.style.width=(w*100)+'%'}
function hearts(){$('lv').innerHTML=OY.canHtml(Math.max(0,lives),3)}
function say(t,col){$('msg').textContent=t;$('msg').style.color=col||'#ffd23f';msgT=1}
function start(){sc=0;lives=3;p=0;dir=1;v=.8;state='play';$('big').textContent=0;hearts();newZone();say('');$('ov').classList.add('hid')}
function over(){state='over';overAt=performance.now()+500;if(sc>best){best=sc;try{localStorage.setItem('yh2-best',best)}catch(e){}}$('bs').textContent=best;
  $('ot').textContent='Oyun bitti';$('op').innerHTML='Skor <b>'+sc+'</b><br>Rekor <b>'+best+'</b>';$('go').textContent='Tekrar oyna';$('ov').classList.remove('hid')}
function hit(){if(state!=='play')return;const d=Math.abs(p-c);
  if(d<=w/2){const perfect=d<=w*.15;sc+=perfect?2:1;say(perfect?'Tam isabet! +2':'İsabet!',perfect?'#7dff9e':'#ffb400');v=Math.min(2.4,.8+sc*.04);newZone()}
  else{lives--;hearts();say('Iska!','#ff6a4a');try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}if(lives<=0)over()}
  $('big').textContent=sc}
function tick(ts){requestAnimationFrame(tick);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  if(state==='play'){p+=dir*v*dt;if(p>=1){p=1;dir=-1}else if(p<=0){p=0;dir=1}}
  mk.style.left=(p*100)+'%';if(msgT>0){msgT-=dt*1.2;if(msgT<=0)$('msg').textContent=''}}
$('wrap').addEventListener('pointerdown',e=>{if(e.target.closest('#ov'))return;e.preventDefault();hit()});
addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(state==='play')hit();else if(performance.now()>overAt)start()}});
$('go').onclick=()=>{if(performance.now()>overAt)start()};
hearts();requestAnimationFrame(tick);
