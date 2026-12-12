/* Yaxest Satranç: oda mantığı ve arayüz (motor: engine.js) */
(function(){
'use strict';
var E=window.YXChess,T=function(s){return window.YT?YT(s):s};
var gameNo=0;
var GL={1:'♚',2:'♛',3:'♜',4:'♝',5:'♞',6:'♟'};
function glyph(v){var a=Math.abs(v);return['','♟','♞','♝','♜','♛','♚'][a]+'︎'}
var REASON={mat:'Şah mat',pat:'Pat (berabere)','50':'Berabere (50 hamle)',tekrar:'Berabere (tekrar)',yetersiz:'Berabere (yetersiz taş)'};

var logic={n:2,hot:true,
 init:function(n,o){var white=gameNo%2;gameNo++;return{st:E.startPos(),white:white,last:null,over:null,offer:-1,moves:0,id:gameNo}},
 col:function(s,seat){return seat===s.white?1:-1},
 turn:function(s){if(s.over)return null;return s.st.turn===1?s.white:1-s.white},
 over:function(s){return s.over},
 apply:function(s,seat,a){
   if(s.over)return{error:'Oyun bitti'};
   if(a.resign){s.over={winner:1-seat,t:'Teslim oldu'};return{}}
   if(a.draw==='offer'){s.offer=seat;return{}}
   if(a.draw==='decline'){s.offer=-1;return{}}
   if(a.draw==='accept'){if(s.offer>=0&&s.offer!==seat){s.over={winner:-1,t:'Berabere (anlaşma)'};return{}}return{error:'Geçersiz hamle'}}
   if(a.mv){if(logic.turn(s)!==seat)return{error:'Sıra sende değil'};
     var m=E.play(s.st,a.mv[0],a.mv[1],a.mv[2]);if(!m)return{error:'Geçersiz hamle'};
     s.last=[m.f,m.t];s.moves++;s.offer=-1;s.cap=!!m.cap;
     var r=E.status(s.st);if(r){s.over={winner:r.winner===0?-1:(r.winner===1?s.white:1-s.white),t:REASON[r.r]}}
     return{}}
   return{error:'Geçersiz hamle'}},
 view:function(s,seat){return{fen:E.toFen(s.st),me:logic.col(s,seat),last:s.last,offer:s.offer,n:s.moves,id:s.id,cap:s.cap,white:s.white,chk:E.inCheck(s.st,s.st.turn)}},
 bot:function(s,seat,level){var m=E.bestMove(s.st,level);return m?{mv:[m.f,m.t,m.p||0]}:null}};

/* ---------------- arayüz ---------------- */
/* Taşlar özgün SVG çizimdir (bir kez <symbol> olarak eklenir), tahta ceviz çerçeveli. Kurallara ve iletilere dokunmaz. */
var C=null,root,sel=-1,lastN=-1,lastId=-1,V=null,STATE=null,resArm=0,kay=null,A='#ffb400';
var TAS={1:['Piyon','<path d="M22.5 7a6 6 0 0 1 3.6 10.8c2.2 1 3.4 2.6 3.4 4.2h-14c0-1.6 1.2-3.2 3.4-4.2A6 6 0 0 1 22.5 7z"/><path d="M16.5 22h12c.5 5 2.5 8.5 5.5 11.5H11c3-3 5-6.5 5.5-11.5z"/><path d="M9 33.5h27a2 2 0 0 1 2 2V39H7v-3.5a2 2 0 0 1 2-2z"/>'],
 2:['At','<path d="M12 33.5c0-5 2.5-8 6-11.5-2.6.6-5.2.4-7-1.4-1.6-1.6-1.2-4 .4-5.6l6.4-6.2.8-4.3 3.4 3c7.4 1 12.5 7 12.5 16.5 0 3.4-.4 6.3-1 9.5z"/><path d="M9 33.5h27a2 2 0 0 1 2 2V39H7v-3.5a2 2 0 0 1 2-2z"/>','<circle cx="19.6" cy="13.6" r="1.6"/><path d="M27 9.5c3.5 3 5 7 5.2 13" fill="none" stroke-width="1.8" stroke-linecap="round"/>'],
 3:['Fil','<circle cx="22.5" cy="5.6" r="2.4"/><path d="M22.5 8c6 4.4 7.6 10.4 3.4 15.4h-6.8C14.9 18.4 16.5 12.4 22.5 8z"/><path d="M17 23.4h11c.6 4.4 2.8 7.4 5.6 10.1H11.4c2.8-2.7 5-5.7 5.6-10.1z"/><path d="M9 33.5h27a2 2 0 0 1 2 2V39H7v-3.5a2 2 0 0 1 2-2z"/>','<path d="M25.6 12.4l-5.2 5.4" fill="none" stroke-width="2" stroke-linecap="round"/>'],
 4:['Kale','<path d="M11 7h4.4v3.2h3.6V7h7v3.2h3.6V7H34v9.2l-3 2H14l-3-2z"/><path d="M15 18.2h15l1.6 15.3H13.4z"/><path d="M9 33.5h27a2 2 0 0 1 2 2V39H7v-3.5a2 2 0 0 1 2-2z"/>','<path d="M14.5 18.2h16" fill="none" stroke-width="1.6"/>'],
 5:['Vezir','<circle cx="9.5" cy="11" r="2.6"/><circle cx="17" cy="7.6" r="2.6"/><circle cx="28" cy="7.6" r="2.6"/><circle cx="35.5" cy="11" r="2.6"/><circle cx="22.5" cy="5.6" r="2.6"/><path d="M10 13l4.6 10h15.8L35 13l-6.4 5.4L28 10l-5.5 7.6L17 10l-.6 8.4z"/><path d="M14.6 23h15.8l2.2 10.5H12.4z"/><path d="M9 33.5h27a2 2 0 0 1 2 2V39H7v-3.5a2 2 0 0 1 2-2z"/>','<path d="M14 26.5h17" fill="none" stroke-width="1.6"/>'],
 6:['Şah','<path d="M21 2.5h3v3.4h3.4v3H24V13h-3V8.9h-3.4v-3H21z"/><path d="M22.5 13c-3.4-2.6-10.6-1.8-10.6 3.8 0 2.8 1.6 4.8 3.2 6.2h14.8c1.6-1.4 3.2-3.4 3.2-6.2 0-5.6-7.2-6.4-10.6-3.8z"/><path d="M15.1 23h14.8l2.4 10.5H12.7z"/><path d="M9 33.5h27a2 2 0 0 1 2 2V39H7v-3.5a2 2 0 0 1 2-2z"/>','<path d="M14 26.5h17" fill="none" stroke-width="1.6"/>']};
function sprite(){if(document.getElementById('cp-sprite'))return;var h='<svg id="cp-sprite" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
  '<linearGradient id="cp-gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#ece5d6"/><stop offset="1" stop-color="#c8bca2"/></linearGradient>'+
  '<linearGradient id="cp-gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset=".45" stop-color="#1b1b1b"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>';
  for(var k=1;k<=6;k++){var t=TAS[k];
    h+='<symbol id="cp-w'+k+'" viewBox="0 0 45 45"><g fill="url(#cp-gw)" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round">'+t[1]+'</g>'+(t[2]?'<g fill="#1a1a1a" stroke="#1a1a1a">'+t[2]+'</g>':'')+'</symbol>';
    h+='<symbol id="cp-b'+k+'" viewBox="0 0 45 45"><g fill="url(#cp-gb)" stroke="#000" stroke-width="1.5" stroke-linejoin="round">'+t[1]+'</g>'+(t[2]?'<g fill="'+A+'" stroke="'+A+'">'+t[2]+'</g>':'')+'<path d="M8.6 35.2h27.8" stroke="'+A+'" stroke-width="1.2" opacity=".85"/></symbol>'}
  document.body.insertAdjacentHTML('beforeend',h+'</svg>')}
function tas(v,cls){var a=Math.abs(v);return'<svg class="pc '+(cls||'')+'" viewBox="0 0 45 45" aria-hidden="true"><use href="#cp-'+(v>0?'w':'b')+a+'"/></svg>'}
function tex(){if(tex.ok||!window.OY)return;tex.ok=1;OY.css('cb-ahsap',OY.doku('ceviz'));OY.css('cb-acik',OY.doku('cam','#e8d3a8','#f6e8c8',4));OY.css('cb-koyu',OY.doku('ahsap','#7a4f2c','#a06a3e',6))}
var CSS='.cb{display:grid;gap:6px;justify-items:center;align-content:start;--s:340px}'+
'.cfr{position:relative;padding:var(--fr);background:#2e1a0c var(--cb-ahsap) center/200px;box-shadow:0 18px 40px rgba(0,0,0,.6)}'+
'.cbd{width:var(--s);height:var(--s);display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);touch-action:manipulation;box-shadow:0 0 0 2px rgba(0,0,0,.35)}'+
'.cs{position:relative;display:grid;place-items:center;cursor:pointer;background:#ecd9b0 var(--cb-acik) center/180px}.cs.d{background:#9a6a45 var(--cb-koyu) center/160px}'+
'.cs::before{content:"";position:absolute;inset:0;pointer-events:none}.cs.lm::before{background:rgba(255,180,0,.5)}.cs.sel::before{background:rgba(255,255,255,.55)}'+
'.cs.chk::before{background:radial-gradient(circle,rgba(230,30,20,.95) 0,rgba(230,30,20,.7) 35%,transparent 72%)}'+
'.cs .pc{position:relative;width:88%;height:88%;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4));z-index:1}.cs .pc.kay{animation:ckay .28s cubic-bezier(.3,.9,.4,1)}@keyframes ckay{from{transform:translate(calc(var(--dx)*113.6%),calc(var(--dy)*113.6%))}}'+
'.cs .dot{position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(10,10,10,.35);pointer-events:none;z-index:2}.cs .ring{position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(circle,transparent 58%,rgba(10,10,10,.4) 60%)}'+
'.cs .rk,.cs .fl{position:absolute;font-weight:900;font-size:calc(var(--s)/8*.2);line-height:1;pointer-events:none;color:#6a4626}.cs.d .rk,.cs.d .fl{color:#f3e2bf}.cs .rk{left:3px;top:3px}.cs .fl{right:3px;bottom:2px}'+
'.cc{width:var(--s);min-height:calc(var(--s)/8*.5 + 4px);display:flex;align-items:center;gap:0;color:#b9b9b9;padding:0 2px;flex-wrap:wrap}.cc .pc{width:calc(var(--s)/8*.45);height:calc(var(--s)/8*.45);margin-right:-4px}.cc b{margin-left:auto;font-size:.9rem;color:'+A+';font-weight:900}'+
'.cst{text-align:center;min-height:1.4em;font-weight:900;color:#b9b9b9}.cst.me{color:'+A+'}.cst.chk{color:#ff5a3c}'+
'.ca{display:flex;gap:8px;width:var(--s);max-width:100%}.ca button{flex:1}.cof{width:var(--s);max-width:100%;background:'+A+';color:#0a0a0a;padding:10px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cof[hidden]{display:none}.cof span{flex:1;font-weight:900}html body .cof .rbtn{background:#0a0a0a!important;color:#fff!important;min-height:44px!important;padding:0 18px!important}'+
'.cpro{position:absolute;inset:0;background:rgba(10,10,10,.82);display:flex;align-items:center;justify-content:center;gap:10px;z-index:5}.cpro[hidden]{display:none}.cpro button{width:calc(var(--s)/8*1.15);height:calc(var(--s)/8*1.15);border:0;background:#ecd9b0;padding:6px;clip-path:polygon(10% 0,100% 0,90% 100%,0 100%)}.cpro button:hover{background:'+A+'}.cpro .pc{width:100%;height:100%}'+
'.gen .cb{grid-template-columns:auto minmax(170px,230px);grid-template-rows:auto auto auto auto 1fr auto;column-gap:16px;align-items:start;justify-content:center;justify-items:stretch}'+
'.gen .cfr{grid-column:1;grid-row:1/7}.gen .cc,.gen .cst,.gen .cof,.gen .ca{grid-column:2;width:auto}.gen #ccT{grid-row:1}.gen .cst{grid-row:2;text-align:left;padding-top:6px}.gen .cof{grid-row:3}.gen .ca{grid-row:4;flex-direction:column}.gen #ccB{grid-row:6;align-self:end}';
function boyut(){var b=C.box&&C.box(),W=b?b.w:Math.min(innerWidth-28,560),H=b?b.h:600,wide=b&&b.wide,s;
  if(wide)s=Math.min(H-4,W-250);else s=Math.min(W,600,H-150);s=Math.max(200,s);var fr=Math.max(8,Math.round(s*.03));s=Math.floor((s-2*fr)/8)*8;
  var c=$('cbw');c.style.setProperty('--s',s+'px');c.style.setProperty('--fr',fr+'px')}
var INIT={1:8,2:2,3:2,4:2,5:1};
function counts(b){var c={1:{1:0,2:0,3:0,4:0,5:0},'-1':{1:0,2:0,3:0,4:0,5:0}};for(var i=0;i<128;i++){if(!E.on(i))continue;var v=b[i];if(!v)continue;var a=Math.abs(v);if(a<6)c[v>0?1:-1][a]++}return c}
var ui={
 mount:function(r,ctx){C=ctx;root=r;sel=-1;lastN=-1;lastId=-1;sprite();tex();
   if(!document.getElementById('cb-css')){var st=document.createElement('style');st.id='cb-css';st.textContent=CSS;document.head.appendChild(st)}
   r.innerHTML='<div class="cb" id="cbw"><div class="cc" id="ccT"></div><div class="cfr"><div class="cbd" id="cbd"></div><div class="cpro" id="cpro" hidden></div></div><div class="cst" id="cst"></div><div class="cof" id="cof" hidden><span id="cofx"></span><button class="rbtn" id="cok">'+T('Kabul')+'</button><button class="rbtn" id="cno">'+T('Reddet')+'</button></div><div class="ca"><button class="rbtn alt" id="cdr">'+T('Beraberlik öner')+'</button><button class="rbtn alt" id="crs">'+T('Teslim ol')+'</button></div><div class="cc" id="ccB"></div></div>';
   $('cdr').hidden=!!ctx.hot;
   $('cdr').onclick=function(){ctx.send({draw:'offer'});$('cdr').disabled=true};
   $('crs').onclick=function(){var b=$('crs');if(resArm){ctx.send({resign:1});resArm=0}else{resArm=1;b.textContent=T('Emin misin?');setTimeout(function(){resArm=0;b.textContent=T('Teslim ol')},2800)}};
   $('cok').onclick=function(){ctx.send({draw:'accept'})};$('cno').onclick=function(){ctx.send({draw:'decline'})};
   r.addEventListener('click',function(e){var t=e.target.closest('.cs');if(!t||!V)return;tap(+t.dataset.q)})},
 view:function(v,meta){V=v;STATE=E.fromFen(v.fen);
   if(v.id!==lastId){sel=-1;lastId=v.id;lastN=-1}
   if(v.n!==lastN){if(lastN>=0){C.sfx(v.cap?'good':'tap');kay=v.last}lastN=v.n;sel=-1}
   draw(meta)}
};
function $(i){return document.getElementById(i)}
function flip(){return !C.hot&&V.me===-1}
function legalFrom(f){return E.legal(STATE).filter(function(m){return m.f===f})}
function tap(q){if(!STATE||STATE.turn!==V.me)return;
  var v=STATE.b[q];
  if(sel>=0){var ms=legalFrom(sel).filter(function(m){return m.t===q});
    if(ms.length){if(ms[0].p){promo(sel,q,ms.map(function(m){return m.p}));return}C.send({mv:[sel,q,0]});sel=-1;draw();return}}
  if(v&&(v>0?1:-1)===V.me&&sel!==q){sel=q;C.sfx('tap')}else sel=-1;draw()}
function promo(f,t,list){var p=$('cpro');p.hidden=false;p.innerHTML=list.map(function(x){return'<button data-p="'+x+'" aria-label="'+T(TAS[x][0])+'">'+tas(x*V.me)+'</button>'}).join('');
  p.onclick=function(e){var b=e.target.closest('button');if(!b)return;p.hidden=true;C.send({mv:[f,t,+b.dataset.p]});sel=-1;draw()}}
function draw(meta){boyut();
  var b=STATE.b,fl=flip(),moves=sel>=0?legalFrom(sel):[],tg={};moves.forEach(function(m){tg[m.t]=1});
  var kq=STATE.k[STATE.turn],html='',k=kay;kay=null;
  for(var rr=0;rr<8;rr++){for(var cc=0;cc<8;cc++){var r=fl?rr:7-rr,c=fl?7-cc:cc,q=r*16+c,v=b[q],dark=(r+c)%2===0;
    var cls='cs'+(dark?' d':'')+(V.last&&(V.last[0]===q||V.last[1]===q)?' lm':'')+(sel===q?' sel':'')+(V.chk&&kq===q?' chk':''),pk='',st='';
    if(v&&k&&k[1]===q){var f=k[0],fr2=f>>4,fc=f&7,dx=(fl?(c-fc):(fc-c)),dy=(fl?(fr2-r):(r-fr2));pk='kay';st=' style="--dx:'+dx+';--dy:'+dy+'"'}
    html+='<div class="'+cls+'" data-q="'+q+'" role="button" aria-label="'+E.sqName(q)+(v?' '+T(TAS[Math.abs(v)][0]):'')+'"'+st+'>'+(cc===0?'<span class="rk">'+(r+1)+'</span>':'')+(rr===7?'<span class="fl">'+'abcdefgh'[c]+'</span>':'')+
     (v?tas(v,pk):'')+(tg[q]?(v?'<span class="ring"></span>':'<span class="dot"></span>'):'')+'</div>'}}
  $('cbd').innerHTML=html;
  var cn=counts(b),own=V.me,opp=-V.me;
  function lost(side){var s='',sc=0;[5,4,3,2,1].forEach(function(a){var n=Math.max(0,INIT[a]-cn[side][a]);for(var i=0;i<n;i++)s+=tas(a*side);sc+=n*({1:1,2:3,3:3,4:5,5:9}[a])});return{h:s,s:sc}}
  var lo=lost(opp),lm=lost(own),adv=lo.s-lm.s;
  $('ccB').innerHTML=lo.h+(adv>0?'<b>+'+adv+'</b>':'');$('ccT').innerHTML=lm.h+(adv<0?'<b>+'+(-adv)+'</b>':'');
  var st=$('cst'),over=meta&&meta.over;
  if(over)st.textContent='';else{var mine=STATE.turn===V.me&&!C.hot;st.className='cst'+(mine?' me':'')+(V.chk?' chk':'');
    st.textContent=(C.hot?'':T(V.me===1?'Beyazsın':'Siyahsın')+' · ')+(V.chk?T('Şah!')+' ':'')+(C.hot?T(STATE.turn===1?'Beyaz oynuyor':'Siyah oynuyor'):mine?T('Sıra sende'):T('Rakibin sırası'))}
  var of=$('cof');if(V.offer>=0&&!over){if(V.offer!==C.seat){of.hidden=false;$('cofx').textContent=T('Rakip beraberlik teklif ediyor');$('cok').hidden=false;$('cno').hidden=false}else{of.hidden=false;$('cofx').textContent=T('Teklif gönderildi');$('cok').hidden=true;$('cno').hidden=true}}else{of.hidden=true;$('cdr').disabled=false}
  $('crs').disabled=!!over;$('cdr').disabled=!!over||V.offer>=0;
  $('cpro').hidden=true}

/* menü kapağı */
function kapak(){return OY.tuval(560,190,function(x,W,H){x.fillStyle='#2e1a0c';x.fillRect(0,0,W,H);var q=46,o=-12;
  for(var r=0;r<5;r++)for(var c=0;c<13;c++){x.fillStyle=(r+c)%2?'#9a6a45':'#ecd9b0';x.fillRect(o+c*q,o+r*q,q,q)}
  x.fillStyle=OY.lin(x,0,0,W,0,['rgba(10,10,10,.1)','rgba(10,10,10,.55)']);x.fillRect(0,0,W,H);
  function tas(k,b,X,Y,s){var t=TAS[k][1]+(TAS[k][2]||'');x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle=b?'#151515':'#f4f0e6';x.strokeStyle=b?'#000':'#1a1a1a';x.lineWidth=1.5;x.lineJoin='round';
    (TAS[k][1].match(/d="[^"]+"/g)||[]).forEach(function(m){var p=new Path2D(m.slice(3,-1));x.fill(p);x.stroke(p)});(TAS[k][1].match(/<circle[^>]+>/g)||[]).forEach(function(m){var a=m.match(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/);x.beginPath();x.arc(+a[1],+a[2],+a[3],0,7);x.fill();x.stroke()});
    x.strokeStyle=b?'#ffb400':'#1a1a1a';x.lineWidth=1.8;(TAS[k][2]&&TAS[k][2].match(/d="[^"]+"/g)||[]).forEach(function(m){x.stroke(new Path2D(m.slice(3,-1)))});x.restore()}
  x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;x.shadowOffsetY=8;tas(2,1,W*.08,52,2.9);tas(6,0,W*.34,30,3.4);tas(5,1,W*.58,40,3.2);tas(1,0,W*.8,72,2.6)},1.5).toDataURL()}
if(window.YXRoom)YXRoom.start({id:'satranc',title:'Satranç',logic:logic,ui:ui,art:kapak,intro:T('Arkadaşınla oda kur, kodu paylaş. Tam kurallı satranç: rok, en passant, terfi. Bot ile de oynayabilirsin.')});
window.YXChessLogic=logic;
})();
