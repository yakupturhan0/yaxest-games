/* Yaxest Diyarı: bize özgü atmosfer. Bölgeye göre renk tonu, vinyet, süzülen yaprak/toz ve geceleri ateş böcekleri. window.YAtm */
(function(){
'use strict';
var cv,x,vg,gr,W=0,H=0,P=[],last=0,zone=-9,on=0,dpr=1;
var LB=1;function bg(z){var c=GR[z]||GR[0];return LB?'radial-gradient(ellipse at 50% 46%,rgba(255,244,205,.16),rgba(255,244,205,0) 60%),linear-gradient(118deg,rgba(255,230,150,.22) 0%,rgba(255,236,170,0) 30%,rgba(255,236,170,0) 70%,rgba(255,230,150,.10) 100%),linear-gradient('+c+','+c+')':c}
var GR={4:'rgba(255,170,60,.07)',0:'rgba(255,225,110,.12)',1:'rgba(30,150,80,.18)',2:'rgba(80,110,200,.18)'};
function $(i){return document.getElementById(i)}
function night(){try{return YX2.dbg.hourP()<8}catch(e){return false}}
function size(){if(!cv)return;dpr=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
function mk(){return{x:Math.random()*W,y:Math.random()*H,v:6+Math.random()*14,ph:Math.random()*6.28,s:2+Math.random()*3,r:Math.random()*6.28,k:Math.random()}}
function frame(ts){if(!on)return;requestAnimationFrame(frame);if(document.body.classList.contains('uc'))return;var d=window.__yd,G=d&&d.G;if(!G||!d.P||G.mode!=='world'){x.clearRect(0,0,W,H);gr.style.background='transparent';return}
  var dt=Math.min(.05,(ts-last)/1000||.016);last=ts;var z=d.Y.zoneAt(Math.floor(G.px/d.Y.TS),Math.floor(G.py/d.Y.TS));var nn=night()?0:1;if(z!==zone||nn!==LB){zone=z;LB=nn;gr.style.background=bg(z)}
  var nt=night(),t=ts/1000;x.clearRect(0,0,W,H);if(window.YD_LOWFX)return;
  if(!nt){for(var ci=0;ci<4;ci++){var cx0=((t*(9+ci*3)+ci*410)%(W+700))-350,cy0=H*(.18+.24*ci)+Math.sin(t*.13+ci)*40,cr=190+ci*45;var cg=x.createRadialGradient(cx0,cy0,0,cx0,cy0,cr);cg.addColorStop(0,'rgba(8,28,18,.20)');cg.addColorStop(.6,'rgba(8,28,18,.09)');cg.addColorStop(1,'rgba(8,28,18,0)');x.fillStyle=cg;x.save();x.translate(cx0,cy0);x.scale(1.7,1);x.translate(-cx0,-cy0);x.beginPath();x.arc(cx0,cy0,cr,0,6.2832);x.fill();x.restore()}}var NN=nt?Math.min(P.length,12):P.length;
  for(var i=0;i<NN;i++){var p=P[i];p.y+=(nt?-p.v*.35:p.v)*dt;p.x+=Math.sin(t*.7+p.ph)*18*dt+(nt?0:9*dt);
    if(p.y>H+10)p.y=-10;if(p.y<-10)p.y=H+10;if(p.x>W+10)p.x=-10;if(p.x<-10)p.x=W+10;
    if(nt){var a=.18+.42*Math.abs(Math.sin(t*1.6+p.ph)),rr2=p.s*2.2,g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,rr2);g.addColorStop(0,'rgba(255,244,150,'+a+')');g.addColorStop(.35,'rgba(255,240,130,'+(a*.5)+')');g.addColorStop(1,'rgba(255,240,130,0)');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,rr2,0,6.3);x.fill()}
    else{p.r+=dt*1.5;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=.55;x.fillStyle=z===1?(p.k>.5?'#7bd36a':'#e0b04a'):z===2?'#cfd6e8':z===4?'#ffd98a':'#f4e08a';x.beginPath();x.ellipse(0,0,p.s*1.5,p.s*.6,0,0,6.3);x.fill();x.restore()}}}
function init(){cv=$('atm');vg=$('vig');gr=$('grade');if(!cv)return;x=cv.getContext('2d');size();addEventListener('resize',size);for(var i=0;i<26;i++)P.push(mk());
  cv.style.display=vg.style.display=gr.style.display='block';on=1;requestAnimationFrame(frame)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.YAtm={};
})();
