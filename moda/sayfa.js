/* ---- görünüm: moda stüdyosu arka planı ve çizilmiş simgeler ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#1b1b1f','#26242a','#121214']);x.fillRect(0,0,W,H);for(let X=-60;X<W;X+=90){x.fillStyle=OY.lin(x,X,0,X+90,0,['rgba(0,0,0,.5)','rgba(255,255,255,.05)','rgba(0,0,0,.45)']);x.fillRect(X,0,90,H)}for(const[a,b]of[[.1,.3],[.5,.55],[.9,.75]]){x.fillStyle=OY.lin(x,0,0,0,H,['rgba(255,236,190,.22)','rgba(255,236,190,0)']);OY.yol(x,[W*a-10,0,W*a+10,0,W*b+W*.12,H,W*b-W*.12,H]);x.fill()}x.fillStyle='#ffb400';OY.yol(x,[0,H-6,W,H-40,W,H-30,0,H+4]);x.fill()},{yan:0});
const MI=(fn)=>OY.tuval(64,64,x=>{x.translate(32,32);x.lineCap=x.lineJoin='round';fn(x)},2);
const MIc=(ad,fn)=>OY.css(ad,MI(fn));
MIc('mi-zar',x=>{x.rotate(-.25);x.fillStyle='#fff';OY.rr(x,-18,-18,36,36,7);x.fill();x.fillStyle='#0a0a0a';for(const[a,b]of[[-9,-9],[9,9],[0,0],[9,-9],[-9,9]]){x.beginPath();x.arc(a,b,3.6,0,7);x.fill()}});
MIc('mi-sifir',x=>{x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.arc(0,2,16,-2.6,2.2);x.stroke();x.fillStyle='#fff';OY.yol(x,[-22,-16,-6,-16,-14,-2]);x.fill()});
MIc('mi-kupa',x=>{x.fillStyle='#ffb400';x.beginPath();x.moveTo(-16,-20);x.lineTo(16,-20);x.quadraticCurveTo(16,6,0,8);x.quadraticCurveTo(-16,6,-16,-20);x.fill();x.lineWidth=5;x.strokeStyle='#ffb400';x.beginPath();x.arc(-17,-10,7,1.6,4.7);x.stroke();x.beginPath();x.arc(17,-10,7,-1.6,1.6);x.stroke();x.fillRect(-3,6,6,10);x.fillRect(-12,16,24,6)});
MIc('mi-foto',x=>{x.fillStyle='#fff';OY.rr(x,-22,-12,44,30,5);x.fill();x.fillRect(-8,-18,16,8);x.fillStyle='#0a0a0a';x.beginPath();x.arc(0,3,10,0,7);x.fill();x.fillStyle='#ffb400';x.beginPath();x.arc(0,3,6,0,7);x.fill()});
MIc('mi-aski',x=>{x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(0,-14,6,3.4,1.2);x.lineTo(0,-4);x.lineTo(-24,14);x.lineTo(24,14);x.lineTo(0,-4);x.stroke()});
window.MODA_IKON={guzel:MI(x=>{x.fillStyle='#d0281c';OY.yol(x,[-7,-22,7,-14,7,2,-7,2]);x.fill();x.fillStyle='#d8d8d8';x.fillRect(-9,2,18,10);x.fillStyle='#9aa4ae';x.fillRect(-10,12,20,14)}),
 sac:MI(x=>{x.fillStyle='#e0b48a';x.beginPath();x.arc(0,0,12,0,7);x.fill();x.fillStyle='#5a3216';x.beginPath();x.arc(0,-4,16,3.3,6.1);x.quadraticCurveTo(22,14,16,24);x.lineTo(10,6);x.quadraticCurveTo(0,-6,-10,6);x.lineTo(-16,24);x.quadraticCurveTo(-22,14,-16,-6);x.fill()}),
 top:MI(x=>{x.fillStyle='#fff';OY.yol(x,[-8,-20,-24,-12,-20,0,-13,-4,-13,22,13,22,13,-4,20,0,24,-12,8,-20,0,-14]);x.fill()}),
 bottom:MI(x=>{x.fillStyle='#4f7cff';OY.yol(x,[-14,-22,14,-22,16,24,4,24,0,-4,-4,24,-16,24]);x.fill();x.fillStyle='#2f4fb0';x.fillRect(-14,-22,28,6)}),
 dress:MI(x=>{x.fillStyle='#ffb400';OY.yol(x,[-6,-24,6,-24,9,-8,22,24,-22,24,-9,-8]);x.fill();x.fillStyle='#0a0a0a';x.fillRect(-9,-9,18,3)}),
 shoes:MI(x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(-24,14);x.quadraticCurveTo(-20,-2,-8,0);x.quadraticCurveTo(6,4,18,-14);x.lineTo(22,-14);x.lineTo(22,6);x.lineTo(-22,18);x.fill();x.fillRect(16,-14,5,34)}),
 acc:MI(x=>{x.strokeStyle='#ffb400';x.lineWidth=5;x.beginPath();x.arc(0,6,14,0,7);x.stroke();x.fillStyle='#7ad0ff';OY.yol(x,[-8,-14,8,-14,12,-8,0,2,-12,-8]);x.fill()}),
 sahne:MI(x=>{x.fillStyle='#d0281c';OY.yol(x,[-24,-22,-6,-22,-16,24,-24,24]);x.fill();OY.yol(x,[24,-22,6,-22,16,24,24,24]);x.fill();x.fillStyle='#ffb400';OY.yol(x,[-4,-22,4,-22,12,24,-12,24]);x.globalAlpha=.6;x.fill()})};
for(const k in MODA_IKON)MODA_IKON[k]=MODA_IKON[k].toDataURL();
addEventListener('DOMContentLoaded',()=>['modal','banner','toast','pn','coins'].forEach(i=>OY.temizle(i==='coins'?document.querySelector('.cn'):document.getElementById(i))));
