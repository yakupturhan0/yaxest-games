/* Yaxest Games · Oyunlar tablosu (oyunlar.html)
   - Sütun başlığındaki düğmeye tıklayınca tablo o sütuna göre sıralanır (tekrar tıklayınca ters sıra).
     Sıralama yönü ekran okuyucular için aria-sort ile bildirilir.
   - Arama kutusu ve kategori seçimi satırları süzer; kaç oyun göründüğü <output> içinde yazar.
   - "Rekorun" sütunu bu cihazdaki en iyi skorlarla doldurulur (js/rekor.js). */
(function () {
  "use strict";

  var tablo = document.getElementById("oyt");
  var govde = tablo.tBodies[0];
  var satirlar = Array.prototype.slice.call(govde.rows);
  var araKutusu = document.getElementById("oy-ara");
  var kategoriSecimi = document.getElementById("oy-kat");
  var sonuc = document.getElementById("oy-sonuc");
  var oyunlar = {};
  (window.YAXEST_GAMES || []).forEach(function (g) {
    oyunlar[g.id] = g;
  });

  /* ---------- Rekor sütunu ---------- */
  satirlar.forEach(function (tr) {
    var hucre = tr.querySelector(".rk");
    var kapak = document.createElement("img");
    kapak.src = "img/afis/" + hucre.dataset.id + ".webp";
    kapak.alt = "";
    kapak.loading = "lazy";
    kapak.width = 420;
    kapak.height = 560;
    tr.querySelector(".oy-ic").replaceWith(kapak);
    var skor = window.YXR ? window.YXR.enIyi(oyunlar[hucre.dataset.id]) : 0;
    hucre.dataset.v = String(skor);
    hucre.textContent = skor > 0 ? skor.toLocaleString("tr-TR") : "–";
  });

  /* ---------- Sıralama ---------- */
  function hucreDegeri(tr, sutun, sayisal) {
    var hucre = tr.cells[sutun];
    if (sayisal) return Number(hucre.dataset.v) || 0;
    return hucre.textContent.trim().toLocaleLowerCase("tr");
  }

  function sirala(dugme) {
    var sutun = Number(dugme.dataset.s);
    var sayisal = dugme.dataset.n === "1";
    var baslik = dugme.parentElement;
    // Aynı başlığa ikinci tıklama sırayı tersine çevirir; sayılar önce büyükten küçüğe
    var artan = baslik.getAttribute("aria-sort") === "ascending" ? false
      : baslik.getAttribute("aria-sort") === "descending" ? true
      : !sayisal;

    tablo.querySelectorAll("thead th[aria-sort]").forEach(function (th) {
      th.setAttribute("aria-sort", "none");
    });
    baslik.setAttribute("aria-sort", artan ? "ascending" : "descending");

    satirlar.sort(function (a, b) {
      var x = hucreDegeri(a, sutun, sayisal);
      var y = hucreDegeri(b, sutun, sayisal);
      var fark = sayisal ? x - y : x.localeCompare(y, "tr");
      return artan ? fark : -fark;
    });
    satirlar.forEach(function (tr) {
      govde.appendChild(tr);
    });
  }

  tablo.querySelectorAll("thead button").forEach(function (dugme) {
    dugme.addEventListener("click", function () {
      sirala(dugme);
    });
  });

  /* ---------- Süzme ---------- */
  function suz() {
    var aranan = araKutusu.value.trim().toLocaleLowerCase("tr");
    var kategori = kategoriSecimi.value;
    var gorunen = 0;
    satirlar.forEach(function (tr) {
      var uygun =
        (!kategori || tr.dataset.k === kategori) &&
        (!aranan || tr.textContent.toLocaleLowerCase("tr").indexOf(aranan) !== -1);
      tr.hidden = !uygun;
      if (uygun) gorunen++;
    });
    sonuc.value = String(gorunen);
  }

  araKutusu.addEventListener("input", suz);
  kategoriSecimi.addEventListener("change", suz);
  // Form gönderilirse (Enter) sayfa yenilenmesin, yalnızca süzülsün
  araKutusu.form.addEventListener("submit", function (e) {
    e.preventDefault();
    suz();
  });
})();
