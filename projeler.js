/* Yaxest Studio: yapım aşamasındaki projeler (ana sayfadaki "Yapım aşamasında" bölümü).
   Yeni proje eklemek için listeye bir satır ekle. Alanlar:
     id     : kısa, benzersiz ad (takip kaydı bununla tutulur, sonradan değiştirme)
     ad     : proje adı
     ikon   : tek emoji
     renk   : vurgu rengi (#rrggbb)
     asama  : 0 Fikir · 1 Yapımda · 2 Test · 3 Yayında
     ne     : tek-iki cümlelik tanıtım (ziyaretçiyi meraklandır, söz verme)
     durum  : kısa güncel not ("Kapalı teste hazırlanıyor" gibi)
     link   : (isteğe bağlı) yayına çıkınca oyunun adresi; asama 3 olunca "Oyna" düğmesi çıkar
   Proje yayına çıkınca (asama:3) onu takip eden ziyaretçiler siteye girince bir kez duyuru görür. */
window.YAXEST_PROJELER=[
{id:'diyar-android',ad:'Yaxest Diyarı Android',ikon:'📱',renk:'#3ddbb0',asama:2,
 ne:'Diyar, Google Play\'e ayrı bir uygulama olarak geliyor: tam ekran, yatay ve tek dokunuşla açılan bir RPG.',
 durum:'Kapalı teste hazırlanıyor'},
{id:'yuz-muhur',ad:'Yüz Mühür',ikon:'🗼',renk:'#b388ff',asama:1,
 ne:'Yüz katlı bir kule ve her onuncu katta bir mühür bekçisi. Yaxest\'in ilk üç boyutlu oyunu.',
 durum:'Kapalı beta için cilalanıyor'},
{id:'yaxest-kelime',ad:'Yaxest Kelime',ikon:'🔤',renk:'#ffd23f',asama:0,
 ne:'Arkadaşlarınla aynı anda oynanan, her gün yeni bulmacası olan bir kelime düellosu.',
 durum:'Tasarım masasında'}
];
