/* Yaxest Diyarı · Gerçek para ile alım (YPAY) — Google Play Faturalandırma
   Uygulama Google Play'de (TWA) açıldığında Chrome'un Digital Goods API'si + Payment Request ile çalışır. Tarayıcıda bu API yoktur.
   Akış (hilesiz):
     1) Satın alma yalnız şu üçü varken açılır: Play faturalandırma (uygulama içi), çok oyunculu sunucu bağlantısı,
        sunucuda Google servis hesabı ayarlı (sunucu 'iapc' sorusuna live:true der). Biri yoksa mağaza "Yakında" gösterir.
     2) Ödeme → satın alma jetonu sunucuya ('iap') → sunucu Google Play Developer API'ye sorar, jetonu bir kez sayar.
     3) Sunucu onaylarsa elmas verilir, kayıt alınır, sonra ürün TÜKETİLİR (tüketme = Google'a onay; 3 gün onaylanmayan alım otomatik iade edilir).
     4) Uygulama kapanırsa/bağlantı koparsa: açılışta tüketilmemiş alımlar listelenir ve aynı yoldan tamamlanır.
   Play Console'da aynı kimliklerle tüketilebilir ürünler: gem_80, gem_450, gem_1000, gem_2600, starter_pack. */
(function(){
var PLAY='https://play.google.com/billing',svc=null,ok=false,live=null,askT=0,seq=1,wait={},grantFn=null,price={},recovering=false;
var GK='yd-iapg';
function ls(v){try{if(v===undefined)return JSON.parse(localStorage.getItem(GK)||'[]');localStorage.setItem(GK,JSON.stringify(v.slice(-40)))}catch(e){return[]}}
function granted(tok){return ls().indexOf(tok.slice(-48))>=0}
function markGranted(tok){var l=ls();l.push(tok.slice(-48));ls(l)}
function net(){return !!(window.YNet&&YNet.on&&YNet.on())}
try{if('getDigitalGoodsService' in window){window.getDigitalGoodsService(PLAY).then(function(s){svc=s;ok=!!s;if(ok)loadPrices()}).catch(function(){})}}catch(e){}
function loadPrices(){try{svc.getDetails(['gem_80','gem_450','gem_1000','gem_2600','starter_pack']).then(function(ds){(ds||[]).forEach(function(d){try{price[d.itemId]=new Intl.NumberFormat('tr-TR',{style:'currency',currency:d.price.currency}).format(+d.price.value)}catch(e){}})}).catch(function(){})}catch(e){}}
/* sunucuya canlı mı diye sor (bağlanınca bir kez, sonra 5 dk'da bir) */
setInterval(function(){if(!ok||!net())return;var n=Date.now();if(live===null?n-askT>4e3:n-askT>3e5){askT=n;try{YNet.send({t:'iapc'})}catch(e){}}},2e3);
function ready(){return ok&&live===true&&net()}
function verify(sku,tok){return new Promise(function(res){var rq=seq++;wait[rq]=res;try{YNet.send({t:'iap',sku:sku,tok:tok,rq:rq})}catch(e){}setTimeout(function(){if(wait[rq]){delete wait[rq];res({ok:false,e:'zaman'})}},25e3)})}
function finish(sku,tok,r){/* r: sunucu cevabı. Elmas verildiyse tüket. */
  if(!r.ok)return Promise.resolve({ok:false,e:r.e});
  var give=r.first||!granted(tok),desc='';
  if(give){try{desc=grantFn?grantFn(sku,r)||'':''}catch(e){}markGranted(tok);try{window.__lb&&__lb.save&&__lb.save()}catch(e){}try{window.__yd&&__yd.saveNow&&__yd.saveNow()}catch(e){}}
  return (svc&&svc.consume?svc.consume(tok):Promise.resolve()).catch(function(){}).then(function(){return{ok:true,given:give,desc:desc}})}
var MSG={cfg:'Satın alma henüz açılmadı.',auth:'Satın almak için hesabınla giriş yapmalısın.',baska:'Bu satın alma başka bir hesaba ait.',iptal:'Ödeme iptal edilmiş.',bekliyor:'Ödeme beklemede: onaylanınca elmasların otomatik gelecek.',gecersiz:'Satın alma doğrulanamadı.',gecici:'Google\'a şu an ulaşılamadı. Elmasların bir sonraki açılışta otomatik gelecek.',zaman:'Sunucu yanıt vermedi. Elmasların bir sonraki açılışta otomatik gelecek.',hizli:'Biraz bekleyip tekrar dene.'};
function buy(sku){if(!ok||!window.PaymentRequest)return Promise.reject(new Error('play-billing-yok'));if(!net())return Promise.reject(new Error('cevrimdisi'));if(live!==true)return Promise.reject(new Error('kapali'));
  var req=new PaymentRequest([{supportedMethods:PLAY,data:{sku:sku}}],{total:{label:'Toplam',amount:{currency:'TRY',value:'0'}}});
  return req.show().then(function(res){var tok=res.details&&res.details.purchaseToken;return res.complete('success').then(function(){if(!tok)return{ok:false,e:'gecersiz'};
    return verify(sku,tok).then(function(r){return finish(sku,tok,r)})})})}
/* tamamlanmamış alımları kurtar (uygulama kapandıysa, bağlantı koptuysa) */
function recover(){if(recovering||!ok||!net()||live!==true||!svc||!svc.listPurchases)return;recovering=true;
  svc.listPurchases().then(function(ps){var ch=Promise.resolve(),got=[];(ps||[]).forEach(function(p){ch=ch.then(function(){return verify(p.itemId,p.purchaseToken).then(function(r){return finish(p.itemId,p.purchaseToken,r)}).then(function(x){if(x&&x.ok&&x.given)got.push(x.desc||p.itemId)})})});
    return ch.then(function(){if(got.length){var t='💎 Tamamlanmamış satın alma teslim edildi: '+got.join(', ');try{if(window.__yd&&__yd.G)__yd.say(t,'sys')}catch(e){}}})}).catch(function(){}).then(function(){recovering=false})}
setInterval(recover,6e4);
function onNet(m){if(m.t==='iapc'){var was=live;live=!!m.live;if(live&&!was)setTimeout(recover,1500);return}
  if(m.t==='iapr'){var w=wait[m.rq];if(w){delete wait[m.rq];w(m)}}}
window.YPAY={ready:ready,buy:buy,net:onNet,msg:function(e){return MSG[e]||'Satın alma tamamlanamadı.'},price:function(sku){return price[sku]||''},setGrant:function(f){grantFn=f},state:function(){return{billing:ok,live:live,net:net()}},
  _test:{set:function(o){if('ok' in o)ok=o.ok;if('live' in o)live=o.live;if('svc' in o)svc=o.svc}}};
})();
