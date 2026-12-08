/* Yaxest Games · tıklama korsanlığı koruması
   Site başka bir sitenin içine (iframe) gömülürse kendini üst pencereye taşır;
   taşıyamazsa sayfayı gizler. <head> içinde, her şeyden önce yüklenir. */
(function () {
  try {
    if (window.top !== window.self) window.top.location = window.self.location;
  } catch (e) {
    document.documentElement.style.display = "none";
  }
})();
