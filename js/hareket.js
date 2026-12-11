/* Yaxest Games · iç sayfaların giriş hareketleri (Oyunlar, Mağaza, Hesap, Pass, Rehber). GSAP kullanır;
   kütüphane yoksa ya da ziyaretçi hareketi azalttıysa sayfa olduğu gibi görünür. */
(function () {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });
  // Büyük başlık verev maskeyle açılır
  const h = document.querySelector("main h1, .top h1, .top b");
  if (h) gsap.fromTo(h, { x: -50, clipPath: "polygon(-5% -20%, -5% -20%, -25% 120%, -25% 120%)" }, { x: 0, clipPath: "polygon(-5% -20%, 140% -20%, 120% 120%, -25% 120%)", duration: 1.1, clearProps: "all" });
  for (const s of [".oy-suz", ".oy-kat", ".stage", ".tabs", "main > .hero", "main > .card", ".rel > li"])
    ScrollTrigger.batch(s, { start: "top 98%", once: true, onEnter: (l) => gsap.from(l, { x: 40, opacity: 0, stagger: 0.03, clearProps: "transform,opacity" }) });
})();
