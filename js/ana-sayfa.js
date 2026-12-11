/* Yaxest Games · ana sayfa betiği: oyun listesi, arama ve süzme, pasaport, günün oyunu,
   Diyar haberleri, yapım aşamasındaki projeler, karakter kartı ve öneri formu. */
const GAMES = window.YAXEST_GAMES;
const $ = (id) => document.getElementById(id);
let cat = "Hepsi";
const ls = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    return v == null ? d : v;
  } catch (e) {
    return d;
  }
};
// En iyi skor ortak dosyadan okunur (js/rekor.js); Oyunlar tablosu da aynısını kullanır.
const bestOf = (g) => window.YXR.enIyi(g);
function seen() {
  try {
    return JSON.parse(ls("yx-seen", "[]"));
  } catch (e) {
    return [];
  }
}
function rec(id) {
  try {
    const a = seen().filter((x) => x !== id);
    a.unshift(id);
    localStorage.setItem("yx-seen", JSON.stringify(a.slice(0, 80)));
  } catch (e) {}
}
const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const isGame = (h) => /^[a-z]+\/$/.test(h || "") && byId[h.slice(0, -1)];
document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest("a");
    if (a && isGame(a.getAttribute("href"))) rec(a.getAttribute("href").slice(0, -1));
  },
  true,
);
function go(id) {
  rec(id);
  location.href = id + "/";
}
$("cnt").textContent = GAMES.length;
const cats = ["Hepsi", ...new Set(GAMES.map((g) => g.k))];
$("chips").innerHTML = cats
  .map((k) => `<button class="chip" type="button" aria-pressed="${k === cat}" data-k="${k}">${k}</button>`)
  .join("");
const OYN = (() => {
  try {
    return JSON.parse(ls("yx-oyun", "{}")) || {};
  } catch (e) {
    return {};
  }
})();
const lvOf = (id) => {
  let x = +(OYN[id] || {}).x || 0,
    l = 1;
  if (!x) return 0;
  while (l < 30 && x >= 50 + 30 * l) {
    x -= 50 + 30 * l;
    l++;
  }
  return l;
};
const ad = (g) => (window.YT ? YT(g.n) : g.n).replace("Yaxest ", "");
const acik = (g) => (window.YT ? YT(g.d) : g.d).replace(/"/g, "&quot;");
const tr = (x) => (window.YT ? YT(x) : x);
/* Oyun afişi: üstte oyundan kare, altta oyunun kendi renginde verev taban. Üzerine gelince taban afişi kaplar. */
const card = (g) => {
  const b = bestOf(g),
    lv = lvOf(g.id),
    not = [lv ? "Sv " + lv : "", b ? tr("Rekor") + " " + b : ""].filter(Boolean).join(", ");
  return `<li><a class="gc" href="${g.id}/" aria-label="${ad(g)}. ${acik(g)}"><img src="img/afis/${g.id}.webp" alt="" width="420" height="560" loading="lazy" decoding="async"><span class="gt"><b>${ad(g)}</b><small>${not || tr(g.k)}</small><span class="gd">${acik(g)}</span><i>${tr("Oyna")}</i></span></a></li>`;
};
/* Raflar: yatay kayan sıralar. Tek oyunluk Giydirme, Tycoon rafına katılır. */
const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 9 8-9 8z"/></svg>';
const RAF = [
  ["Tycoon ve giydirme", ["Giydirme", "Tycoon"]],
  ["Refleks", ["Refleks"]],
  ["Masa", ["Masa"]],
  ["Arcade", ["Arcade"]],
  ["Bulmaca", ["Bulmaca"]],
];
for (const g of GAMES) if (!RAF.some((r) => r[1].includes(g.k))) RAF.push([g.k, [g.k]]);
function raflar() {
  $("raflar").innerHTML = RAF.map(([t, ks], i) => {
    const l = GAMES.filter((g) => ks.includes(g.k));
    if (!l.length) return "";
    return `<section class="raf${l.length < 5 ? " genis" : ""}" aria-labelledby="raf${i}"><div class="raf-b"><h2 id="raf${i}">${tr(t)}</h2></div><div class="raf-k"><button class="raf-o geri" type="button" aria-label="${tr("Önceki")}" hidden>${OK}</button><ul class="serit">${l.map(card).join("")}</ul><button class="raf-o ileri" type="button" aria-label="${tr("Sonraki")}" hidden>${OK}</button></div></section>`;
  }).join("");
}
function rafOk(u) {
  const k = u.parentElement;
  if (!k.classList.contains("raf-k")) return;
  k.querySelector(".geri").hidden = u.scrollLeft < 8;
  k.querySelector(".ileri").hidden = u.scrollLeft > u.scrollWidth - u.clientWidth - 8;
}
const rafOkHepsi = () => document.querySelectorAll(".raf-k > .serit").forEach(rafOk);
$("raflar").addEventListener("scroll", (e) => rafOk(e.target), { capture: true, passive: true });
$("raflar").addEventListener("click", (e) => {
  const b = e.target.closest(".raf-o");
  if (!b) return;
  const u = b.parentElement.querySelector(".serit");
  u.scrollBy({ left: u.clientWidth * 0.8 * (b.classList.contains("geri") ? -1 : 1), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
addEventListener("resize", rafOkHepsi);
/* Devam et: bu cihazda son açılan oyunlar */
function devam() {
  const l = seen().map((id) => byId[id]).filter(Boolean).slice(0, 10);
  $("devam").hidden = !l.length;
  $("devam-l").innerHTML = l
    .map((g) => {
      const b = bestOf(g);
      return `<li><a class="dk" href="${g.id}/"><img src="img/afis/${g.id}.webp" alt="" width="420" height="560" loading="lazy" decoding="async"><span><b>${ad(g)}</b>${b ? `<small>${tr("Rekor")} ${b}</small>` : ""}</span></a></li>`;
    })
    .join("");
}
let seenSet = new Set();
function calcSeen() {
  seenSet = new Set(seen());
  for (const g of GAMES) if (bestOf(g) > 0) seenSet.add(g.id);
}
function draw() {
  calcSeen();
  const q = $("q").value.trim().toLocaleLowerCase("tr");
  const l = GAMES.filter(
    (g) =>
      (cat === "Hepsi" || g.k === cat) &&
      (g.n + " " + g.d + " " + g.k + " " + (window.YT ? YT(g.d) + " " + YT(g.k) : ""))
        .toLocaleLowerCase("tr")
        .includes(q),
  );
  // Süzme yokken raflar, süzünce ızgara görünür
  const suz = cat !== "Hepsi" || q !== "";
  $("raflar").hidden = suz;
  $("grid").hidden = !suz;
  if (!suz) {
    raflar();
    rafOkHepsi();
  }
  $("grid").innerHTML = !suz ? "" : l.length
    ? l.map(card).join("")
    : '<li class="empty">Eşleşen oyun yok. Başka bir kelime dene.</li>';
  dispatchEvent(new Event("yx-grid"));
  panels();
}
function panels() {
  const n = seenSet.size,
    T = GAMES.length,
    lv = [
      [0, "Misafir"],
      [1, "Çaylak"],
      [8, "Kaşif"],
      [16, "Usta"],
      [T, "Efsane"],
    ];
  let bi = 0;
  for (let i = 0; i < lv.length; i++) if (n >= lv[i][0]) bi = i;
  $("pn").textContent = n;
  $("pt").textContent = "/" + T;
  const nx = lv[bi + 1];
  $("pb").innerHTML =
    "<span>" +
    lv[bi][1] +
    "</span><small>" +
    (nx ? nx[0] - n + " oyun daha, " + nx[1] + " olursun" : "Hepsini keşfettin!") +
    "</small>";
  $("stamps").innerHTML = GAMES.map(
    (g) => `<span class="${seenSet.has(g.id) ? "on" : ""}" title="${g.n}"></span>`,
  ).join("");
  const rc = seen()
    .map((id) => byId[id])
    .filter((g) => g && bestOf(g) > 0)
    .slice(0, 4);
  $("rec").innerHTML = rc.length
    ? rc
        .map(
          (g) =>
            `<li><a href="${g.id}/"><img src="img/afis/${g.id}.webp" alt="" width="420" height="560" loading="lazy"><span>${(window.YT ? YT(g.n) : g.n).replace("Yaxest ", "")}</span><b>${bestOf(g)}</b></a></li>`,
        )
        .join("")
    : '<li class="none">Henüz rekor yok. İlk oyununu oyna!</li>';
}
$("q").oninput = draw;
$("chips").onclick = (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  cat = b.dataset.k;
  [...$("chips").children].forEach((x) => x.setAttribute("aria-pressed", x === b));
  draw();
};
$("rnd").onclick = () => go(GAMES[Math.floor(Math.random() * GAMES.length)].id);
if (window.YI18N) {
  $("langslot").appendChild(YI18N.select());
  addEventListener("ylang", draw);
  addEventListener("ylang", devam);
}
(function () {
  try {
    var a = JSON.parse(ls("yx-days", "[]")),
      S = new Set(a),
      d = new Date(),
      n = 0,
      f = (x) => x.getFullYear() + "-" + (x.getMonth() + 1) + "-" + x.getDate();
    if (!S.has(f(d))) d.setDate(d.getDate() - 1);
    while (S.has(f(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    var t = new Date(),
      h = (t.getFullYear() * 372 + t.getMonth() * 31 + t.getDate()) % GAMES.length,
      g = GAMES[h];
    $("streak").textContent = n;
    $("dname").textContent = g.n;
    $("ddesc").textContent = g.d;
    $("dico").style.backgroundImage = `url(img/afis/${g.id}.webp)`;
    $("dgame").href = g.id + "/";
  } catch (e) {}
})();
draw();
devam();
// Geri tuşuyla dönünce son açılan oyun rafa eklenmiş olsun
addEventListener("pageshow", (e) => {
  if (e.persisted) {
    draw();
    devam();
  }
});
/* Diyar Gazetesi: oyundaki gazete.js'den okunur (her güncellemede kendiliğinden yenilenir) */
const esc = (t) =>
  String(t == null ? "" : t).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
(function () {
  const Z = window.YGZ;
  let H = [];
  try {
    H = Z && Z.haber ? Z.haber() : [];
  } catch (e) {}
  if (!H.length) {
    $("haberler").hidden = true;
    return;
  }
  $("hlive").textContent = H[0].h;
  $("gzno").textContent = "Sayı " + Z.sayi + ", " + H[0].d;
  // Haberin konusuna göre oyundan bir kare; aynı kare art arda gelmez
  const KARE = [
    [/ork/i, "img/afis/s-diyar-ork.webp"],
    [/esthar/i, "img/afis/s-kapi.webp"],
    [/zindan|canavar/i, "img/afis/s-golem.webp"],
    [/balık|gölet/i, "img/afis/s-sahne.webp"],
    [/kasaba|kapı/i, "img/afis/s-diyar-kasaba.webp"],
  ];
  const YEDEK = ["img/afis/s-orman.webp", "img/afis/s-kent.webp", "img/afis/s-kasaba2.webp", "img/afis/s-sahne.webp"];
  const kullanilan = new Set();
  const kare = (n) => {
    const m = KARE.find((k) => k[0].test(n.h) && !kullanilan.has(k[1]));
    const u = m ? m[1] : YEDEK.find((x) => !kullanilan.has(x)) || YEDEK[0];
    kullanilan.add(u);
    return u;
  };
  const haber = (n, buyuk) =>
    '<a class="' + (buyuk ? "hb-l" : "hb-k") + '" href="diyar/"><span class="hb-g"><img src="' + kare(n) + '" alt="" loading="lazy" width="1200" height="675"></span><span class="hb-y"><em>' +
    esc(n.k) + "</em><b>" + esc(n.h) + "</b>" + (buyuk ? "<span>" + esc(n.s) + "</span>" : "") + "<time>" + esc(n.d) + "</time></span></a>";
  $("gzlead").innerHTML = haber(H[0], true);
  $("gzcols").innerHTML = H.slice(1, 5).map((n) => haber(n, false)).join("");
})();
/* Yapım aşamasında: projeler.js */
(function () {
  const LP = window.YAXEST_PROJELER || [],
    box = $("proj");
  if (!LP.length) {
    $("projeler").hidden = true;
    return;
  }
  const ST = ["Fikir", "Yapımda", "Test", "Yayında"];
  const fl = () => {
    try {
      return JSON.parse(ls("yx-follow", "[]"));
    } catch (e) {
      return [];
    }
  };
  const T = (x) => (window.YT ? YT(x) : x);
  function paint() {
    const F = fl();
    box.innerHTML = LP.map((p) => {
      const on = F.includes(p.id),
        a = Math.max(0, Math.min(3, p.asama | 0));
      const act =
        a === 3 && p.link
          ? '<a class="btn fbtn" href="' + esc(p.link) + '">' + T("Oyna") + "</a>"
          : '<button class="btn alt fbtn" type="button" data-f="' +
            esc(p.id) +
            '" aria-pressed="' +
            on +
            '">' +
            (on ? T("Takiptesin") : T("Çıkınca haber ver")) +
            "</button>" +
            (on
              ? '<p class="fnote">' + T("Yayına çıktığında bu sitede seni bir duyuru karşılayacak.") + "</p>"
              : "");
      return (
        '<article class="pj" style="--c:' +
        esc(p.renk || "#ffb400") +
        '"><div class="pjh"><div><h3>' +
        esc(p.ad) +
        '</h3><p class="pjt">' +
        esc(p.durum || "") +
        "</p></div></div><p>" +
        esc(p.ne) +
        '</p><ol class="stg" aria-label="' +
        T("Aşama") +
        ": " +
        T(ST[a]) +
        '">' +
        ST.map(
          (t, i) =>
            '<li class="' +
            (i < a ? "done" : i === a ? "now" : "") +
            '"' +
            (i === a ? ' aria-current="step"' : "") +
            ">" +
            T(t) +
            "</li>",
        ).join("") +
        "</ol>" +
        act +
        "</article>"
      );
    }).join("");
  }
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    const id = b.dataset.f;
    let F = fl();
    F = F.includes(id) ? F.filter((x) => x !== id) : F.concat(id);
    try {
      localStorage.setItem("yx-follow", JSON.stringify(F));
    } catch (er) {}
    paint();
    const nb = box.querySelector('[data-f="' + id + '"]');
    if (nb) nb.focus();
  });
  paint();
  addEventListener("ylang", paint);
  /* takip edilen proje yayına çıktıysa bir kez duyur */
  let ok = [];
  try {
    ok = JSON.parse(ls("yx-follow-ok", "[]"));
  } catch (e) {}
  const nw = LP.find((p) => (p.asama | 0) >= 3 && fl().includes(p.id) && !ok.includes(p.id));
  if (nw) {
    const t = document.createElement("div");
    t.className = "ftoast";
    t.setAttribute("role", "status");
    t.innerHTML =
      "<span><b>" +
      esc(nw.ad) +
      "</b> " +
      T("yayında! Takip ettiğin proje çıktı.") +
      "</span>" +
      (nw.link ? '<a class="btn" href="' + esc(nw.link) + '">' + T("Oyna") + "</a>" : "") +
      '<button class="x" type="button" aria-label="' +
      T("Kapat") +
      '">×</button>';
    const done = () => {
      try {
        localStorage.setItem("yx-follow-ok", JSON.stringify(ok.concat(nw.id)));
      } catch (e) {}
      t.remove();
    };
    t.querySelector(".x").onclick = done;
    const lk = t.querySelector("a");
    if (lk) lk.addEventListener("click", done);
    document.body.appendChild(t);
  }
})();

/* ---------- Canlı saat (Türkiye), Kış Sezonu bandı, sunucu durumu ve "Diyar'da şu an" panosu ---------- */
(function () {
  const saat = $("saat");
  const tick = () => {
    const d = new Date();
    saat.textContent = d.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    saat.dateTime = d.toISOString();
  };
  tick();
  setInterval(tick, 1000);

  // Kış Sezonu: 21 Kasım 2026 – 7 Ocak 2027 (Diyar'daki Kış Şenliği ile aynı)
  const BAS = Date.UTC(2026, 10, 20, 21), BIT = Date.UTC(2027, 0, 6, 21);
  const sezon = () => {
    const n = Date.now(), p = Math.max(0, Math.min(1, (n - BAS) / (BIT - BAS)));
    const kalan = Math.ceil((BIT - n) / 864e5);
    if (n > BIT) { $("sezon").hidden = true; return; }
    $("szb").style.width = (p * 100).toFixed(1) + "%";
    $("szbar").setAttribute("aria-valuenow", String(Math.round(p * 100)));
    $("szk").textContent = n < BAS ? "Yakında" : kalan + " gün kaldı";
  };
  sezon();

  const API = "https://dunya.yaxestgames.com/pano";
  const srv = $("srv"), srvt = $("srvt");
  const sayi = (n) => Number(n || 0).toLocaleString("tr-TR");
  const WN = ["Gün Doğumu", "Kızıl Vadi", "Kurt Geçidi", "Zirve", "Yıldız Ovası"];
  const bos = (t) => `<li class="pk-bos">${esc(t)}</li>`;
  async function yukle() {
    try {
      const r = await fetch(API, { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      srv.className = "srv acik";
      // Çok az oyuncu varken sayı göstermek siteyi boş gösterir: 5 ve üstünde sayı, altında yalnızca "açık"
      const kalabalik = (d.online || 0) >= 5;
      srvt.textContent = kalabalik ? "Sunucu açık · " + sayi(d.online) + " oyuncu" : "Sunucu açık · gel, katıl";
      $("pkon").textContent = kalabalik ? sayi(d.online) + " çevrimiçi" : "";
      $("pkw").innerHTML = (d.worlds || []).map((w) =>
        `<li><b>${esc(WN[w.w - 1] || "Dünya " + w.w)}</b><small>${sayi(w.n)} / ${sayi(w.max)}</small><span class="bar"><i style="width:${Math.min(100, (w.n / (w.max || 150)) * 100).toFixed(1)}%"></i></span></li>`).join("") || bos("Dünya bilgisi yok.");
      $("pkc").innerHTML = (d.clans || []).map((c) =>
        `<li><b><span class="tg">[${esc(c.tag)}]</span>${esc(c.n)}</b><small>Sv ${sayi(c.lv)} · ${sayi(c.m)} üye</small></li>`).join("") || bos("Henüz klan kurulmadı. İlk klanı sen kur!");
      $("pkd").innerHTML = (d.duel || []).map((x) =>
        `<li><b>${esc(x.n)}</b><small>${sayi(x.w)} galibiyet</small></li>`).join("") || bos("Henüz düello yapılmadı. Arenada ilk sen ol!");
      $("pkn").textContent = "Son güncelleme: " + new Date(d.t || Date.now()).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      srv.className = "srv kapali";
      srvt.textContent = "Sunucuya ulaşılamadı";
      ["pkw", "pkc", "pkd"].forEach((id) => { if ($(id).querySelector(".pk-bos")) $(id).innerHTML = bos("Şu an sunucuya ulaşılamıyor. Biraz sonra tekrar dene."); });
    }
  }
  yukle();
  setInterval(() => { if (!document.hidden) yukle(); }, 60e3);
})();

/* karakter kartı */
function myChar() {
  try {
    const S = YX.S(),
      sp = YX.cat.SP.filter((a) => a[0] === S.eq.sp)[0];
    $("cav").innerHTML = YX.av(S.eq, "h");
    $("cnm").textContent = S.name || YT(sp ? sp[1] : "Pıtık");
    $("clv").textContent = YX.level();
  } catch (e) {}
}
myChar();
addEventListener("yx-eco", myChar);
addEventListener("ylang", myChar);

/* öneri formu: tarayıcının yerleşik doğrulaması (required, minlength, pattern) + Türkçe hata iletileri */
const fmsg = $("fmsg"),
  fcon = $("fcon"),
  fmerr = $("fmerr");
const HATA = {
  fmsg: (el) =>
    el.validity.valueMissing
      ? "Lütfen önerini ya da hata bildirimini yaz."
      : el.validity.tooShort
        ? "Biraz daha ayrıntı yaz: en az 10 karakter."
        : "",
  fcon: (el) =>
    el.validity.patternMismatch
      ? "İletişim bilgisi bir Instagram kullanıcı adı (@ad) ya da e-posta adresi olmalı."
      : "",
};
function denetle(el) {
  el.setCustomValidity("");
  const ileti = HATA[el.id](el);
  el.setCustomValidity(ileti);
  el.setAttribute("aria-invalid", ileti ? "true" : "false");
  return ileti;
}
[fmsg, fcon].forEach((el) => {
  el.addEventListener("input", () => {
    denetle(el);
    if (fmerr.textContent) fmerr.textContent = "";
  });
  el.addEventListener("invalid", () => {
    fmerr.textContent = denetle(el) || el.validationMessage;
  });
});
fmsg.addEventListener("input", () => {
  $("fmsg-say").textContent = fmsg.value.length;
});
const FORM_ENDPOINT =
  "https://formsubmit.co/ajax/yakupt196@gmail.com"; /* FormSubmit/Formspree adresi eklenirse mesajlar doğrudan e-postaya gelir */
$("fm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!$("fm").checkValidity()) {
    $("fm").reportValidity();
    return;
  }
  fmerr.textContent = "";
  const tur = (document.querySelector("input[name=tur]:checked") || {}).value || "ÖNERİ";
  const m0 = $("fmsg").value.trim();
  if (!m0) return;
  const m = "[" + tur + "] " + m0;
  const c = $("fcon").value.trim();
  let sent = false;
  if (FORM_ENDPOINT) {
    try {
      const r = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: "Yaxest Games " + m.split("]")[0] + "]",
          _captcha: "false",
          _template: "table",
          tur: tur,
          mesaj: m0,
          iletisim: c || "-",
          sayfa: location.href,
        }),
      });
      const j = await r.json().catch(() => ({}));
      sent = r.ok && j.success !== "false" && j.success !== false;
    } catch (er) {}
  }
  const full = m + (c ? "\n\nİletişim: " + c : "");
  if (!sent) {
    try {
      navigator.clipboard.writeText(full).catch(() => {});
    } catch (er) {}
  }
  $("figl").href =
    "https://ig.me/m/yaxeststudio?text=" +
    encodeURIComponent((m + (c ? " | İletişim: " + c : "")).slice(0, 600));
  $("fok1").hidden = !sent;
  $("fok2").hidden = sent;
  $("figl").hidden = sent;
  $("fm").hidden = true;
  $("fok").hidden = false;
  try {
    localStorage.setItem("yx-msg", String(Date.now()));
  } catch (er) {}
});
$("fnew").onclick = () => {
  $("fmsg").value = "";
  $("fm").hidden = false;
  $("fok").hidden = true;
};
let dp;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  dp = e;
  $("inst").hidden = false;
});
$("inst").onclick = async () => {
  if (dp) {
    dp.prompt();
    await dp.userChoice;
    dp = null;
    $("inst").hidden = true;
  }
};
if ("serviceWorker" in navigator)
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
