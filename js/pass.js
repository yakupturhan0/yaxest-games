/* Yaxest Games · pass sayfası betiği */
(function () {
  var $ = function (i) {
    return document.getElementById(i);
  };
  /* Sitede pembe yok: pembe/mor verilen rengi logonun sarısına çevirir */
  const renk = (c) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(String(c).slice(i, i + 2), 16));
    return r > g && b > g + 12 ? "#ffb400" : c;
  };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function itemName(id) {
    var it = YX.cat.ITEMS[id];
    return it && it.name ? it.name : id ? id.split(":")[1] : "";
  }
  function tile(l, prem, info) {
    var r = YX.pass.reward(l, prem),
      got = (prem ? info.p : info.f)[l],
      can = YX.pass.can(l, prem),
      lock = prem && !info.prem,
      cls = "t" + (got ? " got" : can ? " ok" : lock ? " lock" : ""),
      btn = got
        ? "<button disabled>Alındı</button>"
        : can
          ? '<button data-l="' + l + '" data-p="' + (prem ? 1 : 0) + '">Al</button>'
          : "<button disabled>" + (lock ? "Kilitli" : "Seviye " + l) + "</button>";
    return (
      '<div class="' +
      cls +
      '"><span class="l">Seviye ' +
      l +
      '</span><span class="r">+' +
      r.c +
      ' <i class="jeton"></i></span><span class="i">' +
      (r.it ? esc(itemName(r.it)) : "") +
      "</span>" +
      btn +
      "</div>"
    );
  }
  function draw() {
    var i = YX.pass.info(),
      L = YX.league(),
      t = YX.trophy();
    var nx = L.next
      ? '<div class="bar"><i style="width:' +
        Math.min(100, ((t - L.min) / (L.next - L.min)) * 100) +
        '%"></i></div><small>' +
        L.nn +
        " ligine " +
        (L.next - t) +
        " Kupa kaldı</small>"
      : "<small>En üst lig. Tebrikler!</small>";
    $("lg").innerHTML =
      '<div class="lg"><div><small>Lig</small><br><b style="color:' +
      renk(L.col) +
      '">' +
      L.n +
      "</b> " +
      t +
      " Kupa</div></div>" +
      nx +
      '<div class="lgs">' +
      YX.LEAGUES.map(function (x, k) {
        return (
          '<span class="' +
          (k === L.i ? "on" : "") +
          '" style="' +
          (k === L.i ? "background:" + renk(x[2]) : "") +
          '">' +
          x[1] +
          "</span>"
        );
      }).join("") +
      "</div>";
    $("pt").textContent = "Sezon " + i.season + " · Seviye " + i.lv + " / " + i.max;
    $("ps").textContent = i.left + " gün kaldı";
    var inLv = i.lv >= i.max ? 100 : ((i.xp % i.xpl) / i.xpl) * 100;
    $("pb").style.width = inLv + "%";
    $("px").textContent = i.lv >= i.max ? "Tüm seviyeler tamam!" : (i.xp % i.xpl) + " / " + i.xpl + " XP";
    var f = "",
      p = "";
    for (var l = 1; l <= i.max; l++) {
      f += tile(l, 0, i);
      p += tile(l, 1, i);
    }
    $("fr").innerHTML = f;
    $("pr").innerHTML = p;
    $("pn").textContent = i.prem
      ? "Premium kademe açık."
      : window.YX_APP
        ? "Premium kademe Google Play üzerinden açılacak."
        : "Premium kademe yakında açılacak. Ücretsiz kademe şimdiden çalışıyor.";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-l]");
    if (!b) return;
    YX.pass.claim(+b.getAttribute("data-l"), b.getAttribute("data-p") === "1");
    draw();
  });
  window.addEventListener("yx-eco", draw);
  draw();
})();
