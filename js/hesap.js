/* Yaxest Games · hesap sayfası betiği */
const $ = (id) => document.getElementById(id),
  T = (s) => (window.YT ? YT(s) : s),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
let mode = "in",
  busy = false,
  keepE = "",
  keepP = "";
function av() {
  try {
    $("av").innerHTML = YX.av(YX.S().eq, "h");
  } catch (e) {}
}
function say(t, ok) {
  const m = $("msg");
  if (m) {
    m.textContent = t || "";
    m.className = "msg" + (t ? (ok ? " ok" : " err") : "");
  }
}
function fail(e) {
  say(T((e && e.msg) || "Bir sorun oluştu. Tekrar dene"));
}
function when(ts) {
  if (!ts) return T("henüz yok");
  const d = new Date(ts);
  return (
    d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) +
    " " +
    d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  );
}
function draw() {
  const A = window.YXAcct,
    v = $("view");
  document.title = T("Hesap") + " | Yaxest Games";
  av();
  if (!A || !A.conf()) {
    v.innerHTML =
      '<div class="notice">' +
      esc(
        T(
          "Hesap sistemi çok yakında açılıyor. Bu arada ilerlemeni Mağaza → Yedek bölümünden kodla yedekleyebilirsin.",
        ),
      ) +
      '</div><a class="btn alt" href="../magaza/">' +
      esc(T("Yedek al")) +
      "</a>";
    return;
  }
  const s = A.state();
  if (s) {
    v.innerHTML =
      '<section class="card"><div class="me"><span class="pill">' +
      esc(T("Giriş yapıldı")) +
      "</span><b>" +
      esc(s.email) +
      "</b></div>" +
      '<div class="fine">' +
      esc(T("Son eşitleme")) +
      ': <b id="last">' +
      esc(when(s.last)) +
      '</b></div><div class="msg" id="msg" role="status"></div>' +
      '<div class="row"><button class="btn" id="sy" type="button">' +
      esc(T("Şimdi eşitle")) +
      '</button><button class="btn alt" id="pwc" type="button">' +
      esc(T("Şifremi değiştir")) +
      '</button><button class="btn alt" id="so" type="button">' +
      esc(T("Çıkış yap")) +
      "</button></div></section>" +
      '<section class="card warn" id="sil"><b>' +
      esc(T("Hesabı sil")) +
      '</b><p class="fine">' +
      esc(T("Hesabın ve buluttaki ilerlemen kalıcı olarak silinir. Bu cihazdaki oyun verin kalır.")) +
      '</p><div class="msg" id="msg2" role="status"></div><label>' +
      esc(T("Şifren")) +
      '<input id="dpw" type="password" autocomplete="current-password"></label><button class="btn danger" id="dl" type="button">' +
      esc(T("Hesabımı sil")) +
      "</button></section>";
    // Diyar ayarlarındaki "Hesabımı sil" buraya #sil ile gelir: silme bölümüne kaydır
    if (location.hash === "#sil") setTimeout(() => $("sil").scrollIntoView({ block: "center" }), 80);
    $("sy").onclick = async () => {
      if (busy) return;
      busy = true;
      say(T("Eşitleniyor…"), true);
      try {
        const n = await A.sync();
        if (n > 0) {
          say(T("Güncellendi, sayfa yenileniyor…"), true);
          setTimeout(() => location.reload(), 900);
        } else {
          say(T("Her şey güncel"), true);
          $("last").textContent = when(A.state().last);
        }
      } catch (e) {
        fail(e);
      }
      busy = false;
    };
    /* şifre değiştirme: Firebase e-postana güvenli bir bağlantı yollar; yeni şifre Google'ın sayfasında belirlenir, bu siteye hiç gelmez */
    $("pwc").onclick = async () => {
      if (busy) return;
      busy = true;
      try {
        await A.reset(s.email);
        say(T("Şifre değiştirme bağlantısı e-postana gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et."), true);
      } catch (e) {
        fail(e);
      }
      busy = false;
    };
    $("so").onclick = () => {
      A.signOut();
      draw();
    };
    $("dl").onclick = async () => {
      const pw = $("dpw").value;
      const m = $("msg2");
      if (!pw) {
        m.className = "msg err";
        m.textContent = T("Şifreni yaz");
        return;
      }
      if (!confirm(T("Hesabın kalıcı olarak silinecek. Emin misin?"))) return;
      try {
        await A.del(pw);
        draw();
        say("", true);
      } catch (e) {
        m.className = "msg err";
        m.textContent = T((e && e.msg) || "Bir sorun oluştu. Tekrar dene");
      }
    };
    return;
  }
  v.innerHTML =
    '<section class="card"><div class="seg" role="tablist"><button role="tab" id="mi" aria-selected="' +
    (mode === "in") +
    '">' +
    esc(T("Giriş yap")) +
    '</button><button role="tab" id="mu" aria-selected="' +
    (mode === "up") +
    '">' +
    esc(T("Kayıt ol")) +
    "</button></div>" +
    '<form id="f" novalidate><div style="display:grid;gap:12px"><label>' +
    esc(T("E-posta")) +
    '<input id="em" type="email" inputmode="email" autocomplete="email" autocapitalize="none" required></label>' +
    "<label>" +
    esc(T("Şifre")) +
    '<span class="pw"><input id="pw" type="password" autocomplete="' +
    (mode === "in" ? "current-password" : "new-password") +
    '" minlength="6" required><button type="button" id="eye" aria-label="' +
    esc(T("Göster")) +
    '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12c2.600-4.600 6-7 10-7s7.400 2.400 10 7c-2.600 4.600-6 7-10 7s-7.400-2.400-10-7z"/><circle cx="12" cy="12" r="3.200"/></svg></button></span></label>' +
    (mode === "up"
      ? "<label>" +
        esc(T("Şifreni tekrar yaz")) +
        '<input id="pw2" type="password" autocomplete="new-password" minlength="6" required></label>' +
        // Kayıtta koşulların kabulü zorunlu (App Store kural 1.2: oyuncu içeriği olan uygulamalar)
        '<label class="onay"><input id="hok" type="checkbox" required> <span><a href="../kosullar.html">' +
        esc(T("Kullanım Koşulları")) +
        "</a>: " +
        esc(T("okudum, kabul ediyorum.")) +
        "</span></label>"
      : "") +
    '<div class="msg" id="msg" role="status" aria-live="polite"></div><button class="btn" id="go" type="submit">' +
    esc(mode === "in" ? T("Giriş yap") : T("Hesap oluştur")) +
    "</button>" +
    (mode === "in"
      ? '<button class="lnk" id="fg" type="button">' + esc(T("Şifremi unuttum")) + "</button>"
      : "") +
    '<p class="fine">' +
    (mode === "up"
      ? esc(T("Kişisel verilerin")) +
        ' <a href="../aydinlatma.html">' +
        esc(T("KVKK Aydınlatma Metni")) +
        "</a> " +
        esc(T("ve")) +
        ' <a href="../gizlilik.html">' +
        esc(T("Gizlilik")) +
        "</a> " +
        esc(T("sayfasında anlatıldığı gibi işlenir. Mevcut ilerlemen hesabına taşınır."))
      : esc(T("Giriş yapınca bu cihazdaki ve hesabındaki ilerleme birleştirilir."))) +
    "</p></div></form></section>";
  const keep = () => {
    keepE = $("em").value;
    keepP = $("pw").value;
  };
  $("mi").onclick = () => {
    keep();
    mode = "in";
    draw();
  };
  $("mu").onclick = () => {
    keep();
    mode = "up";
    draw();
  };
  if (keepE) $("em").value = keepE;
  if (keepP) $("pw").value = keepP;
  $("eye").onclick = () => {
    const p = $("pw");
    p.type = p.type === "password" ? "text" : "password";
  };
  if ($("fg"))
    $("fg").onclick = async () => {
      const e = $("em").value.trim();
      if (!e) {
        say(T("Geçerli bir e-posta yaz"));
        return;
      }
      try {
        await A.reset(e);
        say(T("Şifre yenileme bağlantısı e-postana gönderildi"), true);
      } catch (x) {
        fail(x);
      }
    };
  $("f").onsubmit = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    const e = $("em").value.trim(),
      p = $("pw").value;
    if (!/^\S+@\S+\.\S+$/.test(e)) {
      say(T("Geçerli bir e-posta yaz"));
      return;
    }
    if (p.length < 6) {
      say(T("Şifre en az 6 karakter olmalı"));
      return;
    }
    if (mode === "up" && !$("hok").checked) {
      say(T("Hesap açmak için Kullanım Koşulları'nı kabul etmelisin."));
      return;
    }
    if (mode === "up" && $("pw2").value !== p) {
      say(T("Şifreler aynı değil"));
      return;
    }
    busy = true;
    $("go").disabled = true;
    say(T("Bekle…"), true);
    try {
      let n = 0;
      if (mode === "up") await A.signUp(e, p);
      else n = await A.signIn(e, p);
      say(T("Giriş yapıldı"), true);
      if (n > 0) setTimeout(() => location.reload(), 800);
      else setTimeout(draw, 500);
    } catch (x) {
      fail(x);
      $("go").disabled = false;
    }
    busy = false;
  };
}
addEventListener("ylang", draw);
try {
  $("langslot").appendChild(YI18N.select());
} catch (e) {}
draw();
