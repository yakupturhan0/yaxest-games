/* Yaxest Diyarı: Kasaba Gazetesi (window.YGZ)
   Kasaba meydanında haber panosu. Güncellemeleri kısa gazete manşetleri olarak duyurur.
   Yeni haber eklemek: HABER dizisinin EN BAŞINA bir satır ekle ve SAYI'yı 1 artır. */
(function(){
'use strict';
var SAYI=36;
var HABER=[
 {d:'13 Aralık',k:'Manşet',h:'Kasabada sokaklar genişledi',s:'Evler arasına nefes alacak yer açıldı: kasaba surları bir kez daha geri çekildi, dükkânlar ve konutlar birbirinden uzaklaştı, meydan ferahladı. Dünya da aynı oranda büyüdü; ormanlar, dağlar, karakollar ve önemli yerler eski düzenlerini koruyarak biraz daha uzağa taşındı.'},
 {d:'13 Aralık',k:'Kasaba',h:'Terzi kanatları yeniden dikti',s:'Melek kanatları artık tüy tüy, sırtın ardında açılıyor; pelerinle de takılabiliyor. Göz rengini seçen maceracılar aynada gerçekten o rengi görüyor. Maske yüzü sarıyor, göz bandının kayışı da inceldi.'},
 {d:'12 Aralık',k:'Manşet',h:'Kasaba surları genişledi, Diyar büyüdü',s:'Taş ustaları surları geri çekti: kasaba artık iki halka evle çevrili, konut mahallesi ve meydan daha ferah, Balıkçı Göleti de güney kapısının hemen dışında. Haritanın kenarları da uzadı; uzak diyarlara yürümek daha uzun sürüyor. Canavarlar seyreldi ve bir kamp boşaldığında yeniden dolması artık daha uzun sürüyor.'},
 {d:'12 Aralık',k:'Manşet',h:'Terzinin kostümleri yeni bedenlere oturdu',s:'Maceracılar artık kendi saçlarıyla dolaşıyor; miğferini çıkaran şövalyenin saçı rüzgârda, büyücünün şapkası istenirse çantada. Terzinin dolabındaki taçlar, haleler, melek ve şeytan kanatları, cadı şapkaları, atkılar ve kolyeler de yeni bedenlere tam oturuyor; görünüm ekranının Kostüm bölümünden giyilip altınla satın alınabiliyor.'},
 {d:'12 Aralık',k:'Manşet',h:'Kadın kahramanlar kendi bedenleriyle',s:'Terzi yeni kalıplar getirdi: kadın maceracılar artık kendi bedenleri, uzun saçları ve her renge boyanabilen örgüleriyle yollarda. Kılıç, kalkan, asa, değnek, hançer ya da arbalet; hangi sınıfı seçerlerse silahı ellerinde. Topuz, at kuyruğu ve örgü saç seçenekleri de cabası.'},
 {d:'12 Aralık',k:'Kasaba',h:'Duvarlar artık duvar',s:'Kasabanın evleri, loncanın binası ve mahalledeki konutlar sağlam taştan: yolcular artık duvarların içinden geçip gitmiyor, kapıyı kullanıyor. Evini döşeyenler de odayı bozmadan, zemine çizilmiş kareler üzerinde eşyalarını yerleştirebiliyor.'},
 {d:'12 Aralık',k:'Kasaba',h:'Konut mahallesi taşa ve ahşaba büründü',s:'Arsalardaki evler artık gerçek birer yapı: kulübeden kuleli malikâneye kadar çitiyle, çiçek tarhıyla, feneriyle. Kapıdan girenleri de ahşap zeminli, duvar kâğıtlı bir oda karşılıyor; şömine çıtırdıyor, kedi halının yanında kıvrılmış. Yatak hâlâ iki kişilik, ama artık gerçekten yan yana uyunuyor. Kasabanın sokakları da eskisinden akıcı.'},
 {d:'12 Aralık',k:'Manşet',h:'Kapıdan altı ırk geçiyor',s:'Diyar artık yalnız insanların değil: sivri kulaklı elfler, sakallı cüceler, boynuzlu iblisler, solgun vampirler ve yeleli kurt adamlar da kasabada. Her yolcu kendi kahramanını tasarlıyor: ten, saç, göz, sakal, kıyafet seti ve ırkına özgü süsler. Mağaza vitrinindeki hazır kahramanlar kasabadan çekildi.'},
 {d:'12 Aralık',k:'Manşet',h:'Diyar derinlik kazandı',s:'Ressamların eskizleri gerçek oldu: kasaba artık her yönden dolaşılabilen, gölgeleri ve uzaktaki tepeleri olan bir dünya. Kamerayı çevirebilir, yere ya da canavara tıklayarak ilerleyebilir, göl kıyısında oltayı suya kendi elinle atabilirsin. Ayarlar baştan yazıldı; eski telefonlar için kalite kendiliğinden ayarlanıyor.'},
 {d:'11 Aralık',k:'Manşet',h:'Kasabanın ressamları yeni bir Diyar çiziyor',s:'Lonca panosuna ilk eskizler asıldı: gür ormanlar, derinliği olan yollar, ışığı yakalayan yapraklar. Diyar\x27ın görüntüsü büyük bir değişime hazırlanıyor ve hedef bu eskizlerin seviyesi. Ressamlar acele etmiyor; yeni görünüm parça parça, önce ormanlardan başlayarak kasabaya gelecek. Maceracıların ilerlemesi, eşyası ve evi olduğu gibi kalacak.'},
 {d:'12 Aralık',k:'Manşet',h:'Yollar açıldı, yataklar paylaşıldı',s:'Artık yere işaret eden maceracı oraya yürüyor; canavarı gösteren doğruca üstüne atılıyor, klavyeyi sevenler de eskisi gibi yolunu buluyor. Komşular birbirini takılmadan yürürken görüyor, savaşçının atılışı geri sekmiyor. Evlerde de misafirler ev sahibiyle aynı yatağa uzanabiliyor; kapıdan çıkan da artık içeride hayalet gibi kalmıyor.'},
 {d:'11 Aralık',k:'Kasaba',h:'Kapıya yeni bir bekçi dikildi',s:'Diyar\x27ın kapısında artık kılık değiştirmiş otomatonları ayıklayan sessiz bir bekçi duruyor. Gerçek maceracılar çoğu zaman onu fark etmeden geçiyor; ara sıra tek bir mühür bastırması istenebilir. Pazarı ve düello meydanını sahte yolculardan korumak için.'},
 {d:'11 Aralık',k:'Manşet',h:'Kasabanın kapısı herkese açıldı',s:'Yolcular artık kapıda kâğıt doldurmadan içeri giriyor: “Hemen oyna” diyen doğrudan kasabaya adım atıyor. Üçüncü seviyeye ulaşan misafirlere lonca bir davet mektubu yolluyor; kaydını yaptıran maceracı karakterini olduğu gibi yanında götürüyor, üstüne altın, elmas, iksir ve bir nadir sandıkla karşılanıyor.'},
 {d:'11 Aralık',k:'Manşet',h:'Maceracıların şikâyetleri dinlendi',s:'Kendinden biraz güçlü canavarlar artık yenilmez değil: iyi bir silahla iki seviye üstündeki kurdu devirmek mümkün. Lonca panosu her gün başka bir zindan ya da göletten balık siparişi asıyor. Herkes yeniden kendi tasarladığı kıyafetle dolaşıyor, evine giren de artık kapının önünde kalmıyor.'},
 {d:'6 Aralık',k:'Manşet',h:'Esthar\x27ın hikâyesi ilk kez anlatıldı',s:'Diyar\x27a ilk adımını atanlar artık kapıda bir masal dinliyor: ışığın kenti, uyanan Çekirdek ve kubbenin ardında unutulan bekçi. Kaçıranlar lobideki panodan yeniden izleyebilir. Ayrıca yorgun telefonlarda kasabanın sokakları artık takılmadan akıyor.'},
 {d:'6 Aralık',k:'Kasaba',h:'Kasabanın kapısı yenilendi',s:'Telefonu yan çevirenler artık kapıda yarım kalmıyor: giriş ve karakter ekranları tek bakışta sığıyor. Lobide de kasabanın gece manzarası beliriyor; OYNA düğmesinin altındaki pano günün haberini, ork kampının ne zaman kurulacağını ve şenliğin kaç gün süreceğini fısıldıyor.'},
 {d:'6 Aralık',k:'Ordu',h:'Ork kampları artık acemilere dokunmuyor',s:'Gözcüler bildiriyor: Ork Savaş Reisleri 8. seviyenin altındaki maceracıları rakip saymıyor, pusulada kilit işaretiyle görünüyor. Genç savaşçılara karşı dalgalar küçüldü, kampın kenarında bekleyenler ise artık orkların hışmından kaçamıyor.'},
 {d:'5 Aralık',k:'Manşet',h:'Her gün bir ödül, her dosta bir hediye',s:'Menüde iki yenilik: 📅 Günlük Giriş Ödülü her gün altın, iksir ve elmas veriyor; 7. gün Destansı Sandık! Gün kaçırsan da ilerlemen silinmiyor. 🤝 Arkadaşını Davet Et ile kodunu paylaş: arkadaşın başlarken girerse 5.000 altın ve 50 elmas kazanır, 15. seviyeye ulaşınca sen de 15.000 altın ve 150 elmas alırsın.'},
 {d:'5 Aralık',k:'Duyuru',h:'Hata Avcıları, menüde sizi bir düğme bekliyor',s:'Menüye "🐞 Hata bildir" eklendi: ne olduğunu yaz, sürüm ve cihaz bilgisi kendiliğinden eklenir. Bağlı değilsen bildirimin saklanır, dünyaya girince gönderilir. Ayrıca simgelerin bazen boş görünmesi, Ork Kampı pusulasının pencerelerin üstüne çıkması ve dikey ekranda duyuruların üst üste binmesi düzeltildi.'},
 {d:'4 Aralık',k:'Manşet',h:'Diyar BETA\'ya geçti!',s:'Alfa dönemi bitti. Kayıp Kent Esthar, Ork Savaş Kampları, animasyonlu kahramanlar ve Kartopu Savaşı ile Diyar artık beta. Günlük ödüller ve fetihler gerçek saate bağlandı: telefonun saatini değiştirmek işe yaramıyor, Esthar fetihleri sunucuda kayıtlı. Hata bulursan sohbetten yaz, Hata Avcıları ödüllendirilecek.'},
 {d:'4 Aralık',k:'Manşet',h:'Kayıp Kent Esthar\'ın kapısı bulundu mu?',s:'Gezginler uzaklarda göğe vuran mavi bir ışık sütunu anlatıyor. Söylentiye göre kubbenin ardında zamanının çok ötesinde bir kent, Kızıl Sızıntı\'nın doğduğu yer var. Mühür yalnızca birlikte gelenlere açılıyor: en az iki kişilik gerçek bir parti, seviye 12 ve günde bir fetih. Fatihler destansı ganimet ve Baş Mimar Ilvan\'ın hafıza kristallerini getiriyor.'},
 {d:'3 Aralık',k:'Manşet',h:'Orklar geldi: Ork Savaş Kampları kuruluyor!',s:'Gözcüler her 3 saatte bir haritanın başka bir yerinde ork kampı görüyor. Ekranın üstündeki pusulayı takip et, kampa yaklaş: önce Akıncılar, sonra Zorbalar, en sonda kızıl boyalı Ork Savaş Reisi. Orklar senin seviyene göre güçleniyor, kampı yıkana altın, XP, kristal ve günün ilk zaferinde sandık.'},
 {d:'3 Aralık',k:'Kahramanlar',h:'Herkes yeni zırhını giydi',s:'Kahramanlar artık yürüyor, koşuyor, kılıç savuruyor, arkasını dönüyor. Her sınıfın kendi rengi ve dövüş tarzı var: Tank ağır vurur, Suikastçı yay çeker, Büyücü ve Şifacı elinden ışık saçar. Karakter ekranında kahramanın canlı duruyor.'},
 {d:'29 Kasım',k:'Manşet',h:'Canavarlar sakinleşti: yollar yeniden güvenli',s:'Kamplar seyreldi, aralarında yürünecek yollar açıldı. Saldırgan canavarlar artık başlarında sarı bir "!" ile uyarıp yarım saniye bekliyor; tabelada 🕊 yazan kamplar sen vurmadıkça dokunmuyor. Seni aynı anda en fazla üç canavar kovalıyor, kendinden çok zayıf kamplar ise hiç bulaşmıyor. Ölen canavarlar daha çabuk dönüyor, av hep hazır.'},
 {d:'28 Kasım',k:'Yoldaş',h:'Yoldaşlar artık herkese görünüyor',s:'Petin diğer oyuncuların ekranında da peşinden koşuyor, sen dinlenince onların ekranında da uyuyor.'},
 {d:'28 Kasım',k:'Kısa kısa',h:'Lobi kaybolmuyor',s:'Görünüm ekranından dönünce eski karakter sayfası yerine doğrudan lobi açılıyor.'},
 {d:'27 Kasım',k:'Manşet',h:'Diyar Mağazası açıldı',s:'Sandıklar, rünler, silahlar ve karakterler artık oyunun içinde. Yeni para birimi 💎 Elmas: her gün 5 elmas ücretsiz, her seviye atlayışta 2 elmas. Günün fırsatları her gece yenileniyor.'},
 {d:'27 Kasım',k:'Manşet',h:'Canavarlar kamplarına çekildi',s:'Diyar artık kamp kamp: her bölgede tek tür canavar, tek seviye; girişte tabela seviyeyi ve tehlikeyi gösteriyor. Kamptan çok uzağa kovalamıyorlar, kaçarsan evlerine dönüp iyileşiyorlar. Girişte yeni oyun lobisi: OYNA, dünya seç, görünüm, sınıf, ayarlar.'},
 {d:'27 Kasım',k:'Manşet',h:'Diyar artık piksel sanat!',s:'Kahramanın kendi tasarımınla pikselleşti; zemin, ağaçlar, evler, esnaf ve 60\'tan fazla canavar piksel (canavarlar: Ninja Adventure, Pixel-boy & AAA). Telefonda Uygulamayı yükle ile ana ekrana ekle. Eski görünüm menüde: Görünüm: Klasik.'},
 {d:'25 Kasım',k:'Manşet',h:'Geceler artık gerçekten karanlık: fenerler yandı',s:'Gece çökünce esnaf fenerleri, zindan kapıları ve iskele feneri karanlığı deliyor; gölette ateş böcekleri dolaşıyor. Evlerin pencereleri sokağı aydınlatıyor, bacalardan duman tütüyor. Yenilen canavarlar devrilip ruhuyla göğe süzülüyor, bosslar altın ışık sütunuyla gidiyor.'},
 {d:'25 Kasım',k:'Manşet',h:'Diyar yeni kıyafetini giydi: altın çerçeveli arayüz',s:'Oyuncu kartı, beceriler, alet çubuğu ve paneller yenilendi. Vuruşta kart sarsılıyor, altın kazanınca parlıyor, seviye atlayınca halka patlıyor. PC\'deki takılmalar da giderildi.'},
 {d:'22 Kasım',k:'Manşet',h:'Kasabanın güneyine Balıkçı İskelesi kuruldu',s:'Diyarın eski gölleri kurudu; balık artık tek yerde tutuluyor: kasaba kapısının hemen altındaki gölet. Gölet güvenli bölge, canavar yok. Tabeladaki Günün Balığı ek altın kazandırıyor.'},
 {d:'22 Kasım',k:'Manşet',h:'Zindanlar artık ortak: partinle aynı boss\'a gir!',s:'Partiden biri zindana girince diğerlerine davet gider. Aynı canavarlar, aynı kapılar, aynı boss. Düşen arkadaş, ekip odayı geçince dirilir.'},
 {d:'22 Kasım',k:'Manşet',h:'Kahramanların çantası değişti: alet çubuğu geldi!',s:'Ekranın altında silah, balta, kazma ve olta. Ağaca baltayla, madene kazmayla git. Can iksirleri de artık cebinde.'},
 {d:'22 Kasım',k:'Sağlık',h:'Şifacı Nine iksir satmaya başladı',s:'Can, güç, taş deri, rüzgâr iksirleri ve kasabaya dönüş parşömeni. Canavarlar da iksir düşürüyor.'},
 {d:'22 Kasım',k:'Malikâne',h:'Bahçelerde simya kazanları kaynıyor',s:'Kendi ürünlerinden iksir damıt, pazarda sat.'},
 {d:'22 Kasım',k:'Manşet',h:'Evler malikâneye döndü!',s:'Evinin yanında bahçe var: ek, sula, hasat et. Mutfakta yemek pişir, köylülerin siparişlerini teslim et. Yendiğin bosslar evine kupa olarak asılıyor.'},
 {d:'22 Kasım',k:'Av',h:'Canavarlar seviye seviye dizildi',s:'Surdan çıkınca her halka bir seviye. Üstteki çip bulunduğun bölgeyi, haritadaki yeşil halka sana uygun yeri gösteriyor.'},
 {d:'22 Kasım',k:'Kitap',h:'Avcı Defteri yayımlandı',s:'Her canavarı 10, 50 ve 200 kez yen, yıldız topla. Yıldızlar kalıcı güç veriyor.'},
 {d:'22 Kasım',k:'Kısa kısa',h:'Geceler artık gerçekten karanlık',s:'Fenerini unutma. Efekt sevmeyenler Menü\'den azaltabilir.'},
 {d:'22 Kasım',k:'Manşet',h:'Kasaba büyüdü: surların içinde 12 yeni arsa!',s:'Sur genişletildi. Satılık arsalarda tabela yazıyor; alan kişinin adı tabelaya işleniyor. Evine gir, jetonla dekore et, arkadaşını davet et.'}
];
var KEY='yd-gz-seen',OX=-120,OY=6;
function seenN(){try{return +localStorage.getItem(KEY)||0}catch(e){return 0}}
function unread(){return seenN()<SAYI}
function pos(Y){var TS=Y.TS||64,w=Y.WF||1;return{x:Y.CX*TS+OX*w,y:Y.CY*TS+OY*w}}
function near(G,Y){if(!G||G.mode!=='world')return null;var p=pos(Y);return Math.hypot(p.x-G.px,p.y-G.py)<78?{t:'gz'}:null}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawBoard(c,x,y,t,plate){var ol='#1b1530';c.save();c.lineJoin='round';
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x,y+2,40,9,0,0,6.3);c.fill();
  /* direkler */
  c.fillStyle='#6b4423';c.strokeStyle=ol;c.lineWidth=2;[-30,26].forEach(function(dx){c.fillRect(x+dx,y-62,5,64);c.strokeRect(x+dx,y-62,5,64)});
  /* çatı */
  c.fillStyle='#8a3b2a';c.beginPath();c.moveTo(x-42,y-62);c.lineTo(x,y-80);c.lineTo(x+42,y-62);c.closePath();c.fill();c.stroke();
  /* pano */
  c.fillStyle='#a8743f';rr(c,x-36,y-62,72,46,4);c.fill();c.stroke();c.fillStyle='#c48a4c';rr(c,x-32,y-58,64,38,3);c.fill();
  /* gazete kâğıdı */
  var sw=Math.sin(t*1.6)*.03;c.save();c.translate(x-2,y-40);c.rotate(sw-.04);
  c.fillStyle='#f4ecd6';c.fillRect(-20,-15,36,30);c.strokeStyle='#5a4a34';c.lineWidth=1.2;c.strokeRect(-20,-15,36,30);
  c.fillStyle='#2b2318';c.fillRect(-17,-12,30,4);c.fillStyle='#8a7a60';[-5,-1,3,7].forEach(function(yy){c.fillRect(-17,yy,13,1.4);c.fillRect(-1,yy,14,1.4)});
  c.fillStyle='#b8a27a';c.fillRect(-17,-5,13,3.6);c.restore();
  /* küçük not + raptiyeler */
  c.fillStyle='#fff4a8';c.save();c.translate(x+22,y-46);c.rotate(.12);c.fillRect(-7,-7,13,13);c.restore();
  c.fillStyle='#e04a4a';[[x-20,y-55],[x+22,y-52]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],2,0,6.3);c.fill()});
  /* yeni haber işareti */
  if(unread()){var b=Math.sin(t*4)*3;c.fillStyle='#ffd23f';c.strokeStyle=ol;c.lineWidth=2;c.beginPath();c.arc(x+40,y-74+b,10,0,6.3);c.fill();c.stroke();
    c.fillStyle=ol;c.font='900 14px "Chakra Petch",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('!',x+40,y-73+b)}
  c.restore();if(plate)plate(c,x,y-86,'Diyar Gazetesi','#e8c070')}
function collect(ents,ctx,Y,t,plate){var p=pos(Y);ents.push({y:p.y,f:function(){drawBoard(ctx,p.x,p.y,t,plate)}})}
function esc(s){return String(s).replace(/[&<>"']/g,function(ch){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]})}
var CSS='<style>.ygz,.ygz *{font-family:Georgia,"Times New Roman",serif!important;color:#2b2318!important;text-shadow:none!important}'+'.ygz{background:#f4ecd6!important;border-radius:6px;padding:14px 14px 10px;box-shadow:inset 0 0 0 1px #cbb88f,inset 0 0 40px rgba(120,90,40,.18)}'+'.ygz .gk{color:#8a3b2a!important}.ygz div{background:transparent!important;border-color:#8a7a60}</style>';
function html(){var top=HABER[0],rest=HABER.slice(1),F='';
  var h=CSS+'<div class="ygz" style="background:#f4ecd6;color:#2b2318;border-radius:6px;padding:14px 14px 10px;box-shadow:inset 0 0 0 1px #cbb88f,inset 0 0 40px rgba(120,90,40,.18)">'+
  '<div style="text-align:center;border-bottom:3px double #2b2318;padding-bottom:6px"><div style="font-size:.72rem;letter-spacing:.18em;opacity:.75">SAYI '+SAYI+' · '+esc(top.d)+' · KASABA MEYDANI</div>'+
  '<div style="font-size:1.9rem;font-weight:900;letter-spacing:.04em;line-height:1.1">DİYAR GAZETESİ</div><div style="font-size:.72rem;font-style:italic;opacity:.75">Kahramanların bir numaralı haber kaynağı</div></div>'+
  '<div style="padding:10px 0 8px;border-bottom:1px solid #8a7a60"><div style="font-size:.7rem;font-weight:700;letter-spacing:.14em;color:#8a3b2a" class="gk">'+esc(top.k).toUpperCase()+'</div>'+
  '<div style="font-size:1.35rem;font-weight:900;line-height:1.15;margin:2px 0 4px">'+esc(top.h)+'</div><div style="font-size:.9rem;line-height:1.4">'+esc(top.s)+'</div></div>'+
  '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px">';
  rest.forEach(function(n){h+='<div style="padding:8px 0;border-bottom:1px solid rgba(43,35,24,.25)"><div style="font-size:.64rem;font-weight:700;letter-spacing:.12em;color:#8a3b2a" class="gk">'+esc(n.k==='Manşet'?'Geçen sayıdan':n.k).toUpperCase()+'</div><div style="font-size:.95rem;font-weight:800;line-height:1.2;margin:1px 0 2px">'+esc(n.h)+'</div><div style="font-size:.78rem;line-height:1.35;opacity:.85">'+esc(n.s)+'</div></div>'});
  return h+'</div><div style="text-align:center;font-size:.7rem;font-style:italic;opacity:.7;margin-top:8px">Haber panosu her güncellemede yenilenir.</div></div>'}
function seen(){try{localStorage.setItem(KEY,String(SAYI))}catch(e){}}
window.YGZ={haber:function(){return HABER.slice()},sayi:SAYI,near:near,pos:pos,collect:collect,html:html,seen:seen,unread:unread,title:function(){return'📜 Diyar Gazetesi'}};
})();
