/* Yaxest Games · magaza sayfası betiği */
const $ = (id) => document.getElementById(id),
  C = YX.cat,
  T = (s) => (window.YT ? YT(s) : s);
let tab = "char",
  pv = null,
  sel = null,
  thPv = null,
  mood = "n";
const S = () => YX.S(),
  eqv = () => pv || S().eq;
const SLOTS = [
  ["sp", "Tür", C.SP],
  ["col", "Renk", C.COL],
  ["hat", "Şapka", C.HAT],
  ["face", "Yüz", C.FACE],
  ["neck", "Boyun", C.NECK],
  ["aura", "Efekt", C.AURA],
];
const OPT = { hat: 1, face: 1, neck: 1, aura: 1 };
const TITLES = [
  [1, "Çırak"],
  [4, "Oyuncu"],
  [8, "Usta"],
  [12, "Efsane"],
];
const el = (h) => {
  const d = document.createElement("div");
  d.innerHTML = h;
  return d.firstElementChild;
};
/* Sitede pembe yok: pembe/mor verilen rengi logonun sarısına çevirir */
const renk = (c) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(String(c).slice(i, i + 2), 16));
  return r > g && b > g + 12 ? "#ffb400" : c;
};
const ITEM = (slot, val) => C.ITEMS[slot + ":" + val];
const price = (id) => YX.price(C.ITEMS[id].price);
function stage() {
  const s = S(),
    L = YX.lvInfo(),
    sp = C.SP.filter((a) => a[0] === eqv().sp)[0];
  $("av").innerHTML = YX.av(eqv(), mood);
  const nm = $("nm");
  if (document.activeElement !== nm) {
    nm.value = s.name;
  }
  nm.placeholder = T(sp ? sp[1] : "Pıtık");
  $("lvn").textContent = L.l;
  $("lvb").style.width = Math.round(L.p * 100) + "%";
  let ttl = "";
  TITLES.forEach((t) => {
    if (L.l >= t[0]) ttl = t[1];
  });
  $("lvt").textContent = T(ttl);
  const tg = [];
  if (s.pk.sans) tg.push(T("Şans") + " +%" + s.pk.sans * 10);
  if (s.pk.tuccar) tg.push(T("Tüccar") + " -%" + s.pk.tuccar * 5);
  if (s.boost > Date.now()) {
    const m = Math.ceil((s.boost - Date.now()) / 60000);
    tg.push("2× " + m + " " + T("dk"));
  }
  $("tags").innerHTML =
    tg.map((x) => "<span>" + x + "</span>").join("") +
    "<span>" +
    T("Toplam kazanılan") +
    ' <i class="jeton"></i> ' +
    s.t +
    "</span>";
  $("pvn").hidden = !pv;
}
function jump() {
  const a = $("av");
  a.classList.remove("jump");
  void a.offsetWidth;
  a.classList.add("jump");
}
function bar() {
  const b = $("bar");
  if (!sel) {
    b.hidden = true;
    return;
  }
  const it = C.ITEMS[sel],
    p = price(sel),
    s = S(),
    short = Math.max(0, p - s.c);
  b.hidden = false;
  $("bn").textContent = T(it.name || "Renk");
  $("bs").textContent = short ? short + " " + T("jeton eksik") : "";
  $("bav").innerHTML = YX.av(eqv(), "h");
  const bb = $("bb");
  bb.innerHTML = T("Satın al") + " <b><i class=jeton></i> " + p + "</b>";
  bb.disabled = short > 0;
  if (YX.locked && YX.locked(sel)) {
    bb.innerHTML = T("Yalnızca kurucunun izniyle");
    bb.disabled = true;
    $("bs").textContent = T("Eşsiz karakter · kimse satın alamaz");
  }
}
function card(slot, val, name, isOpt) {
  const id = slot + ":" + val,
    it = ITEM(slot, val),
    own = !val || YX.owns(id),
    on = S().eq[slot] === val,
    pvOn = pv && pv[slot] === val && !own;
  const cfg = Object.assign({}, S().eq);
  cfg[slot] = val;
  let pic;
  if (slot === "col") {
    cfg.sp = S().eq.sp;
    pic = '<div class="pic">' + YX.av(cfg, "n") + "</div>";
  } else pic = '<div class="pic">' + (val || slot !== "sp" ? YX.av(cfg, "n") : "") + "</div>";
  if (!val) {
    pic = '<div class="sw"></div>';
  }
  const b = document.createElement("button");
  b.type = "button";
  b.className = "it" + (on ? " on" : "") + (pvOn ? " pv" : "") + (own ? "" : " lock");
  b.setAttribute("aria-pressed", on);
  const rr =
    slot === "sp" && val && it.price > 0
      ? YX.rar(id) >= 5
        ? /^sp:yaxest/.test(id)
          ? ["Kurucu", "#ff5b6e"]
          : ["Efsanevi+", "#ffb02e"]
        : [YX.RN[YX.rar(id)], YX.RCOL[YX.rar(id)]]
      : null;
  b.innerHTML =
    pic +
    '<span class="nmx">' +
    (val ? T(it.name || "") : T("Yok")) +
    "</span>" +
    (rr
      ? '<span style="font-size:.68rem;font-weight:800;letter-spacing:.04em;color:' +
        renk(rr[1]) +
        '">' +
        T(rr[0]) +
        "</span>"
      : "") +
    (!val
      ? ""
      : own
        ? on
          ? '<span class="ow">' + T("Takılı") + "</span>"
          : '<span class="ow">' + T("Sahipsin") + "</span>"
        : '<span class="pr"><i class=jeton></i> ' + price(id) + "</span>");
  if (slot === "sp" && val) {
    const z = document.createElement("span");
    z.className = "zm";
    z.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>';
    z.setAttribute("role", "button");
    z.setAttribute("aria-label", "İncele");
    z.onclick = (e) => {
      e.stopPropagation();
      window.YXView && YXView.open(C.SP.findIndex((a) => a[0] === val));
    };
    b.appendChild(z);
  }
  if (slot === "col" && !own) b.querySelector(".nmx").remove();
  if (slot === "col" && own) b.querySelector(".nmx").remove();
  b.onclick = () => {
    if (own) {
      YX.equip(slot, val);
      pv = null;
      sel = null;
      jump();
    } else {
      pv = Object.assign({}, S().eq);
      pv[slot] = val;
      sel = id;
    }
    draw();
  };
  return b;
}
function sect(t) {
  const h = document.createElement("h2");
  h.textContent = T(t);
  return h;
}
function drawChar(p) {
  SLOTS.forEach(([slot, title, list]) => {
    p.appendChild(sect(title));
    const g = document.createElement("div");
    g.className = "grid";
    if (OPT[slot]) g.appendChild(card(slot, "", "", 1));
    list.forEach((a) => g.appendChild(card(slot, a[0])));
    p.appendChild(g);
  });
}
function drawPerk(p) {
  const s = S();
  C.PERK.forEach((k) => {
    const l = s.pk[k.id],
      mx = l >= k.max,
      cost = mx ? 0 : k.cost[l];
    const r = document.createElement("div");
    r.className = "row";
    r.innerHTML =
      '<div class="ic">' +
      k.ic +
      '</div><div><b class="t">' +
      T(k.n) +
      '</b><p></p><div class="pips">' +
      Array.from({ length: k.max }, (_, i) => '<i class="' + (i < l ? "f" : "") + '"></i>').join("") +
      "</div></div><span></span>";
    r.querySelector("p").textContent = k.val ? T(k.d.replace("{0}", k.val(l || 1))) : T(k.d);
    const b = document.createElement("button");
    b.className = "btn";
    b.type = "button";
    b.disabled = mx || s.c < cost;
    b.innerHTML = mx ? T("Maks") : T("Geliştir") + " <b><i class=jeton></i> " + cost + "</b>";
    b.onclick = () => {
      const r = YX.perkBuy(k.id);
      if (r.ok) {
        YX.toast("✨ " + T(k.n) + " " + (l + 1) + "/" + k.max);
        jump();
        draw();
      }
    };
    r.lastChild.replaceWith(b);
    p.appendChild(r);
  });
}
function drawTheme(p) {
  const g = document.createElement("div");
  g.className = "grid";
  g.style.gridTemplateColumns = "repeat(auto-fill,minmax(150px,1fr))";
  Object.keys(C.TH).forEach((k) => {
    const t = C.TH[k],
      id = "th:" + k,
      own = YX.owns(id),
      on = S().eq.th === k,
      pvOn = thPv === k && !own;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "th" + (on ? " on" : "") + (pvOn ? " pv" : "");
    b.style.background = "linear-gradient(150deg," + t.bg2 + "," + t.bg + ")";
    b.style.color = t.ink;
    b.innerHTML =
      '<span class="em">' +
      t.e +
      '</span><span><span class="nmx">' +
      T(t.n) +
      '</span><br><i style="background:' +
      t.yellow +
      '"></i><i style="background:' +
      t.mint +
      '"></i><i style="background:' +
      t.blue +
      '"></i></span><span class="' +
      (own ? "" : "pr") +
      '" style="color:' +
      t.yellow +
      '">' +
      (own ? (on ? T("Takılı") : T("Sahipsin")) : '<i class="jeton"></i> ' + price(id)) +
      "</span>";
    b.onclick = () => {
      if (own) {
        YX.equip("th", k);
        thPv = null;
        sel = null;
      } else {
        thPv = k;
        sel = id;
        YX.applyTheme(k);
      }
      draw();
    };
    g.appendChild(b);
  });
  p.appendChild(g);
}
function row(ic, t, d, btnHtml, dis, fn) {
  const r = document.createElement("div");
  r.className = "row";
  r.innerHTML = '<div class="ic">' + ic + '</div><div><b class="t"></b><p></p></div>';
  r.querySelector("b").textContent = T(t);
  r.querySelector("p").textContent = d;
  const b = document.createElement("button");
  b.className = "btn";
  b.type = "button";
  b.disabled = dis;
  b.innerHTML = btnHtml;
  b.onclick = fn;
  r.appendChild(b);
  return r;
}
function drawMisc(p) {
  const s = S(),
    bst = s.boost > Date.now();
  p.appendChild(
    row(
      "⚡",
      "2× Jeton",
      T("15 dakika boyunca kazandığın her jeton iki katı.") +
        (bst ? " · " + Math.ceil((s.boost - Date.now()) / 60000) + " " + T("dk") : ""),
      T("Al") + " <b><i class=jeton></i> " + YX.price(25) + "</b>",
      s.c < YX.price(25),
      () => {
        if (YX.boostBuy().ok) {
          YX.toast("⚡ 2×");
          draw();
        }
      },
    ),
  );
  const cep = s.cep,
    mx = cep >= C.CEP.length,
    cc = mx ? 0 : YX.price(C.CEP[cep]);
  p.appendChild(
    row(
      "🧪",
      "Tüp Cebi",
      T("Tüp oyununda her seviyede ücretsiz ek tüp:") + " " + cep + "/" + C.CEP.length,
      mx ? T("Maks") : T("Geliştir") + " <b><i class=jeton></i> " + cc + "</b>",
      mx || s.c < cc,
      () => {
        if (YX.cepBuy().ok) {
          YX.toast("🧪 +1");
          draw();
        }
      },
    ),
  );
  ["char", "item"].forEach((k) => {
    const C0 = YX.CHEST[k];
    const h2 = document.createElement("h2");
    h2.textContent = T(k === "char" ? "Karakter Sandıkları" : "Eşya Sandıkları");
    p.appendChild(h2);
    const note = document.createElement("p");
    note.className = "sub";
    note.style.cssText = "margin:-4px 0 8px;color:var(--mute);font-size:.88rem";
    note.textContent = T(
      k === "char"
        ? "Sahip olmadığın bir karakter çıkar. Sandık büyüdükçe nadir karakter şansı artar."
        : "Sahip olmadığın bir şapka, yüz, boyun, efekt ya da renk çıkar. Sandık büyüdükçe nadir eşya şansı artar.",
    );
    p.appendChild(note);
    C0.p.forEach((pr, t) => {
      const c = YX.price(pr);
      const r = row(
        C0.ic[t],
        YX.RN[t] + " " + C0.n,
        T("Şansı en yüksek: ") + T(YX.RN[t]),
        T("Aç") + " <b><i class=jeton></i> " + c + "</b>",
        s.c < c,
        () => {
          const q = YX.chestBuy(k, t);
          if (q.ok) {
            reveal(q.id);
          } else if (q.r === "all") YX.toast(T("Bu sandıktaki her şeye sahipsin!"));
          else YX.toast(T("Jetonun yetmiyor"));
        },
      );
      r.querySelector(".t").style.color = renk(YX.RCOL[t]);
      p.appendChild(r);
    });
  });
  const h = document.createElement("div");
  h.className = "how";
  h.innerHTML =
    "<b>" +
    T("Jeton nasıl kazanılır?") +
    "</b><ul><li>" +
    T("Oyun oynarken zamanla") +
    "</li><li>" +
    T("Oyun ya da seviye bitirince; skor yükseldikçe artar") +
    "</li><li>" +
    T("Rekor kırınca bonus") +
    "</li><li>" +
    T("Her gün girince günlük hediye, seri yaptıkça büyür") +
    "</li><li>" +
    T("Bir oyunu ilk kez açınca keşif bonusu") +
    '</li></ul><p style="margin-top:8px">' +
    T("Kaydın bu cihazda saklanır.") +
    "</p>";
  p.appendChild(h);
}

function drawBackup(p) {
  const d = document.createElement("div");
  d.className = "how";
  d.innerHTML =
    "<b>" +
    T("İlerlemeni yedekle") +
    "</b><p>" +
    T(
      "Jetonların, karakterin ve tycoon ilerlemen bu cihazda tutulur. Telefonu değiştirirsen veya tarayıcı verisini silersen kaybolmaması için yedek al.",
    ) +
    "</p>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn" id="bk1" type="button">' +
    T("Yedek kodunu kopyala") +
    '</button><button class="btn alt" id="bk2" type="button">' +
    T("Dosya olarak indir") +
    '</button><button class="btn alt" id="bk3" type="button">' +
    T("Paylaş") +
    "</button></div>" +
    "<b>" +
    T("Yedeği geri yükle") +
    '</b><textarea id="bkt" rows="4" placeholder="YX1-..." aria-label="YX1" style="width:100%;margin:8px 0;border:0;background:var(--card);color:var(--ink);padding:10px;font:inherit;font-size:.8rem"></textarea>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="bk4" type="button">' +
    T("Geri yükle") +
    '</button><label class="btn alt" style="cursor:pointer">' +
    T("Dosyadan seç") +
    '<input id="bkf" type="file" accept=".txt,.yaxest,text/plain" hidden></label></div>' +
    '<p style="color:var(--mute);font-size:.85rem;margin-top:10px">' +
    T(
      "Geri yüklerken iki cihazdaki ilerleme birleştirilir: daha yüksek jeton, rekor ve tycoon ilerlemesi korunur.",
    ) +
    "</p>";
  p.appendChild(d);
  const get = async () => {
    try {
      return await YXBackup.make();
    } catch (e) {
      YX.toast(T("Yedek oluşturulamadı"));
      return null;
    }
  };
  $("bk1").onclick = async () => {
    const c = await get();
    if (!c) return;
    try {
      await navigator.clipboard.writeText(c);
      YX.toast("✅ " + T("Yedek kodu kopyalandı"));
    } catch (e) {
      $("bkt").value = c;
      $("bkt").select();
      YX.toast(T("Kodu elle kopyala"));
    }
  };
  $("bk2").onclick = async () => {
    const c = await get();
    if (!c) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([c], { type: "text/plain" }));
    a.download = "yaxest-yedek-" + new Date().toISOString().slice(0, 10) + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    YX.toast("✅ " + T("Yedek indirildi"));
  };
  $("bk3").onclick = async () => {
    const c = await get();
    if (!c) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Yaxest yedek", text: c });
      } catch (e) {}
    } else {
      try {
        await navigator.clipboard.writeText(c);
        YX.toast("✅ " + T("Yedek kodu kopyalandı"));
      } catch (e) {}
    }
  };
  const rs = async (code) => {
    try {
      const r = await YXBackup.restore(code);
      YX.toast("✅ " + T("Geri yüklendi"));
      setTimeout(() => location.reload(), 900);
    } catch (e) {
      YX.toast(T("Geçersiz yedek kodu"));
    }
  };
  $("bk4").onclick = () => rs($("bkt").value);
  $("bkf").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => rs(r.result);
    r.readAsText(f);
  };
}
let rv = null;
function reveal(id) {
  const it = C.ITEMS[id];
  rv = it;
  const cfg = Object.assign({}, S().eq);
  if (it.slot !== "th") cfg[it.slot] = it.val;
  $("mpic").innerHTML = YX.av(cfg, "h");
  $("mnm").textContent = T(it.name || "Renk") + (it.slot === "th" ? "" : " · " + T(YX.RN[YX.rar(id)]));
  $("modal").hidden = false;
  draw();
}
$("mok").onclick = () => {
  if (rv) {
    YX.equip(rv.slot, rv.val);
    jump();
  }
  $("modal").hidden = true;
  tab = "char";
  rv = null;
  draw();
};
$("mcl").onclick = () => {
  $("modal").hidden = true;
  rv = null;
};
function draw() {
  document.title = T("Mağaza") + " | Yaxest Games";
  ["char", "perk", "th", "misc", "bk"].forEach((k) => $("t-" + k).setAttribute("aria-selected", tab === k));
  const p = $("panel");
  p.innerHTML = "";
  if (tab === "char") drawChar(p);
  else if (tab === "perk") drawPerk(p);
  else if (tab === "th") drawTheme(p);
  else if (tab === "bk") drawBackup(p);
  else drawMisc(p);
  stage();
  bar();
}
["char", "perk", "th", "misc", "bk"].forEach(
  (k) =>
    ($("t-" + k).onclick = () => {
      if (tab !== k) {
        tab = k;
        pv = null;
        sel = null;
        if (thPv) {
          thPv = null;
          YX.applyTheme(S().eq.th);
        }
        draw();
      }
    }),
);
$("bx").onclick = () => {
  pv = null;
  sel = null;
  if (thPv) {
    thPv = null;
    YX.applyTheme(S().eq.th);
  }
  draw();
};
$("bb").onclick = () => {
  if (!sel) return;
  const it = C.ITEMS[sel],
    r = YX.buy(sel);
  if (r.ok) {
    YX.equip(it.slot, it.val);
    pv = null;
    sel = null;
    thPv = null;
    YX.toast("🎉 " + T("Satın alındı!"));
    jump();
    draw();
  }
};
$("nm").oninput = (e) => YX.setName(e.target.value);
addEventListener("yx-eco", (e) => {
  if (e.detail && e.detail.k === "name") return;
  if (e.detail && e.detail.k === "sync") {
    pv = null;
    sel = null;
  }
  draw();
});
addEventListener("ylang", draw);
setInterval(() => {
  if (S().boost > Date.now()) stage();
}, 20000);
try {
  $("langslot").appendChild(YI18N.select());
} catch (e) {}
draw();

/* ---- tam ekran karakter inceleme ---- */
(function () {
  const vw = $("vw"),
    vp = $("vp");
  let idx = 0,
    vm = "n",
    ry = 0,
    drag = null,
    auto = 0;
  const MOODS = [
    ["n", "Normal"],
    ["h", "Mutlu"],
    ["s", "Üzgün"],
  ];
  function cfg() {
    const c = Object.assign({}, S().eq);
    c.sp = C.SP[idx][0];
    return c;
  }
  function paint() {
    const sp = C.SP[idx],
      id = "sp:" + sp[0],
      own = !sp[0] || YX.owns(id) || sp[2] === 0;
    vp.innerHTML = YX.av(cfg(), vm);
    $("vt").textContent = T(sp[1]);
    $("vm").innerHTML = MOODS.map(
      (m) =>
        '<button type="button" data-m="' +
        m[0] +
        '" aria-pressed="' +
        (m[0] === vm) +
        '">' +
        T(m[1]) +
        "</button>",
    ).join("");
    $("vm")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () => {
            vm = b.dataset.m;
            paint();
          }),
      );
    const it = C.ITEMS[id],
      pr = it ? price(id) : 0,
      eq = S().eq.sp === sp[0];
    $("vd").innerHTML = own ? (eq ? T("Takılı") : T("Sahipsin")) : '<i class="jeton"></i> ' + pr;
    const a = $("va");
    a.hidden = false;
    a.disabled = false;
    if (own) {
      a.textContent = eq ? T("Takılı") : T("Tak");
      a.disabled = eq;
      a.onclick = () => {
        YX.equip("sp", sp[0]);
        jump();
        draw();
        paint();
      };
    } else if (YX.locked && YX.locked(id)) {
      a.textContent = T("Yalnızca kurucunun izniyle");
      a.disabled = true;
    } else {
      a.innerHTML = T("Satın al") + ' <i class="jeton"></i> ' + pr;
      a.disabled = S().c < pr;
      a.onclick = () => {
        const r = YX.buy(id);
        if (r && r.ok) {
          YX.equip("sp", sp[0]);
          jump();
          draw();
        }
        paint();
      };
    }
    vp.style.transform = "rotateY(" + ry + "deg)";
  }
  function open(i) {
    idx = Math.max(0, i);
    vm = "n";
    ry = 0;
    vw.classList.add("on");
    paint();
    clearInterval(auto);
  }
  function close() {
    vw.classList.remove("on");
    clearInterval(auto);
    draw();
  }
  function go(d) {
    idx = (idx + d + C.SP.length) % C.SP.length;
    ry = 0;
    paint();
  }
  $("vx").onclick = close;
  $("vl").onclick = () => go(-1);
  $("vr").onclick = () => go(1);
  document.addEventListener("keydown", (e) => {
    if (!vw.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  });
  vw.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    drag = { x: e.clientX, r: ry };
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    ry = drag.r + (e.clientX - drag.x) * 0.6;
    ry = Math.max(-70, Math.min(70, ry));
    vp.style.transform = "rotateY(" + ry + "deg)";
  });
  addEventListener("pointerup", () => {
    if (!drag) return;
    drag = null;
    const t = setInterval(() => {
      ry *= 0.82;
      vp.style.transform = "rotateY(" + ry + "deg)";
      if (Math.abs(ry) < 1) {
        ry = 0;
        vp.style.transform = "";
        clearInterval(t);
      }
    }, 16);
  });
  window.YXView = { open: open, idx: () => C.SP.findIndex((a) => a[0] === eqv().sp) };
  $("av").style.cursor = "zoom-in";
  $("av").setAttribute("role", "button");
  $("av").setAttribute("aria-label", "İncele");
  $("av").addEventListener("click", () =>
    open(
      Math.max(
        0,
        C.SP.findIndex((a) => a[0] === eqv().sp),
      ),
    ),
  );
})();
