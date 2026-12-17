/* Yaxest Diyarı · bot doğrulaması (window.YBOT), Cloudflare Turnstile
   - Site anahtarı koda yazılmaz: sunucu /ts adresinden verir (Cloudflare'de TS_KEY). Anahtar yoksa doğrulama kapalıdır, her şey eskisi gibi çalışır.
   - YBOT.al(eylem) → Promise<token|''>. Çoğu insanda görünmez çalışır; Cloudflare emin olamazsa ekranın ortasında tek bir onay kutusu çıkar.
   - Kullanım: hesap açarken (game.js gate) ve dünyaya her bağlanışta (net.js connect → 'hi' mesajında ts). Sunucu dünyaya girişte token'ı
     Cloudflare'e doğrulatır (server/worker.js hi → insan()); doğrulanmayan bağlantıyı reddeder.
   - Dünyaya giriş token'ı önceden hazırlanır (YBOT.hazirla): hesaplı oyuncu için sayfa açılınca, sonra 4 dakikada bir tazelenir.
     Böylece bağlanırken 3B dünya ilk kez kurulurken (telefonda ağır an) Cloudflare'in kontrolü beklenmez; hazır token kullanılır.
   - Kontrol sürerken YBOT.mesgul true olur (game.js 3B çizimi o sırada seyreltir, telefon kontrolü bitirebilsin).
   - Cloudflare 12 sn ses vermezse kutu "Güvenlik kontrolü sürüyor" yazısıyla görünür; 45 sn ses yoksa vazgeçilir. */
(function(){
'use strict';
if(window.YBOT)return;
var URL_TS='https://dunya.yaxestgames.com/ts',key=null,keyP=null,apiP=null,el=null,box=null,hata='',acik=0,
  TAZE=240000,hazir={t:'',z:0},ucus=null,bagli=false;
/* son hatayı okunur yaz: oyuncu ve geliştirici neyin bozuk olduğunu oyun içinden görsün (110200 = alan adı izinli değil, 1101xx = anahtar geçersiz) */
function acikla(c){c=String(c||'');var d=/^1102/.test(c)?'alan adı bu anahtar için izinli değil':/^1101/.test(c)?'site anahtarı geçersiz':/^(300|600)/.test(c)?'tarayıcı doğrulamayı geçemedi':c==='yanit-yok'?'Cloudflare yanıt vermedi':c==='yuklenemedi'?'doğrulama betiği yüklenemedi':'';return c?(d?c+' · '+d:c):''}
function anahtar(){if(key!==null)return Promise.resolve(key);if(keyP)return keyP;
 keyP=fetch(URL_TS,{cache:'no-store'}).then(function(r){return r.ok?r.json():{}}).then(function(j){key=(j&&typeof j.k==='string')?j.k:'';return key}).catch(function(){keyP=null;return''});return keyP}
function api(){if(window.turnstile)return Promise.resolve(window.turnstile);if(apiP)return apiP;
 apiP=new Promise(function(ok,no){var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=function(){window.turnstile?ok(window.turnstile):no()};s.onerror=function(){apiP=null;no()};document.head.appendChild(s)});return apiP}
function kur(){if(el)return;var st=document.createElement('style');st.textContent='#ybot{position:fixed;inset:0;z-index:100600;display:none;align-items:center;justify-content:center;background:rgba(6,4,14,.72);font-family:"Chakra Petch",system-ui,sans-serif;color:#fff4d6}#ybot.on{display:flex}#ybot .k{background:linear-gradient(180deg,#3a2614,#1f140b);border:2px solid #d9a441;border-radius:16px;padding:16px 16px 12px;text-align:center;max-width:94vw}#ybot b{display:block;margin-bottom:8px;font-size:1rem}#ybot small{display:block;margin-top:8px;color:#a8946f;font-size:.75rem}#ybot .sur{display:none;font-size:.85rem;color:#ffd479;margin:2px 0 6px}#ybot.sure .sur{display:block}';document.head.appendChild(st);
 el=document.createElement('div');el.id='ybot';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.innerHTML='<div class="k"><b>🛡️ Kısa bir güvenlik kontrolü</b><div class="sur">Güvenlik kontrolü sürüyor, birkaç saniye…</div><div id="ybotw"></div><small>Diyar\'ı botlardan koruyoruz. Kutu çıkarsa işaretlemen yeterli.</small></div>';document.body.appendChild(el);box=el.querySelector('#ybotw')}
function goster(v,sure){if(!el)return;if(v){acik++;el.classList.add('on');if(sure)el.classList.add('sure')}else{acik=Math.max(0,acik-1);if(!acik)el.classList.remove('on','sure')}}
var calisan=0;function mesgul(d){calisan=Math.max(0,calisan+d);YB.mesgul=calisan>0}
/* arka: önceden hazırlık (oyuncu beklemiyor): "sürüyor" kutusu çıkmaz; Cloudflare etkileşim isterse kutu yine görünür */
/* tek bir Turnstile çalıştırması. Hata/zaman aşımında '' döner (sunucu, açıksa, girişi reddeder ve oyuncuya söylenir). */
function cek(eylem,arka){return anahtar().then(function(k){if(!k)return'';return api().then(function(ts){kur();return new Promise(function(ok){var bitti=0,id=null,hc='',gorundu=0,kutu=document.createElement('div');box.appendChild(kutu);
  function son(v){if(bitti)return;bitti=1;clearTimeout(tm);clearTimeout(sessiz);clearTimeout(uzun);if(gorundu)goster(false);try{if(id!==null)ts.remove(id)}catch(e){}try{kutu.remove()}catch(e){}if(!v)hata=hc||hata;else hata='';ok(v||'')}
  function gor(sure){if(gorundu){if(sure)el.classList.add('sure');return}gorundu=1;goster(true,sure)}
  /* telefon 3B dünyayı kurarken Turnstile yavaş kalabilir: 12 sn'de "sürüyor" yazısıyla kutu görünür, 45 sn'de hiç ses yoksa vazgeçilir; kutu etkileşim istediyse 90 sn tanınır */
  var tm=setTimeout(function(){hc=hc||'zaman-asimi';son('')},90000),uzun=arka?0:setTimeout(function(){gor(1)},12000),sessiz=setTimeout(function(){if(!etkilesim){hc=hc||'yanit-yok';son('')}},45000),etkilesim=0;
  try{id=ts.render(kutu,{sitekey:k,action:eylem||'giris',appearance:'interaction-only',language:'tr',theme:'dark',retry:'auto','refresh-expired':'never',
   callback:function(t){son(t)},'error-callback':function(c){hc=String(c||'hata');son('');return true},'expired-callback':function(){hc=hc||'suresi-doldu';son('')},'timeout-callback':function(){hc=hc||'zaman-asimi';son('')},
   'before-interactive-callback':function(){etkilesim=1;gor(0)},'after-interactive-callback':function(){}})}catch(e){hc='hata';son('')}})})}).catch(function(){hata=hata||'yuklenemedi';return''})}
/* dünyaya giriş token'ını önceden hazırla (bir kerede bir çalıştırma) */
function hesapli(){try{var A=window.YXAcct,M=window.YMS;return !!(A&&A.state&&A.state())&&!(M&&M.on&&M.on())}catch(e){return false}}
function taze(){return hazir.t&&Date.now()-hazir.z<TAZE}
function hazirla(){if(ucus||taze())return ucus||Promise.resolve(hazir.t);ucus=cek('giris',1).then(function(t){ucus=null;if(t){hazir.t=t;hazir.z=Date.now()}return t});return ucus}
function al(eylem){
  if(taze()&&(!eylem||eylem==='giris')){var t=hazir.t;hazir.t='';hata='';return Promise.resolve(t)}
  mesgul(1);var sT=0;
  /* hazırlık sürüyorsa onu bekle (12 sn'den uzun sürerse "sürüyor" yazısı görünür); o da boş dönerse bir kez daha dene */
  var p=(eylem&&eylem!=='giris')?cek(eylem):ucus?(sT=setTimeout(function(){kur();goster(true,1);sT=-1},12000),ucus.then(function(t){if(sT>0)clearTimeout(sT);else if(sT<0)goster(false);sT=0;if(t&&hazir.t===t){hazir.t='';return t}return cek('giris')})):cek('giris');
  return p.then(function(t){mesgul(-1);return t},function(){mesgul(-1);return''})}
/* hesaplı oyuncu bağlı değilken elde hep taze bir token olsun */
function otomatik(){if(bagli||document.hidden||!hesapli())return;key===''||hazirla()}
function basla(){setTimeout(otomatik,1500);setInterval(otomatik,60000)}
if(document.readyState==='complete')basla();else window.addEventListener('load',basla);
var YB=window.YBOT={al:al,hazirla:hazirla,mesgul:false,hata:function(){return acikla(hata)},acik:function(){return anahtar().then(function(k){return !!k})},
  bagli:function(v){bagli=!!v;if(!bagli)setTimeout(otomatik,1000)}};
})();
