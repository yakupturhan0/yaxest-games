/* Yaxest Oyun Kabuğu (window.YOY): her mini oyuna (Moda hariç) kendi seviye yolu, unvanları, görünüm mağazası,
   günlük görevi ve mobil hazırlığı verir. menu.js tarafından yüklenir; oyun kodlarına dokunmaz.
   - XP: oyunda kazanılan jeton (economy.js 'yx-eco' earn olayı: game/time/room/tc ve nedeni boş olanlar) × 10, olay başına en çok 300.
   - Eşyalar YALNIZCA görünüm (CSS filtre, çerçeve, kutlama efekti); güç satılmaz, rekorlar karşılaştırılabilir kalır.
   - Kayıt: localStorage 'yx-oyun' = {<id>:{x:xp,o:[sahip olunanlar],e:{s:görünüm,f:efekt,c:çerçeve},r:alınan seviye ödülü,d:{k:gün,t:sn,ok:0/1}}}
   - Günlük görev gerçek saate bağlı (YX.rtNow, sitenin sunucu saati); saat doğrulanamazsa görev ödülü bekler. */
(function(){
'use strict';
if(window.YOY)return;
var GL=window.YAXEST_GAMES||[];
var parts=location.pathname.split('/').filter(Boolean);if(parts.length&&/\.html?$/.test(parts[parts.length-1]))parts.pop();
var cur=parts.pop()||'',G0=null;GL.forEach(function(g){if(g.id===cur)G0=g});
if(!G0||cur==='moda')return;
var KEY='yx-oyun',T=function(s){return window.YT?YT(s):s};
var esc=function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* ---------- görünüm kütüphanesi (paylaşılan) ---------- */
var FX={
 neon:{f:'saturate(1.7) contrast(1.12) brightness(1.06)'},
 gece:{f:'hue-rotate(205deg) saturate(1.25) brightness(.92)'},
 altin:{f:'sepia(.55) saturate(1.9) hue-rotate(-12deg) brightness(1.05)'},
 buz:{f:'hue-rotate(165deg) saturate(1.35) brightness(1.08)'},
 lav:{f:'hue-rotate(-38deg) saturate(1.8) contrast(1.12)'},
 orman:{f:'hue-rotate(75deg) saturate(1.3)'},
 mor:{f:'hue-rotate(255deg) saturate(1.4)'},
 retro:{f:'sepia(.45) contrast(1.18) saturate(1.2)',o:'crt'},
 noir:{f:'grayscale(1) contrast(1.25) brightness(1.05)'},
 pastel:{f:'saturate(.65) brightness(1.15) contrast(.95)'},
 gunbatimi:{f:'hue-rotate(-20deg) saturate(1.5) sepia(.25)'},
 terminal:{f:'grayscale(1) sepia(1) hue-rotate(70deg) saturate(3) brightness(.95)',o:'crt'}
};
var EF={konfeti:1,yildiz:1,fisek:1,kalp:1,kivilcim:1};

/* ---------- oyuna özel içerik: unvanlar (Sv 1/5/10/18/25), 4 görünüm (Sv 2/4/7/11), 2 kutlama (Sv 3/9) ---------- */
var C={
kafe:['Çaycı|Barista|Kahve Ustası|Zincir Patronu|Kahve İmparatoru','Sabah Kahvesi:pastel|Espresso Gecesi:gece|Karamel:altin|Nane Ferahlığı:buz','Köpük Yağmuru:konfeti|Kahve Çekirdeği:kivilcim'],
maden:['Kürekçi|Kazmacı|Damar Avcısı|Maden Ağası|Yeraltı Kralı','Kömür Tozu:noir|Altın Damar:altin|Zümrüt Ocağı:orman|Magma Galerisi:lav','Elmas Parıltısı:yildiz|Kıvılcım Saçağı:kivilcim'],
studyo:['Sokak Sesi|Yeraltı Yıldızı|Sahne Kurdu|Liste Başı|Rap Efsanesi','Eski Kaset:retro|Neon Kulüp:neon|Gece Turu:gece|Altın Plak:altin','Konfeti Patlaması:fisek|Alkış Yağmuru:kalp'],
koloni:['Kaşif|Kolonici|Valilik|Terraform Ustası|Yıldız Mimarı','Mars Tozu:lav|Buzul Ay:buz|Nebula:mor|Derin Uzay:gece','Roket Fişeği:fisek|Yıldız Tozu:yildiz'],
sehir:['Esnaf|Muhtar|Belediye Başkanı|Metropol Mimarı|Şehir Efsanesi','Gün Batımı:gunbatimi|Neon Cadde:neon|Park Şehri:orman|Gece Şehri:gece','Şehir Şenliği:fisek|Konfeti Geçidi:konfeti'],
tavla:['Zarcı|Kapı Kapan|Mars Ustası|Tavla Kurdu|Kahvehane Efsanesi','Ceviz Masa:altin|Yeşil Çuha:orman|Gece Kahvesi:gece|Fildişi:pastel','Çifte Zar:yildiz|Mars Kutlaması:konfeti'],
okey:['Masacı|Per Açan|Çifte Gidici|Okey Ustası|Masanın Efsanesi','Kırmızı Çuha:lav|Yeşil Çuha:orman|Gece Masası:gece|Sedef:pastel','Okey Atışı:yildiz|Masa Şöleni:konfeti'],
pisti:['Kart Atan|Toplayıcı|Piştici|Vale Ustası|Pişti Efsanesi','Yeşil Masa:orman|Bordo Kadife:lav|Altın Deste:altin|Gece Masası:gece','Pişti Kutlaması:konfeti|Kart Yağmuru:kivilcim'],
satranc:['Piyon|At|Fil|Kale|Büyükusta','Mermer:noir|Ceviz:altin|Buz Tahta:buz|Gece Tahtası:gece','Şah Mat:fisek|Taç Yağmuru:yildiz'],
sallan:['Sarkaç|Kanca Avcısı|İp Cambazı|Gök Salıncağı|Rüzgârın Efendisi','Gün Batımı:gunbatimi|Bulut Üstü:pastel|Neon Ağ:neon|Gece Uçuşu:gece','Rüzgâr İzi:kivilcim|Yıldız Kayması:yildiz'],
kaydir:['Paten|Buz Patencisi|Kayak Ustası|Buzul Kaşifi|Kutup Efsanesi','Kutup Gecesi:gece|Kuzey Işığı:mor|Kar Beyazı:pastel|Buz Mavisi:buz','Kar Tanesi:yildiz|Buz Kıvılcımı:kivilcim'],
damla:['Damla|Su Birikintisi|Dere|Şelale|Okyanus','Deniz Altı:buz|Gün Batımı:gunbatimi|Lav Damlası:lav|Yağmur Gecesi:gece','Su Sıçraması:kivilcim|Gökkuşağı:konfeti'],
kir:['Çırak|Tuğla Kıran|Yıkım Ustası|Fitil Efendisi|Kır Efsanesi','Neon Duvar:neon|Lav Tuğla:lav|Buz Kale:buz|Atari 1984:retro','Tuğla Konfetisi:konfeti|Patlama Fişeği:fisek'],
radar:['Gözcü|Radarcı|Sinyal Avcısı|Kule Komutanı|Radar Efsanesi','Yeşil Ekran:terminal|Gece Nöbeti:gece|Kızıl Alarm:lav|Mor Sinyal:mor','Hedef Kilitlendi:yildiz|Sinyal Kıvılcımı:kivilcim'],
labirent:['Kaybolan|İz Sürücü|Yol Bulucu|Labirent Ustası|Minotor Avcısı','Meşale Işığı:gunbatimi|Kadim Taş:noir|Zümrüt Koridor:orman|Ay Işığı:buz','Çıkış Işığı:yildiz|Zafer Fişeği:fisek'],
pota:['Atıcı|Üçlükçü|Smaçör|Pota Kralı|Basket Efsanesi','Sokak Sahası:gunbatimi|Gece Maçı:gece|Altın Pota:altin|Retro Salon:retro','Smaç Konfetisi:konfeti|Filelerin Sesi:kivilcim'],
mermi:['Kaçak|Yaylım Atlatan|Mermi Dansçısı|Hayalet|Dokunulmaz','Kızıl Yağmur:lav|Neon Savaş:neon|Gece Baskını:gece|Mor Fırtına:mor','Atlatma Kıvılcımı:kivilcim|Hayatta Kalma:fisek'],
nota:['Dinleyici|Notacı|Melodi Avcısı|Besteci|Maestro','Konser Gecesi:gece|Altın Plak:altin|Pastel Piyano:pastel|Neon Sahne:neon','Nota Yağmuru:yildiz|Alkış:konfeti'],
zincir:['Kıvılcım|Fitil|Zincirci|Patlama Ustası|Zincir Efsanesi','Neon Zincir:neon|Lav Zinciri:lav|Buz Zinciri:buz|Gece Patlaması:gece','Zincir Fişeği:fisek|Kıvılcım Seli:kivilcim'],
tirman:['Zıpzıp|Tırmanıcı|Yay Ustası|Bulut Avcısı|Gökdelen Efsanesi','Gökyüzü:pastel|Gün Batımı:gunbatimi|Gece Tırmanışı:gece|Orman Tepesi:orman','Bulut Yıldızı:yildiz|Zirve Fişeği:fisek'],
lazer:['Ayna Tutan|Işın Yönlendiren|Optik Usta|Lazer Mühendisi|Işık Efendisi','Kızıl Işın:lav|Neon Laboratuvar:neon|Gece Deneyi:gece|Terminal:terminal','Işın Kıvılcımı:kivilcim|Hedef Yıldızı:yildiz'],
bicak:['Atıcı|Saplayıcı|Bıçak Ustası|Kütük Kesen|Bıçak Efsanesi','Ahşap Tahta:altin|Gece Hedefi:gece|Kan Kırmızısı:lav|Çelik:noir','Kıymık Seli:kivilcim|Tam İsabet:yildiz'],
duello:['Tetikçi|Hızlı El|Düellocu|Şerif|Batının Efsanesi','Kovboy Akşamı:gunbatimi|Eski Film:noir|Gece Düellosu:gece|Neon Kasaba:neon','Zafer Fişeği:fisek|Şerif Yıldızı:yildiz'],
tup:['Çırak Kimyager|Sıralayıcı|Renk Ustası|Laboratuvar Şefi|Simya Efsanesi','Pastel Laboratuvar:pastel|Neon Tüpler:neon|Gece Deneyi:gece|Simya Altını:altin','Kabarcık Patlaması:konfeti|İksir Kıvılcımı:kivilcim'],
yorunge:['Uydu|Yörüngeci|Gezegen Atlayan|Galaksi Gezgini|Kozmik Efsane','Derin Uzay:gece|Nebula:mor|Güneş Rüzgârı:lav|Buz Devi:buz','Yıldız Tozu:yildiz|Süpernova:fisek'],
ritim:['Dans Eden|Ritim Tutan|Vuruş Ustası|DJ|Ritim Efsanesi','Neon Gece:neon|Mor Kulüp:mor|Retro Disko:retro|Gün Batımı:gunbatimi','Disko Konfetisi:konfeti|Bas Vuruşu:kivilcim'],
hedef:['Nişancı|Keskin Göz|Merkez Avcısı|Kartal Göz|Hedef Efsanesi','Gece Atışı:gece|Neon Hedef:neon|Altın Ok:altin|Yeşil Saha:orman','Tam Merkez:yildiz|İsabet Fişeği:fisek'],
sayi:['Sayıcı|Hesapçı|Hızlı Kafa|Matematikçi|Sayıların Efendisi','Kara Tahta:terminal|Kâğıt Kalem:pastel|Gece Dersi:gece|Altın Abaküs:altin','Doğru Cevap:yildiz|Dahi Konfetisi:konfeti'],
yol:['Yolcu|Viraj Alan|Hız Tutkunu|Yol Kralı|Otoban Efsanesi','Gece Yolu:gece|Çöl Yolu:gunbatimi|Neon Otoban:neon|Orman Yolu:orman','Hız Kıvılcımı:kivilcim|Bitiş Fişeği:fisek'],
isik:['Kibrit|Mum|Fener|Deniz Feneri|Işığın Efendisi','Gece Lambası:gece|Altın Işık:altin|Neon Pano:neon|Ay Işığı:buz','Işık Yağmuru:yildiz|Karanlık Bitti:fisek'],
renk:['Renk Gören|Ayırt Eden|Renk Ustası|Göz Yanılmaz|Renklerin Efendisi','Pastel:pastel|Neon:neon|Siyah Beyaz:noir|Gün Batımı:gunbatimi','Renk Konfetisi:konfeti|Gökkuşağı Patlaması:fisek'],
balon:['Patlatıcı|Balon Avcısı|İğne Ustası|Lunapark Kralı|Balon Efsanesi','Lunapark Akşamı:gunbatimi|Pastel Bulutlar:pastel|Gece Fuarı:gece|Neon Panayır:neon','Balon Kalpleri:kalp|Panayır Fişeği:fisek'],
karo:['Tuşa Basan|Piyanist|Hızlı Parmak|Virtüöz|Karo Efsanesi','Kuyruklu Piyano:noir|Neon Tuşlar:neon|Gece Konseri:gece|Altın Tuşlar:altin','Nota Kıvılcımı:kivilcim|Alkış:konfeti'],
kule:['Tuğlacı|Ustabaşı|Mühendis|Gökdelen Mimarı|Kule Efsanesi','Gün Batımı:gunbatimi|Gece Şantiyesi:gece|Buz Kule:buz|Altın Kule:altin','Mükemmel Blok:yildiz|Açılış Fişeği:fisek'],
kosu:['Koşucu|Şerit Değiştiren|Renk Dansçısı|Rüzgâr|Hızın Efsanesi','Neon Pist:neon|Gece Koşusu:gece|Lav Pisti:lav|Buz Pisti:buz','Hız İzi:kivilcim|Finiş Konfetisi:konfeti'],
hole:['Küçük Delik|Yutan|Obur|Kara Delik|Evren Yutan','Uzay Boşluğu:gece|Mor Girdap:mor|Lav Çukuru:lav|Pastel Şehir:pastel','Yıldız Tozu:yildiz|Big Bang:fisek'],
blok:['Yerleştirici|Satır Silen|Blok Ustası|Tahta Mimarı|Blok Efsanesi','Ahşap Tahta:altin|Neon Izgara:neon|Atari:retro|Buz Blok:buz','Satır Patlaması:kivilcim|Kombo Konfetisi:konfeti'],
yilan:['Yavru Yılan|Elma Avcısı|Uzun Kuyruk|Kobra|Yılan Efsanesi','Nokia Yeşili:terminal|Neon Çöl:neon|Gece Ormanı:gece|Altın Kum:altin','Elma Kıvılcımı:kivilcim|Kuyruk Fişeği:fisek'],
hafiza:['Unutkan|Hatırlayan|Kart Ustası|Fil Hafızası|Hafıza Efsanesi','Pastel Kartlar:pastel|Gece Masası:gece|Altın Deste:altin|Neon Kartlar:neon','Eş Buldu:kalp|Masa Konfetisi:konfeti'],
birlestir:['İkili|Dörtlü|Birleştirici|1024 Ustası|2048 Efsanesi','Ahşap Karo:altin|Neon Karo:neon|Gece Karo:gece|Buz Karo:buz','Birleşme Kıvılcımı:kivilcim|2048 Fişeği:fisek'],
kostebek:['Çekiççi|Köstebek Avcısı|Bahçe Bekçisi|Tokmak Ustası|Köstebek Kâbusu','Bahar Bahçesi:orman|Gün Batımı:gunbatimi|Gece Bahçesi:gece|Altın Tokmak:altin','Tokmak Yıldızı:yildiz|Bahçe Konfetisi:konfeti']
};
var cf=C[cur]||['Çaylak|Oyuncu|Usta|Şampiyon|Efsane','Neon:neon|Gece:gece|Altın:altin|Buz:buz','Konfeti:konfeti|Fişek:fisek'];
var TITLES=cf[0].split('|'),TLV=[1,5,10,18,25];
var ITEMS=[];
cf[1].split('|').forEach(function(s,i){var p=s.split(':');ITEMS.push({id:'s'+i,t:'s',n:p[0],k:p[1],lv:[2,4,7,11][i],c:[30,60,110,180][i]})});
cf[2].split('|').forEach(function(s,i){var p=s.split(':');ITEMS.push({id:'f'+i,t:'f',n:p[0],k:p[1],lv:[3,9][i],c:[50,140][i]})});
ITEMS.push({id:'c0',t:'c',n:G0.n.replace('Yaxest ','')+' Efsane Çerçevesi',k:'efsane',lv:15,c:250});
var MAXLV=30;
function need(l){return 50+30*l}
function lvOf(x){var l=1;while(l<MAXLV&&x>=need(l)){x-=need(l);l++}return{l:l,in:x,need:l<MAXLV?need(l):0}}
function titleOf(l){var t=TITLES[0];for(var i=0;i<TLV.length;i++)if(l>=TLV[i])t=TITLES[i];return t}

/* ---------- kayıt ---------- */
function all(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return{}}}
function st(){var A=all(),s=A[cur];if(!s||typeof s!=='object')s={};s.x=Math.max(0,+s.x||0);if(!Array.isArray(s.o))s.o=[];if(!s.e||typeof s.e!=='object')s.e={};s.r=+s.r||1;if(!s.d||typeof s.d!=='object')s.d={};return s}
function put(s){var A=all();A[cur]=s;try{localStorage.setItem(KEY,JSON.stringify(A))}catch(e){}}

/* ---------- mobil hazırlık: kaydırma/yakınlaştırma/seçim kilidi, ekran açık kalsın ---------- */
var css=document.createElement('style');
css.textContent='html,body{overscroll-behavior:none}body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}canvas{touch-action:none}'+
'#yoyb{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 54px);width:44px;height:44px;border-radius:50%;border:0;padding:0;background:rgba(31,26,66,.9);color:#fff;z-index:99998;cursor:pointer;display:grid;place-items:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;min-height:0;min-width:0}'+
'#yoyb svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}#yoyb b{position:relative;font:800 15px/1 "Bricolage Grotesque",system-ui,sans-serif}#yoyb i{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:9px;background:#d0281c;color:#fff;font:800 11px/18px system-ui,sans-serif;font-style:normal;text-align:center;padding:0 4px;display:none}#yoyb.dot i{display:block}'+
'#yoyb.pop{animation:yoyp .7s cubic-bezier(.2,1.6,.4,1)}@keyframes yoyp{40%{transform:scale(1.35)}}'+
'#yoyp button,#yoyp .it,#yoyp .bt{border-radius:0!important;margin:0;height:auto;min-height:44px;min-width:0;width:auto;box-sizing:border-box;line-height:1.25;letter-spacing:0;text-transform:none;transform:none;font-family:"Bricolage Grotesque",system-ui,sans-serif}#yoyp .x{border-radius:50%!important;min-height:44px}#yoyp .it{width:100%}'+
'#yoyp{position:fixed;inset:0;z-index:100000;display:none;align-items:flex-end;justify-content:center;background:rgba(8,6,22,.6);font-family:"Bricolage Grotesque",system-ui,sans-serif;color:#f6f3ff;-webkit-user-select:none;user-select:none}#yoyp.on{display:flex}'+
'#yoyp .sh{width:min(560px,100%);max-height:min(88vh,720px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;background:#130e33;box-shadow:0 0 0 2px #0b0820,0 0 0 4px var(--gc),0 -20px 50px rgba(0,0,0,.6);padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));animation:yoyu .25s ease-out}@keyframes yoyu{from{transform:translateY(40px);opacity:0}}'+
'#yoyp .hd{display:flex;gap:14px;align-items:center}#yoyp .ic{font-size:2.1rem;width:62px;height:62px;flex:none;display:grid;place-items:center;background:color-mix(in srgb,var(--gc) 30%,#0b0820);box-shadow:0 0 0 2px var(--gc)}'+
'#yoyp h2{font:700 1.3rem/1.1 "Pixelify Sans","Bricolage Grotesque",sans-serif;margin:0}#yoyp .tt{color:var(--gc);font-weight:800}#yoyp .x{margin-left:auto;width:44px;height:44px;border-radius:50%;border:0;background:#2b2559;color:#fff;font-size:20px;cursor:pointer;flex:none}'+
'#yoyp .bar{height:12px;background:rgba(255,255,255,.1);margin:14px 0 6px;position:relative;overflow:hidden}#yoyp .bar b{position:absolute;inset:0 auto 0 0;background:var(--gc);box-shadow:0 0 12px var(--gc);transition:width .6s}'+
'#yoyp .sm{font-size:.88rem;color:#b9b3dc;margin:0}#yoyp .sec{font:700 1rem/1 "Pixelify Sans","Bricolage Grotesque",sans-serif;margin:18px 0 10px;color:#fff4d6}'+
'#yoyp .dq{display:flex;gap:12px;align-items:center;padding:12px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}#yoyp .dq .q{flex:1}#yoyp .dq .qb{height:6px;background:rgba(255,255,255,.1);margin-top:6px}#yoyp .dq .qb b{display:block;height:100%;background:#3ddbb0}'+
'#yoyp .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}#yoyp .it{display:grid;gap:6px;padding:8px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);text-align:left;color:inherit;font:inherit;cursor:pointer;border:0}'+
'#yoyp .it.on{box-shadow:inset 0 0 0 2px var(--gc)}#yoyp .it.lk{opacity:.55;cursor:default}#yoyp .pv{height:64px;background-size:cover;background-position:center;position:relative;overflow:hidden}#yoyp .pv span{position:absolute;inset:0;display:grid;place-items:center;font-size:1.6rem}'+
'#yoyp .it b{font-size:.92rem;line-height:1.2}#yoyp .it small{font-size:.78rem;color:#b9b3dc}#yoyp .it small.ok{color:var(--gc);font-weight:800}'+
'#yoyp .rd{display:grid;gap:6px}#yoyp .rd li{display:flex;gap:10px;align-items:center;font-size:.9rem;color:#b9b3dc;list-style:none}#yoyp .rd li.ok{color:#f6f3ff}#yoyp .rd li span{width:46px;flex:none;font-weight:800;color:var(--gc)}#yoyp .rd{padding:0;margin:0}'+
'#yoyp .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}#yoyp .bt{min-height:44px;padding:10px 16px;border:0;background:var(--gc);color:#0b0820;font:800 .95rem "Bricolage Grotesque",sans-serif;cursor:pointer}#yoyp .bt.al{background:rgba(255,255,255,.08);color:#f6f3ff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}'+
'#yoyt{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translateX(-50%);z-index:100001;background:#130e33;color:#fff;padding:10px 16px;box-shadow:0 0 0 2px #0b0820,0 0 0 4px var(--gc),0 10px 30px rgba(0,0,0,.6);font:700 .95rem "Bricolage Grotesque",sans-serif;pointer-events:none;opacity:0;transition:opacity .25s,transform .25s;max-width:calc(100vw - 24px);text-align:center}#yoyt.on{opacity:1;transform:translateX(-50%) translateY(4px)}'+
'.yoy-ov{margin-top:12px;padding:10px 12px;background:rgba(0,0,0,.25);box-shadow:inset 0 0 0 1px var(--gc);font:600 .9rem/1.35 "Bricolage Grotesque",sans-serif;color:#f6f3ff;text-align:left}.yoy-ov .bar{height:8px;background:rgba(255,255,255,.12);margin:6px 0}.yoy-ov .bar b{display:block;height:100%;background:var(--gc)}.yoy-ov small{color:#cfc9f3}'+
'.yoy-crt{position:fixed;inset:0;pointer-events:none;z-index:9000;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);mix-blend-mode:multiply}'+
'.yoy-frame{outline:3px solid var(--gc);outline-offset:3px;box-shadow:0 0 0 7px rgba(11,8,32,.8),0 0 34px 6px color-mix(in srgb,var(--gc) 60%,transparent)!important;animation:yoyg 3s ease-in-out infinite}@keyframes yoyg{50%{box-shadow:0 0 0 7px rgba(11,8,32,.8),0 0 50px 12px color-mix(in srgb,var(--gc) 70%,transparent)!important}}'+
'#yoyfx{position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;filter:none!important;pointer-events:none!important;z-index:100002!important;display:block!important}'+
'@media (prefers-reduced-motion:reduce){#yoyp .sh,#yoyb.pop,.yoy-frame{animation:none}}';
document.head.appendChild(css);
document.documentElement.style.setProperty('--gc',G0.c||'#ffd23f');
/* iOS: iki parmakla yakınlaştırmayı kapat */
document.addEventListener('gesturestart',function(e){e.preventDefault()},{passive:false});

/* ekran açık kalsın (oynarken) */
var wl=null;function wake(){try{if(!wl&&navigator.wakeLock&&document.visibilityState==='visible')navigator.wakeLock.request('screen').then(function(l){wl=l;l.addEventListener('release',function(){wl=null})}).catch(function(){})}catch(e){}}
addEventListener('pointerdown',wake,{passive:true});document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&wl===null&&actT>0)wake()});
function fsOn(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function fsToggle(){try{if(fsOn()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{var el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;if(rq){var p=rq.call(el,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){})}}}catch(e){}}

/* ---------- hedef öğe (görünüm filtresi buna uygulanır) ---------- */
function target(){var best=null,ba=0;document.querySelectorAll('canvas').forEach(function(c){if(c.id==='yoyfx'||c.closest('#yoyp,#ymp'))return;var r=c.getBoundingClientRect(),a=r.width*r.height;if(a>ba){ba=a;best=c}});
 if(best&&ba>40000)return best;
 var L=['#wrap','#game','#board','#app','.board','main','#stage','.wrap'];for(var i=0;i<L.length;i++){var e=document.querySelector(L[i]);if(e)return e}return document.body.firstElementChild}
var tgt=null,crt=null;
function apply(){var s=st(),sk=ITEMS.filter(function(i){return i.id===s.e.s})[0],fx=sk&&FX[sk.k];tgt=target();if(!tgt)return;
 tgt.style.filter=fx?fx.f:'';tgt.style.transition='filter .4s';
 if(fx&&fx.o==='crt'){if(!crt){crt=document.createElement('div');crt.className='yoy-crt';document.body.appendChild(crt)}}else if(crt){crt.remove();crt=null}
 var fr=s.e.c==='c0';document.querySelectorAll('.yoy-frame').forEach(function(e){if(e!==tgt)e.classList.remove('yoy-frame')});if(tgt!==document.body)tgt.classList.toggle('yoy-frame',fr)}

/* ---------- kutlama efektleri ---------- */
var fxc=null;
function burst(kind,big){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;kind=EF[kind]?kind:'konfeti';
 if(!fxc){fxc=document.createElement('canvas');fxc.id='yoyfx';document.body.appendChild(fxc)}
 var d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;fxc.width=W*d;fxc.height=H*d;var x=fxc.getContext('2d');x.setTransform(d,0,0,d,0,0);
 var cols=[G0.c,'#ffd23f','#ff7a1a','#3ddbb0','#6aa8ff','#fff'],P=[],n=big?140:80,i;
 for(i=0;i<n;i++){var a=Math.random()*6.283,sp=(kind==='fisek'?4+Math.random()*7:2+Math.random()*7)*(big?1.2:1);
  var ox=kind==='konfeti'||kind==='kalp'?W*(.2+Math.random()*.6):W/2+(kind==='fisek'?(i%3-1)*W*.25:0),oy=kind==='konfeti'||kind==='kalp'?-20-Math.random()*80:H*(kind==='fisek'?.35+(i%3)*.05:.45);
  P.push({x:ox,y:oy,vx:kind==='konfeti'||kind==='kalp'?(Math.random()-.5)*3:Math.cos(a)*sp,vy:kind==='konfeti'||kind==='kalp'?2+Math.random()*4:Math.sin(a)*sp,c:cols[i%cols.length],r:3+Math.random()*4,rot:Math.random()*6,l:1})}
 var t0=performance.now();(function fr(){var t=(performance.now()-t0)/1000;x.clearRect(0,0,W,H);var alive=0;
  P.forEach(function(p){if(p.l<=0)return;p.x+=p.vx;p.y+=p.vy;p.vy+=kind==='konfeti'||kind==='kalp'?.05:.12;p.vx*=.99;p.rot+=.15;p.l-=kind==='konfeti'||kind==='kalp'?.006:.014;if(p.l<=0)return;alive++;x.globalAlpha=Math.max(0,Math.min(1,p.l*1.5));x.fillStyle=p.c;
   if(kind==='yildiz'){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.beginPath();for(var k=0;k<10;k++){var rr=k%2?p.r*.45:p.r*1.4,aa=k*Math.PI/5;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}x.closePath();x.fill();x.restore()}
   else if(kind==='kalp'){x.font=(p.r*4)+'px sans-serif';x.fillText('◆',p.x,p.y)}
   else if(kind==='kivilcim'){x.fillRect(p.x,p.y,2,p.r*2.2)}
   else if(kind==='fisek'){x.beginPath();x.arc(p.x,p.y,p.r*.6,0,7);x.fill()}
   else{x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillRect(-p.r,-p.r*.5,p.r*2,p.r);x.restore()}});
  x.globalAlpha=1;if(alive&&t<4)requestAnimationFrameO(fr);else{x.clearRect(0,0,W,H);if(fxc){fxc.remove();fxc=null}}})()}
/* menü duraklatınca requestAnimationFrame kuyruğa alınıyor; efektler kendi kopyasını kullanır */
var requestAnimationFrameO=window.requestAnimationFrame.bind(window);

/* ---------- bildirim ---------- */
var tt=null,ttT=0;function toast(h,ms){if(!tt){tt=document.createElement('div');tt.id='yoyt';tt.setAttribute('role','status');document.body.appendChild(tt)}tt.innerHTML=h;tt.classList.add('on');clearTimeout(ttT);ttT=setTimeout(function(){tt.classList.remove('on')},ms||2600)}
function vib(p){try{if(localStorage.getItem('yd-vib')!=='0'&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}

/* ---------- XP ---------- */
var SKIP={gift:1,refund:1,pot:1,daily:1,new:1,oysv:1,oygun:1,pass:1};
function addXp(xp,silent){if(xp<=0)return;var s=st(),a=lvOf(s.x).l;s.x+=xp;var b=lvOf(s.x).l;put(s);paintBtn();
 if(b>a){var gift=0;for(var l=a+1;l<=b;l++){gift+=3+l}try{if(window.YX)YX.earn(gift,'oysv',1)}catch(e){}
  var un=ITEMS.filter(function(i){return i.lv>a&&i.lv<=b}),nt=TLV.indexOf(b)>=0;
  toast('⭐ '+esc(G0.n.replace('Yaxest ',''))+' '+T('Seviye')+' '+b+'! +'+gift+' 🪙'+(nt?'<br>'+T('Yeni unvan')+': <b>'+esc(T(titleOf(b)))+'</b>':'')+(un.length?'<br>🔓 '+un.map(function(i){return esc(T(i.n))}).join(', '):''),4200);
  vib([30,40,60]);var bt=document.getElementById('yoyb');if(bt){bt.classList.remove('pop');void bt.offsetWidth;bt.classList.add('pop');bt.classList.toggle('dot',!!un.length)}
  var s2=st();burst(s2.e.f&&ITEMS.filter(function(i){return i.id===s2.e.f})[0]?ITEMS.filter(function(i){return i.id===s2.e.f})[0].k:'konfeti',true)}
 else if(!silent&&xp>=40)toast('+'+xp+' XP',1400)}
addEventListener('yx-eco',function(e){var d=e.detail||{};if(d.k!=='earn'||!d.x)return;var w=d.x.why||'';if(SKIP[w])return;addXp(Math.min(300,(d.x.n|0)*10),w==='time')});

/* ---------- günlük görev: bu oyunda bugün 3 dk aktif oyna (gerçek saat) ---------- */
var DQ=180,actT=0,lastAct=0;
['pointerdown','keydown','touchstart'].forEach(function(n){addEventListener(n,function(){lastAct=Date.now()},{passive:true,capture:true})});
function day(){var n=window.YX&&YX.rtNow?YX.rtNow():0;return n?Math.floor((n+3*3600e3)/864e5):0}
setInterval(function(){if(document.hidden||window.YMENU||Date.now()-lastAct>8000)return;var ov=document.getElementById('ov');if(ov&&!ov.classList.contains('hid')&&ov.offsetParent!==null)return;
 actT++;if(actT%5)return;var dk=day(),s=st();if(!dk)return;if(s.d.k!==dk)s.d={k:dk,t:0,ok:0};if(s.d.ok)return;s.d.t+=5;
 if(s.d.t>=DQ){s.d.ok=1;put(s);addXp(80,true);try{if(window.YX)YX.earn(15,'oygun',1)}catch(e){}toast('✅ '+T('Günün görevi tamam')+'! +80 XP · +15 🪙',3200);burst('yildiz')}else put(s)},1000);

/* ---------- bitiş ekranına seviye şeridi (bir sonraki ödülü göster: bir tur daha) ---------- */
function ovStrip(){var ov=document.getElementById('ov');if(!ov)return;var box=ov.querySelector('.yoy-ov');
 if(ov.classList.contains('hid')){return}
 var host=document.getElementById('op')||ov.firstElementChild||ov;if(!box){box=document.createElement('div');box.className='yoy-ov';host.appendChild(box)}
 var s=st(),L=lvOf(s.x),nx=ITEMS.filter(function(i){return i.lv>L.l}).sort(function(a,b){return a.lv-b.lv})[0];
 box.innerHTML='⭐ <b>'+T('Seviye')+' '+L.l+'</b> · '+esc(T(titleOf(L.l)))+(L.need?'<div class="bar"><b style="width:'+Math.round(L.in/L.need*100)+'%"></b></div><small>'+(L.need-L.in)+' XP '+T('sonra')+' '+T('Seviye')+' '+(L.l+1)+(nx?' · '+T('Sıradaki ödül')+': '+esc(T(nx.n))+' (Sv '+nx.lv+')':'')+'</small>':'')}
function bindOv(){var ov=document.getElementById('ov');if(!ov)return;new MutationObserver(function(){if(!ov.classList.contains('hid'))setTimeout(ovStrip,60)}).observe(ov,{attributes:true,attributeFilter:['class']});
 /* oyun #op içeriğini her açılışta yeniden yazar: şerit sonradan eklenir */
 var op=document.getElementById('op');if(op)new MutationObserver(function(){if(!op.querySelector('.yoy-ov')&&!ov.classList.contains('hid'))ovStrip()}).observe(op,{childList:true})}

/* ---------- düğme ve panel ---------- */
var btn=null,pan=null;
function paintBtn(){if(!btn)return;var s=st(),L=lvOf(s.x),p=L.need?L.in/L.need:1,C=2*Math.PI*19;
 btn.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="4"/><circle cx="22" cy="22" r="19" fill="none" stroke="'+esc(G0.c)+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-p)).toFixed(1)+'"/></svg><b>'+L.l+'</b><i>!</i>';
 btn.setAttribute('aria-label',G0.n+': '+T('Seviye')+' '+L.l+', '+T('mağaza ve görevler'))}
function snapUrl(){try{var c=tgt&&tgt.tagName==='CANVAS'?tgt:null;if(!c||!c.width)return '';var w=160,h=Math.round(160*c.height/c.width)||90,o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(c,0,0,w,h);return o.toDataURL('image/jpeg',.7)}catch(e){return ''}}
var PZ={pause:null,resume:null};
function open(){if(!pan){pan=document.createElement('div');pan.id='yoyp';pan.setAttribute('role','dialog');pan.setAttribute('aria-modal','true');pan.setAttribute('aria-label',G0.n);document.body.appendChild(pan);
  pan.addEventListener('click',function(e){if(e.target===pan||e.target.closest('.x'))return close();var b=e.target.closest('[data-i]');if(b)return use(b.dataset.i);if(e.target.closest('[data-fs]')){fsToggle();setTimeout(draw,300)}if(e.target.closest('[data-cl]')){var s=st();s.e={};put(s);apply();draw()}})}
 tgt=target();if(window.YMENUAPI)try{YMENUAPI.pause()}catch(e){}
 draw();pan.classList.add('on');btn&&btn.classList.remove('dot');var x=pan.querySelector('.x');if(x)x.focus()}
function close(){if(!pan)return;pan.classList.remove('on');if(window.YMENUAPI)try{YMENUAPI.resume()}catch(e){}btn&&btn.focus()}
addEventListener('keydown',function(e){if(e.key==='Escape'&&pan&&pan.classList.contains('on')){e.stopPropagation();close()}},true);
function draw(){var s=st(),L=lvOf(s.x),coins=window.YX?YX.coins():0,url=snapUrl(),dk=day(),dq=s.d&&s.d.k===dk?s.d:{t:0,ok:0};
 var h='<div class="sh"><div class="hd"><span class="ic" aria-hidden="true">'+esc(G0.i)+'</span><div><h2>'+esc(T(G0.n))+'</h2><div class="tt">'+esc(T(titleOf(L.l)))+' · '+T('Seviye')+' '+L.l+'</div></div><button class="x" type="button" aria-label="'+T('Kapat')+'">✕</button></div>';
 h+='<div class="bar"><b style="width:'+(L.need?Math.round(L.in/L.need*100):100)+'%"></b></div><p class="sm">'+(L.need?L.in+' / '+L.need+' XP':T('En yüksek seviye!'))+' · 🪙 '+coins+'</p>';
 h+='<div class="sec">'+T('Günün görevi')+'</div><div class="dq"><span aria-hidden="true">'+(dq.ok?'✅':'⏱️')+'</span><div class="q"><b>'+T('Bugün bu oyunda 3 dakika oyna')+'</b><div class="sm">'+(dk?(dq.ok?T('Tamamlandı. Yarın yenisi gelir.'):Math.floor(dq.t/60)+':'+('0'+dq.t%60).slice(-2)+' / 3:00 · +80 XP, +15 🪙'):T('Ödül için internet bağlantısı gerekiyor.'))+'</div><div class="qb"><b style="width:'+Math.min(100,Math.round((dq.t||0)/DQ*100))+'%"></b></div></div></div>';
 h+='<div class="sec">'+T('Görünüm mağazası')+'</div><div class="gr">'+ITEMS.map(function(i){return card(i,s,L,url)}).join('')+'</div>';
 h+='<div class="sec">'+T('Unvan yolu')+'</div><ul class="rd">'+TITLES.map(function(t,k){return'<li class="'+(L.l>=TLV[k]?'ok':'')+'"><span>Sv '+TLV[k]+'</span>'+(L.l>=TLV[k]?'✓ ':'')+esc(T(t))+'</li>'}).join('')+'</ul>';
 h+='<div class="row">'+(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen?'<button class="bt" type="button" data-fs>'+(fsOn()?T('Tam ekrandan çık'):'⛶ '+T('Tam ekran oyna'))+'</button>':'')+(s.e.s||s.e.f||s.e.c?'<button class="bt al" type="button" data-cl>'+T('Görünümü sıfırla')+'</button>':'')+'</div>';
 h+='<p class="sm" style="margin-top:12px">'+T('Eşyalar yalnızca görünümü değiştirir; puana etki etmez.')+'</p></div>';
 pan.innerHTML=h}
function card(i,s,L,url){var own=s.o.indexOf(i.id)>=0,lk=L.l<i.lv,on=s.e[i.t]===i.id,pv;
 if(i.t==='s')pv='<div class="pv" style="'+(url?'background-image:url('+url+');':'background:'+esc(G0.c)+';')+'filter:'+FX[i.k].f+'"></div>';
 else if(i.t==='f')pv='<div class="pv" style="background:#0b0820"><span>'+({konfeti:'🎊',yildiz:'⭐',fisek:'🎆',kalp:'💖',kivilcim:'✨'}[i.k]||'🎉')+'</span></div>';
 else pv='<div class="pv" style="background:#0b0820;box-shadow:inset 0 0 0 3px '+esc(G0.c)+',inset 0 0 22px '+esc(G0.c)+'"><span>🏆</span></div>';
 var st2=lk?'🔒 Sv '+i.lv:own?(on?'<small class="ok">✓ '+T('Kullanılıyor')+'</small>':'<small>'+T('Kullan')+'</small>'):'<small>🪙 '+i.c+'</small>';
 return '<button class="it'+(on?' on':'')+(lk?' lk':'')+'" type="button" data-i="'+i.id+'"'+(lk?' aria-disabled="true"':'')+'>'+pv+'<b>'+esc(T(i.n))+'</b>'+(lk?'<small>'+st2+'</small>':st2)+'<small>'+({s:T('Görünüm'),f:T('Kutlama efekti'),c:T('Çerçeve')}[i.t])+'</small></button>'}
function use(id){var i=ITEMS.filter(function(x){return x.id===id})[0];if(!i)return;var s=st(),L=lvOf(s.x);
 if(L.l<i.lv){toast('🔒 '+T('Seviye')+' '+i.lv+' '+T('gerekiyor'));return}
 if(s.o.indexOf(i.id)<0){if(!window.YX||!YX.spend(i.c)){toast(T('Jeton yetmiyor')+': 🪙 '+i.c);return}s.o.push(i.id);put(s);toast('🛍️ '+esc(T(i.n))+' '+T('senin!'));vib(20)}
 s=st();if(s.e[i.t]===i.id)delete s.e[i.t];else s.e[i.t]=i.id;put(s);apply();if(i.t==='f'&&s.e.f===i.id)burst(i.k);draw()}

/* ---------- başlat ---------- */
/* düğme yerleşimi: oyunun kendi düğmelerinin üstüne binmesin; sırayla aday konumları dene */
function hits(r){var bad=0;document.querySelectorAll('button,a,input,select,[role=button],.btn').forEach(function(e){if(bad||e===btn||e.id==='ymb'||e.id==='ymq'||e.closest('#yoyp,#ymp,#ymz,#ymc,#yoyt'))return;if(e.offsetParent===null)return;var q=e.getBoundingClientRect();if(q.width<8||q.height<8)return;var ix=Math.min(r.right,q.right)-Math.max(r.left,q.left),iy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(ix>4&&iy>4)bad=1});return bad}
function place(){if(!btn)return;var top=0;document.querySelectorAll('header,.top,.bar,#top,.hd').forEach(function(e){var q=e.getBoundingClientRect();if(q.top<40&&q.height<120&&q.bottom>top&&e.offsetParent!==null)top=q.bottom});
 var C=[{l:'max(12px,env(safe-area-inset-left))',b:'calc(max(12px,env(safe-area-inset-bottom)) + 54px)'},{r:'max(12px,env(safe-area-inset-right))',b:'calc(max(12px,env(safe-area-inset-bottom)) + 60px)'},{l:'max(12px,env(safe-area-inset-left))',t:(Math.round(top)+8)+'px'},{r:'max(12px,env(safe-area-inset-right))',t:(Math.round(top)+8)+'px'}];
 for(var i=0;i<C.length;i++){var c=C[i];btn.style.left=c.l||'auto';btn.style.right=c.r||'auto';btn.style.bottom=c.b||'auto';btn.style.top=c.t||'auto';if(!hits(btn.getBoundingClientRect()))return}
 var d=C[0];btn.style.left=d.l;btn.style.right='auto';btn.style.bottom=d.b;btn.style.top='auto'}
function boot(){btn=document.createElement('button');btn.id='yoyb';btn.type='button';btn.addEventListener('click',open);document.body.appendChild(btn);paintBtn();
 [300,1200,3000,6000].forEach(function(t){setTimeout(place,t)});addEventListener('resize',function(){clearTimeout(place.t);place.t=setTimeout(place,250)});document.addEventListener('click',function(){clearTimeout(place.c);place.c=setTimeout(place,700)},true);
 var s=st(),L=lvOf(s.x);if(ITEMS.some(function(i){return i.lv<=L.l&&s.o.indexOf(i.id)<0})&&!localStorage.getItem('yx-oyun-seen-'+cur)){btn.classList.add('dot');try{localStorage.setItem('yx-oyun-seen-'+cur,'1')}catch(e){}}
 apply();setTimeout(apply,800);addEventListener('resize',function(){clearTimeout(boot.t);boot.t=setTimeout(apply,300)});bindOv();
 /* rekor ya da kazanç anında seçili kutlama efekti */
 addEventListener('yx-eco',function(e){var d=e.detail||{};if(d.k==='earn'&&d.x&&d.x.why==='game'){var s2=st(),f=ITEMS.filter(function(i){return i.id===s2.e.f})[0];if(f&&d.x.n>=6)burst(f.k)}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.YOY={open:open,close:close,state:st,level:function(){return lvOf(st().x)},items:ITEMS,titles:TITLES,addXp:addXp,burst:burst,apply:apply};
})();
