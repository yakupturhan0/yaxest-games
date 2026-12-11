#!/usr/bin/env python3
"""Oyunlar tablosu sayfasını (oyunlar.html) games.js listesinden üretir.
Tablo HTML'de hazır yazılı gelir (JavaScript kapalıyken de okunur); js/oyunlar.js sıralama, süzme ve rekor sütununu ekler.
Kullanım: python3 tools/oyunlar.py   (games.js değişince seo.py ile birlikte çalıştır)"""
import re, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = lambda s: html.escape(s, quote=True)

src = open(f'{ROOT}/games.js', encoding='utf-8').read()
games = []
for m in re.finditer(r"\{id:'([a-z]+)',n:'([^']+)',i:'([^']*)',c:'([^']*)',k:'([^']+)',d:(?:'((?:[^'\\]|\\.)*)'|\"([^\"]*)\")", src):
    games.append(dict(id=m[1], n=m[2], i=m[3], c=m[4], k=m[5], d=(m[6] or m[7]).replace("\\'", "'")))
assert len(games) >= 17, len(games)

# Kaç kişiyle oynanır: masa/oda oyunları botla tek başına da oynanır
KISI = {'tavla': (2, '1–2'), 'pisti': (2, '1–2'), 'satranc': (2, '1–2'), 'okey': (4, '1–4'), 'duello': (2, '2')}
SIRA = ['Masa', 'Tycoon', 'Arcade', 'Refleks', 'Bulmaca', 'Giydirme']

satir = []
for g in games:
    n, metin = KISI.get(g['id'], (1, '1'))
    satir.append(
        f'<tr data-k="{E(g["k"])}">'
        f'<th scope="row"><a href="{g["id"]}/"><span class="oy-ic" aria-hidden="true">{g["i"]}</span>{E(g["n"])}</a></th>'
        f'<td>{E(g["k"])}</td>'
        f'<td class="sayi" data-v="{n}">{metin}</td>'
        f'<td class="oy-acik">{E(g["d"])}</td>'
        f'<td class="sayi rk" data-id="{g["id"]}" data-v="0">–</td></tr>')

say = {}
for g in games: say[g['k']] = say.get(g['k'], 0) + 1
kat_sira = [k for k in SIRA if k in say] + sorted(k for k in say if k not in SIRA)
ozet = ' · '.join(f'{E(k)} {say[k]}' for k in kat_sira)
secenek = ''.join(f'<option value="{E(k)}">{E(k)}</option>' for k in kat_sira)
kat_tablo = ''.join(
    f'<tr><th scope="row">{E(k)}</th><td class="sayi">{say[k]}</td><td>{", ".join(E(g["n"].replace("Yaxest ", "")) for g in games if g["k"] == k)}</td></tr>'
    for k in kat_sira)

MENU = [('./', 'Ana sayfa'), ('oyunlar.html', 'Oyunlar'), ('diyar/', 'Diyar'), ('rehber/', 'Rehber'), ('magaza/', 'Mağaza'), ('hesap/', 'Hesap')]
menu = ''.join(f'<li><a href="{h}"{" aria-current=\"page\"" if t == "Oyunlar" else ""}>{t}</a></li>' for h, t in MENU)
# Bu sayfada satır içi betik yok: daha sıkı güvenlik politikası ('unsafe-inline' yok)
CSP = ("default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; "
       "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'")

page = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<script src="js/koruma.js"></script>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tüm oyunlar tablosu | Yaxest Games</title>
<meta name="description" content="Yaxest Games'teki {len(games)} ücretsiz tarayıcı oyununun tablosu: kategori, kaç kişiyle oynandığı, açıklama ve senin rekorun. Sırala, süz, oyna.">
<link rel="canonical" href="https://yaxestgames.com/oyunlar.html">
<meta name="theme-color" content="#07080d">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/ortak.css?v=20261211e">
<link rel="stylesheet" href="css/oyunlar.css?v=20261211e">
</head>
<body>
<header class="yhead"><div class="yhead-in"><a class="ylogo" href="./">Yaxest<span>.</span>Games</a><nav class="ynav" aria-label="Site menüsü"><ul>{menu}</ul></nav></div></header>
<main class="oy">
<h1>Tüm oyunlar</h1>
<p class="oy-giris">Yaxest Games'teki {len(games)} oyunun tamamı. Sütun başlığına tıklayarak sırala, kategoriye göre süz. Rekor sütunu bu cihazda oynadığın oyunlardaki en iyi skorundur.</p>

<form class="oy-suz" role="search" aria-label="Oyunları süz">
  <div class="oy-alan">
    <label for="oy-ara">Oyun ara</label>
    <input id="oy-ara" type="search" name="ara" maxlength="30" placeholder="Örn: tavla, refleks" autocomplete="off">
  </div>
  <div class="oy-alan">
    <label for="oy-kat">Kategori</label>
    <select id="oy-kat" name="kategori"><option value="">Hepsi</option>{secenek}</select>
  </div>
  <p class="oy-say" aria-live="polite"><output id="oy-sonuc" for="oy-ara oy-kat">{len(games)}</output> oyun gösteriliyor</p>
</form>

<div class="oy-kaydir" tabindex="0" role="region" aria-label="Oyunlar tablosu, yatay kaydırılabilir">
<table class="ytab" id="oyt">
<caption>Yaxest Games oyunları: kategori, oyuncu sayısı, açıklama ve rekorun</caption>
<thead><tr>
<th scope="col" aria-sort="none"><button type="button" data-s="0">Oyun</button></th>
<th scope="col" aria-sort="none"><button type="button" data-s="1">Kategori</button></th>
<th scope="col" class="sayi" aria-sort="none"><button type="button" data-s="2" data-n="1">Kişi</button></th>
<th scope="col">Açıklama</th>
<th scope="col" class="sayi" aria-sort="none"><button type="button" data-s="4" data-n="1">Rekorun</button></th>
</tr></thead>
<tbody>
{chr(10).join(satir)}
</tbody>
<tfoot><tr><th scope="row">Toplam</th><td colspan="4">{len(games)} oyun · {ozet}</td></tr></tfoot>
</table>
</div>

<section class="oy-kat" aria-labelledby="kat-baslik">
<h2 id="kat-baslik">Kategorilere göre</h2>
<table class="ytab">
<caption>Her kategoride kaç oyun var</caption>
<thead><tr><th scope="col">Kategori</th><th scope="col" class="sayi">Oyun</th><th scope="col">Oyunlar</th></tr></thead>
<tbody>{kat_tablo}</tbody>
</table>
</section>
</main>
<footer class="yfoot"><ul><li><a href="oyunlar.html">Tüm oyunlar</a></li><li><a href="kosullar.html">Kullanım Koşulları</a></li><li><a href="gizlilik.html">Gizlilik</a></li><li><a href="hesap-sil/">Hesap silme</a></li><li><a href="https://www.instagram.com/yaxeststudio/" rel="noopener">Instagram</a></li></ul><p>© 2026 Yaxest Games, Diyarbakır.</p></footer>
<script src="games.js"></script>
<script src="i18n-dict.js?v=20261211e"></script>
<script src="i18n.js"></script>
<script src="js/rekor.js?v=20261208a"></script>
<script src="js/oyunlar.js?v=20261211e"></script>
<script src="lib/gsap.min.js"></script><script src="lib/ScrollTrigger.min.js"></script><script src="js/hareket.js?v=20261211e"></script>
</body>
</html>
'''
open(f'{ROOT}/oyunlar.html', 'w', encoding='utf-8', newline='\n').write(page)
print('ok', len(games), 'satır')
