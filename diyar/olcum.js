/* Yaxest Diyarı · oyuncu ölçümü (window.YOL)
   Dünyaya bağlıyken sunucuya iki tür kısa mesaj gider (server/worker.js 'om'):
   - bağlanınca bir kez {t:'om', s:1, fd}: oturum başladı
   - oyuncu son 2 dakikada ekrana dokunduysa/tuşa bastıysa dakikada bir {t:'om', fd}: 1 aktif dakika
   fd = hesabın Diyar'a ilk geldiği gün (Türkiye günü numarası, P.fd). Bu sürümden önce oynayan (Sv 4+) oyuncular 0 = bilinmiyor
   olarak işaretlenir; böylece bugün "yeni oyuncu" sayılmazlar. Kimlik olarak sunucunun zaten bildiği kısa hesap kimliği (pk) kullanılır;
   e-posta, konum, cihaz bilgisi gönderilmez. Çevrimdışı (tek başına) oyun sayılmaz. */
(function(){
'use strict';
var last=Date.now(),conn=null;
['pointerdown','keydown','touchstart'].forEach(function(n){addEventListener(n,function(){last=Date.now()},{passive:true,capture:true})});
function day(){var n=window.YRT&&YRT.ok?YRT.now():0;return n?Math.floor((n+3*3600e3)/864e5):0}
function fd(){var D=window.__yd,P=D&&D.P;if(!P)return 0;
 if(P.fd===undefined){var d=day();if(!d)return 0;P.fd=(P.lv|0)<=3?d:0;try{D.saveNow()}catch(e){}}
 return P.fd|0}
function net(){return window.YNet&&YNet.myId&&YNet.myId()?YNet:null}
setInterval(function(){var N=net();if(!N){conn=null;return}
 var id=N.myId();if(id!==conn){conn=id;N.send({t:'om',s:1,fd:fd()});return}
 if(document.hidden||Date.now()-last>120e3)return;var D=window.__yd;if(!D||!D.G)return;
 if(!window.__olT||Date.now()-window.__olT>=59e3){window.__olT=Date.now();N.send({t:'om',fd:fd()})}},5000);
window.YOL={fd:fd};
})();
