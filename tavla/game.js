/* Yaxest Tavla: tam kurallı (zarların tamamı oynanmak zorunda), oda mantığı + arayüz */
(function(){
'use strict';
var T=function(s){return window.YT?YT(s):s},no=0,OFF=99;
function start(){var p=new Array(24).fill(0);p[23]=2;p[12]=5;p[7]=3;p[5]=5;p[0]=-2;p[11]=-5;p[16]=-3;p[18]=-5;return p}
function cl(s){return{pts:s.pts.slice(),bar:s.bar.slice(),off:s.off.slice(),dice:s.dice.slice()}}
function sg(p){return p?-1:1}
function dist(p,i){return p?24-i:i+1}
function allHome(s,p){if(s.bar[p])return false;for(var i=0;i<24;i++)if(s.pts[i]*sg(p)>0&&dist(p,i)>6)return false;return true}
function gen(s,p,d){var m=[],sn=sg(p),dir=p?1:-1;
  if(s.bar[p]){var t=p?d-1:24-d;if(s.pts[t]*sn>=-1)m.push({f:-1,t:t,d:d});return m}
  var home=allHome(s,p),far=0;
  for(var i=0;i<24;i++)if(s.pts[i]*sn>0)far=Math.max(far,dist(p,i));
  for(var i=0;i<24;i++){if(s.pts[i]*sn<=0)continue;var t=i+dir*d;
    if(t>=0&&t<24){if(s.pts[t]*sn>=-1)m.push({f:i,t:t,d:d})}
    else if(home){var ds=dist(p,i);if(ds===d||(d>ds&&far<=ds))m.push({f:i,t:OFF,d:d})}}
  return m}
function doMove(s,p,m){var sn=sg(p);if(m.f<0)s.bar[p]--;else s.pts[m.f]-=sn;
  var hit=false;if(m.t===OFF)s.off[p]++;else{if(s.pts[m.t]*sn===-1){s.pts[m.t]=0;s.bar[1-p]++;hit=true}s.pts[m.t]+=sn}
  var k=s.dice.indexOf(m.d);if(k>=0)s.dice.splice(k,1);return hit}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
function depth(s,p){if(!s.dice.length)return 0;var best=0;
  uniq(s.dice).forEach(function(d){gen(s,p,d).forEach(function(m){var c=cl(s);doMove(c,p,m);best=Math.max(best,1+depth(c,p))})});return best}
function legal(s,p){var all=[];uniq(s.dice).forEach(function(d){gen(s,p,d).forEach(function(m){all.push(m)})});
  if(!all.length)return[];var best=depth(s,p),out=all.filter(function(m){var c=cl(s);doMove(c,p,m);return 1+depth(c,p)===best});
  if(best===1&&s.dice.length===2&&s.dice[0]!==s.dice[1]){var hi=Math.max(s.dice[0],s.dice[1]);var h=out.filter(function(m){return m.d===hi});if(h.length)out=h}
  return out}
function pass(s){s.turn=1-s.turn;s.dice=[];s.rolled=false}
var logic={n:2,hot:true,
 init:function(){return{pts:start(),bar:[0,0],off:[0,0],turn:no%2,dice:[],roll:[],rolled:false,over:null,last:null,id:++no,skip:false}},
 turn:function(s){return s.over?null:s.turn},over:function(s){return s.over},
 legal:function(s,p){return legal(s,p)},
 apply:function(s,seat,a){if(s.over)return{error:'Oyun bitti'};if(seat!==s.turn)return{error:'Sıra sende değil'};
   if(a.roll){if(s.rolled)return{error:'Geçersiz hamle'};var x=1+Math.floor(Math.random()*6),y=1+Math.floor(Math.random()*6);s.roll=[x,y];s.dice=x===y?[x,x,x,x]:[x,y];s.rolled=true;s.skip=false;s.last=null;
     if(!legal(s,seat).length){s.skip=true;pass(s)}return{}}
   if(a.mv){if(!s.rolled)return{error:'Geçersiz hamle'};var L=legal(s,seat),m=null;for(var i=0;i<L.length;i++)if(L[i].f===a.mv[0]&&L[i].t===a.mv[1]){m=L[i];break}
     if(!m)return{error:'Geçersiz hamle'};var hit=doMove(s,seat,m);s.last={f:m.f,t:m.t,hit:hit};
     if(s.off[seat]>=15){s.over={winner:seat,t:'Tüm taşlar çıktı'};return{}}
     if(!s.dice.length||!legal(s,seat).length)pass(s);return{}}
   return{error:'Geçersiz hamle'}},
 view:function(s,seat){var me=seat;return{pts:s.pts,bar:s.bar,off:s.off,turn:s.turn,dice:s.dice,roll:s.roll,rolled:s.rolled,last:s.last,id:s.id,skip:s.skip,me:me,legal:(!s.over&&s.turn===seat&&s.rolled)?legal(s,seat).map(function(m){return[m.f,m.t]}):[]}},
 bot:function(s,seat,level){if(!s.rolled)return{roll:1};var L=legal(s,seat);if(!L.length)return{roll:1};
   if(level<=1)return{mv:pick(L)};var best=null,bs=-1e9;
   L.forEach(function(m){var c=cl(s),sn=sg(seat),hit=doMove(c,seat,m),sc=Math.random()*.5;
     if(m.t===OFF)sc+=10;if(hit)sc+=8;if(m.f<0)sc+=4;
     if(m.t!==OFF){var q=c.pts[m.t]*sn;if(q===1)sc-=(level>2?5:2);if(q>=2)sc+=3;
       // rakip erişimi: kaba tehlike
       }
     if(m.f>=0&&c.pts[m.f]*sn===1)sc-=(level>2?3:1);
     sc+=(m.d)*.15;if(m.t!==OFF&&dist(seat,m.t)<=6)sc+=1;
     if(sc>bs){bs=sc;best=m}});return{mv:[best.f,best.t]}}};
function pick(L){var m=L[Math.floor(Math.random()*L.length)];return[m.f,m.t]}
window.YXTavlaLogic=logic;window.YXTavlaInternals={gen:gen,legal:legal,cl:cl,doMove:doMove};

/* ---------- arayüz ---------- */
/* Çizim: ceviz çerçeve, koyu keçe, amber ve fildişi haneler, tuvalde bir kez çizilen pullar (CSS değişkeni olarak).
   Oyun kuralına dokunmaz; yalnızca view() çıktısını gösterir ve aynı hamle iletilerini yollar. */
var C,V=null,sel=null,lastId=-1,lastSig='',rollSig='',anim=null,A='#ffb400';
function tex(){if(tex.ok||!window.OY)return;tex.ok=1;
  OY.css('tv-ahsap',OY.doku('ceviz'));OY.css('tv-kece',OY.doku('kumas','#101010','#1e1e1e',5));
  function pul(a,b,c,ring){return OY.tuval(64,64,function(x){x.translate(32,32);
    x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.arc(1.5,3,29,0,7);x.fill();
    x.fillStyle=OY.rad(x,-6,-8,34,[a,b,c],-8,-10);x.beginPath();x.arc(0,0,29,0,7);x.fill();
    x.strokeStyle=ring;x.lineWidth=3.2;x.globalAlpha=.85;x.beginPath();x.arc(0,0,19,0,7);x.stroke();x.globalAlpha=.5;x.lineWidth=1.6;x.beginPath();x.arc(0,0,11,0,7);x.stroke();x.globalAlpha=1;
    x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.ellipse(-9,-12,11,6,-.6,0,7);x.fill()},2)}
  OY.css('tv-a',pul('#fffaf0','#efe4cc','#c9b893','#b9a273'));OY.css('tv-b',pul('#3a3a3a','#161616','#050505',A))}
var CSS='.tvw{display:grid;gap:8px;justify-content:center;justify-items:center;align-content:start;--ck:26px}'+
'.tst{font-weight:900;color:#b9b9b9;min-height:1.4em;text-align:center;font-size:1rem}.tst.me{color:'+A+'}'+
'.tvb{position:relative;width:var(--bw);height:var(--bh);padding:var(--fr);background:#3a2414 var(--tv-ahsap) center/180px;box-shadow:0 18px 40px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.04);touch-action:manipulation}'+
'.tvi{display:grid;grid-template-columns:repeat(6,1fr) var(--bar) repeat(6,1fr);grid-template-rows:1fr 1fr;width:100%;height:100%;background:#151515 var(--tv-kece) center/220px;box-shadow:inset 0 0 calc(var(--fr)*1.4) rgba(0,0,0,.8)}'+
'.tp{position:relative;display:flex;align-items:center;cursor:pointer;min-width:0;padding:2px 0}.tp.t{flex-direction:column;justify-content:flex-start}.tp.u{flex-direction:column-reverse;justify-content:flex-start}'+
'.tp::before{content:"";position:absolute;left:4%;right:4%;top:0;bottom:8%;z-index:0;background:linear-gradient(180deg,var(--c1),var(--c2));clip-path:polygon(0 0,100% 0,50% 100%)}.tp.u::before{top:8%;bottom:0;background:linear-gradient(0deg,var(--c1),var(--c2));clip-path:polygon(0 100%,100% 100%,50% 0)}'+
'.tp.dk{--c1:#ffc233;--c2:#c27a00}.tp.lt{--c1:#f2e8d3;--c2:#b8aa8a}'+
'.tp::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .15s}'+
'.tp.ok::after{opacity:1;background:linear-gradient(180deg,rgba(255,180,0,.55),rgba(255,180,0,0) 70%);animation:tvp 1s infinite}.tp.u.ok::after{background:linear-gradient(0deg,rgba(255,180,0,.55),rgba(255,180,0,0) 70%)}@keyframes tvp{50%{opacity:.45}}'+
'.tp.sel::after{opacity:1;background:rgba(255,255,255,.2)}.tp.lm::after{opacity:1;background:rgba(255,255,255,.07)}'+
'.ck{position:relative;z-index:1;width:var(--ck);height:var(--ck);flex:none;margin:-1px 0;background:center/100% no-repeat;display:grid;place-items:center;font-weight:900;font-size:calc(var(--ck)*.42);line-height:1}.ck.a{background-image:var(--tv-a);color:#3a2a10}.ck.b{background-image:var(--tv-b);color:'+A+'}'+
'.tp.src .ck:last-child{animation:tvsrc 1.3s ease-in-out infinite}@keyframes tvsrc{50%{filter:drop-shadow(0 0 6px '+A+') brightness(1.12)}}'+
'.ck.yeni{animation:tvdrop .38s cubic-bezier(.2,1.4,.4,1)}@keyframes tvdrop{from{transform:scale(1.5);opacity:.2}to{transform:none;opacity:1}}'+
'.tbar{grid-column:7;grid-row:1/3;background:#4a2c16 var(--tv-ahsap) center/140px;box-shadow:inset 0 0 10px rgba(0,0,0,.55),0 0 14px rgba(0,0,0,.6);display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;cursor:pointer;position:relative}'+
'.tbar.ok{box-shadow:inset 0 0 0 100px rgba(255,180,0,.3)}.tbar.src .ck{animation:tvsrc 1.3s ease-in-out infinite}'+
'.tsd{display:flex;align-items:center;justify-content:center;gap:12px;min-height:60px;flex-wrap:wrap}'+
'.zar{width:52px;height:52px;padding:9px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);background:linear-gradient(145deg,#fff,#e4e0d6);box-shadow:0 6px 0 #a79f8c,0 10px 18px rgba(0,0,0,.55);clip-path:polygon(9% 0,100% 0,100% 91%,91% 100%,0 100%,0 9%);transition:opacity .2s,transform .2s}'+
'.zar i{width:9px;height:9px;border-radius:50%;background:#0a0a0a;place-self:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.25)}.zar.used{opacity:.3;transform:scale(.86)}.zar.at{animation:tvroll .6s cubic-bezier(.3,1.4,.5,1)}'+
'@keyframes tvroll{0%{transform:translateY(-30px) rotate(-200deg) scale(.6);opacity:0}60%{transform:translateY(4px) rotate(12deg) scale(1.05);opacity:1}100%{transform:none}}'+
'.tof{display:flex;gap:8px;width:var(--bw);max-width:100%}.tof>div{flex:1;min-width:0;background:rgba(10,10,10,.75);padding:8px 10px;display:flex;align-items:center;gap:8px;font-weight:800;font-size:.86rem;color:#fff}'+
'.tof .ck{--ck:22px;margin:0}.tof small{display:block;color:#b9b9b9;font-weight:700;font-size:.74rem}.tof b{font-size:1.05rem}'+
'.tof .yig{display:flex;flex-direction:column-reverse;gap:1px;margin-left:auto}.tof .yig i{display:block;width:20px;height:3px}.tof .yig.a i{background:#e8dcc0}.tof .yig.b i{background:#2a2a2a;box-shadow:0 0 0 .5px '+A+'}'+
'#toff{width:var(--bw);max-width:100%;animation:tvp 1s infinite}'+
/* geniş: tahta solda, zar ve bilgiler sağda */
'.gen .tvw{grid-template-columns:auto minmax(150px,200px);grid-template-rows:auto auto auto 1fr;column-gap:14px;align-items:start;justify-items:stretch;justify-content:center}'+
'.gen .tvb{grid-column:1;grid-row:1/5}.gen .tst{grid-column:2;text-align:left;padding-top:4px}.gen .tsd{grid-column:2;justify-content:flex-start;gap:10px}.gen .tof{grid-column:2;flex-direction:column;width:auto}.gen #toff{grid-column:2;width:auto}'+
'.gen .tsd .rbtn{width:100%}';
function $(i){return document.getElementById(i)}
var PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function zar(n,cls){var h='';for(var k=0;k<9;k++)h+=PIP[n].indexOf(k)>=0?'<i></i>':'<span></span>';return'<div class="zar '+(cls||'')+'" role="img" aria-label="'+n+'">'+h+'</div>'}
var ZARSVG='<svg viewBox="0 0 24 24"><path d="M4 3h16l1 1v16l-1 1H4l-1-1V4z" fill="#0a0a0a"/><circle cx="8" cy="8" r="2" fill="#ffb400"/><circle cx="16" cy="16" r="2" fill="#ffb400"/><circle cx="12" cy="12" r="2" fill="#ffb400"/></svg>';
function boyut(){var b=C.box&&C.box(),W=b?b.w:Math.min(innerWidth-28,560),H=b?b.h:560,wide=b&&b.wide,bw,bh;
  if(wide){bh=Math.min(H-6,700);bw=bh*1.3;var mw=W-214;if(bw>mw){bw=mw;bh=bw/1.3}}
  else{bw=Math.min(W,620);bh=bw/1.1;var mh=H-170;if(bh>mh){bh=Math.max(200,mh);bw=Math.min(W,bh*1.3)}}
  bw=Math.floor(bw);bh=Math.floor(bh);var fr=Math.max(7,Math.round(bw*.028)),bar=Math.round(bw*.065),col=(bw-2*fr-bar)/12,half=(bh-2*fr)/2,ck=Math.floor(Math.min(col*.94,(half-6)/5.25));
  var w=$('tvw');w.style.setProperty('--bw',bw+'px');w.style.setProperty('--bh',bh+'px');w.style.setProperty('--fr',fr+'px');w.style.setProperty('--bar',bar+'px');w.style.setProperty('--ck',ck+'px')}
var ui={mount:function(r,ctx){C=ctx;sel=null;lastId=-1;lastSig='';rollSig='';tex();
  if(!$('tv-css')){var s=document.createElement('style');s.id='tv-css';s.textContent=CSS;document.head.appendChild(s)}
  r.innerHTML='<div class="tvw" id="tvw"><div class="tst" id="tst"></div><div class="tvb" id="tvb"><div class="tvi" id="tvi"></div></div><div class="tsd" id="tdc"></div><div class="tof" id="tof"></div><button class="rbtn" id="toff" type="button" hidden></button></div>';
  r.addEventListener('click',function(e){if(!V)return;var el=e.target.closest('[data-i]');if(el)tap(+el.dataset.i);else if(e.target.closest('#toff'))tap(OFF);else if(e.target.closest('#troll'))C.send({roll:1})})},
 view:function(v,meta){var prev=V;V=v;if(v.id!==lastId){lastId=v.id;sel=null}var sig=JSON.stringify([v.pts,v.bar,v.turn,v.dice,v.rolled]);
   if(sig!==lastSig){if(lastSig)C.sfx(v.last&&v.last.hit?'good':'tap');lastSig=sig;sel=null;anim=v.last&&prev&&prev.id===v.id?v.last.t:null}
   draw(meta)}};
function mine(){return V.turn===V.me&&V.rolled}
function tap(i){if(!mine())return;
  if(sel!==null){var ok=V.legal.some(function(m){return m[0]===sel&&m[1]===i});if(ok){C.send({mv:[sel,i]});sel=null;return}}
  if(V.legal.some(function(m){return m[0]===i})){sel=i;C.sfx('tap');draw()}else{sel=null;draw()}}
function idxOf(row,c){var up=(V.me===0)===(row==='t');return up?12+c:11-c}
function pip(p){var n=V.bar[p]*25;for(var i=0;i<24;i++){var q=V.pts[i]*(p?-1:1);if(q>0)n+=q*(p?24-i:i+1)}return n}
function draw(meta){var over=meta&&meta.over,tg={},src={};boyut();
  if(mine()){if(sel!==null)V.legal.forEach(function(m){if(m[0]===sel)tg[m[1]]=1});else V.legal.forEach(function(m){src[m[0]]=1})}
  var h='',an=anim;anim=null;
  function cell(row,c){var i=idxOf(row,c),n=V.pts[i],cnt=Math.abs(n),who=n>0?0:1,cls='tp '+(row==='t'?'t':'u')+' '+((c%2)?'lt':'dk')+(tg[i]?' ok':'')+(src[i]?' src':'')+(sel===i?' sel':'')+(V.last&&(V.last.f===i||V.last.t===i)?' lm':'');
    var ck='',show=Math.min(cnt,5);for(var k=0;k<show;k++)ck+='<span class="ck '+(who===0?'a':'b')+(an===i&&k===show-1?' yeni':'')+'">'+(k===show-1&&cnt>5?cnt:'')+'</span>';
    return'<div class="'+cls+'" data-i="'+i+'" role="button" aria-label="'+(i+1)+(cnt?' · '+cnt:'')+'">'+ck+'</div>'}
  for(var r=0;r<2;r++){var row=r?'b':'t';for(var c=0;c<12;c++){if(c===6&&r===0){var bk='';for(var p=0;p<2;p++)for(var k=0;k<V.bar[p];k++)bk+='<span class="ck '+(p?'b':'a')+'"></span>';
      h+='<div class="tbar'+(tg[-1]!==undefined?' ok':'')+(src[-1]?' src':'')+'" data-i="-1" role="button" aria-label="'+T('Kırık taşlar')+'">'+bk+'</div>'}h+=cell(row,c)}}
  $('tvi').innerHTML=h;
  var dv='',rs=JSON.stringify([V.id,V.turn,V.roll,V.rolled]);var at=rs!==rollSig&&V.rolled;rollSig=rs;
  if(V.rolled){var left=V.dice.slice();V.roll.forEach(function(d,k){var u=false;if(V.roll[0]===V.roll[1]){u=k>=left.length}else{var j=left.indexOf(d);if(j<0)u=true}dv+=zar(d,(u?'used ':'')+(at?'at':''))});
    if(V.roll[0]===V.roll[1])dv+='<b style="color:'+A+';font-weight:900;font-size:1.1rem">×'+V.dice.length+'</b>'}
  else{if(V.skip&&V.roll&&V.roll.length)V.roll.forEach(function(d){dv+=zar(d,'used')});if(!over&&V.turn===V.me)dv+='<button class="rbtn" id="troll" type="button">'+ZARSVG+T('Zar at')+'</button>'}
  $('tdc').innerHTML=dv;
  var st=$('tst'),m=V.turn===V.me&&!over;st.className='tst'+(m?' me':'');
  st.textContent=over?'':(C.hot?T(V.turn===0?'Beyaz oynuyor':'Siyah oynuyor'):(V.skip?T('Hamle yok, sıra geçti')+' · ':'')+(m?(V.rolled?T('Hamleni yap'):T('Zar at')):T('Rakibin sırası')));
  function yig(p){var s='';for(var k=0;k<V.off[p];k++)s+='<i></i>';return'<span class="yig '+(p?'b':'a')+'">'+s+'</span>'}
  var P=C.players||[],nm=function(p){return P[p]&&P[p].name?P[p].name:T(p?'Siyah':'Beyaz')};
  function kutu(p){return'<div><span class="ck '+(p?'b':'a')+'"></span><span style="min-width:0"><small>'+String(nm(p)).replace(/[<>&]/g,'')+'</small><b>'+V.off[p]+'</b>/15 · '+T('Kalan')+' '+pip(p)+'</span>'+yig(p)+'</div>'}
  $('tof').innerHTML=kutu(V.me===1?1:0)+kutu(V.me===1?0:1);
  var canOff=sel!==null&&tg[OFF],tb=$('toff');tb.hidden=!canOff;tb.textContent=T('Taşı çıkar')}
/* menü kapağı: tuvalde bir kez çizilir */
function kapak(){return OY.tuval(560,190,function(x,W,H){OY.dose(x,OY.doku('ceviz'),0,0,W,H,.8);x.fillStyle='#141414';x.fillRect(14,14,W-28,H-28);OY.dose(x,OY.doku('kumas','#101010','#1e1e1e',5),14,14,W-28,H-28,.7);
  var cw=(W-28)/12;for(var i=0;i<12;i++){var X=14+i*cw,g=x.createLinearGradient(0,14,0,H/2);g.addColorStop(0,i%2?'#f2e8d3':'#ffc233');g.addColorStop(1,i%2?'#b8aa8a':'#c27a00');x.fillStyle=g;OY.yol(x,[X+3,14,X+cw-3,14,X+cw/2,H*.5]);x.fill();
    g=x.createLinearGradient(0,H-14,0,H/2);g.addColorStop(0,i%2?'#ffc233':'#f2e8d3');g.addColorStop(1,i%2?'#c27a00':'#b8aa8a');x.fillStyle=g;OY.yol(x,[X+3,H-14,X+cw-3,H-14,X+cw/2,H*.5]);x.fill()}
  function pul(X,Y,b){x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.arc(X+1.5,Y+3,cw*.44,0,7);x.fill();x.fillStyle=b?OY.rad(x,X-4,Y-5,cw*.5,['#3a3a3a','#161616','#050505']):OY.rad(x,X-4,Y-5,cw*.5,['#fffaf0','#efe4cc','#c9b893']);x.beginPath();x.arc(X,Y,cw*.44,0,7);x.fill();x.strokeStyle=b?'#ffb400':'#b9a273';x.lineWidth=2.4;x.beginPath();x.arc(X,Y,cw*.28,0,7);x.stroke()}
  [[0,5,0],[4,3,1],[7,5,1],[11,2,0]].forEach(function(q){for(var k=0;k<q[1];k++)pul(14+q[0]*cw+cw/2,H-14-cw*.48-k*cw*.86,q[2])});[[1,2,1],[6,4,0],[9,3,1]].forEach(function(q){for(var k=0;k<q[1];k++)pul(14+q[0]*cw+cw/2,14+cw*.48+k*cw*.86,q[2])});
  function zar(X,Y,a,n){x.save();x.translate(X,Y);x.rotate(a);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(-20,-16,44,44);x.fillStyle='#f4f1ea';x.fillRect(-22,-22,44,44);x.fillStyle='#0a0a0a';var P={5:[[-11,-11],[11,-11],[0,0],[-11,11],[11,11]],3:[[-11,-11],[0,0],[11,11]]}[n];P.forEach(function(p){x.beginPath();x.arc(p[0],p[1],4.4,0,7);x.fill()});x.restore()}
  zar(W*.6,H*.5,-.3,5);zar(W*.6+58,H*.5+8,.25,3)},1.5).toDataURL()}
if(window.YXRoom)YXRoom.start({id:'tavla',title:'Tavla',logic:logic,ui:ui,art:kapak,intro:T('Arkadaşınla oda kur, kodu paylaş. Zar at, taşlarını eve topla ve önce hepsini çıkar. Bot ile de oynayabilirsin.')});
})();
