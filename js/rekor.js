/* Yaxest Games · rekor okuyucu (window.YXR)
   Her oyun en iyi skorunu tarayıcının yerel deposuna (localStorage) kendi anahtarıyla yazar.
   Çoğu oyun "yx-<oyun>-best" anahtarını kullanır; eski oyunların anahtarları aşağıdaki tabloda.
   Ana sayfa ve Oyunlar tablosu rekoru buradan okur (kod tekrarı olmasın diye tek dosyada). */
(function () {
  "use strict";

  // Eski oyunların özel rekor anahtarları
  var ESKI_ANAHTAR = {
    hedef: ["yh2-best"],
    sayi: ["ys-best"],
    yol: ["yy2-best"],
    isik: ["yi-best"],
    balon: ["yb2-best"],
    karo: ["yk3-best"],
    kule: ["ykl-best"],
    kosu: ["yk2-best"],
    yilan: ["yy-best"],
    hafiza: ["yh-best"],
    birlestir: ["yb-best"],
    kostebek: ["yk-best"],
    yorunge: ["yo-best"],
    moda: ["ym-best"],
  };

  // Skoru olmayan (seviye/bitirme tabanlı) oyunlar
  var SKORSUZ = { ritim: true, renk: true };

  function oku(anahtar) {
    try {
      return Number(localStorage.getItem(anahtar)) || 0;
    } catch (e) {
      return 0;
    }
  }

  /** Bir oyunun en iyi skorunu döndürür; yoksa 0. */
  function enIyi(oyun) {
    if (!oyun || SKORSUZ[oyun.id]) return 0;
    var anahtarlar = ESKI_ANAHTAR[oyun.id] || ["yx-" + oyun.id + "-best"];
    for (var i = 0; i < anahtarlar.length; i++) {
      var deger = oku(anahtarlar[i]);
      if (deger > 0) return deger;
    }
    return 0;
  }

  window.YXR = { enIyi: enIyi };
})();
