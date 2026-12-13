const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
let W,H,dpr;
function rs(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr}
addEventListener('resize',rs);rs();

const WORLD=2200,NOBJ=280,PER=20,STEP=15,MAXG=100;
const SZ=[8,12,18,24,38,52];
const TH=[
{n:'Orman',bg:'#0b2417',gr:'#123a24',ac:'#6ee7a0',em:['🍄','🌼','🐿️','🌳','🐻','🌲']},
{n:'Şehir',bg:'#161a2b',gr:'#222a45',ac:'#7aa2ff',em:['🚲','🚗','🚌','🏠','🏢','🏙️']},
{n:'Uzay',bg:'#05030f',gr:'#150f33',ac:'#c084fc',em:['⭐','☄️','🛰️','🛸','🌙','🪐']},
{n:'Okyanus',bg:'#052a3f',gr:'#0b4561',ac:'#38d6ff',em:['🐚','🐟','🐠','🐙','🐋','🚢']},
{n:'Çöl',bg:'#2e1f10',gr:'#46301a',ac:'#fbbf24',em:['🦂','🦎','🌵','🐪','⛺','🏜️']}];
const COLS=['#28d7ff','#ff7a2e','#ffffff','#a3e635','#facc15','#a78bfa'];
const EMO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
let sk={c:COLS[0],s:1,f:''};
try{Object.assign(sk,JSON.parse(localStorage.getItem('yh')||'{}'))}catch(e){}
let g=1;
try{g=Math.min(MAXG,Math.max(1,parseInt(localStorage.getItem('yg'))||1))}catch(e){}
let best=g,doneLv=0,fin=false;
function sv(){try{localStorage.setItem('yg',best)}catch(e){}}

let prog=0,holes=[],objs=[],state='menu',ptr=null,keys={},hintT=0,hudT=0,nextAct=null;
const cam={x:WORLD/2,y:WORLD/2};let zoom=1.1;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wd=gg=>Math.floor(((gg||g)-1)/PER);
const lw=()=>(g-1)%PER+1;
const goal=()=>STEP*lw();
const rad=gg=>26+((gg||g)-1)*.45;
function maxT(r){let k=0;while(k<5&&SZ[k+1]<r*.8)k++;return k}

/* ---- görünüm: delik, dünya zeminleri, nesneler ---- */
const HL={};
(function(){
 let x;const e=(c,X,Y,a,b,d)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b===undefined?a:b,d||0,0,7);x.fill()},p=(c,n)=>{x.fillStyle=c;OY.yol(x,n);x.fill()},r=(c,X,Y,w,h,q)=>{x.fillStyle=c;OY.rr(x,X,Y,w,h,q||0);x.fill()},l=(c,w,n)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';OY.yol(x,n,false);x.stroke()},goz=(X,Y,s)=>{e('#fff',X,Y,s);e('#14110e',X,Y,s*.6)};
 const S=[[
 ()=>{r('#f3e6cf',-.26,-.05,.52,.9,.22);x.fillStyle='#d0281c';x.beginPath();x.moveTo(-.85,.12);x.bezierCurveTo(-.85,-1.1,.85,-1.1,.85,.12);x.quadraticCurveTo(0,.3,-.85,.12);x.fill();e('#fff',-.4,-.3,.15,.13);e('#fff',.15,-.5,.18,.14);e('#fff',.5,-.08,.13,.1);e('#fff',-.08,-.08,.1,.08)},
 ()=>{l('#3d8a36',.14,[0,0,.05,.85]);p('#4fae3a',[.05,.75,.5,.4,.45,.75]);for(let i=0;i<10;i++){const a=i*.6283;e(i%2?'#fff':'#eef0ea',Math.cos(a)*.48,-.2+Math.sin(a)*.48,.3,.16,a)}e('#ffb400',0,-.2,.27)},
 ()=>{e('#7c4118',.5,-.15,.36,.7,.25);e('#a85c26',.48,-.2,.2,.5,.25);e('#b9692c',-.12,.4,.42,.48);e('#f0d3a8',-.28,.45,.22,.33);e('#b9692c',-.35,-.28,.36,.33);p('#b9692c',[-.3,-.55,-.12,-.9,-.02,-.45]);e('#f0d3a8',-.55,-.18,.17,.13);goz(-.42,-.35,.09);e('#2a160a',-.68,-.22,.06);e('#7c4118',-.5,.28,.13,.1);e('#c98a3a',-.62,.28,.12,.14);e('#8a4a1c',-.1,.82,.3,.12)},
 ()=>{r('#6b4022',-.14,.1,.28,.8,.06);e('#1f5c22',0,-.15,.75,.6);e('#2f7d2c',-.38,-.2,.45,.42);e('#3c9435',.3,-.35,.48,.45);e('#57b346',-.1,-.58,.42,.34);e('#d0281c',.35,-.05,.09);e('#d0281c',-.4,.02,.09);e('#d0281c',-.05,-.3,.09)},
 ()=>{e('#5a351b',-.5,-.62,.24);e('#5a351b',.5,-.62,.24);e('#c98f58',-.5,-.6,.12);e('#c98f58',.5,-.6,.12);e('#6f4423',0,.4,.72,.52);e('#c98f58',0,.5,.42,.36);e('#6f4423',0,-.25,.62,.55);e('#d9a56c',0,-.03,.34,.26);e('#1b100a',0,-.13,.13,.09);goz(-.25,-.35,.1);goz(.25,-.35,.1);l('#1b100a',.05,[0,-.05,0,.07]);e('#5a351b',-.55,.75,.26,.17);e('#5a351b',.55,.75,.26,.17)},
 ()=>{r('#5a351b',-.12,.55,.24,.38);for(const[a,b,w]of[[.65,.0,.75],[.25,-.4,.6],[-.15,-.95,.44]]){p('#2f7d3c',[-w,a,0,b,0,a]);p('#1d5a2b',[w,a,0,b,0,a]);p('#4fa352',[-w*.8,a-.05,0,b,-w*.25,a-.05])}}],
 [()=>{x.strokeStyle='#20242a';x.lineWidth=.12;for(const X of[-.52,.52]){x.beginPath();x.arc(X,.4,.38,0,7);x.stroke();x.strokeStyle='#9aa4ae';x.lineWidth=.03;for(let i=0;i<4;i++){const a=i*.785;l('#9aa4ae',.03,[X-Math.cos(a)*.34,.4-Math.sin(a)*.34,X+Math.cos(a)*.34,.4+Math.sin(a)*.34])}x.strokeStyle='#20242a';x.lineWidth=.12}l('#d0281c',.11,[-.52,.4,-.2,-.2,.38,-.2,.0,.4,-.52,.4]);l('#d0281c',.11,[-.28,-.38,.0,.4]);l('#d0281c',.11,[.52,.4,.32,-.5]);l('#20242a',.1,[.2,-.55,.48,-.5]);r('#20242a',-.45,-.5,.36,.12,.06)},
 ()=>{r('#a8201a',-.95,.1,1.9,.5,.14);x.fillStyle='#d0281c';x.beginPath();x.moveTo(-.65,.14);x.quadraticCurveTo(-.45,-.45,-.2,-.48);x.lineTo(.3,-.48);x.quadraticCurveTo(.5,-.45,.72,.14);x.fill();p('#bfe4f7',[-.5,.08,-.28,-.34,-.02,-.34,-.02,.08]);p('#bfe4f7',[.08,.08,.08,-.34,.3,-.34,.52,.08]);r('#ffdf8a',.82,.18,.13,.14,.04);r('#7a1210',-.95,.2,.1,.14,.03);for(const X of[-.52,.52]){e('#15181c',X,.6,.25);e('#aeb6bd',X,.6,.12)}},
 ()=>{r('#e0930a',-.95,-.6,1.9,1.2,.12);r('#ffb400',-.95,-.6,1.9,.75,.12);for(let i=0;i<4;i++)r('#9fd3ef',-.85+i*.4,-.42,.32,.38,.04);r('#9fd3ef',.75,-.42,.2,.5,.03);r('#fff',-.95,.12,1.9,.08);for(const X of[-.55,.5]){e('#15181c',X,.62,.24);e('#aeb6bd',X,.62,.11)}},
 ()=>{r('#e9d9b4',-.7,-.15,1.4,1,.02);r('#cdb98d',.2,-.15,.5,1);p('#b03a26',[-.9,-.1,0,-.9,.9,-.1]);p('#8a2a1a',[.2,-.1,0,-.9,.9,-.1]);r('#6b3d1e',-.18,.28,.36,.57,.03);r('#8fd0ee',-.58,.08,.3,.3);r('#8fd0ee',.3,.08,.3,.3);r('#7a4a34',.38,-.82,.18,.4)},
 ()=>{r('#b9c3cc',-.55,-.9,.8,1.75);r('#8592a0',.25,-.9,.35,1.75);for(let i=0;i<5;i++)for(let j=0;j<3;j++)r((i+j)%3?'#3a6f96':'#ffd98a',-.47+j*.25,-.78+i*.3,.17,.19);for(let i=0;i<5;i++)r('#3a5a78',.31,-.78+i*.3,.22,.19);r('#2a3642',-.28,.62,.28,.23)},
 ()=>{const k=(X,w,Y,c,d)=>{r(c,X,Y,w,.88-Y);r(d,X+w*.62,Y,w*.38,.88-Y);for(let a=Y+.08;a<.75;a+=.15)for(let b=0;b<3;b++)r((b+Math.round(a*20))%3?'#bfe4f7':'#ffd98a',X+.04+b*w*.21,a,w*.13,.08)};k(-.9,.5,-.35,'#5f7a94','#465d74');k(.4,.5,-.15,'#7a8ea0','#5a6c7c');k(-.38,.76,-.8,'#34536f','#213a52');p('#34536f',[-.12,-.8,.12,-.8,.02,-1]);}],
 [()=>{x.save();x.scale(.95,.95);OY.yildizYol(x,1,.48);x.fillStyle='#ffb400';x.fill();x.restore();x.save();x.scale(.62,.62);OY.yildizYol(x,1,.48);x.fillStyle='#ffe28a';x.fill();x.restore()},
 ()=>{p('rgba(255,180,60,.5)',[-.95,-.95,.6,-.1,-.1,.6]);p('rgba(255,120,30,.7)',[-.6,-.6,.55,0,0,.55]);e('#6b5444',.35,.35,.5);e('#8d7361',.28,.27,.38);e('#4c392c',.5,.2,.1);e('#4c392c',.25,.55,.13)},
 ()=>{x.save();x.rotate(-.5);r('#274f8a',-.98,-.2,.6,.4);r('#274f8a',.38,-.2,.6,.4);for(let i=0;i<3;i++){r('#5f94d6',-.95+i*.2,-.17,.15,.14);r('#5f94d6',-.95+i*.2,.03,.15,.14);r('#5f94d6',.42+i*.2,-.17,.15,.14);r('#5f94d6',.42+i*.2,.03,.15,.14)}r('#c9a24a',-.42,-.05,.84,.1);r('#e0e4e8',-.26,-.38,.52,.76,.08);e('#fff',0,-.5,.26,.12);e('#8f99a3',0,-.5,.06);x.restore()},
 ()=>{e('rgba(120,255,190,.35)',0,.55,.55,.35);e('#9fe8ff',0,-.25,.42,.45);e('#4caf50',0,-.2,.18,.22);e('#0c1a10',-.07,-.2,.04,.07);e('#0c1a10',.07,-.2,.04,.07);e('#6b7680',0,.14,.95,.32);e('#b9c3cc',0,.04,.9,.24);for(let i=-2;i<3;i++)e('#ffb400',i*.34,.14+(2-Math.abs(i))*.04,.08)},
 ()=>{e('#cfd3d8',0,0,.92);e('#aab0b8',-.35,-.3,.22);e('#aab0b8',.35,.15,.28);e('#aab0b8',-.2,.5,.17);e('#aab0b8',.3,-.5,.14);e('#bcc2c9',-.32,-.27,.15);e('#bcc2c9',.38,.18,.2)},
 ()=>{const h=b=>{x.save();x.rotate(-.35);x.strokeStyle='#e0b970';x.lineWidth=.13;x.beginPath();x.ellipse(0,0,.93,.26,0,b?0:Math.PI,b?Math.PI:6.283);x.stroke();x.strokeStyle='#a87c3a';x.lineWidth=.04;x.stroke();x.restore()};h(0);e('#d99a4e',0,0,.58);x.save();x.beginPath();x.arc(0,0,.58,0,7);x.clip();for(let i=0;i<5;i++)r(i%2?'#c07f38':'#efc07c',-.6,-.5+i*.24,1.2,.12);x.restore();h(1)}],
 [()=>{for(let i=-4;i<5;i++)p(i%2?'#f0b48a':'#e08a5e',[0,.7,Math.sin(i*.25-.13)*.95,.35-Math.cos(i*.25)*.95,Math.sin(i*.25+.13)*.95,.35-Math.cos(i*.25+.1)*.95]);e('#e08a5e',0,.7,.3,.16)},
 ()=>{p('#1f5fc4',[.4,0,.95,-.45,.82,0,.95,.45]);e('#2f80e0',-.1,0,.68,.42);e('#8fc4ff',-.12,.16,.5,.22);p('#1f5fc4',[-.2,-.35,.15,-.72,.3,-.28]);goz(-.48,-.08,.12);p('#1f5fc4',[-.02,.05,.25,.2,.0,.3])},
 ()=>{p('#ff8a1f',[.4,0,.95,-.4,.85,0,.95,.4]);e('#ff8a1f',-.08,0,.68,.45);x.save();x.beginPath();x.ellipse(-.08,0,.68,.45,0,0,7);x.clip();r('#fff',-.42,-.5,.2,1);r('#fff',.12,-.5,.2,1);r('#1b1b1b',-.46,-.5,.04,1);r('#1b1b1b',-.22,-.5,.04,1);r('#1b1b1b',.08,-.5,.04,1);r('#1b1b1b',.32,-.5,.04,1);x.restore();goz(-.55,-.1,.11);p('#e06f0a',[-.2,-.4,.1,-.72,.25,-.35])},
 ()=>{for(let i=0;i<5;i++){const X=-.6+i*.3;x.strokeStyle='#8a3fb0';x.lineWidth=.19;x.lineCap='round';x.beginPath();x.moveTo(X*.6,.1);x.quadraticCurveTo(X*1.3,.5,X*1.3+(i%2?.12:-.12),.82);x.stroke()}e('#a04fc8',0,-.3,.58,.6);goz(-.2,-.25,.14);goz(.2,-.25,.14);l('#4a1a66',.05,[-.12,.0,0,.06,.12,.0]);for(const[a,b]of[[-.3,-.6],[.1,-.7],[.35,-.5]])e('#c58ae0',a,b,.07)},
 ()=>{p('#27598a',[.55,.1,.95,-.5,.7,-.4,.5,-.55,.6,-.1]);x.fillStyle='#2f6fa8';x.beginPath();x.moveTo(-.95,.1);x.bezierCurveTo(-.9,-.6,.3,-.6,.7,0);x.bezierCurveTo(.5,.7,-.8,.8,-.95,.1);x.fill();x.fillStyle='#dfeaf2';x.beginPath();x.moveTo(-.94,.15);x.quadraticCurveTo(-.2,.35,.45,.3);x.bezierCurveTo(.2,.65,-.8,.75,-.94,.15);x.fill();goz(-.55,-.02,.08);p('#27598a',[-.15,.3,.1,.75,.2,.3]);l('#bfeaff',.07,[-.3,-.5,-.35,-.8,-.5,-.85]);l('#bfeaff',.07,[-.3,-.5,-.25,-.82,-.1,-.85])},
 ()=>{p('#2a2f36',[-.95,.2,.95,.2,.7,.75,-.75,.75]);p('#c2281c',[-.82,.55,.8,.55,.7,.78,-.75,.78]);r('#f4f1ea',-.6,-.2,1.15,.42);r('#e0dcd2',-.4,-.45,.8,.28);for(let i=0;i<5;i++)r('#3a6f96',-.5+i*.22,-.08,.13,.13);r('#c2281c',-.25,-.9,.22,.48);r('#15181c',-.25,-.9,.22,.12);r('#c2281c',.12,-.85,.22,.42);r('#15181c',.12,-.85,.22,.12)}],
 [()=>{for(const q of[-1,1]){l('#8a3d12',.1,[q*.2,.1,q*.6,-.05,q*.75,.25]);l('#8a3d12',.1,[q*.2,.25,q*.65,.3,q*.7,.6]);l('#8a3d12',.14,[q*.25,-.1,q*.6,-.35]);e('#a84c18',q*.65,-.5,.18,.24)}e('#b5561c',0,.15,.34,.46);e('#c96a2a',0,-.05,.28,.24);l('#b5561c',.2,[0,.55,.35,.75,.6,.5,.5,.15]);p('#5a220a',[.4,.2,.6,.15,.35,-.12])},
 ()=>{x.strokeStyle='#5f8a3a';x.lineWidth=.26;x.lineCap='round';x.beginPath();x.moveTo(-.4,-.2);x.bezierCurveTo(.2,-.2,.1,.6,.85,.45);x.stroke();for(const[a,b,c,d]of[[-.3,-.1,-.6,.3],[-.1,-.2,.1,-.6],[.2,.2,0,.6],[.3,.1,.6,-.1]])l('#4c7230',.11,[a,b,c,d]);e('#6f9e46',-.55,-.3,.32,.24,.3);goz(-.6,-.42,.08);for(let i=0;i<4;i++)e('#c9dd7a',-.1+i*.15,-.08+i*.12,.05)},
 ()=>{r('#3f8a3a',-.2,-.9,.4,1.75,.2);r('#3f8a3a',-.75,-.4,.28,.6,.14);r('#3f8a3a',-.7,-.05,.6,.26,.1);r('#3f8a3a',.48,-.6,.26,.7,.13);r('#3f8a3a',.1,-.12,.6,.26,.1);for(const X of[-.08,.04])r('#6fbf55',X,-.8,.04,1.6);e('#ff8a1f',0,-.88,.13)},
 ()=>{const c='#c9934f';for(const X of[-.5,-.3,.25,.42])r('#b07f40',X,.3,.12,.55,.04);e(c,0,.1,.62,.3);e(c,-.2,-.2,.24,.3);e(c,.22,-.2,.24,.3);l(c,.18,[.5,.1,.72,-.1,.7,-.5]);e(c,.8,-.55,.22,.14);e('#1b100a',.78,-.6,.04);r('#c2281c',-.12,-.12,.25,.3,.05)},
 ()=>{p('#d9a24a',[-.95,.8,0,-.85,.95,.8]);p('#b57f2e',[.2,.8,0,-.85,.95,.8]);p('#4a2c12',[-.3,.8,0,-.2,.22,.8]);p('#f0cd84',[-.3,.8,0,-.2,-.5,.8]);l('#6b4022',.07,[0,-.85,0,-1]);p('#c2281c',[-.75,.42,.62,.22,.7,.36,-.82,.56])},
 ()=>{p('#a8512c',[-.95,.85,-.75,-.3,-.5,-.5,.45,-.55,.7,-.3,.95,.85]);p('#7c3517',[.3,-.54,.45,-.55,.7,-.3,.95,.85,.2,.85]);p('#d98a52',[-.75,-.3,-.5,-.5,.45,-.55,.7,-.3,.3,-.25]);p('#c66f3e',[-.84,.15,.82,.05,.86,.25,-.88,.35])}]];
 HL.o=S.map(t=>t.map(f=>OY.tuval(2.2,2.2,q=>{x=q;q.translate(1.1,1.1);f();q.globalCompositeOperation='source-atop';q.fillStyle=OY.lin(q,-.8,-.9,.8,.9,['rgba(255,255,255,.32)','rgba(255,255,255,0)','rgba(0,0,0,.38)']);q.fillRect(-1.2,-1.2,2.4,2.4);q.globalCompositeOperation='destination-over';e('rgba(0,0,0,.3)',.08,.85,.72,.14)},84)));
 HL.kucuk=HL.o.map(t=>t.map(c=>{const k=document.createElement('canvas');k.width=k.height=64;k.getContext('2d').drawImage(c,0,0,64,64);return k.toDataURL()}));
 const G=[['cim','#2c6a26','#4f9436'],['beton','#8d9196','#a9adb2'],['beton','#07061a','#17123a'],['su','#0d4f7a','#2a86b8'],['kum','#c08d4a','#e6bf7c']];
 HL.z=G.map((g,i)=>OY.tuval(512,512,q=>{x=q;OY.dose(q,OY.doku(g[0],g[1],g[2],i+2),0,0,512,512,1);const R=OY.rng(i+7);
  if(i===1){r('#3a3d43',0,0,512,96);r('#3a3d43',0,0,96,512);for(let k=8;k<512;k+=60){if(k>80){r('#f4f1ea',k,45,34,5);r('#f4f1ea',45,k,5,34)}}r('#c9ccd0',96,96,416,8);r('#c9ccd0',96,96,8,416);x.fillStyle='rgba(0,0,0,.08)';for(let a=104;a<512;a+=51){x.fillRect(a,104,2,408);x.fillRect(104,a,408,2)}}
  else for(let k=0;k<(i===2?150:40);k++){const X=20+R()*472,Y=20+R()*472,s=3+R()*6;if(i===0){if(k%3){e('rgba(20,60,15,.35)',X,Y,s*2.4,s*1.4)}else{for(let a=0;a<5;a++)e(k%2?'#fff':'#ffd45a',X+Math.cos(a*1.26)*3,Y+Math.sin(a*1.26)*3,2);e('#c97a00',X,Y,1.5)}}else if(i===2){e('rgba(255,255,255,'+(.2+R()*.7)+')',X,Y,.5+R()*1.3)}else if(i===3){e('rgba(190,240,255,.16)',X,Y,s*2,s*.8)}else{e('rgba(90,50,10,.28)',X+1,Y+2,s,s*.6);e('#a8753a',X,Y,s*.8,s*.5)}}},1));
 HL.yuz=(c,X,Y,R,f)=>{x=c;c.save();c.translate(X,Y);c.scale(R,R);if(f==='👁️'){e('#fff',0,0,.46,.32);e('#2f8fd0',0,0,.2);e('#06080a',0,0,.1);e('#fff',-.06,-.07,.05)}else if(f==='😈'){for(const q of[-1,1]){p('#ffb400',[q*.5,-.3,q*.12,-.12,q*.16,.06,q*.42,0]);}x.fillStyle='#ffb400';x.beginPath();x.moveTo(-.45,.2);x.quadraticCurveTo(0,.7,.45,.2);x.quadraticCurveTo(0,.42,-.45,.2);x.fill()}else{c.rotate(performance.now()/500);c.strokeStyle='#8fd0ff';c.lineWidth=.07;c.lineCap='round';c.beginPath();for(let i=0;i<60;i++){const a=i*.2,q=i*.009;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.stroke()}c.restore()};
})();
HL.delik=k=>OY.hafiza('dl'+k.c+k.s,()=>OY.tuval(2.8,2.8,c=>{c.translate(1.4,1.4);const d=(q,f)=>{c.fillStyle=f;c.beginPath();c.arc(0,0,q,0,7);c.fill()};if(k.s===1){c.fillStyle=OY.rad(c,0,0,1.4,[OY.alfa(k.c,1),OY.alfa(k.c,1),OY.alfa(k.c,.9),OY.alfa(k.c,.28),OY.alfa(k.c,0)]);c.fillRect(-1.4,-1.4,2.8,2.8)}else d(1.12,'rgba(0,0,0,.28)');
 if(k.s===3){d(1.05,'rgba(0,0,0,.5)');c.fillStyle=k.c;for(let i=0;i<12;i++){const a=i*.5236;c.beginPath();c.arc(0,0,1.06,a,a+.32);c.arc(0,0,.94,a+.32,a,true);c.fill()}}else d(1.06,OY.lin(c,0,-1,0,1,[OY.koyu(k.c,.15),OY.acik(k.c,.2)]));
 d(.95,'#3d332b');c.save();c.beginPath();c.arc(0,0,.95,0,7);c.clip();c.fillStyle=OY.lin(c,0,-.95,0,0,['#5d4e42','#1a1410']);c.fillRect(-1,-1,2,2);c.translate(0,.16);d(.93,OY.rad(c,0,0,.93,['#000','#000','#050404']));c.restore();if(k.s===2){c.lineWidth=.06;c.strokeStyle=k.c;c.beginPath();c.arc(0,0,.7,0,7);c.stroke()}},110));
function drawHole(c,x,y,r,k){const q=r*1.4;c.drawImage(HL.delik(k),x-q,y-q,2*q,2*q);if(k.f)HL.yuz(c,x,y,r,k.f)}
function pv(){const c=$('pv').getContext('2d');c.clearRect(0,0,120,120);drawHole(c,60,60,38,sk)}
function opts(id,list,key,mk){
  const el=$(id);el.innerHTML='';
  list.forEach(v=>{
    const b=document.createElement('button');
    b.className='o'+(sk[key]===v?' on':'');mk(b,v);
    b.onclick=()=>{sk[key]=v;try{localStorage.setItem('yh',JSON.stringify(sk))}catch(e){}build()};
    el.appendChild(b);
  });
}
function build(){
  opts('rc',COLS,'c',(b,v)=>{b.style.background=v;b.style.width='36px';b.style.height='36px';b.setAttribute('aria-label','Renk')});
  opts('rs',[0,1,2,3],'s',(b,v)=>{b.textContent=['Düz','Parlak','Çift halka','Kesikli'][v]});
  opts('rf',['','👁️','😈','🌀'],'f',(b,v)=>{b.textContent={'👁️':'Göz','😈':'Şeytan','🌀':'Girdap'}[v]||'Yüz yok'});
  const pl=best>1||doneLv>0;
  $('go').style.display=fin?'none':'';
  $('go').textContent=pl?'Devam et: seviye '+best:'Oyna';
  $('rp').style.display=doneLv?'':'none';
  $('rp').textContent='Tekrar oyna: seviye '+doneLv;
  $('nw').style.display=pl?'':'none';
  pv();
}

function mkObj(){
  const m=maxT(rad()),r=Math.random();
  let k=m-(r<.35?0:r<.65?1:r<.88?2:3);
  if(Math.random()<.08&&m<5)k=m+1;
  k=Math.max(0,k);
  return{x:rnd(60,WORLD-60),y:rnd(60,WORLD-60),k,s:SZ[k],f:0,h:null};
}
function mkBot(s,c){
  return{p:0,sc:s,r:rad()*s,x:rnd(200,WORLD-200),y:rnd(200,WORLD-200),vx:0,vy:0,dx:0,dy:0,think:0,sk:{c,s:0,f:''}};
}
function startLv(){
  prog=0;ptr=null;
  holes=[{p:1,sc:1,r:rad(g>1?g-1:1),x:WORLD/2,y:WORLD/2,vx:0,vy:0,dx:0,dy:0},mkBot(.85,'#8892a8'),mkBot(.7,'#c08a5a')];
  objs=Array.from({length:NOBJ},mkObj);
  cam.x=WORLD/2;cam.y=WORLD/2;
  document.documentElement.style.setProperty('--ac',TH[wd()].ac);
  say('Hedef: '+goal()+' şey yut. Soluk görünenler henüz çok büyük.',4);
}
function say(t,s){const h=$('hint');h.textContent=t;h.style.opacity=1;hintT=s}

addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)ptr={x:e.clientX,y:e.clientY}});
addEventListener('pointerdown',e=>{ptr={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')ptr=null});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1});
addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});

function ctrl(h){
  const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  const y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if(x||y){const d=Math.hypot(x,y);h.dx=x/d;h.dy=y/d}
  else if(ptr){
    const dx=ptr.x-W/2,dy=ptr.y-H/2,d=Math.hypot(dx,dy);
    if(d>10){const f=Math.min(1,d/110);h.dx=dx/d*f;h.dy=dy/d*f}else{h.dx=0;h.dy=0}
  }else{h.dx=0;h.dy=0}
}
function ai(h,dt){
  h.think-=dt;if(h.think>0)return;
  h.think=.5+Math.random()*.5;
  let tx=null,ty=null,best=0;
  for(const o of objs){
    if(o.h||o.s>=h.r*.8)continue;
    const v=o.s*o.s/(Math.hypot(o.x-h.x,o.y-h.y)+80);
    if(v>best){best=v;tx=o.x;ty=o.y}
  }
  if(tx===null){tx=WORLD/2;ty=WORLD/2}
  const dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy)||1;
  h.dx=dx/d;h.dy=dy/d;
}

function update(dt){
  const R=rad();
  for(const h of holes){
    h.r+=(R*h.sc-h.r)*Math.min(1,dt*3);
    if(h.p)ctrl(h);else ai(h,dt);
    const sp=Math.min(420,200*Math.pow(h.r/26,.5))*(h.p?1:.8),k=Math.min(1,dt*8);
    h.vx+=(h.dx*sp-h.vx)*k;h.vy+=(h.dy*sp-h.vy)*k;
    h.x=clamp(h.x+h.vx*dt,h.r,WORLD-h.r);
    h.y=clamp(h.y+h.vy*dt,h.r,WORLD-h.r);
  }
  for(const h of holes)for(const o of objs){
    if(o.h)continue;
    const dx=o.x-h.x,dy=o.y-h.y,lim=h.r-o.s*.3;
    if(o.s<h.r*.8&&dx*dx+dy*dy<lim*lim){o.h=h;if(h.p)prog++}
  }
  for(const o of objs)if(o.h){
    o.f+=dt*5;const k=Math.min(1,dt*10);
    o.x+=(o.h.x-o.x)*k;o.y+=(o.h.y-o.y)*k;
  }
  objs=objs.filter(o=>o.f<1);
  while(objs.length<NOBJ)objs.push(mkObj());
  if(prog>=goal())done();
}

function showMenu(t,x){
  state='menu';$('hint').style.opacity=0;
  $('mt').textContent=t;$('mx').textContent=x;
  build();$('s1').classList.remove('hide');
}
function done(){
  doneLv=g;fin=false;
  let t='Seviye '+g+' tamam',x;
  if(g>=MAXG){fin=true;best=MAXG;t='Hepsini yuttun';x='Beş dünyayı da bitirdin. İstersen deliğini değiştirip baştan oyna.'}
  else{
    best=Math.max(best,g+1);
    x=lw()<PER?'Sıradaki: seviye '+(g%PER+1)+', hedef '+STEP*(g%PER+1)+' şey.':TH[wd()].n+' bitti. Sıradaki dünya: '+TH[wd()+1].n+'.';
  }
  sv();showMenu(t,x);
}

function draw(){
  const L=TH[wd()],z=zoom;
  ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle=L.bg;ctx.fillRect(0,0,W,H);
  ctx.setTransform(dpr*z,0,0,dpr*z,dpr*(W/2-cam.x*z),dpr*(H/2-cam.y*z));
  const x0=cam.x-W/2/z,x1=cam.x+W/2/z,y0=cam.y-H/2/z,y1=cam.y+H/2/z;
  const w=wd();HL.p=HL.p||[];ctx.fillStyle=HL.p[w]||(HL.p[w]=ctx.createPattern(HL.z[w],'repeat'));const gx=Math.max(0,x0),gy=Math.max(0,y0);ctx.fillRect(gx,gy,Math.min(WORLD,x1)-gx,Math.min(WORLD,y1)-gy);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-60,-60,WORLD+120,60);ctx.fillRect(-60,WORLD,WORLD+120,60);ctx.fillRect(-60,0,60,WORLD);ctx.fillRect(WORLD,0,60,WORLD);
  for(const o of objs){
    if(o.x+o.s<x0||o.x-o.s>x1||o.y+o.s<y0||o.y-o.s>y1)continue;
    const q=Math.max(1,o.s*(1-o.f))*1.1;ctx.globalAlpha=o.s<holes[0].r*.8?1:.5;
    if(o.f>0){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.f*2);ctx.drawImage(HL.o[w][o.k],-q,-q,2*q,2*q);ctx.restore()}else ctx.drawImage(HL.o[w][o.k],o.x-q,o.y-q,2*q,2*q);
  }
ctx.globalAlpha=1;
  for(const h of holes)drawHole(ctx,h.x,h.y,h.r,h.p?sk:h.sk);
}

function hud(){
  const L=TH[wd()],m=maxT(rad());
  $('ln').textContent=L.n+': seviye '+lw()+'/'+PER;
  $('tm').textContent=prog+' / '+goal();
  $('bi').style.width=Math.min(100,prog/goal()*100)+'%';
  const ck=wd()+'|'+m;if(HL.ck!==ck){HL.ck=ck;$('can').innerHTML='<span>Yutabilirsin: </span>'+HL.kucuk[wd()].slice(0,m+1).map(u=>'<img alt="" src="'+u+'">').join('')}
}

let last=performance.now();
function loop(n){
  const dt=Math.min(.05,(n-last)/1000);last=n;
  if(state==='play')update(dt);
  const p=holes[0];
  cam.x+=(p.x-cam.x)*Math.min(1,dt*8);cam.y+=(p.y-cam.y)*Math.min(1,dt*8);
  zoom+=(clamp(40/p.r,.35,1.15)-zoom)*Math.min(1,dt*3);
  draw();
  hudT-=dt;if(hudT<=0){hud();hudT=.1}
  if(hintT>0){hintT-=dt;if(hintT<=0)$('hint').style.opacity=0}
  requestAnimationFrame(loop);
}

function play(n){g=n;startLv();state='play';$('s1').classList.add('hide')}
$('go').onclick=()=>play(best);
$('rp').onclick=()=>play(doneLv);
$('nw').onclick=()=>{best=1;doneLv=0;fin=false;sv();play(1)};
build();startLv();$('hint').style.opacity=0;requestAnimationFrame(loop);
