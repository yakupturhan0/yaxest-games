/* Yaxest Diyarı · Elmas (YGM)
   Hesaplı oyuncunun elması sunucudaki cüzdanda tutulur (server/elmas.js). Cihazdaki P.gem yalnızca gösterim kopyasıdır:
   elmas kazanmak (günlük, takvim, seviye, hediye, satın alma) ve harcamak (sandık, rün, silah, karakter) sunucuya sorulur,
   sandığı sunucu açar, gelen ödül bir kez uygulanır (P.grq). Cüzdan bir kez açıldıktan sonra (P.gmS) bu cihazda elmas yerelde artmaz.
   Misafir (hesapsız) oyun eskisi gibi yereldir; hesap açılıp ilk bağlanışta cihazdaki elmas sunucuya taşınır. */
(function(){'use strict';
var st={on:0,g:0,gd:0,cd:0,cs:0,h:0,kar:[],fs:null},wait={},hUyari=0;
function P(){try{return window.__lb&&__lb.P()}catch(e){return null}}
function save(){try{window.__lb&&__lb.save()}catch(e){}}
function say(t){try{if(window.__yd&&__yd.say&&__yd.G)__yd.say(t,'sys')}catch(e){}}
function net(){return !!(window.YNet&&YNet.on&&YNet.on())}
function on(){var p=P();return !!(p&&p.gmS)}
function rid(){return(Date.now().toString(36)+Math.random().toString(36).slice(2,10)).replace(/[^a-z0-9]/g,'').slice(0,18)}
function req(o){return new Promise(function(res){if(!net())return res({ok:0,e:'net'});var rq=o.rq||rid();o.rq=rq;wait[rq]=res;try{YNet.send(o)}catch(e){}
  setTimeout(function(){if(wait[rq]){delete wait[rq];res({ok:0,e:'zaman'})}},15000)})}
function ciz(){try{if(window.YSH&&YSH.yenile)YSH.yenile()}catch(e){}try{if(window.YLB&&YLB.bal)YLB.bal()}catch(e){}}
function hand(m){var p=P();
  if(m.t==='gm'){st=m;if(p&&m.on){var ilk=!p.gmS;p.gmS=1;p.gem=m.g|0;save();if(ilk)say('💎 Elmasların artık hesabında, sunucuda güvende: '+(m.g|0)+' elmas.')}
    if(m.h>0&&!hUyari){hUyari=1;say('💎 Cihazındaki '+m.h+' elmas inceleniyor. Yönetici onaylayınca hesabına eklenecek.')}
    if(m.lvd)say('💎 Seviye ödülü: +'+m.lvd+' elmas');ciz();return}
  if(m.t==='gr'){if(p&&p.gmS&&typeof m.g==='number'){p.gem=m.g;save()}var w=wait[m.rq];if(w){delete wait[m.rq];w(m)}ciz()}}
/* sunucunun verdiği ödülü bir kez uygular; kart listesi döner (mağazadaki gösterim için) */
function uygula(rw,id){var p=P(),out=[];if(!p)return out;p.grq=p.grq||[];if(id&&p.grq.indexOf(id)>=0)return out;
  (rw||[]).forEach(function(r){try{
    if(r.k==='g'){p.gold=(p.gold||0)+r.n;out.push({ic:'🪙',n:Math.round(r.n).toLocaleString('tr-TR')+' altın',r:r.n>=20000?3:r.n>=5000?2:r.n>=1500?1:0})}
    else if(r.k==='r'){p.rn=p.rn||{};p.rn[r.id]=(p.rn[r.id]||0)+1;var R=window.YR&&YR.R&&YR.R[r.id],nm=R?R.n:r.id;out.push({ic:'🔮',n:/rün/i.test(nm)?nm:nm+' rünü',r:r.r})}
    else if(r.k==='m'){p[r.id]=(p[r.id]||0)+r.n;var M=window.YD&&YD.MATS[r.id];out.push({ic:M&&M.ic||'⚗️',n:r.n+' × '+(M?M.n:r.id),r:1})}
    else if(r.k==='w'){p.ow=p.ow||{};p.ow[r.id]=true;out.push({ic:'⚔️',n:'Silah',r:2})}
    else if(r.k==='c'){var q=window.YL&&YL.PRESETS[r.id];if(q&&window.YX&&YX.grant)YX.grant('sp:'+q.shop);out.push({ic:'🧍',n:q?q.n:r.id,r:3})}
    else if(r.k==='gem')out.push({ic:'💎',n:r.n+' elmas',r:r.n>=100?4:3})}catch(e){}});
  if(id){p.grq.push(id);if(p.grq.length>80)p.grq.shift()}save();return out}
var MSG={net:'💎 Elmasla işlem için çok oyunculu dünyaya bağlan.',zaman:'💎 Sunucu yanıt vermedi, biraz sonra tekrar dene.',az:'💎 Yeterli elmas yok.',fiyat:'💎 Fiyat değişti (günün fırsatı yenilendi). Mağazayı yeniden aç.',
  seviye:'🔒 Sunucudaki kaydına göre seviyen yetmiyor.',var:'Bu zaten sende.',urun:'Bu ürün satılmıyor.',hizli:'Biraz yavaş.',hazir:'💎 Hesabın sunucuyla eşitleniyor, birkaç saniye sonra tekrar dene.',alindi:'Bugünkü ödülü zaten aldın.',gecici:'Sunucuya şu an ulaşılamıyor.'};
function msg(e){return MSG[e]||'💎 İşlem tamamlanamadı.'}
function buy(sku,p){return req({t:'gb',sku:sku,p:p}).then(function(r){if(r.ok)r.got=uygula(r.rw,'b'+r.rq);return r})}
function gift(g){return window.YXAcct&&YXAcct.token?YXAcct.token().then(function(s){return req({t:'gf',id:g.id,tok:s.idToken})}):Promise.resolve({ok:0,e:'net'})}
/* çok oyunculu dünyaya bağlanınca durumu sor */
var sorT=0;setInterval(function(){var n=Date.now();if(net()&&!st.on&&n-sorT>6e4){sorT=n;req({t:'gq'})}},5000);
window.YGM={on:on,net:net,hand:hand,req:req,buy:buy,gift:gift,uygula:uygula,msg:msg,st:function(){return st}};
})();
