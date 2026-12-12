/* Yaxest Okey: 4 kişilik, 106 taş, gösterge/okey/sahte okey (oda mantığı + arayüz) */
(function(){
'use strict';
var T=function(s){return window.YT?YT(s):s};
var no=0;
function tile(id){if(id>=104)return{id:id,fake:true};var k=id%52;return{id:id,c:Math.floor(k/13),n:k%13+1}}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* taşı değerine çevir: sahte okey = okey taşının değeri; gerçek okey taşı = joker */
function val(id,ok){var t=tile(id);if(t.fake)return{c:ok.c,n:ok.n,w:false};return{c:t.c,n:t.n,w:t.c===ok.c&&t.n===ok.n}}
function solved(ids,ok){var cnt=[[],[],[],[]],w=0,tot=0;for(var c=0;c<4;c++)for(var n=0;n<=14;n++)cnt[c][n]=0;
  ids.forEach(function(id){var v=val(id,ok);tot++;if(v.w)w++;else cnt[v.c][v.n]++});
  if(tot%1!==0)return false;
  function rec(w){var c=-1,n=-1;for(var cc=0;cc<4&&c<0;cc++)for(var nn=1;nn<=13;nn++)if(cnt[cc][nn]>0){c=cc;n=nn;break}
    if(c<0)return w===0;
    // seri: aynı renk ardışık, n en küçük gerçek taş
    for(var s=1;s<=12;s++){for(var e=s+2;e<=14;e++){
      if(!((s<=n&&n<=e)||(n===1&&e===14)))continue;
      var need=0,used={},ok2=true;
      for(var p=s;p<=e;p++){var pn=p===14?1:p;var u=used[pn]||0;if(cnt[c][pn]-u>0)used[pn]=u+1;else need++}
      if(need>w)continue;
      var taken=[];for(var q in used){for(var z=0;z<used[q];z++){cnt[c][q]--;taken.push(+q)}}
      var r=rec(w-need);for(var t=0;t<taken.length;t++)cnt[c][taken[t]]++;if(r)return true}}
    // grup: aynı sayı farklı renk
    var others=[];for(var cc2=c+1;cc2<4;cc2++)if(cnt[cc2][n]>0)others.push(cc2);
    for(var mask=0;mask<(1<<others.length);mask++){var pick=[];for(var b=0;b<others.length;b++)if(mask&(1<<b))pick.push(others[b]);
      var k=1+pick.length;if(k>4)continue;for(var sz=3;sz<=4;sz++){var need2=sz-k;if(need2<0||need2>w)continue;
        cnt[c][n]--;pick.forEach(function(q){cnt[q][n]--});var r2=rec(w-need2);cnt[c][n]++;pick.forEach(function(q){cnt[q][n]++});if(r2)return true}}
    return false}
  return rec(w)}
/* bir taşın işe yararlığı (bot için) */
function useful(ids,id,ok){var v=val(id,ok);if(v.w)return 99;var s=0;ids.forEach(function(o){if(o===id)return;var x=val(o,ok);if(x.w){s+=1;return}
  if(x.c===v.c){var d=Math.abs(x.n-v.n);if(d===1)s+=2;else if(d===2)s+=1;if((x.n===13&&v.n===1)||(x.n===1&&v.n===13))s+=1}
  else if(x.n===v.n)s+=1.5;if(x.c===v.c&&x.n===v.n)s+=1});return s}
var logic={n:4,hot:false,
 init:function(){var ids=[];for(var i=0;i<106;i++)ids.push(i);shuffle(ids);
   var ind=ids.pop();while(ind>=104){ids.unshift(ind);ind=ids.pop()}var it=tile(ind);var ok={c:it.c,n:it.n===13?1:it.n+1};
   var st=no%4;no++;var hands=[[],[],[],[]];for(var s=0;s<4;s++){var k=s===st?15:14;for(var j=0;j<k;j++)hands[s].push(ids.pop())}
   return{deck:ids,hands:hands,ind:ind,ok:ok,disc:[[],[],[],[]],turn:st,phase:'discard',over:null,id:no,last:-1}},
 turn:function(s){return s.over?null:s.turn},over:function(s){return s.over},
 fin:function(s,seat){var h=s.hands[seat],out=[];if(h.length!==15)return out;h.forEach(function(id){var r=h.filter(function(x){return x!==id});if(solved(r,s.ok))out.push(id)});return out},
 apply:function(s,seat,a){if(s.over)return{error:'Oyun bitti'};if(seat!==s.turn)return{error:'Sıra sende değil'};var h=s.hands[seat];
   if(a.draw){if(s.phase!=='draw')return{error:'Geçersiz hamle'};
     if(a.draw==='side'){var pp=(seat+3)%4,pile=s.disc[pp];if(!pile.length)return{error:'Geçersiz hamle'};h.push(pile.pop())}
     else{if(!s.deck.length){s.over={winner:-1,t:'Taşlar bitti, berabere'};return{}}h.push(s.deck.pop())}
     s.phase='discard';return{}}
   if(a.disc!=null){if(s.phase!=='discard')return{error:'Geçersiz hamle'};var i=h.indexOf(a.disc);if(i<0)return{error:'Geçersiz hamle'};h.splice(i,1);
     if(solved(h,s.ok)){s.disc[seat].push(a.disc);s.over={winner:seat,t:'Okey! Bitirdi'};return{}}
     s.disc[seat].push(a.disc);s.last=seat;s.turn=(seat+1)%4;s.phase='draw';return{}}
   return{error:'Geçersiz hamle'}},
 view:function(s,seat){var pp=(seat+3)%4;return{hand:s.hands[seat],ind:s.ind,ok:s.ok,deck:s.deck.length,disc:s.disc.map(function(d){return{n:d.length,top:d.length?d[d.length-1]:null}}),side:s.disc[pp].length?s.disc[pp][s.disc[pp].length-1]:null,turn:s.turn,phase:s.phase,me:seat,fin:(s.turn===seat&&s.phase==='discard'&&!s.over)?logic.fin(s,seat):[],cnt:s.hands.map(function(h){return h.length}),id:s.id,win:s.over?s.hands[s.over.winner]&&s.hands[s.over.winner].slice():null,last:s.last}},
 bot:function(s,seat,level){var h=s.hands[seat];
   if(s.phase==='draw'){var pp=(seat+3)%4,pile=s.disc[pp];
     if(pile.length&&level>1){var t=pile[pile.length-1],test=h.concat([t]);
       var w=test.some(function(id){var r=test.filter(function(x){return x!==id});return solved(r,s.ok)});
       if(w)return{draw:'side'};
       if(level>2&&useful(h,t,s.ok)>=3)return{draw:'side'}}
     return{draw:'deck'}}
   var f=logic.fin(s,seat);if(f.length)return{disc:f[0]};
   var best=h[0],bs=1e9;h.forEach(function(id){var u=useful(h,id,s.ok)+(level>1?0:Math.random()*6);if(u<bs){bs=u;best=id}});return{disc:best}}};
window.YXOkeyLogic=logic;window.YXOkeyInternals={solved:solved,tile:tile,val:val};
/* ---------- arayüz ---------- */
/* Çizim: yeşil keçe masa, ahşap ıstaka, fildişi taşlar, siyah-amber deste. Kurallara ve iletilere dokunmaz. */
var C,V=null,sel=null,lastId=-1,sortBy='c',lastSig='',eskiEl=[],eskiAt='',A='#ffb400';
var COL=['#d8312a','#161616','#1d5fd0','#d08f00'],RENK=['Kırmızı','Siyah','Mavi','Sarı'];
function tex(){if(tex.ok||!window.OY)return;tex.ok=1;OY.css('ok-kece',OY.doku('kumas','#0a3a23','#13583a',3));OY.css('ok-ahsap',OY.doku('ceviz','#3a2210','#6e4524',9))}
var CSS='.ow{display:grid;gap:8px;justify-items:center;align-content:start;--tw:38px;--th:54px;--sw:28px;--sh:40px}'+
'.ot{position:relative;width:var(--tw);height:var(--th);flex:none;display:grid;justify-items:center;align-content:center;gap:calc(var(--th)*.04);background:linear-gradient(180deg,#fffdf5,#efe5cb);box-shadow:0 3px 0 #c4b48e,0 5px 8px rgba(0,0,0,.45);font-weight:900;font-size:calc(var(--tw)*.56);line-height:1;cursor:pointer;user-select:none;transition:transform .14s;clip-path:polygon(7% 0,93% 0,100% 5%,100% 95%,93% 100%,7% 100%,0 95%,0 5%)}'+
'.ot>i{display:block;width:calc(var(--tw)*.2);height:calc(var(--tw)*.2);border-radius:50%;background:currentColor;opacity:.55}'+
'.ot svg{width:calc(var(--tw)*.62);height:calc(var(--tw)*.62)}'+
'.ot.sm{width:var(--sw);height:var(--sh);font-size:calc(var(--sw)*.56);cursor:default;box-shadow:0 2px 0 #c4b48e,0 3px 5px rgba(0,0,0,.4)}.ot.sm>i{width:calc(var(--sw)*.18);height:calc(var(--sw)*.18)}.ot.sm svg{width:calc(var(--sw)*.62);height:calc(var(--sw)*.62)}'+
'.ot.jk{background:linear-gradient(180deg,#fff6d6,#ffd36b)}.ot.jk::after{content:"";position:absolute;right:8%;top:5%;width:22%;height:16%;background:'+A+';clip-path:polygon(50% 0,62% 38%,100% 38%,69% 60%,80% 100%,50% 76%,20% 100%,31% 60%,0 38%,38% 38%)}'+
'.ot.sel{transform:translateY(-22%)}.ot.fn{background:linear-gradient(180deg,#fffdf5,#cdeccf);animation:okfn 1.1s ease-in-out infinite}@keyframes okfn{50%{transform:translateY(-8%)}}'+
'.ot.bos{opacity:.18;background:#fff}.ot.arka{background:linear-gradient(115deg,#141414 0 46%,'+A+' 46% 58%,#141414 58%);color:#fff;font-size:calc(var(--sw)*.5);text-shadow:0 1px 2px #000}'+
'.ot.yeni{animation:okin .4s cubic-bezier(.2,1.3,.4,1)}@keyframes okin{from{transform:translateY(-60%) scale(.7);opacity:0}}'+
'.ot.pop{animation:okpop .35s ease-out}@keyframes okpop{from{transform:scale(1.4);opacity:.3}}'+
'.oust-mid{display:grid;gap:8px;width:var(--rw)}.oust{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:var(--rw)}'+
'.obx{background:rgba(10,10,10,.75);padding:6px 6px 8px;display:grid;gap:5px;justify-items:center;font-size:.74rem;font-weight:800;color:#b9b9b9;min-width:0;transition:background .2s}'+
'.obx span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.obx.pt{background:'+A+';color:#0a0a0a}'+
'.omid{display:flex;gap:8px;justify-content:center;align-items:stretch;width:var(--rw);padding:10px;background:#0f4a2e var(--ok-kece) center/200px;box-shadow:inset 0 0 30px rgba(0,0,0,.55)}'+
'.omid .obx{background:rgba(0,0,0,.28);flex:1;max-width:96px}.omid .obx.act{background:'+A+';color:#0a0a0a;cursor:pointer;animation:okact 1.2s ease-in-out infinite}@keyframes okact{50%{background:#ffd36b}}'+
'.ost{text-align:center;font-weight:900;min-height:1.4em;color:#b9b9b9}.ost.me{color:'+A+'}'+
'.oalt{display:grid;gap:8px;width:var(--rw);justify-items:center}'+
'.orack{display:flex;flex-wrap:wrap;gap:calc(var(--tw)*.32) calc(var(--tw)*.12);justify-content:center;align-content:center;padding:calc(var(--tw)*.36) 8px calc(var(--tw)*.3);width:100%;min-height:calc(var(--th)*2 + var(--tw)*1.2);background:#4a2c14 var(--ok-ahsap) center/320px;box-shadow:inset 0 -10px 0 rgba(0,0,0,.35),inset 0 6px 0 rgba(255,255,255,.06),0 12px 24px rgba(0,0,0,.5)}'+
'.orack.tek{min-height:calc(var(--th) + var(--tw)*.9)}'+
'.oac{display:flex;gap:8px;justify-content:center;width:100%}.oac .rbtn{flex:1;max-width:220px}'+
'.gen .ow{grid-template-columns:minmax(0,1fr);min-height:var(--gh);align-content:center}.gen .oalt{grid-template-columns:minmax(0,1fr) 150px;align-items:center}.gen .oac{flex-direction:column}.gen .oac .rbtn{max-width:none;width:100%}'+
'.gen .oust-mid{display:grid;grid-template-columns:3fr 4fr;gap:8px;width:var(--rw)}.gen .oust,.gen .omid{width:auto}';
function $(i){return document.getElementById(i)}
var SAHTE='<svg viewBox="0 0 24 24"><path d="M3 3h5l4 5 4-5h5l-8 9v9h-2v-9z" fill="#161616"/><path d="M16 3h5l-3 4h-5z" fill="'+A+'"/></svg>';
function th(id,cls){var v=val(id,V.ok),t=tile(id),c2=cls||'',ic;
  if(t.fake){ic=SAHTE;c2+=' fk';return'<div class="ot '+c2+'" data-t="'+id+'" role="button" aria-label="'+T('Sahte okey')+'">'+ic+'</div>'}
  if(v.w)c2+=' jk';return'<div class="ot '+c2+'" data-t="'+id+'" role="button" style="color:'+COL[t.c]+'" aria-label="'+T(RENK[t.c])+' '+t.n+'">'+t.n+'<i></i></div>'}
function sortH(h){var a=h.slice();a.sort(function(x,y){var tx=tile(x),ty=tile(y);var kx=tx.fake?99:(sortBy==='c'?tx.c*20+tx.n:tx.n*5+tx.c),ky=ty.fake?99:(sortBy==='c'?ty.c*20+ty.n:ty.n*5+ty.c);return kx-ky||x-y});return a}
function boyut(){var b=C.box&&C.box(),W=b?b.w:Math.min(innerWidth-28,560),H=b?b.h:600,wide=b&&b.wide,rw,tw;
  /* bir taşın kapladığı yer: genişlik tw*1.12, ıstaka yüksekliği 2 sıra için tw*3.82 */
  if(wide){rw=Math.min(W,1000);var rk=rw-166,ust=Math.min(100,H*.27),kal=H-ust-46;tw=Math.min(60,(rk-16)/8.96,kal/3.82)}
  else{rw=Math.min(W,560);tw=Math.min(54,(rw-16)/8.96,(H-260)/3.82)}
  tw=Math.max(26,Math.floor(tw));var sw=Math.max(22,Math.min(40,Math.floor(Math.min(tw*.72,(wide?Math.min(100,H*.27):100)/2.2))));
  var o=$('ow');o.style.setProperty('--rw',Math.floor(rw)+'px');o.style.setProperty('--tw',tw+'px');o.style.setProperty('--th',Math.round(tw*1.42)+'px');o.style.setProperty('--sw',sw+'px');o.style.setProperty('--sh',Math.round(sw*1.42)+'px');return false}
var ui={mount:function(r,ctx){C=ctx;sel=null;lastId=-1;lastSig='';eskiEl=[];eskiAt='';tex();
  if(!$('ok-css')){var s=document.createElement('style');s.id='ok-css';s.textContent=CSS;document.head.appendChild(s)}
  r.innerHTML='<div class="ow" id="ow"><div class="oust-mid"><div class="oust" id="oust"></div><div class="omid" id="omid"></div></div><div class="ost" id="ost"></div><div class="oalt"><div class="orack" id="orack"></div><div class="oac"><button class="rbtn alt" id="osort" type="button"></button><button class="rbtn" id="odis" type="button" hidden></button></div></div></div>';
  $('osort').onclick=function(){sortBy=sortBy==='c'?'n':'c';draw()};
  $('odis').onclick=function(){if(sel!=null){C.send({disc:sel});sel=null}};
  r.addEventListener('click',function(e){if(!V)return;var t=e.target.closest('#orack .ot');if(t){var id=+t.dataset.t;if(V.turn===V.me&&V.phase==='discard'){if(sel===id)C.send({disc:id}),sel=null;else{sel=id;C.sfx('tap');draw()}}return}
    if(e.target.closest('#odeck')&&V.turn===V.me&&V.phase==='draw'&&V.deck>0)C.send({draw:'deck'});
    if(e.target.closest('#oside')&&V.turn===V.me&&V.phase==='draw'&&V.side!=null)C.send({draw:'side'})})},
 view:function(v,meta){V=v;if(v.id!==lastId){lastId=v.id;sel=null;eskiEl=v.hand.slice()}var sig=v.hand.join()+v.turn+v.phase;if(sig!==lastSig){if(lastSig)C.sfx('tap');lastSig=sig;if(v.hand.indexOf(sel)<0)sel=null}draw(meta)}};
function draw(meta){var over=meta&&meta.over,m=V.turn===V.me&&!over,P=C.players||[],tek=boyut();
  var cek=m&&V.phase==='draw';
  var ind='<div class="obx"><span>'+T('Gösterge')+'</span>'+th(V.ind,'sm')+'</div>';
  var okb='<div class="obx"><span>'+T('Okey')+'</span>'+th(V.ok.c*13+V.ok.n-1,'sm')+'</div>';
  var deck='<div class="obx'+(cek&&V.deck>0?' act':'')+'" id="odeck" role="button"><span>'+T('Deste')+'</span><div class="ot sm arka">'+V.deck+'</div></div>';
  var side='<div class="obx'+(cek&&V.side!=null?' act':'')+'" id="oside" role="button"><span>'+T('Soldan al')+'</span>'+(V.side!=null?th(V.side,'sm'):'<div class="ot sm bos"></div>')+'</div>';
  $('omid').innerHTML=ind+okb+deck+side;
  var ds='',at=JSON.stringify(V.disc);for(var k=1;k<4;k++){var s=(V.me+k)%4,d=V.disc[s],nm=P[s]?P[s].name:'?',yeni=eskiAt&&eskiAt!==at&&V.last===s;
    ds+='<div class="obx'+(V.turn===s&&!over?' pt':'')+'"><span>'+String(nm).replace(/[<>&]/g,'')+' · '+V.cnt[s]+'</span>'+(d.top!=null?th(d.top,'sm'+(yeni?' pop':'')):'<div class="ot sm bos"></div>')+'</div>'}
  eskiAt=at;$('oust').innerHTML=ds;
  var rack=sortH(V.hand),h='';rack.forEach(function(id){h+=th(id,(sel===id?'sel ':'')+(V.fin.indexOf(id)>=0?'fn ':'')+(eskiEl.length&&eskiEl.indexOf(id)<0?'yeni':''))});eskiEl=V.hand.slice();
  var rk=$('orack');rk.className='orack'+(tek?' tek':'');rk.innerHTML=h;
  var st=$('ost');st.className='ost'+(m?' me':'');st.textContent=over?'':(m?(V.phase==='draw'?T('Desteden ya da soldan taş çek'):(V.fin.length?T('Yeşil taşı atarak bitirebilirsin!'):T('Atılacak taşı seç'))):(P[V.turn]?P[V.turn].name+' · ':'')+T('Rakibin sırası'));
  $('osort').textContent=sortBy==='c'?T('Sayıya diz'):T('Renge diz');var b=$('odis');b.hidden=!(m&&V.phase==='discard'&&sel!=null);b.textContent=T('At')}
/* menü kapağı */
function kapak(){return OY.tuval(560,190,function(x,W,H){OY.dose(x,OY.doku('kumas','#0a3a23','#13583a',3),0,0,W,H,.8);x.fillStyle=OY.rad(x,W/2,H*.4,W*.6,['rgba(255,240,200,.18)','rgba(0,0,0,0)','rgba(0,0,0,.5)']);x.fillRect(0,0,W,H);
  x.save();x.translate(0,H*.62);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(40,12,W-80,64);OY.dose(x,OY.doku('ceviz','#3a2210','#6e4524',9),36,0,W-72,62,.8);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(36,52,W-72,10);x.restore();
  var L=[[7,0],[8,0],[9,0],[4,1],[4,2],[4,3],[11,2],[12,2],[13,2],[1,1]],C=['#d8312a','#161616','#1d5fd0','#d08f00'];
  L.forEach(function(t,i){var X=58+i*45,Y=H*.62-52+(i===4?-10:0);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(X+2,Y+5,38,56);var g=x.createLinearGradient(0,Y,0,Y+56);g.addColorStop(0,'#fffdf5');g.addColorStop(1,'#efe5cb');x.fillStyle=g;OY.rr(x,X,Y,38,56,4);x.fill();
    x.fillStyle=C[t[1]];x.font='900 25px "Bricolage Grotesque",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(t[0],X+19,Y+23);x.globalAlpha=.55;x.beginPath();x.arc(X+19,Y+43,3.6,0,7);x.fill();x.globalAlpha=1});
  x.save();x.translate(W-70,34);x.rotate(.2);x.fillStyle='#141414';OY.rr(x,-19,0,38,56,4);x.fill();x.fillStyle='#ffb400';OY.yol(x,[-4,0,8,0,-8,56,-19,56,-19,40]);x.fill();x.restore()},1.5).toDataURL()}
if(window.YXRoom)YXRoom.start({id:'okey',title:'Okey',logic:logic,ui:ui,art:kapak,intro:T('4 kişilik Okey. Serileri (aynı renk ardışık) ve grupları (aynı sayı farklı renk) tamamla, 14 taşın hepsini diz. Boş yerleri bot doldurur.')});
})();
