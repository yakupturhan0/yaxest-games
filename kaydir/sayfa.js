const x=G.x;let cols,rows,cell,ox,oy,grid,px,py,goal,sx,sy,dir,moving,moves,minMoves,lvl,ax,ay,downP,flash;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function free(c,r){return c>=0&&r>=0&&c<cols&&r<rows&&!grid[r][c]}
function slide(c,r,d){while(free(c+d[0],r+d[1])){c+=d[0];r+=d[1];if(c===goal[0]&&r===goal[1])break}return [c,r]}
function solve(s){const q=[[s[0],s[1],0]],seen=new Set([s[0]+','+s[1]]);
 while(q.length){const [c,r,n]=q.shift();if(c===goal[0]&&r===goal[1])return n;for(const d of DIRS){const [a,b]=slide(c,r,d),k=a+','+b;if(!seen.has(k)){seen.add(k);q.push([a,b,n+1])}}}return -1}
function gen(){cols=5+Math.min(3,Math.floor(lvl/4));rows=cols+3;
 const lo=Math.min(3+Math.floor(lvl/2),12),hi=Math.min(lo+4,16);
 for(let t=0;t<400;t++){grid=[];for(let r=0;r<rows;r++){grid.push([]);for(let c=0;c<cols;c++)grid[r].push(Math.random()<.2+Math.min(.1,lvl*.01)?1:0)}
  const pick=()=>{for(let k=0;k<50;k++){const c=G.ri(0,cols-1),r=G.ri(0,rows-1);if(!grid[r][c])return [c,r]}return null};
  const s=pick(),g=pick();if(!s||!g||(s[0]===g[0]&&s[1]===g[1]))continue;goal=g;const m=solve(s);if(m>=lo&&m<=hi){sx=s[0];sy=s[1];minMoves=m;return}}
 grid=[];for(let r=0;r<rows;r++){grid.push(new Array(cols).fill(0))}sx=0;sy=0;goal=[cols-1,0];minMoves=1}
function layout(){cell=Math.min(G.W*.94/cols,G.H*.66/rows);ox=(G.W-cell*cols)/2;oy=G.H*.2}
function load(){gen();layout();px=sx;py=sy;ax=px;ay=py;moving=false;moves=0;flash=0}
function go(d){if(moving)return;const [c,r]=slide(px,py,d);if(c===px&&r===py)return;dir=d;px=c;py=r;moving=true;moves++;G.sfx('tap')}
/* ---- görünüm: kutup gecesi, buz pisti ve penguen ---- */
OY.sahne((x,W,H)=>{x.fillStyle=OY.lin(x,0,0,0,H,['#04101f','#0c2c48','#1c5a78','#7fb9cc']);x.fillRect(0,0,W,H);OY.yildizlar(x,W,H*.5,160,6);
 for(let k=0;k<3;k++)for(let X=-20;X<W+20;X+=5){const y=H*(.14+k*.07)+Math.sin(X*.006+k*1.7)*H*.07+Math.sin(X*.017+k)*H*.02,h=H*(.16+.1*Math.sin(X*.011+k*2));x.fillStyle=OY.lin(x,0,y-h,0,y,['rgba(80,255,190,0)','rgba(80,240,180,.13)','rgba(120,220,255,.02)']);x.fillRect(X,y-h,6,h)}
 OY.dag(x,W,H,H*.7,H*.42,'#2d6682','#dff2fa',4);OY.dag(x,W,H,H*.82,H*.3,'#4b87a3','#f2fbff',9);OY.tepe(x,W,H,H*.95,H*.2,5,'#d6ecf4',2);
 const r=OY.rng(5);for(let i=0;i<14;i++){const X=r()*W,Y=H*(.8+r()*.18),s=20+r()*34;x.fillStyle='#1d4a52';for(let k=0;k<4;k++)OY.yol(x,[X,Y-s*2+k*s*.34,X-s*(.22+k*.13),Y-s*1.25+k*s*.42,X+s*(.22+k*.13),Y-s*1.25+k*s*.42]),x.fill();x.fillStyle='rgba(255,255,255,.7)';for(let k=0;k<4;k++)OY.yol(x,[X,Y-s*2+k*s*.34,X-s*(.12+k*.06),Y-s*1.65+k*s*.4,X+s*.02,Y-s*1.6+k*s*.4]),x.fill()}},{yan:0});
const KD={};
function hazirla(){KD.cell=cell;KD.g=grid;const r=OY.rng(lvl*7+3),tas=OY.doku('tas','#5a6f86','#a9bccc'),buz=OY.doku('buz','#8fcbe8','#e4f6ff');
 KD.tahta=OY.tuval(cell*cols+24,cell*rows+30,(x)=>{x.fillStyle='#2f7090';OY.rr(x,0,6,cell*cols+24,cell*rows+24,16);x.fill();x.fillStyle='#f4fbff';OY.rr(x,0,0,cell*cols+24,cell*rows+24,16);x.fill();x.save();OY.rr(x,12,12,cell*cols,cell*rows,8);x.clip();OY.dose(x,buz,12,12,cell*cols,cell*rows,.7);
  for(let a=0;a<rows;a++)for(let b=0;b<cols;b++)if((a+b)&1){x.fillStyle='rgba(20,90,140,.14)';x.fillRect(12+b*cell,12+a*cell,cell,cell)}
  x.lineCap='round';for(let i=0;i<26;i++){const X=12+r()*cell*cols,Y=12+r()*cell*rows,l=10+r()*30,a=r()*6;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=.8;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.5+4,Y+Math.sin(a)*l*.5,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}
  x.fillStyle=OY.lin(x,0,12,cell*cols,cell*rows,['rgba(255,255,255,.35)','rgba(255,255,255,0)','rgba(255,255,255,.2)']);x.fillRect(12,12,cell*cols,cell*rows);
  x.fillStyle='rgba(10,60,100,.35)';x.fillRect(12,12,cell*cols,5);x.restore();
  for(let a=0;a<rows;a++)for(let b=0;b<cols;b++)if(grid[a][b]){const X=12+b*cell,Y=12+a*cell,c=cell;x.fillStyle='rgba(10,50,90,.35)';x.beginPath();x.ellipse(X+c*.54,Y+c*.84,c*.46,c*.15,0,0,7);x.fill();
   x.save();const P=[],n=9,q=r()*6;for(let k=0;k<n;k++){const an=k/n*6.283+q,R=c*(.4+r()*.09);P.push(X+c/2+Math.cos(an)*R,Y+c*.54+Math.sin(an)*R*.86)}OY.yol(x,P);OY.dolDoku(x,tas,X,Y,c,c,.35);OY.yol(x,P);x.fillStyle=OY.lin(x,X,Y,X+c*.5,Y+c,['rgba(255,255,255,.25)','rgba(0,0,0,.05)','rgba(8,24,50,.6)']);x.fill();
   x.fillStyle='#b9d6e6';x.beginPath();x.ellipse(X+c*.5,Y+c*.31,c*.37,c*.22,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(X+c*.48,Y+c*.27,c*.35,c*.2,0,0,7);x.ellipse(X+c*.26,Y+c*.4,c*.11,c*.1,0,0,7);x.ellipse(X+c*.66,Y+c*.42,c*.13,c*.11,0,0,7);x.fill();x.restore()}});
 KD.pen=[0,1].map(k=>OY.tuval(cell,cell,(x,w)=>{x.translate(w/2,w/2);x.scale(w/60,w/60);
  x.fillStyle='rgba(10,50,90,.3)';x.beginPath();x.ellipse(0,21,17,5,0,0,7);x.fill();
  x.fillStyle='#ff9d1f';x.beginPath();x.ellipse(-8,20,7,3.5,0,0,7);x.ellipse(8,20,7,3.5,0,0,7);x.fill();
  x.fillStyle=OY.lin(x,-18,-20,18,20,['#3c4b63','#151c2b']);x.beginPath();x.ellipse(0,0,18,22,0,0,7);x.fill();
  x.save();x.rotate(k?.5:.12);x.beginPath();x.ellipse(-19,2,5,12,.35,0,7);x.fill();x.restore();x.save();x.rotate(k?-.5:-.12);x.beginPath();x.ellipse(19,2,5,12,-.35,0,7);x.fill();x.restore();
  x.fillStyle=OY.lin(x,0,-8,0,20,['#fff','#dfe8f0']);x.beginPath();x.ellipse(0,7,12.5,14,0,0,7);x.ellipse(-5,-8,7,8,0,0,7);x.ellipse(5,-8,7,8,0,0,7);x.fill();
  x.fillStyle='#10151f';x.beginPath();x.arc(-5,-9,2.6,0,7);x.arc(5,-9,2.6,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-4.2,-9.8,.9,0,7);x.arc(5.8,-9.8,.9,0,7);x.fill();
  x.fillStyle='#ffb400';OY.yol(x,[-4.5,-4,4.5,-4,0,2]);x.fill();x.fillStyle='#e02b20';OY.rr(x,-13,3,26,5,2.5);x.fill();OY.rr(x,5,5,5,11,2);x.fill()}));
 KD.yil=OY.yildiz(cell*.36);KD.sis=OY.isik(Math.round(cell*.7),'#ffd45a',.8)}
G.run({key:'kaydir',resize(){if(grid)layout()},
 init(){lvl=0;load()},
 down(a,b){downP=[a,b]},
 up(a,b){if(!downP)return;const dx=a-downP[0],dy=b-downP[1];downP=null;if(Math.hypot(dx,dy)<24){if(b>G.H*.92){load()}return}go(Math.abs(dx)>Math.abs(dy)?(dx>0?DIRS[0]:DIRS[1]):(dy>0?DIRS[2]:DIRS[3]))},
 key_(e,d){if(!d)return;const m={ArrowRight:0,ArrowLeft:1,ArrowDown:2,ArrowUp:3,d:0,a:1,s:2,w:3}[e.key];if(m!=null){go(DIRS[m]);return true}if(e.key==='r'){load();return true}},
 update(dt){flash=Math.max(0,flash-dt*3);
  if(moving){const dxx=px-ax,dyy=py-ay,dd=Math.hypot(dxx,dyy),st=16*dt;if(dd<=st){ax=px;ay=py;moving=false;
    if(px===goal[0]&&py===goal[1]){lvl++;G.setScore(lvl);G.bump();const st=moves<=minMoves?'⭐⭐⭐':moves<=minMoves+2?'⭐⭐':'⭐';
     G.pause('Seviye tamam!',st+'<br>Hamle <b>'+moves+'</b> · En az <b>'+minMoves+'</b>','Sonraki seviye',()=>{load()})}else G.sfx('pop')}
   else{ax+=dxx/dd*st;ay+=dyy/dd*st}}},
 draw(){const t=OY.dt();if(!grid)return;if(KD.g!==grid||KD.cell!==cell)hazirla();
  x.drawImage(KD.tahta,ox-12,oy-12,KD.tahta.W,KD.tahta.H);
  const gx=ox+goal[0]*cell+cell/2,gy=oy+goal[1]*cell+cell/2,z=performance.now()/1000;x.drawImage(KD.sis,gx-cell*.7,gy-cell*.7,cell*1.4,cell*1.4);OY.koy(x,KD.yil,gx,gy+Math.sin(z*3)*2,Math.sin(z*1.6)*.18);
  const X=ox+ax*cell+cell/2,Y=oy+ay*cell+cell/2;if(moving&&dir)OY.sac(X-dir[0]*cell*.3,Y-dir[1]*cell*.3+cell*.3,2,{renk:['#fff','#d8f1ff'],hiz:60,yer:120,omur:.4,boy:3});OY.parca(x,t);
  OY.koy(x,KD.pen[moving?1:0],X,Y,moving&&dir?dir[0]*.35:0,1,moving&&dir&&dir[1]?1.06:1);
  G.text('Hamle '+moves+' · En az '+minMoves,G.W/2,G.H*.895+10,18,'#0c2c48');
  G.text('↺ yeniden (dokun)',G.W/2,G.H*.945+8,15,'#0c2c48')}
});
