/* ---- Moda dokuları: kumaş, ten hacmi, saç telleri, sahne ışığı (bir kez üretilir, önbellekte) ---- */
(function(){var Y=window.YM,T=(w,h,f,k)=>OY.tuval(w,h,f,k||1),PC={};
function rr(n){return OY.rng(n)}
const TILE={
 kot:T(48,48,x=>{for(let i=-48;i<96;i+=4){x.strokeStyle=i%8?'rgba(10,20,50,.38)':'rgba(255,255,255,.22)';x.lineWidth=1.8;x.beginPath();x.moveTo(i,0);x.lineTo(i+48,48);x.stroke()}const r=rr(4);for(let i=0;i<90;i++){x.fillStyle='rgba(255,255,255,'+r()*.22+')';x.fillRect(r()*48,r()*48,1.5,1)}}),
 orgu:T(24,24,x=>{x.scale(1.5,1.5);for(const[a,c]of[[0,'rgba(0,0,0,.34)'],[8,'rgba(0,0,0,.34)']]){x.strokeStyle='rgba(255,255,255,.32)';x.lineWidth=2.2;x.beginPath();x.moveTo(a+1,1);x.lineTo(a+4,7);x.moveTo(a+7,1);x.lineTo(a+4,7);x.stroke();x.strokeStyle=c;x.beginPath();x.moveTo(a+1,9);x.lineTo(a+4,15);x.moveTo(a+7,9);x.lineTo(a+4,15);x.stroke()}x.fillStyle='rgba(0,0,0,.12)';x.fillRect(7,0,2,16);x.fillRect(15,0,1,16)}),
 deri:T(64,64,x=>{const r=rr(9);for(let i=0;i<500;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.12)':'rgba(255,255,255,.08)';x.beginPath();x.arc(r()*64,r()*64,.6+r()*1.4,0,7);x.fill()}}),
 pamuk:T(8,8,x=>{x.fillStyle='rgba(0,0,0,.07)';x.fillRect(0,0,8,1);x.fillRect(0,4,8,1);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(2,0,1,8);x.fillRect(6,0,1,8)}),
 yun:T(64,64,x=>{const r=rr(5);for(let i=0;i<700;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.1)';x.fillRect(r()*64,r()*64,1+r()*2,1)}}),
 tul:T(10,9,x=>{x.fillStyle='rgba(255,255,255,.3)';for(const[a,b]of[[2,2],[7,6.5]]){x.beginPath();x.arc(a,b,1.3,0,7);x.fill()}x.fillStyle='rgba(0,0,0,.1)';x.fillRect(0,4,10,1)}),
 saten:null,metal:null,
 hasir:T(16,16,x=>{x.fillStyle='rgba(120,70,10,.3)';for(let j=0;j<2;j++)for(let i=0;i<2;i++){if((i+j)%2){x.fillRect(i*8,j*8+1,8,2);x.fillRect(i*8,j*8+5,8,2)}else{x.fillRect(i*8+1,j*8,2,8);x.fillRect(i*8+5,j*8,2,8)}}})};
/* büyük kaplamalar: kıvrım gölgeleri, parlama, ışık */
const KIV=T(600,900,x=>{const r=rr(12);for(let i=0;i<70;i++){const a=120+r()*360,w=4+r()*10,y0=r()*700,h=60+r()*200,g=x.createLinearGradient(a-w,0,a+w,0);g.addColorStop(0,'rgba(30,10,20,0)');g.addColorStop(.5,'rgba(30,10,20,'+(.1+r()*.12)+')');g.addColorStop(1,'rgba(30,10,20,0)');x.fillStyle=g;x.beginPath();x.moveTo(a-w,y0);x.quadraticCurveTo(a+r()*16-8,y0+h/2,a-w*.3,y0+h);x.lineTo(a+w*.3,y0+h);x.quadraticCurveTo(a+r()*16-8,y0+h/2,a+w,y0);x.fill()}});
const PAR=T(600,900,x=>{x.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=150+i*24,g=x.createLinearGradient(a,0,a+16,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,'+(i%3?.16:.34)+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.save();x.translate(a,0);x.transform(1,0,-.18,1,0,0);x.fillRect(0,0,16,900);x.restore()}});
const SAT=T(600,900,x=>{for(let y=200;y<900;y+=46){const g=x.createLinearGradient(0,y,0,y+40);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,y);for(let a=0;a<=600;a+=30)x.lineTo(a,y+Math.sin(a*.03+y)*14);x.lineTo(600,y+40);x.lineTo(0,y+40);x.fill()}});
const ISIK=T(600,900,x=>{const g=x.createLinearGradient(150,0,450,0);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(30,15,25,.12)');g.addColorStop(1,'rgba(30,15,25,.3)');x.fillStyle=g;x.fillRect(0,0,600,900)});
const DIK=T(4,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(30,15,25,.24)');x.fillStyle=g;x.fillRect(0,0,4,256)});
/* ten hacmi: gövde ve bacaklar için silindir gölgesi */
const TEN=T(600,900,x=>{const d=x.createImageData(600,900),D=d.data;for(let y=240;y<810;y++){const legs=y>=458,lo=legs&&y<640?(640-y):0,cs=legs?[279.5-lo*.02,320.5+lo*.02]:[300],hwv=legs?20.5+lo*.035:Y.hw(y)+2;for(let X=150;X<450;X++){let best=9;for(const c of cs){const u=(X-c)/hwv;if(Math.abs(u)<Math.abs(best))best=u}if(Math.abs(best)>1.2)continue;const u=best,dk=Math.max(0,Math.abs(u)-.38)*.9+Math.max(0,u)*.14,lt=Math.exp(-Math.pow((u+.38)/.16,2))*.4,i=(y*600+X)*4;if(lt>dk){D[i]=D[i+1]=D[i+2]=255;D[i+3]=lt*255}else{D[i]=95;D[i+1]=40;D[i+2]=30;D[i+3]=dk*255}}}x.putImageData(d,0,0)});
const YUZ=T(600,900,x=>{const d=x.createImageData(600,900),D=d.data;for(let y=60;y<240;y++)for(let X=230;X<370;X++){const u=(X-300)/60,v=(y-148)/82,r=Math.hypot(u,v);let dk=Math.max(0,r-.58)*.8+Math.max(0,v-.55)*.25,lt=Math.exp(-(Math.pow((u+.3)/.3,2)+Math.pow((v+.3)/.35,2)))*.12+Math.exp(-(Math.pow((u+.3)/.2,2)+Math.pow((v-.2)/.1,2)))*.08+Math.exp(-(Math.pow(u/.05,2)+Math.pow((v-.1)/.25,2)))*.12;dk+=Math.exp(-(Math.pow((u-.09)/.05,2)+Math.pow((v-.3)/.12,2)))*.2;const i=(y*600+X)*4;const n=lt-dk;if(n>0){D[i]=D[i+1]=D[i+2]=255;D[i+3]=Math.min(1,n)*255}else{D[i]=95;D[i+1]=40;D[i+2]=30;D[i+3]=Math.min(.6,-n)*255}}x.putImageData(d,0,0)});
/* saç: teller ve parlama halkası */
const SAC=T(600,900,x=>{const r=rr(21);x.lineCap='round';for(let i=0;i<520;i++){const a=-1.5+r()*3,L=120+r()*380,x0=300+Math.sin(a)*20,y0=60+r()*30,cx=300+Math.sin(a)*110,cy=y0+L*.35,ex=300+Math.sin(a)*(70+r()*80),ey=y0+L;x.strokeStyle=r()<.55?'rgba(0,0,0,'+(.08+r()*.12)+')':'rgba(255,255,255,'+(.03+r()*.05)+')';x.lineWidth=.8+r()*1.2;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(cx,cy,ex,ey);x.stroke()}
 for(let k=0;k<6;k++){x.strokeStyle='rgba(255,255,255,'+(.03+k*.022)+')';x.lineWidth=16-k*2.4;x.beginPath();x.ellipse(300,128,76,64,0,3.6,5.9);x.stroke()}});
const SPOT=T(600,900,x=>{for(const[a,b]of[[120,250],[480,350],[300,300]]){const g=x.createLinearGradient(0,0,0,860);g.addColorStop(0,'rgba(255,236,200,.3)');g.addColorStop(1,'rgba(255,236,200,0)');x.fillStyle=g;x.beginPath();x.moveTo(a-12,0);x.lineTo(a+12,0);x.lineTo(b+130,860);x.lineTo(b-130,860);x.fill()}const h=x.createRadialGradient(300,840,10,300,840,230);h.addColorStop(0,'rgba(255,240,210,.5)');h.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=h;x.save();x.translate(300,840);x.scale(1,.2);x.translate(-300,-840);x.fillRect(0,600,600,480);x.restore()});
const GOL=T(340,60,x=>{const g=x.createRadialGradient(170,30,4,170,30,170);g.addColorStop(0,'rgba(15,5,10,.55)');g.addColorStop(.5,'rgba(15,5,10,.25)');g.addColorStop(1,'rgba(15,5,10,0)');x.fillStyle=g;x.save();x.scale(1,60/340);x.fillRect(0,0,340,340);x.restore()});
function pat(c,k,cv){return PC[k]||(PC[k]=cv&&c.createPattern(cv,k.length<7&&TILE[k]?'repeat':'no-repeat'))}
Y.isikP=c=>pat(c,'ISIK__',ISIK);Y.dikey=()=>DIK;
Y.doku=function(c,path,m,col){const t=TILE[m];if(t){c.fillStyle=pat(c,m,t);c.fill(path)}
 if(m!=='metal'&&m!=='hasir'){c.fillStyle=pat(c,'KIV___',KIV);c.fill(path)}
 if(m==='saten'||m==='tul'){c.fillStyle=pat(c,'SAT___',SAT);c.fill(path)}
 if(m==='deri'||m==='metal'||m==='saten'){c.fillStyle=pat(c,'PAR___',PAR);c.fill(path)}
 if(m==='kot'){c.save();c.clip(path);c.setLineDash([6,4]);c.lineWidth=13;c.strokeStyle='#e0a040';c.stroke(path);c.setLineDash([]);c.lineWidth=9;c.strokeStyle=col;c.stroke(path);c.strokeStyle=pat(c,m,t);c.stroke(path);c.restore()}};
Y.dokuP=(c,m)=>TILE[m]?pat(c,m,TILE[m]):null;
Y.ten=function(c,path){c.fillStyle=pat(c,'TEN___',TEN);c.fill(path)};
Y.yuz=function(c,path){c.fillStyle=pat(c,'YUZ___',YUZ);c.fill(path)};
Y.sacP=c=>pat(c,'SAC___',SAC);
Y.spot=()=>SPOT;Y.golge=()=>GOL;
Y.yansit=function(c){if(!c.getTransform)return;const m=c.getTransform(),sx=m.a*170+m.e,sy=m.d*560+m.f,sw=m.a*260,sh=m.d*276;if(sw<40)return;c.save();c.beginPath();c.ellipse(300,858,200,44,0,0,7);c.clip();c.globalAlpha=.2;c.translate(0,836);c.scale(1,-.48);c.translate(0,-836);c.drawImage(c.canvas,sx,sy,sw,sh,170,560,260,276);c.restore()};
/* malzemeler: parça kimliği -> doku */
const MAT={kot:'kot',sort:'kot',tulum:'kot',kazak:'orgu',hirka:'orgu',bere:'orgu',ceket:'deri',bot:'deri',cizme:'deri',topuklu:'deri',babet:'deri',canta:'deri',kalpc:'deri',balo:'saten',kokteyl:'saten',maxi:'saten',bluz:'saten',fular:'saten',pelerin:'saten',fiyonk:'saten',tutu:'tul',bale:'tul',peri:'tul',melek:'tul',kelebek:'tul',palto:'yun',hasir:'hasir',sepet:'hasir',taci:'metal',halka:'metal',inci:'metal',incik:'metal',gerdan:'metal',yildizg:'metal',yildizk:'metal',kalpk:'metal',kalpkup:'metal',damla:'metal',degnek:'metal',yuvarlak:'metal',kalp:'metal',gunes:'metal',yildiz:'metal',kedi:'metal',paten:'deri',spor:'pamuk',sandalet:'deri'};
for(const s in Y.CAT)Y.CAT[s].forEach(it=>{const d=it.draw;if(!d)return;const m=MAT[it.id]||'pamuk';it.draw=function(){const o=Y._mat;Y._mat=m;try{return d.apply(this,arguments)}finally{Y._mat=o}}});
/* gerçekçi sahneler: her biri ilk kullanımda bir kez boyanır ve önbellekte tutulur (kare başı gradyan/blur yok) */
const LG=(x,x0,y0,x1,y1,s)=>{const g=x.createLinearGradient(x0,y0,x1,y1);s.forEach(a=>g.addColorStop(a[0],a[1]));return g};
const RG=(x,a,b,r0,r,s)=>{const g=x.createRadialGradient(a,b,r0,a,b,r);s.forEach(q=>g.addColorStop(q[0],q[1]));return g};
const BL=(x,px,f)=>{x.save();x.filter='blur('+px+'px)';f();x.restore()};
const BENEK=(x,a,b,w,h,n,cs,s0,s1,sd)=>{const r=rr(sd||1);for(let i=0;i<n;i++){x.fillStyle=cs[i%cs.length];x.globalAlpha=.25+r()*.6;const s=s0+r()*(s1-s0);x.fillRect(a+r()*w,b+r()*h,s,s*.7)}x.globalAlpha=1};
const ISILTI=(x,a,b,r,col,al)=>{x.fillStyle=RG(x,a,b,0,r,[[0,col.replace('A',al)],[.35,col.replace('A',al*.4)],[1,col.replace('A',0)]]);x.fillRect(a-r,b-r,2*r,2*r)};
/* perspektif zemin: kaçış noktası (300,vy), y0'dan aşağı; f(x,i,quad) her şerit için */
const ZEMIN=(x,y0,vy,n,f)=>{for(let i=-n;i<n;i++){const u0=i/n,u1=(i+1)/n,k=(900-vy)/(y0-vy);const q=[300+u0*300*.9,y0,300+u1*300*.9,y0,300+u1*300*.9*k,900,300+u0*300*.9*k,900];f(x,i,q)}};
const KAT=(x,y0,vy,m,f)=>{for(let j=0;j<m;j++){const t0=j/m,t1=(j+1)/m,e=t=>y0+(900-y0)*Math.pow(t,1.8);f(x,j,e(t0),e(t1))}};
const tuval=f=>T(600,900,f,1.5);
const SAH=[
 /* 0 Stüdyo: fotoğraf stüdyosu, kâğıt fon, softbox, beton */
 {spot:1,yans:1,ton:'rgba(255,236,210,.08)',f:x=>{x.fillStyle='#3b3a3e';x.fillRect(0,0,600,900);
  x.fillStyle=LG(x,0,0,0,900,[[0,'#8d8a86'],[.55,'#b8b3ab'],[.78,'#c9c3b8'],[1,'#9a948b']]);x.fillRect(70,0,460,900);
  x.fillStyle=RG(x,300,520,40,420,[[0,'rgba(255,248,235,.55)'],[1,'rgba(255,248,235,0)']]);x.fillRect(0,0,600,900);
  x.fillStyle=LG(x,70,0,130,0,[[0,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']]);x.fillRect(70,0,60,900);x.fillStyle=LG(x,470,0,530,0,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']]);x.fillRect(470,0,60,900);
  x.fillStyle=LG(x,0,0,70,0,[[0,'#232226'],[1,'#3a393e']]);x.fillRect(0,0,70,900);x.fillStyle=LG(x,530,0,600,0,[[0,'#3a393e'],[1,'#232226']]);x.fillRect(530,0,70,900);
  BENEK(x,0,0,70,900,900,['#000','#555'],1,2,3);BENEK(x,530,0,70,900,900,['#000','#555'],1,2,4);
  for(const[a,s]of[[38,1],[562,-1]]){x.fillStyle='#1a1a1c';x.fillRect(a-2,180,4,620);x.save();x.translate(a-s*14,150);x.rotate(.5*s);x.fillStyle='#141416';x.fillRect(-34,-46,68,70);x.fillStyle='#e8e2d6';x.fillRect(-28,20,56,5);x.restore();ISILTI(x,a+s*18,190,120,'rgba(255,250,235,A)',.3);x.fillStyle='#1a1a1c';x.beginPath();x.moveTo(a,800);x.lineTo(a-30,850);x.lineTo(a-26,852);x.lineTo(a,808);x.lineTo(a+26,852);x.lineTo(a+30,850);x.fill()}
  BENEK(x,70,600,460,300,700,['#7a756c','#d8d2c6'],1,2.5,5)}},
 /* 1 Podyum: koşu yolu, seyirci, flaşlar */
 {spot:1,yans:1,ton:'rgba(210,220,255,.08)',f:x=>{x.fillStyle=LG(x,0,0,0,900,[[0,'#07070b'],[.6,'#15141c'],[1,'#0b0b10']]);x.fillRect(0,0,600,900);
  BL(x,3,()=>{for(let r=0;r<4;r++)for(let i=0;i<22;i++){const a=i*28+(r%2)*14,b=470+r*34;x.fillStyle=['#1b1b22','#22222a','#16161c'][i%3];x.beginPath();x.arc(a,b,11+r*1.5,0,7);x.fill();x.fillRect(a-14-r,b+8,28+r*2,40)}});
  const r=rr(8);for(let i=0;i<16;i++){const a=r()*600,b=440+r()*150;ISILTI(x,a,b,30+r()*40,'rgba(235,240,255,A)',.6+r()*.3);x.fillStyle='#fff';x.fillRect(a-1.5,b-1,3,2)}
  x.fillStyle=LG(x,0,560,0,900,[[0,'#2a2a30'],[1,'#0d0d10']]);x.beginPath();x.moveTo(268,560);x.lineTo(332,560);x.lineTo(560,900);x.lineTo(40,900);x.fill();
  x.fillStyle=LG(x,0,560,0,900,[[0,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.1)']]);x.beginPath();x.moveTo(296,560);x.lineTo(304,560);x.lineTo(380,900);x.lineTo(220,900);x.fill();
  for(let j=0;j<14;j++){const t=Math.pow(j/14,1.6),y=560+t*340,w=32+t*260;for(const s of[-1,1]){ISILTI(x,300+s*w,y,6+t*18,'rgba(255,190,90,A)',.8);x.fillStyle='#ffe2a8';x.fillRect(300+s*w-1,y-1,2+t*3,2+t*2)}}
  for(const[a,b]of[[150,.12],[300,.16],[450,.12]]){x.fillStyle=LG(x,0,0,0,860,[[0,'rgba(220,225,255,'+b+')'],[1,'rgba(220,225,255,0)']]);x.beginPath();x.moveTo(a-8,0);x.lineTo(a+8,0);x.lineTo(300+(a-300)*.2+90,860);x.lineTo(300+(a-300)*.2-90,860);x.fill()}}},
 /* 2 Balo Salonu: mermer zemin, kemerli pencereler, sütunlar, avize */
 {spot:1,yans:1,ton:'rgba(255,220,160,.1)',f:x=>{x.fillStyle=LG(x,0,0,0,620,[[0,'#3a2a1a'],[1,'#6a5030']]);x.fillRect(0,0,600,620);
  for(let i=0;i<4;i++){const a=60+i*160;x.fillStyle=LG(x,0,140,0,560,[[0,'#1c2a4a'],[1,'#3a5a8a']]);x.beginPath();x.moveTo(a,560);x.lineTo(a,230);x.quadraticCurveTo(a+40,150,a+80,230);x.lineTo(a+80,560);x.fill();x.fillStyle='rgba(200,220,255,.25)';x.fillRect(a+38,180,4,380);x.fillRect(a,380,80,3);x.fillStyle='rgba(255,255,255,.08)';x.beginPath();x.moveTo(a,560);x.lineTo(a+30,240);x.lineTo(a+50,240);x.lineTo(a+20,560);x.fill()}
  for(let i=0;i<5;i++){const a=20+i*160-20;x.fillStyle=LG(x,a,0,a+36,0,[[0,'#8a6a2a'],[.4,'#f0d890'],[1,'#7a5a20']]);x.fillRect(a,80,36,540);x.fillStyle='#c8a050';x.fillRect(a-6,70,48,14);x.fillRect(a-6,606,48,14)}
  x.fillStyle=LG(x,0,0,0,80,[[0,'#2a1c10'],[1,'#5a4020']]);x.fillRect(0,0,600,80);
  ISILTI(x,300,110,230,'rgba(255,225,150,A)',.55);for(let i=0;i<30;i++){const a=230+(i%10)*15,b=90+Math.floor(i/10)*22;x.fillStyle='#fff6d0';x.beginPath();x.arc(a,b+Math.abs(5-i%10)*3,2.2,0,7);x.fill()}
  x.fillStyle=LG(x,0,620,0,900,[[0,'#d8d0c4'],[1,'#f4efe6']]);x.fillRect(0,620,600,280);
  KAT(x,620,380,10,(x,j,y0,y1)=>{ZEMIN(x,y0,380,9,(x,i,q)=>{if((i+j)%2){x.fillStyle='rgba(40,30,25,.55)';const k0=(y0-380)/(620-380),k1=(y1-380)/(620-380);x.beginPath();x.moveTo(300+(q[0]-300)*k0,y0);x.lineTo(300+(q[2]-300)*k0,y0);x.lineTo(300+(q[2]-300)*k1,y1);x.lineTo(300+(q[0]-300)*k1,y1);x.fill()}})});
  const r=rr(6);x.strokeStyle='rgba(120,110,100,.35)';x.lineWidth=1;for(let i=0;i<40;i++){x.beginPath();let a=r()*600,b=640+r()*260;x.moveTo(a,b);for(let k=0;k<5;k++){a+=r()*30-10;b+=r()*14-7;x.lineTo(a,b)}x.stroke()}
  x.fillStyle=RG(x,300,700,10,320,[[0,'rgba(255,230,170,.35)'],[1,'rgba(255,230,170,0)']]);x.fillRect(0,600,600,300)}},
 /* 3 Plaj */
 {yans:1,ton:'rgba(255,230,190,.1)',f:x=>{x.fillStyle=LG(x,0,0,0,560,[[0,'#3f86c8'],[.6,'#8cc4e8'],[1,'#e8eef0']]);x.fillRect(0,0,600,560);
  ISILTI(x,470,170,260,'rgba(255,248,220,A)',.7);x.fillStyle='#fffbe8';x.beginPath();x.arc(470,170,24,0,7);x.fill();
  BL(x,6,()=>{x.fillStyle='rgba(255,255,255,.75)';for(const[a,b,w]of[[90,120,90],[220,80,60],[380,260,110],[100,300,140]]){x.beginPath();x.ellipse(a,b,w,w*.28,0,0,7);x.ellipse(a+w*.4,b-w*.12,w*.5,w*.25,0,0,7);x.fill()}});
  BL(x,2,()=>{x.fillStyle='#7a8a90';x.beginPath();x.moveTo(0,540);x.quadraticCurveTo(80,500,170,520);x.quadraticCurveTo(220,530,260,548);x.lineTo(0,560);x.fill()});
  x.fillStyle=LG(x,0,545,0,700,[[0,'#2a7aa0'],[.5,'#3aa0b8'],[1,'#7fd0d0']]);x.fillRect(0,545,600,160);
  const r=rr(3);for(let i=0;i<260;i++){const b=550+Math.pow(r(),1.5)*150,w=6+(b-550)*.4;x.fillStyle=r()<.6?'rgba(255,255,255,'+(.2+r()*.4)+')':'rgba(0,40,70,.25)';x.fillRect(r()*600,b,w,1+(b-550)*.012)}
  x.fillStyle='rgba(255,250,230,.35)';for(let i=0;i<60;i++){const b=550+r()*140;x.fillRect(440+r()*60-(b-550)*.3,b,10+r()*20,1.5)}
  x.fillStyle=LG(x,0,690,0,760,[[0,'rgba(255,255,255,.85)'],[1,'rgba(255,255,255,0)']]);x.beginPath();x.moveTo(0,700);for(let a=0;a<=600;a+=30)x.lineTo(a,700+Math.sin(a*.05)*6);x.lineTo(600,740);x.lineTo(0,740);x.fill();
  x.fillStyle=LG(x,0,700,0,900,[[0,'#b8a888'],[.25,'#d8c6a0'],[1,'#e8d8b4']]);x.beginPath();x.moveTo(0,712);for(let a=0;a<=600;a+=30)x.lineTo(a,712+Math.sin(a*.05)*6);x.lineTo(600,900);x.lineTo(0,900);x.fill();
  x.fillStyle='rgba(120,150,170,.25)';x.fillRect(0,712,600,40);BENEK(x,0,720,600,180,2600,['#a8946c','#fff4dc','#8a7650'],1,2.6,7)}},
 /* 4 Çiçek Bahçesi: park, çimen, çit, çiçek tarhı */
 {ton:'rgba(255,245,210,.08)',f:x=>{x.fillStyle=LG(x,0,0,0,520,[[0,'#5a9ad8'],[1,'#d8ecf4']]);x.fillRect(0,0,600,520);ISILTI(x,90,90,260,'rgba(255,250,225,A)',.6);
  BL(x,5,()=>{const r=rr(11);for(let i=0;i<26;i++){x.fillStyle=['#5a7a5a','#6a8a64','#4f6f52'][i%3];x.beginPath();x.arc(r()*600,430+r()*60,40+r()*50,0,7);x.fill()}});
  BL(x,2,()=>{const r=rr(12);for(let i=0;i<30;i++){x.fillStyle=['#2f5a2a','#3a6a32','#284c24'][i%3];x.beginPath();x.arc(i*21,520+r()*20,30+r()*16,0,7);x.fill()}});
  x.fillStyle=LG(x,0,540,0,900,[[0,'#4f8a3a'],[1,'#3a7a2a']]);x.fillRect(0,540,600,360);
  const r=rr(13);for(let i=0;i<5200;i++){const b=545+Math.pow(r(),.8)*355,h=2+(b-540)*.035;x.strokeStyle=r()<.5?'rgba(20,60,15,.5)':'rgba(170,220,110,.45)';x.lineWidth=.6+(b-540)*.004;const a=r()*600;x.beginPath();x.moveTo(a,b);x.lineTo(a+r()*4-2,b-h);x.stroke()}
  x.fillStyle=LG(x,0,560,0,900,[[0,'#b0a898'],[1,'#d8d0c0']]);x.beginPath();x.moveTo(285,560);x.lineTo(315,560);x.lineTo(470,900);x.lineTo(130,900);x.fill();
  KAT(x,560,380,9,(x,j,y0,y1)=>{x.fillStyle='rgba(90,80,70,.35)';const k0=(y0-380)/(180),k1=(y1-380)/180;x.fillRect(300-15*k1*1.25,y1-1,30*k1*1.25,1.2)});
  for(const s of[-1,1])for(let i=0;i<70;i++){const t=r(),b=575+t*300,a=300+s*(30+t*200+r()*60);x.fillStyle=['#ffd23a','#ffffff','#e8402a','#8a5ad8','#ff9a2a'][i%5];const z=2+t*6;for(let p=0;p<5;p++){x.beginPath();x.arc(a+Math.cos(p*1.26)*z*.7,b+Math.sin(p*1.26)*z*.5,z*.55,0,7);x.fill()}x.fillStyle='#5a3a10';x.beginPath();x.arc(a,b,z*.3,0,7);x.fill()}
  x.fillStyle='rgba(30,50,20,.25)';x.beginPath();x.ellipse(300,840,170,26,0,0,7);x.fill()}},
 /* 5 Kış Diyarı */
 {ton:'rgba(200,225,255,.12)',f:x=>{x.fillStyle=LG(x,0,0,0,560,[[0,'#8aa8c8'],[1,'#e6eef4']]);x.fillRect(0,0,600,560);
  const r=rr(14);const cam=(a,b,h,c)=>{x.fillStyle=c;for(let k=0;k<4;k++){x.beginPath();x.moveTo(a,b-h+k*h*.22);x.lineTo(a+h*.3*(1+k*.25),b-h*.55+k*h*.25);x.lineTo(a-h*.3*(1+k*.25),b-h*.55+k*h*.25);x.fill()}x.fillRect(a-h*.03,b-h*.2,h*.06,h*.2)};
  BL(x,4,()=>{for(let i=0;i<30;i++)cam(r()*600,560,80+r()*60,'#8ea4b8')});BL(x,1.5,()=>{for(let i=0;i<16;i++)cam(i*40+r()*20,600,140+r()*80,'#3a5a5a')});
  x.fillStyle='rgba(255,255,255,.65)';for(let i=0;i<16;i++){}x.fillStyle=LG(x,0,580,0,900,[[0,'#dfe8f0'],[1,'#ffffff']]);x.beginPath();x.moveTo(0,600);x.quadraticCurveTo(200,570,350,595);x.quadraticCurveTo(480,615,600,590);x.lineTo(600,900);x.lineTo(0,900);x.fill();
  x.fillStyle='rgba(120,150,190,.25)';for(let i=0;i<8;i++){x.beginPath();x.ellipse(r()*600,640+r()*240,60+r()*80,8+r()*10,0,0,7);x.fill()}
  BENEK(x,0,600,600,300,1400,['#ffffff','#c8d8ea'],1,2,15);x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<220;i++){x.beginPath();x.arc(r()*600,r()*900,.6+r()*2.2,0,7);x.fill()}}},
 /* 6 Kafe */
 {yans:1,ton:'rgba(255,200,140,.12)',f:x=>{x.fillStyle='#5a2e1e';x.fillRect(0,0,600,620);const r=rr(16);
  for(let j=0;j<40;j++)for(let i=-1;i<13;i++){const a=i*50+(j%2)*25,b=j*16;x.fillStyle='hsl('+(10+r()*12)+','+(40+r()*20)+'%,'+(26+r()*12)+'%)';x.fillRect(a+1,b+1,48,14)}x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,600,620);
  x.fillStyle=LG(x,0,90,0,420,[[0,'#7aa0b8'],[1,'#c8d4d0']]);x.fillRect(330,90,230,330);BL(x,4,()=>{for(let i=0;i<8;i++){x.fillStyle=['#5a6a7a','#7a8088','#4a5560'][i%3];x.fillRect(330+i*30,200+r()*120,26,220)}});x.fillStyle='#2a1a10';x.fillRect(326,86,238,8);x.fillRect(326,418,238,10);x.fillRect(440,90,6,330);
  x.fillStyle='#3a2414';for(const b of[180,300]){x.fillRect(30,b,250,10);BL(x,1.5,()=>{for(let i=0;i<9;i++){x.fillStyle=['#e8e0d0','#7a4a2a','#c84a2a','#d8c090','#4a6a5a'][i%5];x.fillRect(40+i*26,b-30-r()*10,20,32+r()*6)}});x.fillStyle='#3a2414'}
  for(const a of[120,250,470]){x.fillStyle='#111';x.fillRect(a-1,0,2,70);x.fillStyle='#2a2a2a';x.beginPath();x.moveTo(a-18,90);x.lineTo(a+18,90);x.lineTo(a+8,70);x.lineTo(a-8,70);x.fill();ISILTI(x,a,96,90,'rgba(255,200,120,A)',.6)}
  x.fillStyle='#2a160c';x.fillRect(0,600,600,24);
  x.fillStyle='#7a4a2a';x.fillRect(0,624,600,276);ZEMIN(x,624,300,14,(x,i,q)=>{x.fillStyle='hsl(26,'+(40+(i*37%20))+'%,'+(22+(i*53%14))+'%)';x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.lineTo(q[4],q[5]);x.lineTo(q[6],q[7]);x.fill();x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=1;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[6],q[7]);x.stroke()});
  KAT(x,624,300,12,(x,j,y0,y1)=>{x.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<12;i++)if((i+j)%3==0)x.fillRect(i*50+(j*17%50),y1-1,40,1.5)});
  x.fillStyle=RG(x,300,760,10,320,[[0,'rgba(255,200,130,.3)'],[1,'rgba(255,200,130,0)']]);x.fillRect(0,600,600,300)}},
 /* 7 Gece Şehri: ıslak sokak, vitrinler, lambalar */
 {yans:1,ton:'rgba(150,180,255,.12)',f:x=>{x.fillStyle=LG(x,0,0,0,600,[[0,'#060a1a'],[1,'#1a2240']]);x.fillRect(0,0,600,600);const r=rr(17);
  for(const[s,a0]of[[-1,300],[1,300]]){for(let i=0;i<5;i++){const x0=a0+s*(40+i*60),x1=x0+s*60,top=60+i*-20+r()*60;x.fillStyle=['#141826','#1a1e30','#10131e'][i%3];x.beginPath();x.moveTo(x0,560-i*4);x.lineTo(x0,top+120);x.lineTo(x1,top);x.lineTo(x1,620);x.fill();for(let j=0;j<12;j++)for(let k=0;k<3;k++)if(r()<.45){x.fillStyle=r()<.7?'rgba(255,210,130,.8)':'rgba(160,200,255,.7)';const u=(k+.3)/3,xx=x0+(x1-x0)*u,yy=top+120*(1-u)+20+j*36;x.fillRect(xx,yy,(x1-x0)*.18,10)}}}
  BL(x,3,()=>{for(let i=0;i<30;i++){const a=r()*600,b=300+r()*300;x.fillStyle=['rgba(255,190,90,.6)','rgba(120,180,255,.5)','rgba(255,90,60,.5)'][i%3];x.beginPath();x.arc(a,b,4+r()*10,0,7);x.fill()}});
  x.fillStyle=LG(x,0,600,0,900,[[0,'#1c2030'],[1,'#0a0c14']]);x.fillRect(0,600,600,300);
  for(let i=0;i<40;i++){const a=r()*600;x.fillStyle=['rgba(255,190,90,.22)','rgba(120,180,255,.2)'][i%2];x.fillRect(a,610+r()*20,3+r()*6,80+r()*160)}
  for(const a of[70,530]){x.fillStyle='#22242c';x.fillRect(a-3,300,6,560);x.fillRect(a-3,300,s3(a),5);ISILTI(x,a+(a<300?20:-20),306,120,'rgba(255,200,120,A)',.6);x.fillStyle='rgba(255,200,120,.25)';x.fillRect(a+(a<300?14:-26),620,12,260)}
  BENEK(x,0,620,600,280,1600,['#2a2e3a','#0a0c12'],1,2.5,18)}},
 /* 8 Peri Ormanı */
 {ton:'rgba(190,255,220,.1)',f:x=>{x.fillStyle=LG(x,0,0,0,900,[[0,'#1a3a3a'],[.6,'#2a5a4a'],[1,'#1a2a1a']]);x.fillRect(0,0,600,900);const r=rr(19);
  BL(x,6,()=>{for(let i=0;i<14;i++){x.fillStyle='rgba(90,140,120,.6)';x.fillRect(r()*600,0,14+r()*20,640)}});
  BL(x,2,()=>{for(let i=0;i<9;i++){x.fillStyle='#24382c';x.fillRect(r()*600,0,24+r()*24,680)}});
  for(let i=0;i<5;i++){x.fillStyle=LG(x,0,0,0,700,[[0,'rgba(220,255,220,.18)'],[1,'rgba(220,255,220,0)']]);const a=80+i*110;x.beginPath();x.moveTo(a,0);x.lineTo(a+30,0);x.lineTo(a+140,700);x.lineTo(a+60,700);x.fill()}
  for(const[a,w]of[[20,60],[520,70]]){x.fillStyle=LG(x,a,0,a+w,0,[[0,'#2a1c12'],[.5,'#5a4028'],[1,'#1a120a']]);x.fillRect(a,0,w,900);for(let j=0;j<40;j++){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(a+r()*w,r()*900,2,10+r()*30)}x.fillStyle='rgba(90,140,60,.5)';x.fillRect(a,600,w,30)}
  x.fillStyle=LG(x,0,640,0,900,[[0,'#2a4a24'],[1,'#3a5a2a']]);x.beginPath();x.moveTo(0,660);x.quadraticCurveTo(300,630,600,660);x.lineTo(600,900);x.lineTo(0,900);x.fill();
  BENEK(x,0,660,600,240,2400,['#4a7a3a','#1a3a1a','#6a9a4a'],1.5,4,20);
  for(let i=0;i<40;i++){const a=r()*600,b=200+r()*600;ISILTI(x,a,b,10+r()*12,'rgba(230,255,150,A)',.8);x.fillStyle='#f8ffc0';x.fillRect(a-1,b-1,2,2)}}},
 /* 9 Uzay: istasyon penceresi, gezegen, metal güverte */
 {spot:1,yans:1,ton:'rgba(160,200,255,.12)',f:x=>{x.fillStyle='#03040a';x.fillRect(0,0,600,900);const r=rr(21);
  BL(x,18,()=>{for(const[a,b,s,c]of[[160,200,200,'rgba(40,90,180,.5)'],[420,300,220,'rgba(60,180,190,.35)'],[300,120,160,'rgba(110,80,200,.35)']]){x.fillStyle=c;x.beginPath();x.arc(a,b,s,0,7);x.fill()}});
  for(let i=0;i<500;i++){x.fillStyle='rgba(255,255,255,'+r()+')';const s=r()<.95?1:2;x.fillRect(r()*600,r()*620,s,s)}
  x.save();x.beginPath();x.arc(460,520,210,0,7);x.clip();x.fillStyle=LG(x,300,350,620,700,[[0,'#c8d8e8'],[.4,'#5a8ab8'],[1,'#0a1830']]);x.fillRect(0,0,600,900);BL(x,3,()=>{for(let i=0;i<14;i++){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(300+r()*320,330+r()*380,60+r()*60,8,-.3,0,7);x.fill()}});x.restore();
  x.strokeStyle='rgba(140,200,255,.5)';x.lineWidth=6;x.beginPath();x.arc(460,520,212,3.3,5.2);x.stroke();
  x.fillStyle=LG(x,0,0,80,0,[[0,'#1a1e26'],[1,'#3a404c']]);x.fillRect(0,0,70,640);x.fillStyle=LG(x,530,0,600,0,[[0,'#3a404c'],[1,'#1a1e26']]);x.fillRect(530,0,70,640);x.fillStyle='#2a2e38';x.fillRect(0,0,600,40);x.fillRect(0,610,600,30);
  x.fillStyle=LG(x,0,640,0,900,[[0,'#3a3e48'],[1,'#1a1c22']]);x.fillRect(0,640,600,260);ZEMIN(x,640,300,10,(x,i,q)=>{x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1.5;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[6],q[7]);x.stroke()});
  KAT(x,640,300,7,(x,j,y0,y1)=>{x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,y1-1,600,1.5);x.fillStyle='rgba(120,200,255,.5)';x.fillRect(0,y1-3,600,1)});
  x.fillStyle='rgba(120,200,255,.35)';x.fillRect(0,636,600,3);BENEK(x,0,640,600,260,900,['#555a66','#15171c'],1,2,22)}}];
function s3(a){return a<300?30:-30}
const SC=[];
SAH.forEach((s,i)=>{const b=Y.BG[i];if(!b)return;b.spot=s.spot;b.yans=s.yans;b.ton=s.ton;b.draw=function(c,t){if(!SC[i])SC[i]=tuval(s.f);c.drawImage(SC[i],0,0,600,900)}});
Y.BG[0].n='Stüdyo';

})();
