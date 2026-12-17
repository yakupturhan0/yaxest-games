# Yaxest Games: devam notu

Bu not, projeyi başka bir bilgisayarda (ya da bir arkadaşın) kaldığı yerden sürdürebilmesi için yazıldı. Tarih: 11 Aralık 2026.

## Proje nedir

- Statik bir web sitesi. Derleme adımı yok, dosyalar olduğu gibi GitHub Pages'ten yayınlanıyor.
- Ana sayfa, oyun listesi, mağaza, pass, hesap, rehberler ve admin paneli var.
- 42 küçük tarayıcı oyunu var. Her biri kendi klasöründe (ör. `kafe/`, `moda/`, `tavla/`).
- **Yaxest Diyarı** (`diyar/`): three.js ile 3B, Metin2 tarzı bir RPG. Çok oyunculu, hesaplı ve kayıtlı.
- Bütün metinler Türkçe.

## Bilgisayarda çalıştırma

Projenin klasöründe basit bir yerel sunucu aç ve tarayıcıda `http://localhost:3152/` adresine git. Örnek:

```powershell
npx http-server -p 3152 -c-1
```

`python -m http.server 3152` da olur. Önemli olan, dosyaları `file://` ile değil bir sunucudan açmak; yoksa modüller ve videolar yüklenmez.

## Klasör yapısı (önemli olanlar)

| Yol | Ne |
|---|---|
| `index.html`, `css/`, `js/` | Site kabuğu (ana sayfa, ortak stil, geçişler) |
| `admin/`, `css/yonetim.css` | Yönetim paneli |
| `hesap/`, `kosullar.html` | Hesap ve koşullar |
| `oyun-ortak.css`, `oyun-ortak.js`, `oyun.js` | 42 oyunun ortak arayüz kabuğu ve doku üreticileri |
| `tycoon.js` | Kafe, Maden, Stüdyo, Koloni ve Şehir'in ortak tycoon motoru |
| `room.js` | Tavla, Okey, Pişti ve Satranç'ın ortak masa kodu |
| `economy.js` | Ortak jeton, tema ve hediye sistemi (dikkatli değiştir) |
| `diyar/` | 3B RPG (aşağıda ayrıca anlatıldı) |
| `.claude/yedek-2026-12-11/` | Bu çalışmada değiştirilen dosyaların eski hâlleri (geri dönmek için) |

### Diyar içinde

| Yol | Ne |
|---|---|
| `diyar/index.html` | Giriş. Dosyalar `?v=20261212…` sürüm etiketiyle yüklenir. Bir dosyayı değiştirince etiketini artır, yoksa tarayıcı eskisini gösterir. |
| `diyar/game.js` | Oyunun kuralları, kayıt, arayüz (2B katman) |
| `diyar/yukleme.js` | Açılış sırası (`Y3B`): önce 2B çekirdek, sonra 3B motor (`uc/uc.js`, bu dosya ekler); oyuna giriş 3B hazır olana kadar bekler. `uc.js` sürüm etiketi burada. |
| `diyar/uc/uc.js` | 3B çizim, kamera, kalite basamakları, FPS ayarı |
| `diyar/uc/dunya.js` | Arazi, ağaç, çimen, kasaba geometrisi |
| `diyar/uc/varlik.js` | İnsan karakterler ve canavarlar |
| `diyar/uc/balik.js` | 3B balık tutma sahnesi (olta, şamandıra, balık) |
| `diyar/uc/arayuz.js`, `arayuz.css` | Ayarlar ekranı, Esc menüsü, yeni arayüz |
| `diyar/extra2.js` | Balıkçılık kuralları (`YX3.F`), define, sandıklar |
| `diyar/intro.js` | Açılış: logo, intro filmi, müzik, bitiş kartı |
| `diyar/hikaye.js` | Esthar'ın hikâyesi (seslendirmeli) |
| `diyar/sahne/` | Intro filmi (`intro.mp4`), hikâye klipleri, bitiş kartı (`son-kart.webp`), ayar görselleri (`ayar/`) |
| `diyar/sounds/` | Hikâye sesleri ve intro müziği (`intro.mp3`) |

## Tasarım kuralları (sahibinin istekleri)

- **Hiçbir yerde border, çerçeve, ince çizgi, ayraç yok.** Ayrımı renk, zemin tonu, boşluk ve büyüklükle yap.
- **Pembe yok** (site, admin, 42 oyun). Palet logodan: siyah, beyaz, sarı-turuncu `#ffb400`. Diyar'ın kendi içindeki pembe bilerek bırakıldı.
- Eğik (verev) düğmeler ve çapraz geçişler; Netflix tarzı yatay oyun sıraları.
- Emoji ikon yerine çizilmiş ikon.
- Yazı tipi: yerel "Mona Sans".
- Telefon önce gelir: oyunlar telefon tarayıcısında akıcı çalışmalı.
- Oyun kuralları, skorlar, kayıt anahtarları ve çok oyunculu protokol değiştirilmeden kalmalı.

## Bu çalışmada yapılanlar

### Diyar
- **FPS:** Ekranda görünmeyen insan, canavar, ağaç ve çimen çizilmiyor; kasaba bölgelere ayrıldı. Kalite basamakları otomatik iniyor (`uc.js` → `kademe`). Masaüstünde bir karenin süresi yaklaşık 37 ms'den 14–17 ms'ye indi.
- **Telefon:** Yakın olmayan kişiler daha az canlandırılıyor, gölge varsayılan kapalı. Telefonda kasaba hâlâ en ağır yer.
- **Görüş mesafesi hatası:** "Yakın" seçilince bütün dünya siste kayboluyordu, düzeltildi.
- **Balıkçılık:** Ayrı 2B ekran yerine karakter dünyada oltayı atıyor; şamandıra, misina ve balık 3B. Kurallar aynı.
- **Intro:** Müzik eklendi (tarayıcı izin vermezse "dokun" kapısı çıkar). Film takılmadan ve ağaçlar kamerayı kapatmadan yeniden çekildi. Sonunda "Diyar'a Hoşgeldin" kartı var.
- **Ayarlar:** Sağdaki örnek resimler gerçek oyundan çekilmiş karelerle değiştirildi (`diyar/sahne/ayar/*.webp`, yaklaşık 100 dosya).

### Site ve admin
- Bütün site siyah-sarı, çizgisiz ve çapraz geçişli olarak baştan yapıldı.
- Admin paneli yedi bölüme ayrıldı. Yetki denetimi ve API çağrıları aynı.

### 42 oyun
- Ortak yeni kabuk 42 oyunun hepsinde var.
- 38 oyunun kendi arayüzü ve çizimleri yenilendi.
- Tycoon'lar kendi çizilmiş sahnelerini aldı.

## Yayın durumu (12 Aralık 2026)

Bu çalışma `zip-3b` dalı olarak kaydedildi ve `main` ile birleştirilip yayınlandı. Aynı günlerde `main`'e giren işler korundu: misafir modu ve hunisi, bot doğrulaması (Turnstile), tıklayarak yürüme (2B yedek; 3B'de `uc.js` kendi tıklama yürüyüşünü kullanır, ayar ortak: `YAY.v.tik`), çok oyunculu hareket ve ev/ortak yatak düzeltmeleri.
Testler gerçek ekran kartıyla (`--use-angle=d3d11`) temiz: Diyar 3 görünüm, misafir, bot, iki oyuncu (dış dünya + ev + aynı yatak), tıklayarak yürüme, iOS (elmas/Google Play gizli, hesap silme ve koşullar Ayarlar → HESAP'ta), ana sayfa, site.
Admin: hediye silme, susturma, yasak kaldırma ve temize çıkarma artık onay soruyor.

**Lisans uyarısı:** `lib/gsap.min.js`, `ScrollTrigger`, `SplitText` GreenSock Standard License ile geliyor (ücretsiz ama projenin onaylı lisans listesinde değil). Değiştirmek istenirse `lib/motion.min.js` (MIT) kullanılabilir.

## Bu not yazılırken yarım kalanlar

Bu işler o sırada çalışan ajanlarda sürüyordu. Kopyayı aldığın anda bitmemiş olabilirler. Dosya tarihlerine ve yedek klasörüne bakarak durumu kontrol et.

1. ~~**Moda** (`moda/`)~~ **bitti (12 Aralık).** Yetişkin oranlı model, manken yüzü, Boy ve Kilo kaydırıcısı (uçlar Kısa/Uzun, Narin/Dolgun), vücut tipi (İnce / Normal / Balık etli / Atletik) ve 10 gerçekçi sahne çalışıyor. Bu turda düzeltilenler:
   - Gövde şeritlerle gerildiği için kenarlar basamaklıydı. Şerit sayısı artırıldı (50 → 150), kenarlar artık düz.
   - Kalça kıyafetlerden genişti ve kotun, şortun yanından ten görünüyordu. Kalça ile bacak hattı kıyafetlere oturtuldu.
   - En uzun boyda saç ve şapka tuvalin üstünden taşıyordu. Figür ayak hizasından %93'e küçültüldü.
   - Yüzde keskin kenarlı açık bir leke vardı. Aynı yoldaki elipsler birbirine bağlanıyordu, bu ayrıldı.
   - Boyun kısaltıldı ve kaşlar indirildi.
   - Üst giysi yokken çizim her karede hata veriyordu (`P` adı gölgelenmişti). Düzeltildi.
   - Temel iç giysi artık kapalı atlet ve şort; çıplak ya da iç çamaşırı görünümü yok.
   - Gardıroptaki "Giy" eski kaydı düzeltmeden yüklüyordu. Artık eksik alanlar tamamlanıyor; beden bilgisi olmayan eski bir kombin giyilince oyuncunun bedeni korunuyor.
   - Kalan pembe izler (fotoğraf yazısı, renk örneği) siyah-sarıya çevrildi. Sürüm etiketi `?v=20261212m1`.
   - Test: Playwright, 1366×768, 860×396, 390×844. Eski biçimde `ym-cur`, `ym-wd`, `ym-own`, `ym-show` ve `ym-best` kayıtlarıyla açıldı. Kaydırıcılar, 4 vücut tipi, gardırop, şans, Moda Şovu ve fotoğraf denendi: sayfa hatası 0, konsol hatası 0, 404 yok. Bütün alt giysi ve elbiseler, 4 poz ve şapka/kanat en uzun boyda ayrıca çizilip bakıldı.
   - Kalkık eldeki balon en uzun boyda tuvalden taşıyordu, ipi kısaltıldı. Moda Şovu yıldızları sarı/koyu yapıldı (önceden gri/pembeydi).
   - Hâlâ kaba duranlar: Kıvırcık ve Örgü saç çizimleri, bazı kumaş dokularındaki dikey lekeler, yanaktaki sert kenarlı ışık elipsleri ve boynun kalın dış çizgisi. Bunlar ayrı bir çizim işi.
   - Yapılmadı: yeni etiketler (Beden, Boy, Kilo, Narin, Dolgun, vücut tipleri) `i18n-dict.js`'e eklenmedi; `rehber/moda/` eski oyunu anlatıyor olabilir; kare süresi yalnız masaüstü ekran kartında ölçüldü (yaklaşık 0,5–0,9 ms).
2. ~~**Tavla, Okey, Pişti, Satranç**~~ yeni tasarımla yayında (12 Aralık, e5d0501).
3. ~~**Rapper Tycoon**~~ yayında (12 Aralık, 10c0b46); eski Stüdyo kaydı çevriliyor. Not: `tools/rehber.py` depodaki rehber sayfalarıyla artık uyumsuz, düzeltilmeli.
4. ~~**Kafe:**~~ menü tahtası para göstergesinin altından alındı (12 Aralık).
5. **Hafıza ve Ritim:** Son ekran görüntüleri tekrar çekilecek.
6. **Bütün oyunlarda:** FPS ölçümü ve 42 oyunun baştan sona son deneme turu.
7. **Diyar'da telefon FPS'i:** Gerçek bir telefonda denenmedi. Yavaş telefon taklidinde kasaba 17–24 FPS civarındaydı.
8. ~~**Admin:** onaylar~~ eklendi (12 Aralık).

## Doğrulanmayanlar

- Hiçbir şey yayınlanmadı ve gönderilmedi. Değişiklikler yalnız bu bilgisayardaki dosyalarda.
- Gerçek giriş, gerçek sunucu verisi, satın alma ve çok oyunculu bağlantı test edilmedi; testler ağ kapalıyken yapıldı.
- Gerçek telefonda deneme yapılmadı, yalnız telefon boyutu ve yavaşlatılmış işlemciyle taklit edildi.
- Sayfalar arası çapraz geçiş animasyonu gerçek tarayıcıda bakılmalı.

## Değişiklik yaparken

- Bir dosyayı değiştirmeden önce `.claude/yedek-…/` altına kopyasını al.
- `diyar/` içinde dosyayı değiştirdiysen `index.html`'deki `?v=` etiketini, modüllerde de içe aktarma satırlarındaki etiketi artır (ör. `uc.js` → `dunya.js?v=…`). Etiketler birbiriyle aynı olmalı, yoksa aynı modül iki kez yüklenir.
- Intro filmini yeniden çekersen `diyar/intro.js` içindeki `V='?v=…'` değerini artır.
- Gizli bilgileri (şifre, anahtar, `net-config.js` içindeki sunucu ayarları) paylaşırken dikkat et.
