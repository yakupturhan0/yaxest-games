/* Yaxest Diyarı · bot doğrulaması (window.YBOT), Cloudflare Turnstile
   - Site anahtarı koda yazılmaz: sunucu /ts adresinden verir (Cloudflare'de TS_KEY). Anahtar yoksa doğrulama kapalıdır, her şey eskisi gibi çalışır.
   - YBOT.al(eylem) → Promise<token|''>. Çoğu insanda görünmez çalışır; Cloudflare emin olamazsa ekranın ortasında tek bir onay kutusu çıkar.
   - Kullanım: hesap açarken (game.js gate) ve dünyaya her bağlanışta (net.js connect → 'hi' mesajında ts). Sunucu dünyaya girişte token'ı
     Cloudflare'e doğrulatır (server/worker.js hi → insan()); doğrulanmayan bağlantıyı reddeder. */
(function(){
'use strict';
if(window.YBOT)return;
var URL_TS='https://dunya.yaxestgames.com/ts',key=null,keyP=null,apiP=null,el=null,box=null,hata='';
/* son hatayı okunur yaz: oyuncu ve geliştirici neyin bozuk olduğunu oyun içinden görsün (110200 = alan adı izinli değil, 1101xx = anahtar geçersiz) */
function acikla(c){c=String(c||'');var d=/^1102/.test(c)?'alan adı bu anahtar için izinli değil':/^1101/.test(c)?'site anahtarı geçersiz':/^(300|600)/.test(c)?'tarayıcı doğrulamayı geçemedi':c==='yanit-yok'?'Cloudflare yanıt vermedi':c==='yuklenemedi'?'doğrulama betiği yüklenemedi':'';return c?(d?c+' · '+d:c):''}
function anahtar(){if(key!==null)return Promise.resolve(key);if(keyP)return keyP;
 keyP=fetch(URL_TS,{cache:'no-store'}).then(function(r){return r.ok?r.json():{}}).then(function(j){key=(j&&typeof j.k==='string')?j.k:'';return key}).catch(function(){keyP=null;return''});return keyP}
function api(){if(window.turnstile)return Promise.resolve(window.turnstile);if(apiP)return apiP;
 apiP=new Promise(function(ok,no){var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=function(){window.turnstile?ok(window.turnstile):no()};s.onerror=function(){apiP=null;no()};document.head.appendChild(s)});return apiP}
function kur(){if(el)return;var st=document.createElement('style');st.textContent='#ybot{position:fixed;inset:0;z-index:100600;display:none;align-items:center;justify-content:center;background:rgba(6,4,14,.72);font-family:"Chakra Petch",system-ui,sans-serif;color:#fff4d6}#ybot.on{display:flex}#ybot .k{background:linear-gradient(180deg,#3a2614,#1f140b);border:2px solid #d9a441;border-radius:16px;padding:16px 16px 12px;text-align:center;max-width:94vw}#ybot b{display:block;margin-bottom:8px;font-size:1rem}#ybot small{display:block;margin-top:8px;color:#a8946f;font-size:.75rem}';document.head.appendChild(st);
 el=document.createElement('div');el.id='ybot';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.innerHTML='<div class="k"><b>🛡️ Kısa bir güvenlik kontrolü</b><div id="ybotw"></div><small>Diyar\'ı botlardan koruyoruz. Kutuyu işaretlemen yeterli.</small></div>';document.body.appendChild(el);box=el.querySelector('#ybotw')}
/* eylem: 'kayit' | 'giris'. Hata/zaman aşımında '' döner (sunucu, açıksa, girişi reddeder ve oyuncuya söylenir). */
function al(eylem){hata='';return anahtar().then(function(k){if(!k)return'';return api().then(function(ts){kur();return new Promise(function(ok){var bitti=0,id=null;
  function son(v){if(bitti)return;bitti=1;clearTimeout(tm);clearTimeout(sessiz);el.classList.remove('on');try{if(id!==null)ts.remove(id)}catch(e){}ok(v||'')}
  /* Cloudflare 15 sn'de hiç ses vermezse (yanlış anahtar, ağ) oyuncu beklemesin; kutu çıktıysa 90 sn tanınır */
  var tm=setTimeout(function(){son('')},90000),sessiz=setTimeout(function(){if(!el.classList.contains('on')){hata=hata||'yanit-yok';son('')}},15000);
  box.innerHTML='';try{id=ts.render(box,{sitekey:k,action:eylem||'giris',appearance:'interaction-only',language:'tr',theme:'dark',
   callback:function(t){son(t)},'error-callback':function(c){hata=String(c||'hata');son('');return true},'expired-callback':function(){hata=hata||'suresi-doldu';son('')},'timeout-callback':function(){hata=hata||'zaman-asimi';son('')},
   'before-interactive-callback':function(){el.classList.add('on')},'after-interactive-callback':function(){}})}catch(e){son('')}})})}).catch(function(){hata=hata||'yuklenemedi';return''})}
window.YBOT={al:al,hata:function(){return acikla(hata)},acik:function(){return anahtar().then(function(k){return !!k})}};
})();
