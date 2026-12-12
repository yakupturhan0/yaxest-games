/* Yaxest Pişti: 2 kişilik klasik Türk kart oyunu (oda mantığı + arayüz) */
(function(){
'use strict';
var T=function(s){return window.YT?YT(s):s};
var SU=['♣','♦','♥','♠'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function mk(){var d=[];for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s});for(var i=d.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=d[i];d[i]=d[j];d[j]=t}return d}
function pts(c){if(c.r===2&&c.s===0)return 2;if(c.r===10&&c.s===1)return 3;return(c.r===1||c.r===11)?1:0}
function score(s,p){var n=0;s.cap[p].forEach(function(c){n+=pts(c)});if(s.cap[p].length>s.cap[1-p].length)n+=3;return n+s.pis[p]}
function deal(s){for(var k=0;k<4;k++){s.hands[0].push(s.deck.pop());s.hands[1].push(s.deck.pop())}}
var no=0;
var logic={n:2,hot:false,
 init:function(){var s={deck:mk(),table:[],hands:[[],[]],cap:[[],[]],pis:[0,0],pc:[0,0],turn:no%2,last:-1,over:null,id:++no,ev:null};
   for(var i=0;i<4;i++)s.table.push(s.deck.pop());deal(s);return s},
 turn:function(s){return s.over?null:s.turn},over:function(s){return s.over},
 apply:function(s,seat,a){if(s.over)return{error:'Oyun bitti'};if(seat!==s.turn)return{error:'Sıra sende değil'};
   var h=s.hands[seat];if(typeof a.c!=='number'||a.c<0||a.c>=h.length)return{error:'Geçersiz hamle'};
   var c=h.splice(a.c,1)[0],top=s.table[s.table.length-1],ev=null;
   if(top&&(c.r===top.r||c.r===11)){var pis=s.table.length===1&&c.r===top.r;if(pis){var v=c.r===11?20:10;s.pis[seat]+=v;s.pc[seat]++;ev={t:'pisti',seat:seat,v:v}}
     s.cap[seat]=s.cap[seat].concat(s.table,[c]);s.table=[];s.last=seat;ev=ev||{t:'cap',seat:seat}}
   else{s.table.push(c);ev={t:'put',seat:seat}}
   ev.card=c;s.ev=ev;s.turn=1-seat;
   if(!s.hands[0].length&&!s.hands[1].length){if(s.deck.length)deal(s);else{if(s.table.length&&s.last>=0){s.cap[s.last]=s.cap[s.last].concat(s.table);s.table=[]}
     var a0=score(s,0),a1=score(s,1);s.over={winner:a0===a1?-1:(a0>a1?0:1),t:a0===a1?'Berabere':'Oyun bitti',sc:[a0,a1]}}}
   return{}},
 view:function(s,seat){return{hand:s.hands[seat],oh:s.hands[1-seat].length,top:s.table.length?s.table[s.table.length-1]:null,tn:s.table.length,deck:s.deck.length,cap:[s.cap[seat].length,s.cap[1-seat].length],pis:[s.pc[seat],s.pc[1-seat]],sc:s.over?[s.over.sc[seat],s.over.sc[1-seat]]:null,turn:s.turn,me:seat,ev:s.ev,id:s.id,n:s.cap[0].length+s.cap[1].length+s.table.length+s.deck.length*0+s.hands[0].length*17+s.hands[1].length*31}},
 bot:function(s,seat,level){var h=s.hands[seat],top=s.table[s.table.length-1],best=0,bs=-1e9;
   h.forEach(function(c,i){var sc=Math.random();
     if(level>1){var cap=top&&(c.r===top.r||c.r===11);
       if(cap){sc+=20;if(s.table.length===1&&c.r===top.r)sc+=15;sc+=s.table.length*2;if(c.r===11&&!(s.table.length>=3||s.table.length===1&&top.r!==11))sc-=(level>2?25:8);else if(c.r===11)sc-=3}
       else{sc-=pts(c)*2;if(c.r===11)sc-=6;if(top&&s.table.length===1&&level>2)sc+=0;if(s.table.length===1)sc-=2;
         // rakibe tek kart bırakma: kart az puanlıysa ve sayısı çok bilinenlerden
         }}
     if(sc>bs){bs=sc;best=i}});return{c:best}}};
window.YXPistiLogic=logic;
/* ---------- arayüz ---------- */
/* Kartlar SVG ile çizilir (özgün yüz ve figürler), masa yeşil keçe, sırt siyah-amber. Kurallara ve iletilere dokunmaz. */
var C,V=null,lastN=-1,lastId=-1,A='#ffb400',fxSig='';
function tex(){if(tex.ok||!window.OY)return;tex.ok=1;OY.css('pi-kece',OY.doku('kumas','#0a3a23','#14603e',4));OY.css('pi-ahsap',OY.doku('ceviz'))}
var CSS='.pw{display:grid;gap:8px;justify-items:center;align-content:start;--cw:70px;--ch:98px}'+
'.pc{position:relative;width:var(--cw);height:var(--ch);flex:none;user-select:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))}.pc svg{width:100%;height:100%;display:block}'+
'.pc.bk{background:linear-gradient(115deg,#141414 0 38%,'+A+' 38% 52%,#141414 52% 58%,#fff 58% 61%,#141414 61%);clip-path:polygon(8% 0,92% 0,100% 6%,100% 94%,92% 100%,8% 100%,0 94%,0 6%)}'+
'.pin{display:flex;justify-content:space-between;gap:8px;width:var(--tw)}.pin>div{flex:1;min-width:0;background:rgba(10,10,10,.75);padding:7px 10px;font-weight:800;font-size:.82rem;color:#b9b9b9;display:flex;align-items:center;gap:8px}'+
'.pin b{color:#fff;font-size:1rem}.pin .pk{background:'+A+';color:#0a0a0a;padding:1px 8px;font-weight:900;clip-path:polygon(4px 0,100% 0,calc(100% - 4px) 100%,0 100%)}.pin .sc{margin-left:auto;color:'+A+';font-size:1.1rem;font-weight:900}'+
'.poh{display:flex;justify-content:center;min-height:calc(var(--ch)*.62)}.poh .pc{--cw:calc(var(--cw0)*.62);--ch:calc(var(--ch0)*.62);margin:0 calc(var(--cw0)*-.12)}'+
'.poh .pc:nth-child(1){transform:rotate(-8deg) translateY(4px)}.poh .pc:nth-child(2){transform:rotate(-3deg)}.poh .pc:nth-child(3){transform:rotate(3deg)}.poh .pc:nth-child(4){transform:rotate(8deg) translateY(4px)}'+
'.ptb{position:relative;width:var(--tw);padding:12px;background:#3a2414 var(--pi-ahsap) center/200px;box-shadow:0 18px 36px rgba(0,0,0,.6)}'+
'.pfe{position:relative;height:calc(var(--ch)*1.28);display:flex;align-items:center;justify-content:center;background:#0f4a2e var(--pi-kece) center/220px;box-shadow:inset 0 0 40px rgba(0,0,0,.6);overflow:hidden}'+
'.pfe::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 70% at 50% 45%,rgba(255,240,200,.16),transparent 70%)}'+
'.pyi{position:relative;width:var(--cw);height:var(--ch)}.pyi .pc{position:absolute;left:0;top:0}'+
'.pde{position:absolute;left:14px;top:50%;transform:translateY(-50%);display:grid;justify-items:center;gap:4px;font-weight:900;font-size:.8rem;color:#fff}.pde .pc{--cw:calc(var(--cw0)*.6);--ch:calc(var(--ch0)*.6);box-shadow:3px 3px 0 #0a0a0a,6px 6px 0 #2a2a2a}'+
'.pn{position:absolute;right:12px;bottom:10px;background:rgba(0,0,0,.55);padding:3px 10px;font-weight:900;font-size:.82rem;color:#fff}'+
'.pst{text-align:center;font-weight:900;min-height:1.4em;color:#b9b9b9}.pst.me{color:'+A+'}'+
'.pmy{display:flex;justify-content:center;gap:calc(var(--cw)*.1);min-height:calc(var(--ch) + 14px);padding-top:12px}.pmy>div{cursor:pointer;transition:transform .15s}.pmy.on>div:hover{transform:translateY(-10px)}.pmy.on>div:active{transform:translateY(-14px) scale(.98)}.pmy:not(.on)>div{opacity:.55;cursor:default}'+
'.pmy.on>div.esle{transform:translateY(-8px)}.pmy.on>div.esle .pc{filter:drop-shadow(0 0 8px '+A+')}'+
'.pc.gel-a{animation:pga .42s cubic-bezier(.2,1,.4,1)}.pc.gel-u{animation:pgu .42s cubic-bezier(.2,1,.4,1)}@keyframes pga{from{transform:translateY(160%) rotate(20deg);opacity:.3}}@keyframes pgu{from{transform:translateY(-160%) rotate(-20deg);opacity:.3}}'+
'.pc.sup-a{animation:psa .7s ease-in forwards}.pc.sup-u{animation:psu .7s ease-in forwards}@keyframes psa{0%{transform:scale(1.08)}35%{transform:scale(1.12)}100%{transform:translateY(220%) scale(.6);opacity:0}}@keyframes psu{0%{transform:scale(1.08)}35%{transform:scale(1.12)}100%{transform:translateY(-220%) scale(.6);opacity:0}}'+
'.pfx{position:absolute;left:50%;top:50%;z-index:5;transform:translate(-50%,-50%) rotate(-6deg);background:'+A+';color:#0a0a0a;font-weight:900;font-style:italic;font-size:calc(var(--ch)*.32);padding:4px 26px;white-space:nowrap;clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);animation:pfx 1.6s cubic-bezier(.2,1.3,.4,1) forwards;pointer-events:none}'+
'@keyframes pfx{0%{transform:translate(-50%,-50%) rotate(-6deg) scale(.3);opacity:0}15%{transform:translate(-50%,-50%) rotate(-6deg) scale(1.1);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-90%) rotate(-6deg) scale(1);opacity:0}}'+
'.gen .pw{grid-template-columns:minmax(0,1fr) 190px;grid-template-rows:auto auto auto auto;column-gap:14px;align-items:center;min-height:var(--gh);align-content:center}'+
'.gen .poh,.gen .ptb,.gen .pst,.gen .pmy{grid-column:1}.gen .pin{grid-column:2;grid-row:1/5;flex-direction:column;width:auto;align-self:center}.gen .pin>div{flex:none;flex-wrap:wrap}';
function $(i){return document.getElementById(i)}
var SUP=['<circle cx="10" cy="6" r="4.4"/><circle cx="5" cy="11.6" r="4.4"/><circle cx="15" cy="11.6" r="4.4"/><path d="M8.6 10h2.8l2.2 9H6.4z"/>',
 '<path d="M10 0l8 10-8 10-8-10z"/>',
 '<path d="M10 19C3 13 0 9.6 0 5.8A5.2 5.2 0 0 1 10 3.6a5.2 5.2 0 0 1 10 2.2C20 9.6 17 13 10 19z"/>',
 '<path d="M10 0c4 5 10 7.6 10 12a4.6 4.6 0 0 1-8.6 2.2L13 19H7l1.6-4.8A4.6 4.6 0 0 1 0 12C0 7.6 6 5 10 0z"/>'];
var SAD=['Sinek','Karo','Kupa','Maça'];
/* figür başlıkları: Vale tüylü şapka, Kız taç, Papaz büyük taç (özgün, basit çizim) */
var FIG={11:'<path d="M30 52h40l-4-12H34z" fill="#0a0a0a"/><path d="M62 40c8-14 16-18 22-16-6 4-10 10-14 18z" fill="'+A+'"/>',
 12:'<path d="M30 52l4-16 8 9 8-13 8 13 8-9 4 16z" fill="'+A+'"/><circle cx="50" cy="30" r="3.4" fill="#fff"/>',
 13:'<path d="M28 52l3-20 10 10 9-16 9 16 10-10 3 20z" fill="'+A+'"/><path d="M28 52h44v5H28z" fill="#0a0a0a"/><circle cx="50" cy="25" r="3.6" fill="#0a0a0a"/>'};
function cardSvg(c){var red=c.s===1||c.s===2,col=red?'#d8312a':'#161616',rk=RK[c.r],su=SUP[c.s],
  k=function(x,y,s,r){return'<g transform="translate('+x+' '+y+') rotate('+(r||0)+') scale('+s+')" fill="'+col+'">'+su+'</g>'},
  t='<svg viewBox="0 0 100 140" aria-hidden="true"><path d="M8 0h84l8 8v124l-8 8H8l-8-8V8z" fill="#fffdf8"/>'+
  '<text x="7" y="26" font-size="'+(rk.length>1?21:25)+'" font-weight="900" fill="'+col+'" font-family="Bricolage Grotesque,system-ui,sans-serif" letter-spacing="-1">'+rk+'</text>'+k(8,31,.72)+
  '<g transform="rotate(180 50 70)"><text x="7" y="26" font-size="'+(rk.length>1?21:25)+'" font-weight="900" fill="'+col+'" font-family="Bricolage Grotesque,system-ui,sans-serif" letter-spacing="-1">'+rk+'</text>'+k(8,31,.72)+'</g>';
  if(c.r>=11)t+='<path d="M30 40h44l-4 62H26z" fill="#f3ecdc"/>'+FIG[c.r]+'<text x="50" y="92" text-anchor="middle" font-size="40" font-style="italic" font-weight="900" fill="'+col+'" font-family="Bricolage Grotesque,system-ui,sans-serif">'+rk+'</text>'+k(42,96,.8);
  else if(c.r===1)t+=k(24,44,2.6);
  else t+=k(32,52,1.8)+(c.r>=10?'<path d="M30 100h40" stroke="'+col+'" stroke-width="0"/>':'');
  return t+'</svg>'}
function card(c,cls){return'<div class="pc '+(cls||'')+'" role="img" aria-label="'+T(SAD[c.s])+' '+RK[c.r]+'">'+cardSvg(c)+'</div>'}
function boyut(){var b=C.box&&C.box(),W=b?b.w:Math.min(innerWidth-28,560),H=b?b.h:600,wide=b&&b.wide,cw,tw;
  if(wide){tw=Math.min(W-204,700);var ch=(H-12-24-24-30)/(.62+1.28+1)-2;cw=Math.min(96,ch/1.4,(tw-40)/4.6)}
  else{tw=Math.min(W,520);cw=Math.min(88,(tw-24)/4.5,(H-150)/(1.4*(.62+1.28+1)))}
  cw=Math.max(42,Math.floor(cw));var o=$('pw');o.style.setProperty('--tw',Math.floor(tw)+'px');o.style.setProperty('--cw',cw+'px');o.style.setProperty('--ch',Math.round(cw*1.4)+'px');o.style.setProperty('--cw0',cw+'px');o.style.setProperty('--ch0',Math.round(cw*1.4)+'px')}
var ui={mount:function(r,ctx){C=ctx;lastN=-1;lastId=-1;fxSig='';tex();
  if(!$('pi-css')){var s=document.createElement('style');s.id='pi-css';s.textContent=CSS;document.head.appendChild(s)}
  r.innerHTML='<div class="pw" id="pw"><div class="pin" id="pin"></div><div class="poh" id="poh"></div><div class="ptb"><div class="pfe" id="ptb"></div></div><div class="pst" id="pst"></div><div class="pmy" id="pmy"></div></div>';
  r.addEventListener('click',function(e){var c=e.target.closest('[data-c]');if(c&&V&&V.turn===V.me&&!V.sc)C.send({c:+c.dataset.c})})},
 view:function(v,meta){V=v;var yeni=false;if(v.id!==lastId){lastId=v.id;lastN=-1}if(v.n!==lastN){if(lastN>=0&&v.ev){yeni=true;C.sfx(v.ev.t==='pisti'?'win':v.ev.t==='cap'?'good':'tap')}lastN=v.n}draw(meta,yeni)}};
function seed(c){return((c.r*7+c.s*13)%9)-4}
function draw(meta,yeni){var over=meta&&meta.over,m=V.turn===V.me&&!over,ev=yeni?V.ev:null;boyut();
  var oh='';for(var i=0;i<V.oh;i++)oh+='<div class="pc bk"></div>';$('poh').innerHTML=oh;
  var yi='';
  if(V.top){var alt=Math.min(V.tn-1,3);for(var k=alt;k>=1;k--)yi+='<div class="pc bk" style="transform:rotate('+(k*9-14)+'deg) translate('+(k*3)+'px,'+(-k*2)+'px)"></div>';
    var gel=ev&&ev.t==='put'?(ev.seat===V.me?' gel-a':' gel-u'):'';yi+='<div class="pc'+gel+'" style="transform:rotate('+seed(V.top)+'deg)">'+cardSvg(V.top)+'</div>'}
  else if(ev&&ev.card&&(ev.t==='cap'||ev.t==='pisti'))yi+='<div class="pc '+(ev.seat===V.me?'sup-a':'sup-u')+'">'+cardSvg(ev.card)+'</div>';
  var h='<div class="pde"><div class="pc bk"></div><span>'+V.deck+'</span></div><div class="pyi">'+yi+'</div>'+(V.tn>1?'<div class="pn">'+V.tn+' '+T('kart')+'</div>':'');
  if(!V.top&&!(ev&&ev.card))h+='<span style="position:absolute;opacity:.55;font-weight:800;color:#fff">'+T('Masa boş')+'</span>';
  if(ev&&ev.t==='pisti')h+='<div class="pfx">'+T('Pişti')+'! +'+ev.v+'</div>';
  $('ptb').innerHTML=h;
  var top=V.top;$('pmy').className='pmy'+(m?' on':'');$('pmy').innerHTML=V.hand.map(function(c,i){var es=m&&top&&(c.r===top.r||c.r===11);return'<div data-c="'+i+'" role="button" class="'+(es?'esle':'')+'">'+card(c)+'</div>'}).join('');
  function kutu(k,ad){return'<div><span>'+ad+'</span><b>'+V.cap[k]+'</b> '+T('kart')+(V.pis[k]?' <span class="pk">'+T('Pişti')+' ×'+V.pis[k]+'</span>':'')+(V.sc?'<span class="sc">'+V.sc[k]+' '+T('puan')+'</span>':'')+'</div>'}
  $('pin').innerHTML=kutu(1,T('Rakip'))+kutu(0,T('Sen'));
  var st=$('pst');st.className='pst'+(m?' me':'');st.textContent=over?'':(m?T('Sıra sende'):T('Rakibin sırası'))}
/* menü kapağı */
function kapak(){return OY.tuval(560,190,function(x,W,H){OY.dose(x,OY.doku('kumas','#0a3a23','#14603e',4),0,0,W,H,.8);x.fillStyle=OY.rad(x,W/2,H*.5,W*.6,['rgba(255,240,200,.2)','rgba(0,0,0,0)','rgba(0,0,0,.55)']);x.fillRect(0,0,W,H);
  function kart(X,Y,a,r,s){x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(-36,-48,78,108);x.fillStyle='#fffdf8';OY.rr(x,-40,-56,80,112,6);x.fill();var red=s===1||s===2;x.fillStyle=red?'#d8312a':'#161616';
    x.font='900 24px "Bricolage Grotesque",system-ui';x.textAlign='left';x.textBaseline='top';x.fillText(RK[r],-33,-50);var d=(SUP[s].match(/d="([^"]+)"/)||[])[1];if(d){x.save();x.translate(-17,-17);x.scale(1.9,1.9);x.fill(new Path2D(d));x.restore()}
    else{x.beginPath();x.arc(0,-8,8,0,7);x.arc(-10,4,8,0,7);x.arc(10,4,8,0,7);x.fill();x.fillRect(-3,2,6,18)}x.restore()}
  function sirt(X,Y,a){x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='#141414';OY.rr(x,-40,-56,80,112,6);x.fill();x.save();OY.rr(x,-40,-56,80,112,6);x.clip();x.fillStyle='#ffb400';OY.yol(x,[-10,-56,14,-56,-24,56,-48,56]);x.fill();x.fillStyle='#fff';OY.yol(x,[20,-56,26,-56,-12,56,-18,56]);x.fill();x.restore();x.restore()}
  sirt(W*.2,H*.5,-.25);sirt(W*.2+16,H*.5,-.1);kart(W*.47,H*.52,-.18,11,0);kart(W*.47+64,H*.5,.02,10,1);kart(W*.47+128,H*.54,.2,1,2);
  x.save();x.translate(W*.82,H*.3);x.rotate(-.1);x.fillStyle='#ffb400';OY.yol(x,[-58,-18,66,-18,58,18,-66,18]);x.fill();x.fillStyle='#0a0a0a';x.font='italic 900 26px "Bricolage Grotesque",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(T('Pişti').toUpperCase()+'!',0,1);x.restore()},1.5).toDataURL()}
if(window.YXRoom)YXRoom.start({id:'pisti',title:'Pişti',logic:logic,ui:ui,art:kapak,intro:T('Masadaki üstteki kartla aynı sayıyı ya da Vale (J) at, tüm kartları topla. Tek kartı kapatırsan Pişti! Arkadaşınla oda kur ya da bota karşı oyna.')});
})();
