/* Yaxest Games · ana sayfa hareketleri.
   Vitrin: kareler verev keserek değişir. Diyar sahnesi: iki verev panel kaydırdıkça açılır.
   GSAP + ScrollTrigger + Lenis kullanır; biri yüklenmezse ya da ziyaretçi hareketi azalttıysa sayfa yine tam çalışır. */
const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const { gsap, ScrollTrigger, Lenis } = window;
const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches || !gsap;
const dokunmatik = matchMedia("(hover: none)").matches;
const T = (x) => (window.YT ? window.YT(x) : x);
if (gsap) {
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out", duration: 1 });
}

/* ---------- Yumuşak kaydırma (yalnızca fare) ---------- */
let lenis = null;
if (!sakin && Lenis && !dokunmatik) {
  lenis = new Lenis({ lerp: 0.14, anchors: { offset: -70 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- Üst menü ---------- */
const ust = $("#ust");
let sonY = 0;
function ustDurum() {
  const y = scrollY;
  ust.classList.toggle("dolu", y > 40);
  ust.classList.toggle("gizli", y > innerHeight * 0.8 && y > sonY + 2 && !document.body.classList.contains("menu-acik"));
  sonY = y;
}
addEventListener("scroll", ustDurum, { passive: true });
ustDurum();

const perde = $("#perde"), mnac = $("#mnac");
function menu(ac) {
  document.body.classList.toggle("menu-acik", ac);
  perde.inert = !ac;
  mnac.setAttribute("aria-expanded", ac);
  if (lenis) ac ? lenis.stop() : lenis.start();
}
mnac.onclick = () => menu(!document.body.classList.contains("menu-acik"));
perde.addEventListener("click", (e) => e.target.closest("a") && menu(false));
addEventListener("keydown", (e) => e.key === "Escape" && menu(false));
matchMedia("(min-width: 901px)").addEventListener("change", () => menu(false));
$("#araac").addEventListener("click", (e) => {
  e.preventDefault();
  const q = $("#q"), bitti = () => q.focus({ preventScroll: true });
  if (lenis) lenis.scrollTo(q, { offset: -110, onComplete: bitti });
  else { q.scrollIntoView({ block: "center" }); bitti(); }
});

/* ---------- Vitrin ---------- */
const SURE = 8000;
const slaytlar = $$(".vt"), kareler = $$(".vg");
const nok = $("#vtnok"), durB = $("#vtdur"), vitrin = $("#vitrin"), kesik = $("#vtkes");
const veriAz = navigator.connection && navigator.connection.saveData;
const videoOlur = !sakin && !veriAz && innerWidth > 900;
let su = 0, durdu = sakin, gorunur = true, gecis = null, sonTik = 0, gecen = 0;
nok.innerHTML = slaytlar
  .map((s, i) => `<button type="button" data-i="${i}" aria-current="${i === 0}"><img src="${$("img", kareler[i]).getAttribute("src")}" alt="" loading="lazy"><i><em></em></i><span>${i === 0 ? "Yaxest Diyarı" : $("h2", s).textContent}</span></button>`)
  .join("");
const cubuk = $$("em", nok);

/* Görüntü: yalnızca sırası gelen karede ve geniş ekranda yüklenir */
function oynat(i) {
  kareler.forEach((k, n) => {
    const v = $("video", k);
    if (!v) return;
    if (n !== i || !gorunur || durdu) return v.pause();
    if (!videoOlur) return;
    if (!v.src) {
      v.src = v.dataset.src;
      v.addEventListener("playing", () => v.classList.add("hazir"), { once: true });
    }
    v.play().catch(() => {});
  });
}
/* Verev kesim: t = kesim çizgisinin üst ucu (%), alt ucu 40 puan solda */
const EGIM = 40, SERIT = 14;
function kes(el, t) {
  el.style.clipPath = `polygon(${t}% 0, 150% 0, 150% 100%, ${t - EGIM}% 100%)`;
  kesik.style.clipPath = `polygon(${t - SERIT}% 0, ${t + 0.2}% 0, ${t - EGIM + 0.2}% 100%, ${t - EGIM - SERIT}% 100%)`;
}
function yaziGir(s) {
  if (sakin) return null;
  const h = $("h1,h2", s);
  return gsap.timeline()
    .fromTo(h, { clipPath: "polygon(-10% -20%, -10% -20%, -30% 120%, -30% 120%)", x: -40 }, { clipPath: "polygon(-10% -20%, 140% -20%, 120% 120%, -30% 120%)", x: 0, duration: 1, clearProps: "all" }, 0)
    .from($$(":scope > :not(h1):not(h2)", s), { x: -30, opacity: 0, stagger: 0.08, duration: 0.8, clearProps: "all" }, 0.2);
}
function git(i) {
  if (i === su) return;
  if (gecis) gecis.progress(1);
  const eski = slaytlar[su], yeni = slaytlar[i], ek = kareler[su], yk = kareler[i];
  cubuk[su].style.transform = "";
  su = i;
  gecen = 0;
  $$("button", nok).forEach((b, k) => b.setAttribute("aria-current", k === i));
  $("img", yk).loading = "eager";
  const yazi = () => {
    eski.classList.remove("acik");
    eski.inert = true;
    yeni.classList.add("acik");
    yeni.inert = false;
    if (!sakin) gsap.set(eski, { clearProps: "all" });
    yaziGir(yeni);
  };
  oynat(i);
  if (sakin) {
    ek.classList.remove("acik");
    yk.classList.add("acik");
    yazi();
    return;
  }
  yk.classList.add("acik", "ust-kare");
  const d = { t: 142 };
  kes(yk, d.t);
  gecis = gsap.timeline({
    onComplete() {
      ek.classList.remove("acik");
      yk.classList.remove("ust-kare");
      yk.style.clipPath = kesik.style.clipPath = "";
      gecis = null;
    },
  })
    .to(d, { t: -2, duration: 1.05, ease: "power3.inOut", onUpdate: () => kes(yk, d.t) }, 0)
    .to(eski, { opacity: 0, x: -50, duration: 0.4, ease: "power2.in" }, 0.05)
    .add(yazi, 0.62);
}
nok.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) git(+b.dataset.i);
});
function durBas(d) {
  durdu = d;
  durB.setAttribute("aria-pressed", d);
  durB.setAttribute("aria-label", T(d ? "Oynat" : "Duraklat"));
  oynat(su);
}
durB.onclick = () => durBas(!durdu);
durBas(durdu);
function saat(t) {
  const fark = Math.min(100, t - (sonTik || t));
  sonTik = t;
  if (!durdu && gorunur && !document.hidden) {
    gecen += fark;
    cubuk[su].style.transform = `scaleX(${Math.min(1, gecen / SURE)})`;
    if (gecen >= SURE) git((su + 1) % slaytlar.length);
  }
  requestAnimationFrame(saat);
}
requestAnimationFrame(saat);
// Parmakla kaydırma
let bx = null, by = 0;
vitrin.addEventListener("touchstart", (e) => { bx = e.touches[0].clientX; by = e.touches[0].clientY; }, { passive: true });
vitrin.addEventListener("touchend", (e) => {
  if (bx == null) return;
  const dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by;
  bx = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) git((su + (dx < 0 ? 1 : slaytlar.length - 1)) % slaytlar.length);
}, { passive: true });
new IntersectionObserver(([g]) => {
  gorunur = g.isIntersecting;
  oynat(su);
}, { threshold: 0.05 }).observe(vitrin);
addEventListener("ylang", () => $$("button", nok).forEach((b, i) => i && ($("span", b).textContent = $("h2", slaytlar[i]).textContent)));
yaziGir(slaytlar[0]);

/* ---------- Kaydırma sahneleri ---------- */
if (!sakin && ScrollTrigger) {
  gsap.to(".vt-gok", { yPercent: 14, ease: "none", scrollTrigger: { trigger: vitrin, start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".vt-yazi", { xPercent: -6, opacity: 0, ease: "none", scrollTrigger: { trigger: vitrin, start: "35% top", end: "90% top", scrub: true } });

  // Diyar: iki verev panel kesim boyunca ayrılır, arkadan kasaba çıkar
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".dy", start: "top top", end: "bottom bottom", scrub: 0.4 } })
    .to(".dy-p:first-child", { xPercent: -62, yPercent: -62, duration: 1, ease: "power1.in" }, 0.08)
    .to(".dy-p:last-child", { xPercent: 62, yPercent: 62, duration: 1, ease: "power1.in" }, 0.08)
    .fromTo(".dy-g img", { scale: 1.3 }, { scale: 1, duration: 1.3 }, 0)
    .fromTo(".dy-a", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.3 }, 0.95)
    .to({}, { duration: 0.2 });

  // Başlıklar verev maskeyle açılır
  $$(".sec h2, .oy-bas h2, .about h2, .raf-b h2").forEach((h) => {
    gsap.from(h, { x: -60, clipPath: "polygon(-5% -10%, -5% -10%, -25% 120%, -25% 120%)", duration: 1.1, clearProps: "all", scrollTrigger: { trigger: h, start: "top 94%", once: true } });
  });
  for (const s of [".hb-k", ".pk", ".pj"])
    ScrollTrigger.batch(s, { start: "top 96%", once: true, onEnter: (l) => gsap.from(l, { x: 70, opacity: 0, stagger: 0.08, duration: 0.9, clearProps: "transform,opacity" }) });
  gsap.from(".son-y", { xPercent: -30, ease: "none", scrollTrigger: { trigger: ".son", start: "top bottom", end: "bottom bottom", scrub: true } });

  addEventListener("yx-grid", () => {
    const k = $$("#grid > li");
    if (k.length) gsap.fromTo(k.slice(0, 18), { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.02, clearProps: "all", overwrite: true });
    ScrollTrigger.refresh();
  });
  addEventListener("load", () => ScrollTrigger.refresh());
}

/* ---------- Yatay ray (dar ekran) ---------- */
const ray = $("#ray"), dls = $("#dls"), dli = $("#dli");
const adim = (y) => ray.scrollBy({ left: y * ray.firstElementChild.offsetWidth, behavior: sakin ? "auto" : "smooth" });
dls.onclick = () => adim(-1);
dli.onclick = () => adim(1);
const rayUc = () => {
  dls.disabled = ray.scrollLeft < 8;
  dli.disabled = ray.scrollLeft > ray.scrollWidth - ray.clientWidth - 8;
};
ray.addEventListener("scroll", rayUc, { passive: true });
addEventListener("resize", rayUc);
rayUc();
