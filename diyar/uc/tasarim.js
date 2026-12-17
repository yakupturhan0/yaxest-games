/* Yaxest Diyarı · 3B tasarım kütüphanesi (oyun ve önizleme çizicisi ortak kullanır)
   Sınıf zırh setleri ve renk paketleri, mağaza karakterlerinin 3B kostüm paketleri, kostüm eşyaları (şapka, sırt, yüz, boyun),
   yüz ayrıntıları (kaş, ağız, yüz izi) ve özel yoldaş (pet) modelleri.
   Parçalar "gövde uzayında" tanımlanır: 2.0 bedenlerin bağlama (T) pozu, karakter +z'ye bakar, sağ taraf -x, ayak y=0, saç tepesi ~2.1.
   tak() her parçayı ilgili kemiğe yerel dönüşümle bağlar ve kemik başına tek çizime birleştirir: animasyonla birlikte oynar, beden mesh'i değişmez.
   Bağımlılık yok: tasarimKur(THREE) ile kurulur. */
export function tasarimKur(T) {
  const A = Math.PI, C = new T.Color();
  /* ---------------- geometri yardımcıları ---------------- */
  const G = {
    kubbe: (r, a = .5, n = 20) => new T.SphereGeometry(r, n, Math.max(6, n / 2 | 0), 0, A * 2, 0, A * a),
    top: (r, n = 14) => new T.SphereGeometry(r, n, Math.max(5, Math.round(n * .7))),
    koni: (r, h, n = 8) => new T.ConeGeometry(r, h, n),
    sil: (rt, rb, h, n = 18, acik = false, t0 = 0, tl = A * 2) => new T.CylinderGeometry(rt, rb, h, n, 1, acik, t0, tl),
    halka: (R, r, arc = A * 2, n = 28, rs = 6) => new T.TorusGeometry(R, r, rs, n, arc),
    kutu: (x, y, z) => new T.BoxGeometry(x, y, z),
    kapsul: (r, l, n = 8) => new T.CapsuleGeometry(r, l, 4, n),
    kristal: (r, d = 0) => new T.OctahedronGeometry(r, d),
    lathe: (pts, n = 24, t0 = 0, tl = A * 2) => new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), n, t0, tl),
    /* düz şekilden pahlı levha: pts = [[x,y],...], kalınlık z yönünde */
    levha: (pts, d = .04, pah = .015) => { const s = new T.Shape(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; },
    yildiz: (n, R, r, d = .03, pah = .01) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * A * 2 + A / 2, k = i % 2 ? r : R; p.push([Math.cos(a) * k, Math.sin(a) * k]); } return G.levha(p, d, pah); },
    yaprak: (L, W, d = .025, pah = .008) => { const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16; p.push([Math.sin(t * A) * W * (1 - t * .25), t * L]); } for (let i = 15; i > 0; i--) { const t = i / 16; p.push([-Math.sin(t * A) * W * (1 - t * .25), t * L]); } return G.levha(p, d, pah); },
    /* yarım disk (siper, yelpaze) */
    yarim: (R, d = .03, a0 = 0, a1 = A) => { const p = [[0, 0]]; for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16; p.push([Math.cos(a) * R, Math.sin(a) * R]); } return G.levha(p, d, .008); },
    hilal: (R, d = .03) => { const p = []; for (let i = 0; i <= 20; i++) { const a = -A * .8 + i / 20 * A * 1.6; p.push([Math.cos(a) * R, Math.sin(a) * R]); } for (let i = 20; i >= 0; i--) { const a = -A * .62 + i / 20 * A * 1.24; p.push([Math.cos(a) * R * .72 + R * .38, Math.sin(a) * R * .8]); } return G.levha(p, d, .008); },
    alev: (r, h, n = 16) => G.lathe([[0, 0], [r * .7, r * .15], [r, r * .6], [r * .85, r * 1.2], [r * .45, h * .7], [0, h]], n),
    /* eğri boyunca incelen boru: boynuz, kuyruk, anten. pts = [[x,y,z],...] (yerel), r0 → r1 */
    boru: (pts, r0, r1, n = 8, seg = 14) => {
      const cv = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))), fr = cv.computeFrenetFrames(seg, false), P = [], I = [];
      for (let i = 0; i <= seg; i++) { const t = i / seg, c = cv.getPointAt(t), r = r0 + (r1 - r0) * t, N = fr.normals[i], B = fr.binormals[i];
        for (let j = 0; j < n; j++) { const a = j / n * A * 2, ca = Math.cos(a), sa = Math.sin(a); P.push(c.x + r * (ca * N.x + sa * B.x), c.y + r * (ca * N.y + sa * B.y), c.z + r * (ca * N.z + sa * B.z)); } }
      const uc = cv.getPointAt(1); P.push(uc.x, uc.y, uc.z); const son = (seg + 1) * n;
      for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; I.push(a, c, b, b, c, d); }
      for (let j = 0; j < n; j++) I.push(seg * n + j, son, seg * n + (j + 1) % n);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; },
  };
  /* ---------------- dikey gradyanlı köşe rengi (KayKit dokuları gibi üst açık, alt koyu) ---------------- */
  function boya(g, hex, lo = .7, hi = 1.12) {
    g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position, h = Math.max(1e-4, b.max.y - b.min.y), c = new Float32Array(P.count * 3); C.set(hex);
    for (let i = 0; i < P.count; i++) { const t = (P.getY(i) - b.min.y) / h, k = lo + (hi - lo) * t; c[i * 3] = C.r * k; c[i * 3 + 1] = C.g * k; c[i * 3 + 2] = C.b * k; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
  }
  const ayna = q => Object.assign({}, q, { k: (q.k || 'head').replace(/r$/, '§').replace(/l$/, 'r').replace(/§$/, 'l'), p: [-q.p[0], q.p[1], q.p[2]], r: q.r ? [q.r[0], -q.r[1], -q.r[2]] : null, ayna: !q.ayna });
  const cift = (...qs) => qs.flatMap(q => [q, ayna(q)]);
  const halkaDiz = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * A * 2));

  /* ---------------- malzemeler ve bağlama ---------------- */
  const MAL = {};
  const mal = t => MAL[t] || (MAL[t] = t === 'p' ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) : new T.MeshLambertMaterial({ vertexColors: true, side: t === 'i' ? T.DoubleSide : T.FrontSide }));
  const _M = new T.Matrix4(), _Q = new T.Quaternion(), _E = new T.Euler(), _V = new T.Vector3(), _S = new T.Vector3();
  /* parça → kemik yereli geometri (bağlama pozunda) */
  function parcaGeo(q, bIc) {
    let g = q.g.clone(); if (g.index) g = g.toNonIndexed(); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); g.clearGroups(); if (!g.attributes.normal) g.computeVertexNormals();
    if (q.parla) { boya(g, q.c, q.lo ?? 1, q.hi ?? 1); const c = g.attributes.color.array, k = q.parla === 2 ? 1 : 1.25; for (let i = 0; i < c.length; i++) c[i] = Math.min(1.6, c[i] * k); }
    else boya(g, q.c, q.lo ?? .7, q.hi ?? 1.12);
    if (q.ayna) { g.scale(-1, 1, 1); const ats = Object.values(g.attributes), n = g.attributes.position.count; for (let i = 0; i < n; i += 3) for (const at of ats) { const s = at.itemSize; for (let j = 0; j < s; j++) { const t = at.array[(i + 1) * s + j]; at.array[(i + 1) * s + j] = at.array[(i + 2) * s + j]; at.array[(i + 2) * s + j] = t; } } }
    const r = q.r || [0, 0, 0]; _E.set(r[0], r[1], r[2]); _Q.setFromEuler(_E); _M.compose(_V.set(q.p[0], q.p[1], q.p[2]), _Q, _S.set(...(q.s || [1, 1, 1])));
    if (q.bk) { /* yüze oturan parça: gövde uzayında yüzün yatay eğrisine bük (z -= bk·x²) */ g.applyMatrix4(_M); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, P.getZ(i) - q.bk * x * x); } if (bIc) g.applyMatrix4(bIc); return g; }
    g.applyMatrix4(bIc ? new T.Matrix4().copy(bIc).multiply(_M) : _M); return g;
  }
  /* parçaları kemiklere bağla; kemik ve malzeme başına tek mesh. Dönen dizi: eklenen mesh'ler (sil() için) */
  function tak(ic, parcalar) {
    ic.updateMatrixWorld(true); const icInv = new T.Matrix4().copy(ic.matrixWorld).invert(), B = {}; ic.traverse(b => { if (b.isBone) B[b.name] = b; });
    const grup = new Map(), out = [];
    for (const q of parcalar) { if (!q) continue; const b = B[q.k || 'head']; if (!b) continue; const t = q.parla ? 'p' : q.iki ? 'i' : 'v', anah = b.name + '|' + t; if (!grup.has(anah)) { const bIc = new T.Matrix4().multiplyMatrices(icInv, b.matrixWorld).invert(); grup.set(anah, { b, t, inv: bIc, l: [] }); } const gr = grup.get(anah); gr.l.push(parcaGeo(q, gr.inv)); }
    for (const gr of grup.values()) { const g = gr.l.length > 1 ? T.mergeGeometries(gr.l) : gr.l[0]; gr.l.forEach(x => x !== g && x.dispose()); if (!g) continue; g.computeBoundingSphere(); const m = new T.Mesh(g, mal(gr.t)); m.castShadow = gr.t !== 'p'; m.name = 'tasarim'; m.frustumCulled = false; gr.b.add(m); out.push(m); }
    return out;
  }
  /* serbest grup (pet, önizleme): parçalar doğrudan grubun yerelinde */
  function grupYap(parcalar) {
    const grp = new T.Group(), by = { v: [], p: [], i: [] }; for (const q of parcalar) if (q) by[q.parla ? 'p' : q.iki ? 'i' : 'v'].push(parcaGeo(q, null));
    for (const t of ['v', 'i', 'p']) { if (!by[t].length) continue; const g = T.mergeGeometries(by[t]); by[t].forEach(x => x !== g && x.dispose()); g.computeBoundingSphere(); const m = new T.Mesh(g, mal(t)); m.castShadow = t !== 'p'; grp.add(m); }
    return grp;
  }

  /* =====================================================================
     SINIF ZIRH SETLERİ  (renk rolleri palet R'den gelir)
     ===================================================================== */
  const SET = {};
  /* SAVAŞÇI · Kor Kırıcı: asimetrik, saldırgan; sağ omuzda katmanlı dikenli apolet, kürk yaka, kor taşı */
  SET.korKirici = R => [
    { k: 'upperarmr', g: G.kubbe(.24, .55), c: R.demir, p: [-.37, 1.27, 0], r: [0, 0, .35], s: [1.05, .7, 1.15] },
    { k: 'upperarmr', g: G.kubbe(.2, .5), c: R.demir2, p: [-.48, 1.18, 0], r: [0, 0, .8], s: [1, .65, 1.1] },
    { k: 'upperarmr', g: G.kubbe(.17, .5), c: R.demir, p: [-.55, 1.09, 0], r: [0, 0, 1.15], s: [1, .65, 1.06] },
    { k: 'upperarmr', g: G.halka(.24, .022, A * 2, 30), c: R.tunc, p: [-.37, 1.27, 0], r: [A / 2, 0, .35], s: [1.05, 1.15, 1] },
    { k: 'upperarmr', g: G.koni(.055, .26, 6), c: R.kemik, p: [-.33, 1.45, .09], r: [.3, 0, .3] },
    { k: 'upperarmr', g: G.koni(.07, .36, 6), c: R.kemik, p: [-.41, 1.47, -.02], r: [0, 0, .5] },
    { k: 'upperarmr', g: G.koni(.05, .24, 6), c: R.kemik, p: [-.49, 1.39, -.12], r: [-.3, 0, .75] },
    { k: 'upperarml', g: G.kubbe(.21, .5), c: R.demir2, p: [.37, 1.26, 0], r: [0, 0, -.4], s: [1, .65, 1.08] },
    { k: 'upperarml', g: G.halka(.208, .018, A * 2, 26), c: R.tunc, p: [.37, 1.26, 0], r: [A / 2, 0, -.4], s: [1, 1.08, 1] },
    ...Array.from({ length: 13 }, (_, i) => { const a = A * .38 + i / 12 * A * 1.24; return { k: 'chest', g: G.top(.12, 8), c: i % 2 ? R.kurk : R.kurk2, p: [Math.sin(a) * .37, 1.35, Math.cos(a) * .3 - .04], s: [1.15, .85, 1.1], lo: .6, hi: 1.05 }; }),
    { k: 'chest', g: G.levha([[0, .13], [.1, 0], [0, -.13], [-.1, 0]], .03, .01), c: R.tunc, p: [0, 1.17, .335] },
    { k: 'chest', g: G.kristal(.07), c: R.kor, p: [0, 1.17, .365], s: [.85, 1.2, .45], parla: 1 },
    { k: 'hips', g: G.sil(.355, .345, .09, 26, true), c: R.deri, p: [0, .6, 0], lo: .8, hi: 1, iki: 1 },
    { k: 'hips', g: G.sil(.1, .1, .035, 18), c: R.tunc, p: [0, .6, .345], r: [A / 2, 0, 0] },
    { k: 'hips', g: G.kristal(.05), c: R.kor, p: [0, .6, .37], s: [1, 1, .5], parla: 1 },
    ...cift({ k: 'upperlegr', g: G.levha([[-.09, 0], [.09, 0], [.11, -.2], [0, -.26], [-.11, -.2]], .03, .01), c: R.demir2, p: [-.19, .55, .16], r: [-.18, .25, 0] }),
    ...cift({ k: 'lowerlegr', g: G.kubbe(.085, .5, 14), c: R.demir, p: [-.17, .33, .11], r: [A / 2 - .2, 0, 0], s: [1, .7, 1] },
      { k: 'lowerlegr', g: G.koni(.03, .1, 6), c: R.kemik, p: [-.17, .35, .19], r: [A / 2 - .1, 0, 0] }),
    ...cift({ k: 'lowerarmr', g: G.sil(.155, .135, .16, 16, true), c: R.demir2, p: [-.68, 1.18, 0], r: [0, 0, A / 2], iki: 1 },
      { k: 'lowerarmr', g: G.halka(.152, .018, A * 2, 20), c: R.tunc, p: [-.61, 1.18, 0], r: [0, A / 2, 0] }),
  ];
  /* TANK · Kale Burcu: geniş, simetrik, kat kat; boyunluk, kalkan arması, ağır baldırlık */
  SET.kaleBurcu = R => [
    ...cift(
      { k: 'upperarmr', g: G.kubbe(.235, .55), c: R.celik, p: [-.38, 1.27, 0], r: [0, 0, .4], s: [1.08, .72, 1.14] },
      { k: 'upperarmr', g: G.halka(.235, .024, A * 2, 30), c: R.altin, p: [-.38, 1.27, 0], r: [A / 2, 0, .4], s: [1.08, 1.14, 1] },
      { k: 'upperarmr', g: G.kubbe(.2, .5), c: R.celik2, p: [-.5, 1.16, 0], r: [0, 0, .9], s: [1, .65, 1.1] },
      { k: 'upperarmr', g: G.halka(.2, .02, A * 2, 28), c: R.altin, p: [-.5, 1.16, 0], r: [A / 2, 0, .9], s: [1, 1.1, 1] },
      { k: 'upperarmr', g: G.kristal(.05), c: R.isik, p: [-.36, 1.47, 0], s: [1, 1.3, .6], r: [0, 0, .4], parla: 1 },
      { k: 'upperarmr', g: G.top(.03, 8), c: R.altin, p: [-.55, 1.27, .12] },
      { k: 'upperarmr', g: G.top(.03, 8), c: R.altin, p: [-.55, 1.27, -.12] }),
    { k: 'chest', g: G.lathe([[.3, 0], [.33, .08], [.37, .2], [.4, .28], [.37, .29]], 26, A * .55, A * .9), c: R.celik, p: [0, 1.3, -.02], lo: .75, hi: 1.15, iki: 1 },
    { k: 'chest', g: G.levha([[-.2, .1], [.2, .1], [.2, -.05], [0, -.2], [-.2, -.05]], .035, .012), c: R.celik2, p: [0, 1.17, .33] },
    { k: 'chest', g: G.levha([[0, .09], [.07, 0], [0, -.09], [-.07, 0]], .02, .008), c: R.altin, p: [0, 1.16, .365] },
    { k: 'chest', g: G.kristal(.04), c: R.isik, p: [0, 1.16, .385], s: [1, 1.3, .5], parla: 1 },
    { k: 'hips', g: G.sil(.36, .35, .08, 26, true), c: R.deri, p: [0, .61, 0], iki: 1 },
    { k: 'hips', g: G.kutu(.16, .1, .04), c: R.altin, p: [0, .61, .355] },
    ...cift({ k: 'upperlegr', g: G.levha([[-.1, 0], [.1, 0], [.1, -.22], [-.1, -.22]], .035, .012), c: R.celik, p: [-.2, .56, .15], r: [-.15, .3, 0] },
      { k: 'upperlegr', g: G.levha([[-.1, 0], [.1, 0], [.1, -.2], [-.1, -.2]], .03, .01), c: R.celik2, p: [-.3, .55, 0], r: [0, A / 2, .12] }),
    ...cift({ k: 'lowerlegr', g: G.kubbe(.095, .5, 14), c: R.celik, p: [-.17, .33, .11], r: [A / 2 - .15, 0, 0], s: [1.05, .75, 1] },
      { k: 'lowerlegr', g: G.sil(.13, .14, .17, 16, true, -A * .55, A * 1.1), c: R.celik2, p: [-.17, .21, .005], iki: 1 },
      { k: 'lowerlegr', g: G.halka(.135, .016, A * 1.1, 18), c: R.altin, p: [-.17, .14, .005], r: [A / 2, 0, A * .45 + A / 2] }),
    ...cift({ k: 'lowerarmr', g: G.sil(.16, .145, .18, 16, true), c: R.celik2, p: [-.68, 1.18, 0], r: [0, 0, A / 2], iki: 1 },
      { k: 'lowerarmr', g: G.halka(.158, .02, A * 2, 20), c: R.altin, p: [-.6, 1.18, 0], r: [0, A / 2, 0] },
      { k: 'lowerarmr', g: G.halka(.148, .02, A * 2, 20), c: R.altin, p: [-.77, 1.18, 0], r: [0, A / 2, 0] }),
  ];
  /* BÜYÜCÜ · Yıldız Dokuması: yüksek sivri arka yaka, yıldız uçlu omuzluk, süzülen kristaller */
  SET.yildizDokumasi = R => [
    { k: 'chest', g: G.sil(.46, .32, .46, 24, true, A * .6, A * .8), c: R.kumas, p: [0, 1.55, -.06], lo: .55, hi: 1.1, iki: 1 },
    { k: 'chest', g: G.sil(.445, .31, .46, 24, true, A * .6, A * .8), c: R.ic, p: [0, 1.55, -.06], s: [.97, 1, .97], iki: 1 },
    ...[-1, 0, 1].map(i => ({ k: 'chest', g: G.koni(.05, .22, 4), c: R.kumas, p: [Math.sin(i * .62) * .44, 1.86 - Math.abs(i) * .06, -.06 - Math.cos(i * .62) * .42], r: [-.3 * Math.cos(i * .62), 0, -i * .4] })),
    ...cift(
      { k: 'upperarmr', g: G.kubbe(.21, .45), c: R.kumas, p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.05, .6, 1.1] },
      { k: 'upperarmr', g: G.koni(.08, .34, 4), c: R.kumas, p: [-.56, 1.3, 0], r: [0, A / 4, 1.2], s: [1, 1, .45] },
      { k: 'upperarmr', g: G.halka(.2, .016, A * 2, 26), c: R.altin, p: [-.36, 1.26, 0], r: [A / 2, 0, .4], s: [1.05, 1.1, 1] },
      { k: 'upperarmr', g: G.kristal(.035), c: R.isik2, p: [-.68, 1.36, 0], parla: 1 }),
    { k: 'chest', g: G.kristal(.07), c: R.isik, p: [-.5, 1.62, -.25], s: [.7, 1.4, .7], parla: 1 },
    { k: 'chest', g: G.kristal(.055), c: R.isik2, p: [.52, 1.55, -.22], s: [.7, 1.4, .7], parla: 1 },
    { k: 'chest', g: G.kristal(.045), c: R.isik, p: [.05, 1.95, -.38], s: [.7, 1.4, .7], parla: 1 },
    { k: 'chest', g: G.halka(.095, .02, A * 2, 24), c: R.altin, p: [0, 1.18, .33] },
    { k: 'chest', g: G.yildiz(8, .085, .035, .02, .006), c: R.isik2, p: [0, 1.18, .345], parla: 1 },
    { k: 'hips', g: G.halka(.36, .04, A * 2, 30), c: R.ic, p: [0, .62, 0], r: [A / 2, 0, 0], s: [1, .95, 1] },
    { k: 'hips', g: G.levha([[-.12, 0], [.12, 0], [.1, -.42], [0, -.5], [-.1, -.42]], .02, .008), c: R.kumas, p: [0, .6, .37], r: [.06, 0, 0] },
    { k: 'hips', g: G.yildiz(4, .05, .02, .012, .004), c: R.altin, p: [0, .48, .39] },
    ...cift({ k: 'lowerarmr', g: G.sil(.17, .12, .14, 18, true), c: R.kumas, p: [-.74, 1.18, 0], r: [0, 0, A / 2], iki: 1 },
      { k: 'lowerarmr', g: G.halka(.17, .014, A * 2, 22), c: R.altin, p: [-.81, 1.18, 0], r: [0, A / 2, 0] }),
  ];
  /* ŞİFACI · Şafak Yemini: başın arkasında güneş halesi, yaprak omuzluk, yumuşak yaka, şifa madalyonu */
  SET.safakYemini = R => [
    { k: 'head', g: G.yildiz(14, .5, .4, .015, .006), c: R.hale, p: [0, 1.8, -.5], parla: 1 },
    { k: 'head', g: G.sil(.39, .39, .03, 40), c: R.hale2, p: [0, 1.8, -.49], r: [A / 2, 0, 0], parla: 1 },
    { k: 'chest', g: G.halka(.34, .08, A * 1.2, 30), c: R.kumas, p: [0, 1.35, -.02], r: [A / 2, 0, A * .4 - A], s: [1.05, 1, 1] },
    ...Array.from({ length: 10 }, (_, i) => { const a = A * .42 + i / 9 * A * 1.16; return { k: 'chest', g: G.yaprak(.17, .055), c: i % 2 ? R.yesil : R.yesil2, p: [Math.sin(a) * .37, 1.37, Math.cos(a) * .32 - .03], r: [-1.25, a, 0] }; }),
    ...cift(
      { k: 'upperarmr', g: G.kubbe(.21, .5), c: R.kumas, p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.05, .6, 1.1] },
      { k: 'upperarmr', g: G.yaprak(.24, .09), c: R.yesil, p: [-.43, 1.33, .08], r: [0, .3, 1.7] },
      { k: 'upperarmr', g: G.yaprak(.26, .1), c: R.yesil2, p: [-.44, 1.32, -.08], r: [0, -.3, 1.9] },
      { k: 'upperarmr', g: G.yaprak(.2, .08), c: R.altin, p: [-.4, 1.38, 0], r: [0, 0, 1.35] }),
    { k: 'chest', g: G.sil(.09, .09, .025, 24), c: R.altin, p: [0, 1.17, .335], r: [A / 2, 0, 0] },
    { k: 'chest', g: G.yaprak(.1, .04), c: R.isik, p: [0, 1.13, .355], parla: 1 },
    { k: 'hips', g: G.halka(.36, .035, A * 2, 30), c: R.altin, p: [0, .62, 0], r: [A / 2, 0, 0] },
    { k: 'hips', g: G.levha([[-.13, 0], [.13, 0], [.11, -.4], [0, -.46], [-.11, -.4]], .02, .008), c: R.kumas, p: [0, .6, .37], r: [.06, 0, 0] },
    { k: 'hips', g: G.levha([[-.1, 0], [.1, 0], [.085, -.35], [0, -.4], [-.085, -.35]], .021, .006), c: R.yesil, p: [0, .585, .385], r: [.06, 0, 0] },
    ...cift({ k: 'hips', g: G.yaprak(.12, .045), c: R.yesil2, p: [-.25, .6, .26], r: [A, 0, -.15] }),
    ...cift({ k: 'lowerarmr', g: G.halka(.14, .025, A * 2, 20), c: R.altin, p: [-.74, 1.18, 0], r: [0, A / 2, 0] }),
  ];
  /* renk paketleri: aynı set, başka palet. kiy = gövdenin yeniden boyanması [ton, doygunluk, parlaklık] */
  const PAL = {
    kor: { set: 'korKirici', n: 'Kor Kırıcı', f: 0, demir: '#4a4b55', demir2: '#5d5f6b', tunc: '#c8873a', kemik: '#efe3c6', kurk: '#5a3b2a', kurk2: '#714b34', kor: '#ffb400', deri: '#3e2a22', kiy: [.02, 1.1, .78] },
    kul: { set: 'korKirici', n: 'Kül Kral', f: 2500, demir: '#1d1c22', demir2: '#2c2a33', tunc: '#e8b54a', kemik: '#e8b54a', kurk: '#2a2a30', kurk2: '#3a3840', kor: '#ff5a1f', deri: '#1a1416', kiy: [.08, .25, .55] },
    zumrut: { set: 'korKirici', n: 'Zümrüt Kırıcı', f: 4000, demir: '#2e4a3e', demir2: '#3d5e4f', tunc: '#d9b45a', kemik: '#e9f2e4', kurk: '#2f3a2c', kurk2: '#465540', kor: '#3dffa8', deri: '#263228', kiy: [.4, .9, .7] },
    kanay: { set: 'korKirici', n: 'Kan Ay', f: 7000, demir: '#2a1218', demir2: '#3e1a24', tunc: '#c9c3d6', kemik: '#d8d2e6', kurk: '#1a1016', kurk2: '#2a1820', kor: '#ff2a4a', deri: '#1c0e12', kiy: [.97, 1.2, .55] },
    kale: { set: 'kaleBurcu', n: 'Kale Burcu', f: 0, celik: '#7b8aa3', celik2: '#5e6d86', altin: '#e5b04a', isik: '#5ad1ff', deri: '#3a2c26', kiy: [.6, .85, .95] },
    buzul: { set: 'kaleBurcu', n: 'Buzul Burç', f: 2500, celik: '#e8f1fa', celik2: '#bcd2e6', altin: '#7fd8ff', isik: '#bff4ff', deri: '#2c3a4a', kiy: [.55, .35, 1.25] },
    tunc: { set: 'kaleBurcu', n: 'Tunç Siper', f: 4000, celik: '#b0763e', celik2: '#8a5a2e', altin: '#f1d27a', isik: '#ffb400', deri: '#3a2416', kiy: [.07, .9, .85] },
    gece: { set: 'kaleBurcu', n: 'Gece Nöbeti', f: 7000, celik: '#2b2f45', celik2: '#1f2234', altin: '#b9a6ff', isik: '#8f7bff', deri: '#16141f', kiy: [.7, .6, .5] },
    yildiz: { set: 'yildizDokumasi', n: 'Yıldız Dokuması', f: 0, kumas: '#3b2a78', ic: '#7a4fd0', altin: '#e5b04a', isik: '#5ff0ff', isik2: '#d08bff', kiy: [.71, 1.05, .75] },
    kizil: { set: 'yildizDokumasi', n: 'Kızıl Kâhin', f: 2500, kumas: '#6a1424', ic: '#b8322e', altin: '#f2c24e', isik: '#ffb400', isik2: '#ff6a3a', kiy: [.99, 1.2, .8] },
    zehir: { set: 'yildizDokumasi', n: 'Zehir Ustası', f: 4000, kumas: '#1f3a24', ic: '#4f8a3a', altin: '#c7d65a', isik: '#9dff5a', isik2: '#d8ff7a', kiy: [.3, 1, .6] },
    firtina: { set: 'yildizDokumasi', n: 'Fırtına Kâhini', f: 7000, kumas: '#1b2c4f', ic: '#3a6fd0', altin: '#e8edf5', isik: '#7fe6ff', isik2: '#ffffff', kiy: [.6, 1, .7] },
    safak: { set: 'safakYemini', n: 'Şafak Yemini', f: 0, kumas: '#f3ead8', yesil: '#6fbf73', yesil2: '#4f9a5a', altin: '#e9b949', isik: '#9dffb8', hale: '#ffe7a0', hale2: '#fff6d6', kiy: [.12, .28, 1.3] },
    cicek: { set: 'safakYemini', n: 'Gece Çiçeği', f: 2500, kumas: '#27324f', yesil: '#7aa8ff', yesil2: '#5a7ad8', altin: '#d9e2f0', isik: '#c9b6ff', hale: '#b9c8ff', hale2: '#e8ecff', kiy: [.62, .6, .7] },
    kehribar: { set: 'safakYemini', n: 'Kehribar Şifası', f: 4000, kumas: '#f6e2b8', yesil: '#e8a23a', yesil2: '#c9782a', altin: '#fff0b0', isik: '#ffd36b', hale: '#ffc35a', hale2: '#ffe9b0', kiy: [.09, .7, 1.1] },
    mercan: { set: 'safakYemini', n: 'Mercan Şifası', f: 7000, kumas: '#f4f0f0', yesil: '#ff8a7a', yesil2: '#e8665a', altin: '#7fe6d8', isik: '#a8fff0', hale: '#ffb3a0', hale2: '#ffe6dc', kiy: [.02, .45, 1.15] },
  };
  const SINIF_SET = { savasci: 'korKirici', tank: 'kaleBurcu', buyucu: 'yildizDokumasi', sifaci: 'safakYemini' };
  const SINIF_PAL = { savasci: ['kor', 'kul', 'zumrut', 'kanay'], tank: ['kale', 'buzul', 'tunc', 'gece'], buyucu: ['yildiz', 'kizil', 'zehir', 'firtina'], sifaci: ['safak', 'cicek', 'kehribar', 'mercan'] };
  /* sınıf + seçim → palet adı (null: zırhsız). Başka sınıfın paleti seçiliyse sınıfın temel seti */
  function zirhPal(sinif, zr) { const L = SINIF_PAL[sinif]; if (!L || zr === 'none') return null; return L.includes(zr) ? zr : L[0]; }
  function zirh(sinif, zr) { const p = zirhPal(sinif, zr); return p ? { pal: PAL[p], parcalar: SET[PAL[p].set](PAL[p]) } : null; }

  /* =====================================================================
     YÜZ AYRINTILARI: kaş, ağız, yüz izi (kafa kemiğine bağlı, yüzün eğrisine bükülür)
     ===================================================================== */
  const KAS = ['Doğal', 'Kalın', 'İnce', 'Kalkık', 'Çatık', 'Üzgün', 'Kesik', 'Gür'];
  const AGIZ = ['Doğal', 'Gülümseme', 'Geniş gülüş', 'Ciddi', 'Şaşkın', 'Sırıtma', 'Dil çıkarma', 'Kedi ağzı'];
  const IZ = ['Yok', 'Çil', 'Allık', 'Yara izi', 'Savaş boyası', 'Yıldız', 'Gözaltı çizgisi'];
  /* sağ kaş (x<0) için u: -1 iç uç (buruna yakın) → +1 dış uç; f(u) = [üst, alt] */
  function kasSekil(f, w = .088) { const ust = [], alt = []; for (let i = 0; i <= 12; i++) { const u = -1 + i / 6, v = f(u); ust.push([-u * w, v[0]]); alt.push([-u * w, v[1]]); } return G.levha(ust.concat(alt.reverse()), .016, .006); }
  const KASF = [null,
    u => { const a = .01 * (1 - u * u); return [.03 + a - .004 * u, -.016 + a * .6 - .004 * u]; },
    u => { const a = .022 * (1 - u * u); return [.012 + a - .006 * u, .0 + a - .008 * u - .004 * (1 - Math.abs(u))]; },
    u => { const a = .034 * (1 - u * u); return [.04 + a, .02 + a]; },
    u => { const s = -.022 * (1 - u) / 2 + .012 * (1 + u) / 2; return [.028 + s, -.012 + s]; },
    u => { const s = .022 * (1 - u) / 2 - .014 * (1 + u) / 2; return [.024 + s, -.006 + s]; },
    u => { const a = .01 * (1 - u * u); return [.028 + a, -.014 + a * .6]; },
    u => { const a = .012 * (1 - u * u), j = .007 * Math.abs(Math.sin(u * 9)); return [.036 + a + j, -.02 + a * .5]; }];
  function kas(i, hex) {
    const f = KASF[i]; if (!f) return [];
    if (i === 6) { /* kesik kaş: dış uçta boşluk */ const a = kasSekil(u => f(Math.min(u, .25) * 1), .088); return cift({ g: kasSekil(u => f(u * .55 - .45), .05), c: hex, p: [-.125, 1.712, .4], r: [0, -.2, 0], bk: 1.9, lo: .85, hi: 1.05 }, { g: G.kutu(.035, .03, .016), c: hex, p: [-.225, 1.715, .4], r: [0, -.35, -.1], bk: 1.9 }); }
    return cift({ g: kasSekil(f), c: hex, p: [-.16, 1.712, .4], r: [0, -.25, 0], bk: 1.9, lo: .85, hi: 1.05 });
  }
  const DUD = '#4a1f22';
  function agizEgri(f, x0 = -.072, x1 = .072, n = 9) { const p = []; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1); p.push([x, f(x), .362 - 1.9 * x * x]); } return p; }
  function agiz(i) {
    const Y0 = 1.468;
    switch (i) {
      case 1: return [{ g: G.boru(agizEgri(x => Y0 - .012 + 2.6 * x * x), .011, .009), c: DUD, p: [0, 0, 0] }];
      case 2: { const p = [[-.075, .0]]; for (let j = 0; j <= 12; j++) { const t = j / 12, x = -.075 + .15 * t; p.push([x, -.042 * Math.sin(t * A) + .006]); } p.push([.075, .0], [.06, .014], [-.06, .014]);
        const dis = []; for (let j = 0; j <= 8; j++) { const x = -.06 + .12 * j / 8; dis.push([x, .012]); } dis.push([.058, -.004], [-.058, -.004]);
        return [{ g: G.levha(p, .012, .004), c: '#3a1418', p: [0, Y0 - .004, .366], bk: 1.9, lo: 1, hi: 1 }, { g: G.levha(dis, .008, .002), c: '#fff6ee', p: [0, Y0 - .004, .373], bk: 1.9, lo: 1, hi: 1 },
          { g: G.levha([[-.03, -.03], [.03, -.03], [.02, -.018], [-.02, -.018]], .006, .002), c: '#e86a7a', p: [0, Y0 - .004, .372], bk: 1.9 }]; }
      case 3: return [{ g: G.boru(agizEgri(x => Y0 - .004 - 1.2 * x * x, -.062, .062), .009, .009), c: DUD, p: [0, 0, 0] }];
      case 4: return [{ g: G.halka(.026, .01, A * 2, 16), c: DUD, p: [0, Y0 - .012, .362], s: [1, 1.2, 1] }, { g: G.sil(.024, .024, .01, 14), c: '#2a0e12', p: [0, Y0 - .012, .358], r: [A / 2, 0, 0], s: [1, 1, 1.2] }];
      case 5: return [{ g: G.boru(agizEgri(x => Y0 - .006 + (x > 0 ? 3.4 * x * x : -.4 * x * x), -.064, .07), .01, .008), c: DUD, p: [0, 0, 0] }];
      case 6: return [{ g: G.boru(agizEgri(x => Y0 - .01 + 2.4 * x * x), .01, .009), c: DUD, p: [0, 0, 0] }, { g: G.kapsul(.022, .02, 10), c: '#ff7a8a', p: [.012, Y0 - .035, .358], s: [1.2, 1, .45], r: [0, 0, -.2] }];
      case 7: { const w = x => Y0 - .004 - Math.abs(Math.sin((x / .04) * A)) * .012 + .004; return [{ g: G.boru(agizEgri(w, -.04, .04, 11), .008, .008), c: DUD, p: [0, 0, 0] }, { g: G.koni(.016, .016, 3), c: '#3a1418', p: [0, Y0 + .028, .4], r: [A / 2, 0, A], s: [1.3, 1, .6] }]; }
    }
    return [];
  }
  function iz(i, ten) {
    const koyu = '#' + new T.Color(ten).multiplyScalar(.62).getHexString();
    switch (i) {
      case 1: return cift(...[[.125, 1.56, .35], [.15, 1.545, .345], [.175, 1.56, .335], [.135, 1.535, .345], [.165, 1.525, .33], [.19, 1.54, .325], [.105, 1.55, .36]].map(p => ({ g: G.top(.0085, 6), c: koyu, p: [-p[0], p[1], p[2]], s: [1, 1, .5], lo: 1, hi: 1 })));
      case 2: return cift({ g: G.top(.048, 14), c: '#ff8f8a', p: [-.165, 1.525, .31], s: [1.15, .65, .3], r: [0, -.55, 0], lo: 1, hi: 1.05 });
      case 3: return [{ g: G.boru([[-.115, 1.78, .38], [-.14, 1.7, .372], [-.16, 1.6, .35], [-.175, 1.52, .32]], .009, .006), c: '#c98378', p: [0, 0, 0] },
        ...[[-.128, 1.735, .382], [-.15, 1.65, .366], [-.167, 1.565, .34]].map(p => ({ g: G.kutu(.045, .008, .008), c: '#7a4a44', p, r: [0, -.4, .25] }))];
      case 4: return cift({ g: G.levha([[-.05, .012], [.06, .006], [.055, -.008], [-.05, -.004]], .008, .002), c: '#b8222e', p: [-.15, 1.548, .356], r: [0, -.5, -.12], lo: 1, hi: 1 },
        { g: G.levha([[-.045, .01], [.055, .004], [.05, -.008], [-.045, -.004]], .008, .002), c: '#1a1418', p: [-.155, 1.52, .348], r: [0, -.55, -.12], lo: 1, hi: 1 });
      case 5: return [{ g: G.yildiz(5, .03, .013, .008, .003), c: '#ffd36b', p: [.17, 1.53, .33], r: [0, .6, 0], parla: 1 }];
      case 6: return cift({ g: G.boru([[-.08, 1.555, .363], [-.13, 1.545, .356], [-.18, 1.55, .335]], .0045, .0035, 6, 8), c: koyu, p: [0, 0, 0] });
    }
    return [];
  }
  /* Modelin kendi kaşını ve ağız oyuğunu gizlemek için köşe kaydırmaları (dinlenme pozunda, model birimi).
     rel(i, v): köşenin kafa kemiğine göre konumu; uv(i): [u, v]; hw(i): kafa kemiği ağırlığı. Dönüş: aKas, aAgz, aAgN (her biri n*3) */
  function yuzMaske(n, rel, uv, hw) {
    const aKas = new Float32Array(n * 3), aAgz = new Float32Array(n * 3), aAgN = new Float32Array(n * 3), v = new T.Vector3(); let nk = 0, na = 0;
    for (let i = 0; i < n; i++) {
      if (hw(i) < .5) continue; rel(i, v); const [u, w] = uv(i), cx = Math.floor(u * 8), cy = Math.floor(w * 4), ax = Math.abs(v.x);
      if (cx === 1 && cy === 0 && v.y > .375 && v.y < .566 && ax < .344 && v.z > .344) { aKas[i * 3] = -v.x * .25; aKas[i * 3 + 2] = .2 - v.z; nk++; continue; }
      if (cx === 0 && cy === 0 && v.y > .1256 && v.y < .2333 && ax < .191 && v.z > .37) { const zt = .4488 - 1.49 * v.x * v.x; aAgz[i * 3 + 2] = zt - v.z; const nx = 2.98 * v.x, L = Math.hypot(nx, .12, 1); aAgN[i * 3] = nx / L; aAgN[i * 3 + 1] = -.12 / L; aAgN[i * 3 + 2] = 1 / L; na++; }
    }
    return { aKas, aAgz, aAgN, nk, na };
  }
  function yuz(g, sac, ten) { return [...kas(g.kas | 0, sac), ...agiz(g.agiz | 0), ...iz(g.iz | 0, ten)]; }

  /* =====================================================================
     KOSTÜM EŞYALARI (Terzi'deki şapka/sırt/yüz/boyun eşyalarının 3B karşılıkları + yalnızca 3B olan yeni eşyalar)
     Baş ölçüsü (saç dahil): oturma çizgisi y≈1.98, yarıçap ≈ .49; alın önü z≈.40; göz (±.13, 1.605, .35)
     ===================================================================== */
  const BAS = { y: 1.98, r: .5, m: 1.76 };
  const kenar = (R, y, c, r = .04, z = 0) => ({ g: G.halka(R, r, A * 2, 36), c, p: [0, y, z], r: [A / 2, 0, 0] });
  const ESYA = {
    /* ---- şapkalar ---- */
    beanie: { y: () => [{ g: G.kubbe(.52, .52, 26), c: '#b8322e', p: [0, 1.83, -.02], s: [1, .78, 1.03], lo: .8, hi: 1.08 }, kenar(.5, 1.86, '#8a2420', .065, -.02), { g: G.top(.1, 12), c: '#f2ead8', p: [0, 2.26, -.04] }] },
    cap: { y: () => [{ g: G.kubbe(.51, .5, 26), c: '#2f6f8a', p: [0, 1.85, -.02], s: [1, .74, 1.02], lo: .8, hi: 1.1 }, { g: G.yarim(.32, .025, 0, A), c: '#245a72', p: [0, 1.9, .4], r: [A / 2 - .18, 0, 0], s: [1.15, 1, 1] }, { g: G.top(.04, 8), c: '#245a72', p: [0, 2.23, -.02] }] },
    bandana: { y: () => [{ g: G.halka(.47, .055, A * 2, 36), c: '#c0392b', p: [0, 1.9, -.01], r: [A / 2 - .12, 0, 0], s: [1, 1.04, 1] }, { g: G.top(.06, 8), c: '#a52f24', p: [0, 1.86, -.5] },
      ...cift({ g: G.levha([[0, 0], [.05, 0], [.08, -.22], [.0, -.2]], .02, .006), c: '#c0392b', p: [-.03, 1.86, -.5], r: [-.3, .2, -.3] })] },
    straw: { y: () => [{ g: G.sil(.8, .8, .03, 32), c: '#e8c56a', p: [0, 1.99, 0], lo: .85, hi: 1.05 }, { g: G.sil(.4, .46, .26, 22), c: '#e8c56a', p: [0, 2.13, 0] }, { g: G.sil(.465, .465, .07, 22), c: '#c0392b', p: [0, 2.03, 0] }, { g: G.kubbe(.4, .5, 18), c: '#e8c56a', p: [0, 2.26, 0], s: [1, .2, 1] }] },
    headphones: { y: () => [{ g: G.halka(.52, .035, A, 24), c: '#2a2426', p: [0, 1.76, -.02] }, ...cift({ g: G.sil(.14, .14, .1, 18), c: '#e23a3a', p: [-.5, 1.73, -.02], r: [0, 0, A / 2] }, { g: G.sil(.11, .11, .03, 16), c: '#2a2426', p: [-.56, 1.73, -.02], r: [0, 0, A / 2] })] },
    hood: { y: () => [{ g: new T.SphereGeometry(.56, 24, 14, A / 2 + .78, A * 2 - 1.56, 0, A * .62), c: '#4a3a5a', p: [0, 1.74, -.02], s: [1, 1.04, 1.04], iki: 1, lo: .65, hi: 1.05 }, { g: G.kubbe(.56, .3, 24), c: '#4a3a5a', p: [0, 1.74, -.02], s: [1, 1.04, 1.04] }] },
    flowers: { y: () => [{ g: G.halka(.47, .03, A * 2, 36), c: '#4f9a48', p: [0, 1.95, 0], r: [A / 2 - .15, 0, 0] }, ...halkaDiz(10, (i, a) => [{ g: G.top(.065, 10), c: ['#ff7aa8', '#ffd24a', '#8ad0ff', '#ffffff', '#c58aff'][i % 5], p: [Math.sin(a) * .47, 1.95 + Math.cos(a) * .07, Math.cos(a) * .47], s: [1, .7, 1] }, { g: G.top(.028, 8), c: '#ffe08a', p: [Math.sin(a) * .5, 1.97 + Math.cos(a) * .07, Math.cos(a) * .5] }, { g: G.yaprak(.07, .025, .01), c: '#5aa64a', p: [Math.sin(a + .3) * .48, 1.94, Math.cos(a + .3) * .48], r: [A / 2, 0, a] }]).flat()] },
    catears: { y: () => cift({ g: G.koni(.13, .26, 4), c: '#2a2426', p: [-.28, 2.12, -.02], r: [0, A / 4, .32] }, { g: G.koni(.075, .16, 4), c: '#ff9fb5', p: [-.28, 2.1, .03], r: [0, A / 4, .32], s: [1, 1, .55] }) },
    bunny: { y: () => cift({ g: G.kapsul(.075, .42), c: '#f4f0e8', p: [-.17, 2.36, -.06], r: [-.1, 0, .16], s: [1, 1, .6] }, { g: G.kapsul(.04, .34), c: '#ffb3c6', p: [-.17, 2.36, -.02], r: [-.1, 0, .16], s: [1, 1, .4] }) },
    helmet: { y: () => [{ g: G.kubbe(.53, .55, 26), c: '#8a8f96', p: [0, 1.78, 0], s: [1, .95, 1.02], lo: .75, hi: 1.15 }, kenar(.53, 1.8, '#6c7078', .03), { g: G.kutu(.06, .22, .04), c: '#6c7078', p: [0, 1.74, .53] }, { g: G.sil(.025, .025, .5, 8), c: '#b8322e', p: [0, 2.28, 0], r: [A / 2, 0, 0], s: [1, 1, 1] }] },
    cowboy: { y: () => [{ g: G.lathe([[.8, -.06], [.7, 0], [.5, .015], [.46, .02]], 30), c: '#8a5a32', p: [0, 2.0, 0], s: [1, 1, .85], iki: 1 }, { g: G.sil(.4, .47, .3, 20), c: '#8a5a32', p: [0, 2.16, 0] }, { g: G.kubbe(.4, .5, 18), c: '#7a4e2a', p: [0, 2.31, 0], s: [1, .25, 1] }, { g: G.sil(.475, .475, .06, 20), c: '#3a2416', p: [0, 2.04, 0] }] },
    witch: { y: () => [{ g: G.sil(.85, .85, .03, 32), c: '#3a2a5a', p: [0, 2.0, 0], lo: .8, hi: 1 }, { g: G.koni(.44, .62, 22), c: '#3a2a5a', p: [0, 2.31, -.03], r: [-.12, 0, 0] }, { g: G.boru([[0, 0, 0], [0, .14, -.06], [.02, .24, -.2]], .13, .015, 10), c: '#3a2a5a', p: [0, 2.56, -.07] }, { g: G.sil(.45, .45, .08, 22), c: '#c89b2a', p: [0, 2.05, 0] }, { g: G.kutu(.1, .08, .02), c: '#ffd36b', p: [0, 2.05, .45] }] },
    horns: { y: () => cift({ g: G.boru([[0, 0, 0], [-.06, .12, -.04], [-.18, .2, -.12], [-.3, .18, -.2]], .07, .012), c: '#efe6d2', p: [-.24, 2.02, .04], lo: .8, hi: 1.1 }) },
    tophat: { y: () => [{ g: G.lathe([[.62, .04], [.58, 0], [.42, .0]], 30), c: '#1a1416', p: [0, 1.99, 0], s: [1, 1, .9], iki: 1 }, { g: G.sil(.4, .38, .55, 24), c: '#1a1416', p: [0, 2.27, 0] }, { g: G.sil(.405, .395, .08, 24), c: '#a8322e', p: [0, 2.04, 0] }, { g: G.sil(.4, .4, .01, 24), c: '#26202a', p: [0, 2.545, 0] }] },
    pirate: { y: () => [{ g: G.sil(.66, .55, .24, 3), c: '#1a1416', p: [0, 2.08, -.02], r: [0, A, 0], s: [1, 1, .95] }, { g: G.kubbe(.42, .5, 16), c: '#1a1416', p: [0, 2.12, -.02], s: [1, .55, 1] }, { g: G.top(.06, 10), c: '#f4f0e8', p: [0, 2.13, .4] }, ...cift({ g: G.kutu(.08, .015, .01), c: '#f4f0e8', p: [-.02, 2.08, .43], r: [0, 0, .6] }), { g: G.halka(.6, .015, A * 2, 3), c: '#c89b2a', p: [0, 2.2, -.02], r: [A / 2, 0, A / 2] }] },
    halo: { y: () => [{ g: G.halka(.32, .03, A * 2, 36), c: '#fff2a8', p: [0, 2.36, -.06], r: [A / 2 - .18, 0, 0], parla: 1 }] },
    crown: { y: () => tac('#ffc21a', ['#e8473f', '#3a8ae2', '#3fbf6a']) },
    santa: { y: () => [{ g: G.kubbe(.5, .5, 24), c: '#c0392b', p: [0, 1.86, -.02], s: [1, .62, 1.02] }, { g: G.boru([[0, 0, 0], [0, .2, -.06], [0, .36, -.2], [0, .42, -.4]], .34, .04, 12), c: '#c0392b', p: [0, 2.12, -.02] }, kenar(.5, 1.9, '#f4f0e8', .08, -.02), { g: G.top(.09, 10), c: '#f4f0e8', p: [0, 2.53, -.44] }] },
    snowcrown: { y: () => halkaDiz(9, (i, a) => ({ g: G.kristal(.07), c: i % 2 ? '#bfeaff' : '#e8f8ff', p: [Math.sin(a) * .42, 2.06 + (i % 2 ? 0 : .04), Math.cos(a) * .42], s: [.6, i % 2 ? 1.8 : 2.6, .6], parla: 1 })).concat([kenar(.43, 1.99, '#9fd8f0', .025)]) },
    /* ---- yeni (yalnızca 3B) şapkalar ---- */
    mantar: { n: 'Mantar Şapka', sl: 'hat', f: 900, y: () => [{ g: G.kubbe(.66, .5, 28), c: '#d23a3a', p: [0, 1.98, -.01], s: [1, .62, 1], lo: .8, hi: 1.12 }, { g: G.sil(.64, .5, .06, 28), c: '#f4ead8', p: [0, 1.97, -.01] }, ...[[0, .38, .05, .1], [.34, .22, .2, .08], [-.3, .25, -.25, .07], [.1, .28, -.42, .06], [-.4, .15, .25, .06], [.45, .12, -.2, .05]].map(q => ({ g: G.top(q[3], 10), c: '#fff6e8', p: [q[0], 1.98 + q[1], q[2]], s: [1, .35, 1] }))] },
    anten: { n: 'Böcek Anteni', sl: 'hat', f: 600, y: () => [kenar(.47, 1.94, '#2a2426', .025), ...cift({ g: G.boru([[0, 0, 0], [-.04, .18, .02], [-.12, .32, .08], [-.2, .38, .14]], .018, .012), c: '#2a2426', p: [-.16, 2.0, 0] }, { g: G.top(.055, 12), c: '#7dffb0', p: [-.36, 2.38, .14], parla: 1 })] },
    kabuto: { n: 'Samuray Kabutosu', sl: 'hat', f: 2500, y: () => [{ g: G.kubbe(.54, .55, 26), c: '#2a2f3a', p: [0, 1.8, -.02], s: [1, .95, 1.03], lo: .7, hi: 1.15 }, ...[0, 1, 2].map(j => ({ g: G.sil(.6 + j * .06, .64 + j * .06, .07, 26, true, A * .25, A * 1.5), c: j % 2 ? '#b8322e' : '#2a2f3a', p: [0, 1.74 - j * .07, -.03], iki: 1 })), ...cift({ g: G.boru([[0, 0, 0], [-.08, .14, .02], [-.12, .32, -.02]], .035, .01), c: '#e5b04a', p: [-.1, 2.08, .42], lo: .9, hi: 1.2 }), { g: G.levha([[0, .07], [.06, 0], [0, -.07], [-.06, 0]], .02, .006), c: '#e5b04a', p: [0, 2.06, .5] }] },
    tolga: { n: 'Şövalye Tolgası', sl: 'hat', f: 1800, y: () => [{ g: G.kubbe(.55, .5, 26), c: '#aab3c2', p: [0, 1.76, -.01], s: [1, 1.08, 1.03], lo: .7, hi: 1.2 }, kenar(.55, 1.765, '#e5b04a', .028), ...cift({ g: G.levha([[0, 0], [.16, 0], [.13, -.26], [.03, -.3]], .03, .01), c: '#8d97aa', p: [-.5, 1.77, .02], r: [0, -A / 2 + .2, 0] }), { g: G.kutu(.05, .3, .03), c: '#e5b04a', p: [0, 2.08, .5], r: [-.3, 0, 0] }, ...halkaDiz(7, (i) => ({ g: G.yaprak(.42, .06, .02), c: i % 2 ? '#c0392b' : '#e8473f', p: [(i - 3) * .03, 2.28, -.05 - Math.abs(i - 3) * .02], r: [-1.1 - Math.abs(i - 3) * .06, (i - 3) * .12, 0] }))] },
    sefsapka: { n: 'Aşçı Şapkası', sl: 'hat', f: 700, y: () => [{ g: G.sil(.47, .47, .16, 24), c: '#f6f4ef', p: [0, 1.99, 0] }, ...halkaDiz(6, (i, a) => ({ g: G.top(.2, 12), c: '#ffffff', p: [Math.sin(a) * .25, 2.22, Math.cos(a) * .25] })), { g: G.top(.24, 14), c: '#ffffff', p: [0, 2.3, 0] }] },
    tilki: { n: 'Tilki Kulakları', sl: 'hat', f: 800, y: () => cift({ g: G.koni(.15, .32, 4), c: '#e07a2a', p: [-.27, 2.13, -.03], r: [0, A / 4, .28] }, { g: G.koni(.09, .2, 4), c: '#f4f0e8', p: [-.27, 2.1, .03], r: [0, A / 4, .28], s: [1, 1, .5] }, { g: G.koni(.05, .1, 4), c: '#2a2426', p: [-.31, 2.3, -.03], r: [0, A / 4, .28] }) },
    yildizsapka: { n: 'Yıldızlı Büyücü Şapkası', sl: 'hat', f: 2200, y: () => [{ g: G.sil(.86, .86, .03, 32), c: '#2b2f6a', p: [0, 2.0, 0] }, { g: G.koni(.45, .7, 24), c: '#2b2f6a', p: [0, 2.35, -.04], r: [-.14, 0, 0] }, { g: G.boru([[0, 0, 0], [.02, .12, -.08], [.1, .2, -.2], [.2, .18, -.28]], .12, .012, 10), c: '#2b2f6a', p: [0, 2.62, -.1] }, { g: G.sil(.46, .46, .07, 24), c: '#e5b04a', p: [0, 2.05, 0] }, ...[[.3, 2.25, .2, .05], [-.2, 2.4, .18, .04], [.08, 2.55, .05, .035], [-.35, 2.15, -.15, .04], [.62, 2.02, .3, .045]].map(q => ({ g: G.yildiz(5, q[3], q[3] * .45, .012, .004), c: '#ffe27a', p: [q[0], q[1], q[2]], r: [-.2, Math.atan2(q[0], q[2]), 0], parla: 1 })), { g: G.hilal(.06, .015), c: '#ffe27a', p: [0, 2.12, .46], parla: 1 }] },
    kristalboynuz: { n: 'Kristal Boynuz', sl: 'hat', f: 3000, y: () => cift({ g: G.kristal(.08), c: '#7fe6ff', p: [-.26, 2.14, .02], s: [.7, 2.6, .7], r: [0, 0, .45], parla: 1 }, { g: G.kristal(.05), c: '#c9b6ff', p: [-.36, 2.06, -.02], s: [.7, 2.2, .7], r: [0, 0, .9], parla: 1 }, { g: G.sil(.07, .09, .06, 8), c: '#3a4060', p: [-.23, 2.02, .02], r: [0, 0, .45] }) },
    /* ---- yüz ---- */
    glasses: { y: () => [...cift({ g: G.halka(.072, .012, A * 2, 20), c: '#2a2426', p: [-.13, 1.605, .39], r: [0, -.18, 0] }, { g: G.boru([[-.2, 1.61, .37], [-.33, 1.62, .25], [-.38, 1.65, .02]], .009, .009, 6, 8), c: '#2a2426', p: [0, 0, 0] }), { g: G.halka(.035, .009, A, 10), c: '#2a2426', p: [0, 1.61, .42] }] },
    shades: { y: () => [...cift({ g: G.levha([[-.08, .035], [.075, .04], [.07, -.03], [.02, -.05], [-.07, -.035]], .015, .005), c: '#141418', p: [-.13, 1.6, .395], r: [0, -.2, 0], lo: 1, hi: 1 }, { g: G.boru([[-.2, 1.62, .37], [-.33, 1.63, .25], [-.38, 1.65, .02]], .009, .009, 6, 8), c: '#141418', p: [0, 0, 0] }, { g: G.levha([[-.05, .02], [.03, .025], [-.02, -.01]], .004, .001), c: '#ffffff', p: [-.15, 1.61, .41], r: [0, -.2, 0], parla: 2 }), { g: G.kutu(.08, .018, .015), c: '#141418', p: [0, 1.625, .42] }] },
    eyepatch: { y: () => [{ g: G.sil(.075, .075, .02, 16), c: '#141418', p: [.13, 1.6, .375], r: [A / 2, 0, 0], s: [1, 1, .85] }, { g: G.halka(.47, .01, A * 2, 30), c: '#2a2426', p: [0, 1.7, -.02], r: [A / 2 - .32, 0, -.3] }] },
    mask: { y: () => [{ g: G.sil(.46, .42, .22, 24, true, -A * .4, A * .8), c: '#3a3a44', p: [0, 1.47, .0], iki: 1, lo: .8, hi: 1.05 }] },
    monokl: { n: 'Monokl', sl: 'face', f: 500, y: () => [{ g: G.halka(.07, .012, A * 2, 22), c: '#e5b04a', p: [-.13, 1.605, .392], r: [0, -.18, 0] }, { g: G.sil(.065, .065, .004, 18), c: '#d8f4ff', p: [-.13, 1.605, .39], r: [A / 2, -.18, 0], parla: 2 }, { g: G.boru([[-.17, 1.54, .38], [-.16, 1.4, .36], [-.12, 1.3, .33]], .004, .004, 5, 8), c: '#e5b04a', p: [0, 0, 0] }] },
    vizor: { n: 'Neon Vizör', sl: 'face', f: 1500, y: () => [{ g: G.sil(.47, .47, .09, 30, true, -A * .36, A * .72), c: '#38e8ff', p: [0, 1.6, -.03], iki: 1, parla: 1 }, { g: G.sil(.48, .48, .02, 30, true, -A * .38, A * .76), c: '#1a1f2e', p: [0, 1.655, -.03], iki: 1 }, { g: G.sil(.48, .48, .02, 30, true, -A * .38, A * .76), c: '#1a1f2e', p: [0, 1.545, -.03], iki: 1 }] },
    balomaske: { n: 'Balo Maskesi', sl: 'face', f: 900, y: () => [...cift({ g: G.levha([[.03, .03], [-.06, .05], [-.12, .02], [-.11, -.035], [-.04, -.05], [.03, -.02]], .015, .006), c: '#6a2a8a', p: [-.05, 1.61, .41], r: [0, -.22, 0] }, { g: G.yaprak(.16, .03, .01), c: '#e5b04a', p: [-.18, 1.64, .37], r: [0, -.5, .6] }), { g: G.kutu(.05, .03, .02), c: '#6a2a8a', p: [0, 1.61, .425] }] },
    /* ---- boyun ---- */
    scarf: { y: () => [{ g: G.halka(.3, .085, A * 2, 24, 8), c: '#c0392b', p: [0, 1.38, .0], r: [A / 2, 0, 0], s: [1.05, 1, 1] }, { g: G.kutu(.15, .36, .06), c: '#c0392b', p: [.13, 1.18, .37], r: [.12, 0, .12] }, { g: G.kutu(.15, .04, .065), c: '#f4f0e8', p: [.155, 1.0, .39], r: [.12, 0, .12] }] },
    choker: { y: () => [{ g: G.halka(.235, .028, A * 2, 26), c: '#1a1416', p: [0, 1.4, .02], r: [A / 2, 0, 0] }, { g: G.kristal(.035), c: '#c03a6a', p: [0, 1.37, .26], parla: 1 }] },
    necklace: { y: () => [{ g: G.halka(.3, .014, A * 2, 30), c: '#ffc21a', p: [0, 1.29, .04], r: [A / 2 + .5, 0, 0] }, { g: G.kristal(.045), c: '#3a8ae2', p: [0, 1.17, .35], s: [1, 1.3, .6], parla: 1 }] },
    bowtie: { y: () => [...cift({ g: G.koni(.07, .13, 4), c: '#c0392b', p: [-.07, 1.3, .36], r: [0, 0, -A / 2], s: [1, 1, .6] }), { g: G.kutu(.04, .05, .04), c: '#a52f24', p: [0, 1.3, .37] }] },
    tie: { y: () => [{ g: G.levha([[-.035, .03], [.035, .03], [.025, -.02], [-.025, -.02]], .025, .008), c: '#2f4f8f', p: [0, 1.31, .365] }, { g: G.levha([[-.03, 0], [.03, 0], [.05, -.3], [0, -.36], [-.05, -.3]], .02, .006), c: '#2f4f8f', p: [0, 1.29, .37], r: [.06, 0, 0] }] },
    medal: { y: () => [{ g: G.levha([[-.03, .0], [.03, 0], [.03, -.16], [-.03, -.16]], .015, .004), c: '#2f4f8f', p: [0, 1.3, .37], r: [.05, 0, 0] }, { g: G.sil(.06, .06, .02, 18), c: '#ffc21a', p: [0, 1.11, .385], r: [A / 2, 0, 0] }, { g: G.yildiz(5, .04, .018, .01, .003), c: '#fff2a8', p: [0, 1.11, .4], parla: 1 }] },
    inci: { n: 'İnci Kolye', sl: 'neck', f: 700, y: () => halkaDiz(20, (i, a) => ({ g: G.top(.026, 8), c: '#f6f1ea', p: [Math.sin(a) * .29, 1.31 + Math.cos(a) * .05 - .05, Math.cos(a) * .28 + .04], lo: .9, hi: 1.15 })) },
    muska: { n: 'Işık Muskası', sl: 'neck', f: 1200, y: () => [{ g: G.halka(.3, .012, A * 2, 30), c: '#8a5a32', p: [0, 1.29, .04], r: [A / 2 + .5, 0, 0] }, { g: G.halka(.05, .014, A * 2, 16), c: '#e5b04a', p: [0, 1.16, .37] }, { g: G.kristal(.04), c: '#7dffb0', p: [0, 1.16, .375], s: [1, 1.3, .6], parla: 1 }] },
    kurkyaka: { n: 'Kürk Yaka', sl: 'neck', f: 1100, y: () => halkaDiz(16, (i, a) => ({ g: G.top(.11, 9), c: i % 2 ? '#e8e0d2' : '#d4cab8', p: [Math.sin(a) * .34, 1.34, Math.cos(a) * .3 - .02], s: [1.1, .8, 1.1], lo: .75, hi: 1.08 })) },
    zincir: { n: 'Altın Zincir', sl: 'neck', f: 1600, y: () => [...halkaDiz(16, (i, a) => ({ g: G.halka(.03, .01, A * 2, 10), c: '#ffc21a', p: [Math.sin(a) * .31, 1.26 + Math.cos(a) * .08 - .02, Math.cos(a) * .3 + .05], r: [0, a, i % 2 ? A / 2 : 0] })), { g: G.yildiz(6, .06, .03, .02, .006), c: '#ffc21a', p: [0, 1.08, .38] }] },
    /* ---- sırt ---- */
    backpack: { y: () => [{ g: G.kutu(.46, .46, .22), c: '#6a4a2a', p: [0, 1.0, -.5] }, { g: G.kubbe(.23, .5, 14), c: '#5a3d22', p: [0, 1.22, -.5], s: [1, .4, .5] }, { g: G.kutu(.3, .16, .06), c: '#5a3d22', p: [0, .9, -.62] }, ...cift({ g: G.kutu(.05, .5, .03), c: '#3a2416', p: [-.16, 1.08, -.39] })].map(q => Object.assign(q, { k: 'chest' })) },
    quiver: { y: () => [{ k: 'chest', g: G.sil(.09, .08, .58, 12), c: '#8a5a32', p: [.12, 1.12, -.48], r: [.12, 0, -.42] }, ...[0, 1, 2, 3].map(i => ({ k: 'chest', g: G.levha([[0, .06], [.025, 0], [-.025, 0]], .006, .002), c: '#f4f0e8', p: [.25 + i * .02, 1.45 - i * .01, -.52 + i * .02], r: [.12, 0, -.42] }))] },
    cape: { y: () => [{ k: 'chest', g: G.levha([[-.36, 0], [.36, 0], [.42, -.85], [0, -.95], [-.42, -.85]], .03, .01), c: '#6a2a8a', p: [0, 1.36, -.42], r: [.1, 0, 0] }, { k: 'chest', g: G.halka(.34, .035, A, 24), c: '#e5b04a', p: [0, 1.36, -.06], r: [A / 2, 0, A] }] },
    guitar: { y: () => [{ k: 'chest', g: G.top(.22, 14), c: '#b8622a', p: [-.08, .78, -.5], s: [1, 1.2, .3] }, { k: 'chest', g: G.top(.17, 14), c: '#b8622a', p: [.05, 1.05, -.5], s: [1, 1, .3] }, { k: 'chest', g: G.kutu(.06, .6, .04), c: '#5a3a1a', p: [.18, 1.4, -.5], r: [0, 0, -.35] }, { k: 'chest', g: G.sil(.05, .05, .02, 12), c: '#2a1a10', p: [-.02, .92, -.56], r: [A / 2, 0, 0] }] },
    tail: { y: () => [{ k: 'hips', g: G.boru([[0, 0, 0], [0, -.05, -.22], [0, .05, -.45], [0, .22, -.62]], .1, .05, 10), c: '#e07a2a', p: [0, .56, -.32] }, { k: 'hips', g: G.top(.1, 10), c: '#f4f0e8', p: [0, .8, -.96], s: [1, 1.3, 1] }] },
    wings: { y: () => kanat('#f4f0e8', '#dfe6f2', 0) },
    demon: { y: () => yarasaKanat('#3a1414', '#5a2020') },
    perikanat: { n: 'Peri Kanatları', sl: 'back', f: 2400, y: () => cift({ k: 'chest', g: G.yaprak(.62, .26, .012), c: '#9df0ff', p: [-.12, 1.15, -.42], r: [.25, -.5, .95], parla: 1 }, { k: 'chest', g: G.yaprak(.42, .18, .012), c: '#e3b8ff', p: [-.1, 1.0, -.42], r: [.25, -.5, 2.3], parla: 1 }) },
    yarasa: { n: 'Yarasa Kanatları', sl: 'back', f: 1500, y: () => yarasaKanat('#24202c', '#3a3248') },
    kelebek: { n: 'Kelebek Kanatları', sl: 'back', f: 1800, y: () => cift({ k: 'chest', g: G.yaprak(.53, .32, .014), c: '#1a1418', p: [-.1, 1.16, -.43], r: [.2, -.55, 1.15] }, ...[-.415, -.445].map(z => ({ k: 'chest', g: G.yaprak(.44, .25, .01), c: '#ff9a3a', p: [-.115, 1.17, z], r: [.2, -.55, 1.15] })), { k: 'chest', g: G.yaprak(.36, .21, .014), c: '#1a1418', p: [-.1, 1.0, -.43], r: [.2, -.55, 2.4] }, ...[-.415, -.445].map(z => ({ k: 'chest', g: G.yaprak(.29, .16, .01), c: '#ffd36b', p: [-.105, 1.0, z], r: [.2, -.55, 2.4] })), ...[[-.42, 1.38], [-.5, 1.26]].map(q => ({ k: 'chest', g: G.top(.028, 8), c: '#ffffff', p: [q[0], q[1], -.62], parla: 2 }))) },
    jetpak: { n: 'Jet Paket', sl: 'back', f: 2000, y: () => [{ k: 'chest', g: G.kutu(.26, .34, .14), c: '#5d6474', p: [0, 1.1, -.48] }, ...cift({ k: 'chest', g: G.kapsul(.09, .3, 12), c: '#aab3c2', p: [-.16, 1.06, -.52] }, { k: 'chest', g: G.sil(.07, .09, .08, 12), c: '#3a3f4a', p: [-.16, .82, -.52] }, { k: 'chest', g: G.alev(.07, .22, 10), c: '#ffb400', p: [-.16, .78, -.52], r: [A, 0, 0], parla: 1 }), { k: 'chest', g: G.sil(.04, .04, .02, 10), c: '#ff4d4d', p: [0, 1.18, -.56], r: [A / 2, 0, 0], parla: 1 }] },
    ejderkuyruk: { n: 'Ejder Kuyruğu', sl: 'back', f: 2600, y: () => { const P = [[0, 0, 0], [0, -.08, -.25], [.08, -.14, -.5], [.24, -.12, -.72], [.4, -.02, -.86]], O = [0, .64, -.3], cv = new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0] + O[0], p[1] + O[1], p[2] + O[2])));
      return [{ k: 'hips', g: G.boru(P, .11, .025, 10, 18), c: '#4a7a3a', p: O }, ...[.12, .3, .48, .66, .82].map((t, i) => { const q = cv.getPoint(t), d = cv.getTangent(t); return { k: 'hips', g: G.koni(.045 - i * .005, .11 - i * .01, 4), c: '#e5b04a', p: [q.x, q.y + .1 - t * .07, q.z], r: [Math.atan2(-d.z, d.y) * .5 - .6, 0, 0] }; }),
        { k: 'hips', g: G.levha([[0, 0], [.09, .07], [.17, 0], [.09, -.07]], .022, .007), c: '#e5b04a', p: [.42, .62, -1.17], r: [0, -.7, 0] }]; } },
    kilicc: { n: 'Çapraz Kılıçlar', sl: 'back', f: 1700, y: () => cift({ k: 'chest', g: G.kutu(.05, .8, .015), c: '#d8dee8', p: [-.02, 1.12, -.5], r: [0, 0, .55], lo: .9, hi: 1.25 }, { k: 'chest', g: G.kutu(.16, .03, .04), c: '#e5b04a', p: [-.19, 1.39, -.5], r: [0, 0, .55] }, { k: 'chest', g: G.sil(.022, .022, .16, 8), c: '#3a2416', p: [-.25, 1.48, -.5], r: [0, 0, .55] }) },
  };
  /* taç (Terzi tacı ve Goliath'ın tacı ortak) */
  function tac(alt, tas, b = 1) { return [{ g: G.sil(.44 * b, .42 * b, .16, 28, true), c: alt, p: [0, 2.04, 0], iki: 1, lo: .8, hi: 1.2 }, kenar(.44 * b, 1.965, alt, .025),
    ...halkaDiz(8, (i, a) => ({ g: G.koni(.07, .2 + (i % 2 ? 0 : .08), 4), c: alt, p: [Math.sin(a) * .43 * b, 2.2 + (i % 2 ? 0 : .04), Math.cos(a) * .43 * b] })),
    ...halkaDiz(8, (i, a) => ({ g: G.top(.026, 8), c: alt, p: [Math.sin(a) * .43 * b, 2.33 + (i % 2 ? -.04 : .04), Math.cos(a) * .43 * b] })),
    ...halkaDiz(4, (i, a) => ({ g: G.kristal(.045), c: tas[i % tas.length], p: [Math.sin(a) * .45 * b, 2.03, Math.cos(a) * .45 * b], r: [0, a, 0], s: [1, 1.2, .6], parla: 1 }))]; }
  /* tüylü kanat: üç sıra tüy */
  function kanat(c1, c2, parla) { const L = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const u = (.95 - i * .1) * (1 - r * .2); L.push({ k: 'chest', g: G.yaprak(u * .55, .07, .014), c: r % 2 ? c2 : c1, p: [-.14 - i * .12 - r * .02, 1.2 + i * .045 - r * .06, -.46 - i * .03], r: [.2, -.4, 1.05 + i * .2 + r * .2], parla }); } return cift(...L); }
  function yarasaKanat(c1, c2) { const zar = []; for (let i = 0; i <= 10; i++) { const t = i / 10; zar.push([-t * .78, .32 * Math.sin(t * A * .9) + .02 - t * .05]); } for (let i = 10; i >= 0; i--) { const t = i / 10; zar.push([-t * .78, -.38 * t + .08 * Math.abs(Math.sin(t * A * 3))]); }
    return cift({ k: 'chest', g: G.levha(zar, .014, .004), c: c2, p: [-.1, 1.22, -.44], r: [.15, .45, .2], iki: 1 }, { k: 'chest', g: G.boru([[0, 0, 0], [-.3, .2, 0], [-.78, .25, 0]], .025, .012, 6, 10), c: c1, p: [-.1, 1.22, -.44], r: [.15, .45, .2] }); }
  /* görünüş alanı → eşya parçaları (bilinmeyen id: yok) */
  function esya(id) { const e = ESYA[id]; return e ? e.y() : []; }
  /* yalnızca 3B olan yeni eşyalar (Terzi'de yok): fiyat ve ad listesi */
  const YENI = Object.keys(ESYA).filter(k => ESYA[k].sl).map(k => ({ id: k, n: ESYA[k].n, sl: ESYA[k].sl, p: ESYA[k].f }));

  /* =====================================================================
     KOSTÜM PAKETLERİ: Yaxest Games mağazasındaki karakterlerin 3B hâlleri
     Sahiplik sitedeki karakterle aynı (YX.owns('sp:'+shop)). Paket takılıyken sınıf zırhı ve tekil kostümler gizlenir.
     ===================================================================== */
  const ust = (c, r = .52, y = 1.8, a = .45) => ({ g: G.kubbe(r, a, 26), c, p: [0, y, -.02], s: [1, .86, 1.03], lo: .75, hi: 1.08 });
  const PAK = {
    ninja: { n: 'Siber Ninja', shop: 'ninja', kiy: [.66, .35, .36], sac: '#16161c', y: () => [
      ust('#1c1f2b'), { g: G.sil(.47, .47, .085, 30, true, -A * .36, A * .72), c: '#38e8ff', p: [0, 1.605, -.03], iki: 1, parla: 1 },
      { g: G.sil(.48, .48, .025, 30, true, -A * .38, A * .76), c: '#1c1f2b', p: [0, 1.66, -.03], iki: 1 }, { g: G.sil(.46, .41, .22, 30, true, -A * .4, A * .8), c: '#1c1f2b', p: [0, 1.46, -.01], iki: 1 },
      { g: G.sil(.5, .47, .42, 30, true, A * .45, A * 1.1), c: '#1c1f2b', p: [0, 1.6, -.03], iki: 1, lo: .7, hi: .95 },
      { g: G.halka(.5, .03, A * 2, 36), c: '#a64dff', p: [0, 1.9, -.02], r: [A / 2 - .1, 0, 0], parla: 1 },
      ...cift({ g: G.levha([[0, 0], [.04, 0], [.07, -.36], [.02, -.34]], .015, .005), c: '#a64dff', p: [-.03, 1.88, -.52], r: [-.35, .15, -.15], parla: 1 }),
      ...cift({ k: 'chest', g: G.kutu(.045, .9, .012), c: '#38e8ff', p: [-.02, 1.05, -.5], r: [0, 0, .5], parla: 1 }, { k: 'chest', g: G.kutu(.14, .03, .04), c: '#2a2f3a', p: [-.24, 1.43, -.5], r: [0, 0, .5] }, { k: 'chest', g: G.sil(.022, .022, .17, 8), c: '#1c1f2b', p: [-.3, 1.52, -.5], r: [0, 0, .5] }),
      ...cift({ k: 'upperarmr', g: G.kubbe(.2, .5), c: '#2a2f3a', p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.05, .6, 1.1] }, { k: 'upperarmr', g: G.halka(.2, .012, A * 2, 26), c: '#38e8ff', p: [-.36, 1.26, 0], r: [A / 2, 0, .4], s: [1.05, 1.1, 1], parla: 1 },
        { k: 'lowerarmr', g: G.sil(.15, .13, .18, 16, true), c: '#1c1f2b', p: [-.7, 1.18, 0], r: [0, 0, A / 2], iki: 1 }, { k: 'lowerarmr', g: G.halka(.15, .01, A * 2, 20), c: '#38e8ff', p: [-.62, 1.18, 0], r: [0, A / 2, 0], parla: 1 }),
      { k: 'hips', g: G.halka(.36, .045, A * 2, 30), c: '#a64dff', p: [0, .62, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.kristal(.04), c: '#38e8ff', p: [0, .62, .4], s: [1.2, 1, .5], parla: 1 }] },
    cadi: { n: 'Ateş Cadısı', shop: 'cadi', kiy: [.98, 1.15, .72], sac: '#ff7a1f', y: () => [
      { g: G.sil(.88, .88, .03, 32), c: '#1e1622', p: [0, 2.0, 0], lo: .8, hi: 1 }, { g: G.koni(.45, .64, 24), c: '#1e1622', p: [0, 2.32, -.04], r: [-.12, 0, 0] }, { g: G.boru([[0, 0, 0], [.02, .14, -.06], [.1, .24, -.2], [.22, .22, -.3]], .13, .012, 10), c: '#1e1622', p: [0, 2.58, -.08] },
      { g: G.sil(.46, .46, .08, 24), c: '#ff7a1f', p: [0, 2.05, 0], parla: 1 }, { g: G.alev(.05, .16, 10), c: '#ffd36b', p: [0, 2.03, .47], r: [.3, 0, 0], parla: 1 },
      ...cift({ k: 'chest', g: G.alev(.06, .2, 10), c: '#ff7a1f', p: [-.58, 1.52, -.12], parla: 1 }, { k: 'chest', g: G.alev(.035, .12, 8), c: '#ffd36b', p: [-.5, 1.68, .02], parla: 1 }),
      { g: G.halka(.3, .012, A * 2, 30), c: '#e5b04a', p: [0, 1.29, .04], r: [A / 2 + .5, 0, 0] }, { g: G.kristal(.045), c: '#ff7a1f', p: [0, 1.16, .37], s: [1, 1.4, .6], parla: 1 },
      { k: 'hips', g: G.halka(.36, .04, A * 2, 30), c: '#2a1418', p: [0, .62, 0], r: [A / 2, 0, 0] },
      { k: 'hips', g: G.levha([[-.15, 0], [.15, 0], [.13, -.38], [.05, -.32], [0, -.42], [-.05, -.32], [-.13, -.38]], .02, .008), c: '#8a1a2a', p: [0, .6, .37], r: [.08, 0, 0] },
      { k: 'hips', g: G.levha([[-.22, 0], [.22, 0], [.2, -.4], [.08, -.34], [0, -.46], [-.08, -.34], [-.2, -.4]], .02, .008), c: '#8a1a2a', p: [0, .6, -.37], r: [-.1, 0, 0] },
      ...cift({ k: 'upperlegr', g: G.levha([[-.1, 0], [.1, 0], [.09, -.3], [0, -.36], [-.09, -.3]], .02, .008), c: '#6e1422', p: [-.3, .58, 0], r: [0, A / 2, .1] }, { k: 'lowerarmr', g: G.alev(.06, .16, 10), c: '#ff7a1f', p: [-.84, 1.18, 0], r: [0, 0, A / 2], parla: 1 })] },
    samuray: { n: 'Neon Samuray', shop: 'samuray', kiy: [.5, .75, .5], sac: '#1fd8c8', y: () => [
      { g: G.top(.11, 12), c: '#1fd8c8', p: [0, 2.12, -.24] }, { g: G.sil(.05, .05, .06, 10), c: '#1a1f2e', p: [0, 2.06, -.25], r: [.6, 0, 0] },
      { g: G.sil(.5, .49, .1, 36, true), c: '#1a1f2e', p: [0, 1.84, -.02], r: [-.1, 0, 0], iki: 1 }, { g: G.sil(.505, .505, .018, 36, true), c: '#38e8ff', p: [0, 1.845, -.02], r: [-.1, 0, 0], iki: 1, parla: 1 },
      ...cift({ g: G.levha([[0, 0], [.05, 0], [.08, -.3], [.03, -.28]], .015, .005), c: '#1a1f2e', p: [-.04, 1.86, -.52], r: [-.3, .15, -.12] }),
      ...cift(...[0, 1, 2].map(j => ({ k: 'upperarmr', g: G.levha([[-.15, 0], [.15, 0], [.15, -.1], [-.15, -.1]], .025, .008), c: j % 2 ? '#2a5560' : '#1f3a40', p: [-.42 - j * .05, 1.4 - j * .1, 0], r: [A / 2, 0, .55 + j * .12], s: [1, 1, 1] })),
        { k: 'upperarmr', g: G.kutu(.32, .012, .012), c: '#38e8ff', p: [-.53, 1.16, 0], r: [0, A / 2, .79], parla: 1 }),
      ...[-1, 0, 1].map(j => ({ k: 'hips', g: G.levha([[-.1, 0], [.1, 0], [.1, -.24], [-.1, -.24]], .025, .008), c: j ? '#1f3a40' : '#2a5560', p: [j * .19, .6, .36 - Math.abs(j) * .06], r: [.12, j * .5, 0] })),
      { k: 'hips', g: G.kutu(.42, .012, .012), c: '#38e8ff', p: [0, .37, .4], parla: 1 },
      { k: 'hips', g: G.sil(.035, .03, .9, 10), c: '#14181f', p: [.36, .5, .1], r: [.2, 0, 1.25] }, { k: 'hips', g: G.kutu(.02, .86, .02), c: '#38e8ff', p: [.37, .51, .14], r: [.2, 0, 1.25], parla: 1 }, { k: 'hips', g: G.sil(.025, .025, .22, 8), c: '#e5b04a', p: [-.04, .66, .2], r: [.2, 0, 1.25] },
      { k: 'chest', g: G.halka(.08, .012, A * 2, 22), c: '#38e8ff', p: [0, 1.18, .345], parla: 1 }, { k: 'chest', g: G.hilal(.05, .01), c: '#38e8ff', p: [0, 1.18, .35], parla: 1 }] },
    prenses: { n: 'Kozmik Prenses', shop: 'prenses', kiy: [.78, .95, .85], sac: '#b58cff', pel: 1, y: () => [
      { g: G.sil(.46, .46, .045, 30, true, -A * .38, A * .76), c: '#e5b04a', p: [0, 1.95, -.02], iki: 1 },
      ...[-2, -1, 1, 2].map(j => ({ g: G.yildiz(5, .035, .016, .012, .004), c: '#fff2a8', p: [Math.sin(j * .34) * .47, 1.99 + (2 - Math.abs(j)) * .02, Math.cos(j * .34) * .47 - .02], r: [0, j * .34, 0], parla: 1 })),
      { g: G.yildiz(5, .07, .03, .018, .006), c: '#ffe27a', p: [0, 2.04, .47], parla: 1 }, { g: G.kristal(.025), c: '#c03aff', p: [0, 2.04, .49], parla: 1 },
      ...[[-.62, 1.85, .1, .05], [.6, 1.6, -.1, .04], [.2, 2.25, -.38, .035]].map(q => ({ k: 'chest', g: G.yildiz(4, q[3], q[3] * .35, .01, .003), c: '#fff6c8', p: [q[0], q[1], q[2]], parla: 1 })),
      ...cift({ k: 'upperarmr', g: G.top(.15, 14), c: '#c9a8ff', p: [-.36, 1.3, 0], s: [1.1, .75, 1.1] }, { k: 'upperarmr', g: G.halka(.15, .014, A * 2, 22), c: '#e5b04a', p: [-.36, 1.25, 0], r: [A / 2, 0, .3], s: [1.1, 1.1, 1] }),
      { k: 'hips', g: G.halka(.36, .03, A * 2, 30), c: '#e5b04a', p: [0, .62, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.yildiz(5, .06, .025, .015, .005), c: '#ffe27a', p: [0, .62, .38], parla: 1 },
      { k: 'chest', g: G.kristal(.05), c: '#c03aff', p: [0, 1.22, .36], s: [1, 1.3, .5], parla: 1 }, { k: 'chest', g: G.halka(.06, .012, A * 2, 18), c: '#e5b04a', p: [0, 1.22, .35] }] },
    buz: { n: 'Buz Kraliçesi', shop: 'buz', kiy: [.55, .4, 1.25], sac: '#eef6ff', pel: 1, y: () => [
      ...halkaDiz(11, (i, a) => { const on = Math.cos(a); return { g: G.kristal(.065), c: i % 2 ? '#bfeaff' : '#e8f8ff', p: [Math.sin(a) * .43, 2.04 + Math.max(0, on) * .08, on * .43 - .02], s: [.55, 1.6 + Math.max(0, on) * 1.6, .55], parla: 1 }; }), kenar(.44, 1.98, '#9fd8f0', .025, -.02),
      ...cift({ k: 'upperarmr', g: G.kristal(.09), c: '#cfefff', p: [-.36, 1.38, 0], s: [.6, 1.7, .6], r: [0, 0, .35], parla: 1 }, { k: 'upperarmr', g: G.kristal(.065), c: '#9fd8f0', p: [-.46, 1.34, .08], s: [.6, 1.6, .6], r: [.3, 0, .7] }, { k: 'upperarmr', g: G.kristal(.06), c: '#9fd8f0', p: [-.45, 1.33, -.09], s: [.6, 1.5, .6], r: [-.3, 0, .8] }, { k: 'upperarmr', g: G.kubbe(.2, .5), c: '#dff2ff', p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.05, .55, 1.1] },
        { k: 'lowerarmr', g: G.halka(.14, .03, A * 2, 20, 6), c: '#bfeaff', p: [-.74, 1.18, 0], r: [0, A / 2, 0] }),
      { g: G.halka(.3, .012, A * 2, 30), c: '#9fd8f0', p: [0, 1.29, .04], r: [A / 2 + .5, 0, 0] }, { k: 'chest', g: G.yildiz(6, .075, .03, .015, .005), c: '#e8f8ff', p: [0, 1.17, .37], parla: 1 },
      { k: 'hips', g: G.halka(.36, .035, A * 2, 30), c: '#bfeaff', p: [0, .62, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.kristal(.05), c: '#e8f8ff', p: [0, .62, .38], s: [1.2, 1, .5], parla: 1 }] },
    kaya: { n: 'Titan King Goliath', shop: 'kaya', kiy: [.0, 1.15, .72], sac: '#3a2416', pel: 1, y: () => [
      ...tac('#ffc21a', ['#e8473f', '#3a8ae2'], 1.06),
      ...halkaDiz(16, (i, a) => ({ k: 'chest', g: G.top(.12, 9), c: '#f6f2ea', p: [Math.sin(a) * .36, 1.36, Math.cos(a) * .31 - .03], s: [1.1, .85, 1.1], lo: .8, hi: 1.08 })),
      ...[.2, .9, 1.6, 2.4, 3.1, 3.9, 4.6, 5.4].map(a => ({ k: 'chest', g: G.kapsul(.018, .03, 6), c: '#1a1416', p: [Math.sin(a) * .4, 1.33, Math.cos(a) * .35 - .03] })),
      ...cift({ k: 'upperarmr', g: G.kubbe(.25, .55), c: '#e5b04a', p: [-.38, 1.27, 0], r: [0, 0, .4], s: [1.1, .72, 1.15], lo: .75, hi: 1.2 }, { k: 'upperarmr', g: G.halka(.25, .02, A * 2, 30), c: '#c08a2e', p: [-.38, 1.27, 0], r: [A / 2, 0, .4], s: [1.1, 1.15, 1] }, { k: 'upperarmr', g: G.kristal(.04), c: '#e8473f', p: [-.43, 1.43, .1], parla: 1 }),
      { k: 'chest', g: G.boru([[-.3, 1.34, .27], [-.16, 1.15, .37], [0, 1.08, .39], [.16, 1.15, .37], [.3, 1.34, .27]], .018, .018, 6, 14), c: '#ffc21a', p: [0, 0, 0] }, { k: 'chest', g: G.sil(.07, .07, .02, 18), c: '#ffc21a', p: [0, 1.06, .39], r: [A / 2, 0, 0] }, { k: 'chest', g: G.kristal(.035), c: '#e8473f', p: [0, 1.06, .405], parla: 1 },
      { k: 'hips', g: G.sil(.365, .355, .1, 28, true), c: '#c08a2e', p: [0, .61, 0], iki: 1 }, { k: 'hips', g: G.kutu(.2, .13, .04), c: '#ffc21a', p: [0, .61, .365] }, { k: 'hips', g: G.kristal(.035), c: '#3a8ae2', p: [0, .61, .39], parla: 1 }] },
    sultan: { n: 'Altın Sultan', shop: 'sultan', kiy: [.1, 1.25, 1.0], sac: '#1a1416', y: () => [
      { g: G.top(.53, 22), c: '#f4ead8', p: [0, 1.98, -.02], s: [1, .62, 1.03], lo: .78, hi: 1.08 }, ...[0, 1, 2].map(j => ({ g: G.halka(.5 - j * .05, .05, A * 2, 30), c: j % 2 ? '#e8dcc6' : '#f4ead8', p: [0, 1.93 + j * .09, -.02], r: [A / 2 - .18 + j * .14, 0, 0] })),
      { g: G.sil(.06, .06, .03, 16), c: '#e5b04a', p: [0, 2.03, .47], r: [A / 2 - .2, 0, 0] }, { g: G.kristal(.05), c: '#e8473f', p: [0, 2.03, .5], s: [1, 1.2, .6], parla: 1 },
      { g: G.yaprak(.34, .06, .015), c: '#ffffff', p: [.02, 2.06, .44], r: [-.3, 0, -.2] }, { g: G.yaprak(.26, .045, .015), c: '#e5b04a', p: [-.04, 2.06, .44], r: [-.25, 0, .25] },
      { k: 'chest', g: G.boru([[-.34, 1.34, .1], [-.2, 1.2, .35], [0, 1.0, .385], [.2, .8, .37], [.33, .68, .2]], .05, .05, 8, 16), c: '#e5b04a', p: [0, 0, 0], lo: .85, hi: 1.15 },
      ...cift({ k: 'upperarmr', g: G.sil(.19, .21, .05, 22), c: '#e5b04a', p: [-.38, 1.38, 0], r: [0, 0, .35] }, ...[0, 1, 2, 3, 4, 5].map(j => ({ k: 'upperarmr', g: G.sil(.014, .014, .12, 6), c: '#ffd36b', p: [-.52 - Math.sin(.35) * .1, 1.29 - Math.cos(j / 5 * A) * .0, (j - 2.5) * .06], r: [0, 0, .35] }))),
      { k: 'hips', g: G.sil(.375, .365, .14, 28, true), c: '#b8322e', p: [0, .62, 0], iki: 1 }, { k: 'hips', g: G.halka(.37, .018, A * 2, 30), c: '#e5b04a', p: [0, .69, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.halka(.36, .018, A * 2, 30), c: '#e5b04a', p: [0, .55, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.kristal(.045), c: '#3fbf6a', p: [0, .62, .39], s: [1, 1.2, .6], parla: 1 }] },
    kaan: { n: 'Flame Master Ignis', shop: 'kaan', kiy: [.05, .5, .42], sac: '#ff6a1f', y: () => [
      ...halkaDiz(9, (i, a) => { const on = Math.cos(a); return { g: G.alev(.075, .3 + Math.max(0, on) * .22, 12), c: i % 2 ? '#ff7a1f' : '#ffb400', p: [Math.sin(a) * .33, 1.98 + Math.max(0, on) * .02, on * .33 - .04], r: [-on * .25, 0, -Math.sin(a) * .25], parla: 1 }; }), { g: G.alev(.11, .48, 12), c: '#ffd36b', p: [0, 2.02, -.02], parla: 1 },
      ...cift({ k: 'upperarmr', g: G.kubbe(.21, .5), c: '#2a2224', p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.05, .62, 1.1] }, { k: 'upperarmr', g: G.alev(.09, .3, 12), c: '#ff7a1f', p: [-.38, 1.34, 0], r: [0, 0, .35], parla: 1 }, { k: 'upperarmr', g: G.alev(.055, .2, 10), c: '#ffd36b', p: [-.45, 1.3, .07], r: [0, 0, .6], parla: 1 },
        { k: 'lowerarmr', g: G.sil(.16, .14, .2, 16, true), c: '#2a2224', p: [-.72, 1.18, 0], r: [0, 0, A / 2], iki: 1 }, { k: 'lowerarmr', g: G.halka(.158, .014, A * 2, 20), c: '#ff7a1f', p: [-.64, 1.18, 0], r: [0, A / 2, 0], parla: 1 }, { k: 'lowerarmr', g: G.halka(.148, .014, A * 2, 20), c: '#ff7a1f', p: [-.8, 1.18, 0], r: [0, A / 2, 0], parla: 1 }, { k: 'lowerarmr', g: G.kristal(.035), c: '#ffb400', p: [-.72, 1.18, .16], parla: 1 }),
      { k: 'chest', g: G.halka(.09, .016, A * 2, 22), c: '#3a2a24', p: [0, 1.17, .34] }, { k: 'chest', g: G.kristal(.055), c: '#ff7a1f', p: [0, 1.17, .36], s: [1, 1.3, .5], parla: 1 },
      { k: 'hips', g: G.halka(.36, .04, A * 2, 30), c: '#2a2224', p: [0, .62, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.alev(.04, .14, 8), c: '#ffb400', p: [0, .6, .39], parla: 1 }] },
    arya: { n: 'Sun Goddess Solara', shop: 'arya', kiy: [.12, .3, 1.3], sac: '#ffd36b', y: () => [
      { g: G.yildiz(18, .62, .46, .015, .006), c: '#ffd36b', p: [0, 1.82, -.52], parla: 1 }, { g: G.sil(.45, .45, .03, 40), c: '#fff2c0', p: [0, 1.82, -.51], r: [A / 2, 0, 0], parla: 1 }, { g: G.halka(.5, .02, A * 2, 40), c: '#ffb400', p: [0, 1.82, -.5], parla: 1 },
      { g: G.sil(.46, .46, .04, 30, true, -A * .4, A * .8), c: '#e5b04a', p: [0, 1.93, -.02], iki: 1 }, { g: G.sil(.05, .05, .02, 18), c: '#ffb400', p: [0, 1.95, .47], r: [A / 2 - .1, 0, 0], parla: 1 },
      ...kanat('#ffd36b', '#f2c24e', 0),
      { g: G.halka(.3, .012, A * 2, 30), c: '#e5b04a', p: [0, 1.29, .04], r: [A / 2 + .5, 0, 0] }, { k: 'chest', g: G.yildiz(10, .07, .045, .015, .005), c: '#ffd36b', p: [0, 1.16, .37], parla: 1 },
      ...cift({ k: 'upperarmr', g: G.kubbe(.19, .5), c: '#f2c24e', p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.05, .55, 1.1] }, ...[0, 1, 2].map(j => ({ k: 'upperarmr', g: G.koni(.025, .14, 4), c: '#ffd36b', p: [-.44 - j * .03, 1.38 - j * .05, (j - 1) * .08], r: [0, 0, .7 + j * .15] }))),
      { k: 'hips', g: G.halka(.36, .035, A * 2, 30), c: '#e5b04a', p: [0, .62, 0], r: [A / 2, 0, 0] }, { k: 'hips', g: G.levha([[-.13, 0], [.13, 0], [.11, -.42], [0, -.48], [-.11, -.42]], .02, .008), c: '#fff6e0', p: [0, .6, .37], r: [.06, 0, 0] }] },
    zehra: { n: 'Dragon Queen Drakena', shop: 'zehra', kiy: [.99, 1.2, .78], sac: '#6a1424', y: () => [
      ...cift({ g: G.boru([[0, 0, 0], [-.04, .12, -.08], [-.08, .22, -.24], [-.06, .24, -.42]], .065, .012, 9), c: '#2a1418', p: [-.2, 2.04, .1], lo: .8, hi: 1.1 }, { g: G.koni(.02, .08, 6), c: '#e5b04a', p: [-.26, 2.29, -.33], r: [-1.6, 0, 0] }),
      ...yarasaKanat('#2a1418', '#a8202e'),
      ...cift(...[0, 1, 2].map(j => ({ k: 'upperarmr', g: G.kubbe(.17 - j * .02, .5, 14), c: j % 2 ? '#a8202e' : '#6a1424', p: [-.34 - j * .08, 1.3 - j * .07, 0], r: [0, 0, .4 + j * .3], s: [1.05, .6, 1.1] })), { k: 'upperarmr', g: G.koni(.03, .12, 5), c: '#e5b04a', p: [-.37, 1.45, 0], r: [0, 0, .3] }),
      { k: 'chest', g: G.levha([[0, .1], [.08, 0], [0, -.1], [-.08, 0]], .02, .008), c: '#e5b04a', p: [0, 1.17, .35] }, { k: 'chest', g: G.kristal(.05), c: '#ff2a4a', p: [0, 1.17, .37], s: [.9, 1.3, .5], parla: 1 },
      { k: 'hips', g: G.boru([[0, 0, 0], [0, -.12, -.25], [.1, -.28, -.5], [.26, -.38, -.68], [.42, -.42, -.8]], .1, .02, 10, 18), c: '#6a1424', p: [0, .62, -.3] }, { k: 'hips', g: G.levha([[0, 0], [.08, .06], [.14, 0], [.08, -.06]], .02, .006), c: '#e5b04a', p: [.47, .2, -1.13], r: [0, -.6, 0] },
      { k: 'hips', g: G.halka(.36, .035, A * 2, 30), c: '#2a1418', p: [0, .62, 0], r: [A / 2, 0, 0] }] },
    /* KURUCU: yalnız kurucu hesabına açık (ozel). Uzun koyu palto, beyaz gömlek önü, yüksek yaka, altın yıldırım rozeti ve omuzlarda süzülen mavi şimşekler.
       Sunucu (server/worker.js) kurucu olmayan hesabın görünümünden bu paketi siler. */
    kurucu: { n: 'Yaxest · Kurucu', ozel: 'kurucu', kiy: [.66, .1, .22], sac: '#2a1a12', goz: '#8f7a3a', y: (gozluk) => {
      /* Kurucunun kendisi: hacimli koyu kıvırcık saç, ince bıyık ve keçi sakal; parlak siyah deri uzun ceket, kalkık yaka,
         siyah balıkçı yaka, altın zincir ucunda parlayan yıldırım; ela gözler; gözlüklü sürümde altın çerçeveli koyu güneş gözlüğü */
      const SAC = '#2a1a12', SAC2 = '#3b2618', DER = '#1d1b22', DER2 = '#2b2833', KAZ = '#121116', ALT = '#ffd23f', GUM = '#cfd3da';
      const simsek = [[0, .22], [.08, .22], [.035, .05], [.1, .05], [-.05, -.22], [-.005, -.02], [-.065, -.02]];
      const yil = (k) => simsek.map(q => [q[0] * k, q[1] * k]);
      /* kıvırcıklar: başın üstünü ve arkasını saran yarım küre üzerinde fibonacci dağılımı; alın önünde gözlere inmez */
      const bukle = [], n = 74;
      for (let i = 0; i < n; i++) {
        const y0 = 1 - i / (n - 1) * 1.25, r = Math.sqrt(Math.max(0, 1 - y0 * y0)), f = i * 2.39996, x = Math.cos(f) * r, z = Math.sin(f) * r;
        const px = x * .5, py = 1.88 + y0 * .5, pz = z * .55 - .04;
        if (pz > .14 && py < 1.98) continue; if (py < 1.82 && pz > -.2) continue; if (py < 1.55) continue;
        const k = .085 + ((i * 37) % 7) * .008;
        bukle.push({ g: G.top(k, 9), c: i % 3 ? SAC : SAC2, p: [px * 1.08, py, pz * 1.06], s: [1, .9, 1], lo: .62, hi: 1.12 });
      }
      /* gözlük camı: yuvarlatılmış yamuk */
      const cam = [[-.085, .045], [.085, .045], [.08, -.02], [.05, -.05], [-.05, -.05], [-.08, -.02]];
      const zincir = [[-.15, 1.34, .36], [-.12, 1.3, .375], [-.06, 1.22, .405], [0, 1.2, .41], [.06, 1.22, .405], [.12, 1.3, .375], [.15, 1.34, .36]];
      return [
        /* saç: koyu kubbe + kıvırcık yığını + alnına düşen birkaç bukle + favoriler */
        { g: G.kubbe(.53, .5, 28), c: SAC, p: [0, 1.85, -.03], s: [1.04, .9, 1.08], lo: .6, hi: 1 },
        { g: G.kubbe(.5, .5, 24), c: SAC, p: [0, 1.82, -.12], r: [-A / 2 - .35, 0, 0], s: [1.04, 1, .8], lo: .6, hi: 1 },
        ...bukle,
        ...[[-.22, 1.94, .38, .085], [-.06, 1.97, .42, .095], [.11, 1.95, .4, .09], [.26, 1.92, .32, .08], [-.34, 1.9, .27, .08]].map(q => ({ g: G.top(q[3], 9), c: SAC2, p: [q[0], q[1], q[2]], lo: .62, hi: 1.12 })),
        ...cift({ g: G.kapsul(.04, .12, 8), c: SAC, p: [-.44, 1.72, .1], r: [0, -.25, 0] }),
        /* ince bıyık ve keçi sakal */
        { g: G.boru([[-.08, 1.492, .355], [-.04, 1.503, .372], [0, 1.506, .377], [.04, 1.503, .372], [.08, 1.492, .355]], .011, .008, 8), c: SAC, p: [0, 0, 0] },
        { g: G.kutu(.03, .035, .016), c: SAC, p: [0, 1.428, .368], bk: 1.9 },
        { g: G.top(.05, 10), c: SAC, p: [0, 1.372, .345], s: [1.25, 1.05, .6] },
        /* güneş gözlüğü (gözlüklü sürümde): altın çerçeve, koyu parlak cam, köprü ve saplar */
        ...(!gozluk ? [] : [...cift({ g: G.levha(cam.map(q => [q[0] * 1.14, q[1] * 1.18]), .012, .004), c: ALT, p: [-.135, 1.615, .392], r: [0, -.12, 0] },
          { g: G.levha(cam, .014, .004), c: '#0b0b10', p: [-.135, 1.615, .402], r: [0, -.12, 0], lo: .7, hi: 1.6 },
          { g: G.kutu(.012, .012, .2), c: ALT, p: [-.335, 1.635, .26], r: [0, -.1, 0] }),
        { g: G.boru([[-.045, 1.645, .405], [0, 1.655, .41], [.045, 1.645, .405]], .008, .008, 6), c: ALT, p: [0, 0, 0] }]),
        /* uzun deri ceket eteği: önü açık, dizlerin altına iner; kenarında ince altın biye */
        { k: 'hips', g: G.sil(.375, .49, .7, 30, true, .36, A * 2 - .72), c: DER, p: [0, .32, -.01], iki: 1, lo: .45, hi: 1.3 },
        { k: 'hips', g: G.halka(.375, .04, A * 2, 30), c: DER2, p: [0, .66, 0], r: [A / 2, 0, 0], lo: .5, hi: 1.25 },
        { k: 'hips', g: G.halka(.49, .012, A * 2 - .72, 30), c: ALT, p: [0, -.03, -.01], r: [A / 2, 0, .36 - A / 2] },
        /* siyah balıkçı yaka */
        { k: 'chest', g: G.levha([[-.1, .28], [.1, .28], [.08, -.3], [-.08, -.3]], .02, .006), c: KAZ, p: [0, 1.05, .378], r: [-.05, 0, 0] },
        { k: 'chest', g: G.sil(.25, .3, .22, 24), c: KAZ, p: [0, 1.47, 0] },
        { k: 'chest', g: G.halka(.255, .035, A * 2, 24), c: KAZ, p: [0, 1.58, 0], r: [A / 2, 0, 0] },
        /* altın zincir ve ucunda parlayan yıldırım (kurucu dokunuşu) */
        { k: 'chest', g: G.boru(zincir, .011, .011, 6, 20), c: ALT, p: [0, 0, 0] },
        { k: 'chest', g: G.levha(yil(.36), .02, .005), c: ALT, p: [0, 1.11, .425], parla: 2 },
        /* kalkık deri yaka: boynun arkasını ve yanlarını sarar, önü açık */
        { k: 'chest', g: G.sil(.36, .29, .28, 28, true, .95, A * 2 - 1.9), c: DER2, p: [0, 1.55, -.02], iki: 1, lo: .5, hi: 1.3 },
        /* geniş deri yakalar */
        ...cift({ k: 'chest', g: G.levha([[0, .3], [-.12, .26], [-.18, .1], [-.12, .08], [-.16, -.3], [-.04, -.32]], .03, .01), c: DER2, p: [-.1, 1.07, .385], r: [-.05, -.2, -.04], lo: .5, hi: 1.3 }),
        /* omuzlar: deri vatka, üstünde iki gümüş perçin; kol ağızları */
        ...cift({ k: 'upperarmr', g: G.kubbe(.2, .5), c: DER, p: [-.36, 1.26, 0], r: [0, 0, .4], s: [1.08, .55, 1.12], lo: .45, hi: 1.3 },
          { k: 'upperarmr', g: G.top(.022, 8), c: GUM, p: [-.4, 1.34, .1] },
          { k: 'upperarmr', g: G.top(.022, 8), c: GUM, p: [-.4, 1.34, -.1] },
          { k: 'lowerarmr', g: G.sil(.15, .14, .14, 18, true), c: DER2, p: [-.8, 1.18, 0], r: [0, 0, A / 2], iki: 1, lo: .5, hi: 1.25 }),
      ];
    } },
    /* aynı kurucu, altın çerçeveli güneş gözlüğüyle */
    kurucug: { n: 'Yaxest · Kurucu (gözlüklü)', ozel: 'kurucu', kiy: [.66, .1, .22], sac: '#2a1a12', goz: '#8f7a3a', y: () => PAK.kurucu.y(true) },
  };
  function paket(id) { const p = PAK[id]; return p ? { pak: p, parcalar: p.y() } : null; }

  /* =====================================================================
     ÖZEL YOLDAŞLAR (pet): yordamsal, köşe renkli, büyük gözlü sevimli üslup. Ölçü: ~1 birim boy, ayak y=0, +z'ye bakar.
     uc: havada süzülür, zip: zıplayarak yürür
     ===================================================================== */
  const goz = (x, y, z, r, iris = '#1b1626', ry = 0) => cift({ g: G.top(r, 14), c: iris, p: [x, y, z], s: [1, 1.12, .62], r: [0, ry, 0], lo: .9, hi: 1.05 }).concat(cift({ g: G.top(r * .34, 8), c: '#ffffff', p: [x - r * .3, y + r * .38, z + r * .5], parla: 2 }), cift({ g: G.top(r * .14, 6), c: '#ffffff', p: [x + r * .3, y - r * .3, z + r * .55], parla: 2 }));
  const PET = {
    pitik: { n: 'Pıtık', zip: 1, y: () => { const Y = '#ffd23f', Y2 = '#ffe98a';
      return [{ g: G.lathe([[0, 0], [.3, .01], [.37, .1], [.36, .24], [.28, .4], [.16, .52], [.06, .6], [0, .64]], 28), c: Y, p: [0, 0, 0], lo: .78, hi: 1.12 },
        { g: G.top(.05, 10), c: '#ffffff', p: [.17, .45, .22], s: [1, 1.5, .5], r: [0, .5, -.4], parla: 2 },
        ...goz(-.11, .3, .315, .058), { g: G.halka(.035, .011, A, 12), c: '#8a4a3a', p: [0, .225, .35], r: [0, 0, A] }, ...cift({ g: G.top(.045, 10), c: '#ff9f6a', p: [-.2, .24, .3], s: [1, .6, .4] }),
        { g: G.sil(.012, .016, .1, 6), c: '#5a8a3a', p: [0, .66, 0] }, ...cift({ g: G.yaprak(.11, .045), c: '#6fbf73', p: [.01, .7, 0], r: [0, 0, -1.1] }),
        ...[[.3, .05, .2], [-.33, .04, -.05], [.12, .03, -.33]].map(p => ({ g: G.top(.05, 10), c: Y, p, s: [1, .7, 1] }))]; } },
    miyav: { n: 'Miyav · Ay Kedisi', y: () => { const K = '#3a3f7a', K2 = '#565cab', I = '#c9b8ff', Y = '#ffd36b';
      return [{ g: G.top(.27), c: K, p: [0, .26, -.02], s: [1, .86, 1.05] }, { g: G.top(.2), c: K2, p: [0, .22, .12], s: [1, .9, .7] }, { g: G.top(.3), c: K, p: [0, .64, .05], s: [1.12, .95, .95] },
        { g: G.top(.16), c: '#eef0ff', p: [0, .56, .26], s: [1.1, .7, .55] }, { g: G.top(.035, 10), c: '#ff9fb5', p: [0, .6, .33] },
        ...cift({ g: G.koni(.13, .24, 4), c: K, p: [-.19, .9, .02], r: [0, A / 4, .35] }), ...cift({ g: G.koni(.075, .15, 4), c: I, p: [-.19, .89, .06], r: [0, A / 4, .35], s: [1, 1, .5] }),
        ...goz(-.115, .69, .3, .068, '#ffd36b'), ...cift({ g: G.top(.02, 8), c: '#140f22', p: [-.115, .685, .345], s: [1, 2.6, .6], parla: 2 }),
        { g: G.halka(.055, .017, A * 1.25, 16), c: Y, p: [0, .85, .25], r: [-.35, 0, -A * .12], parla: 1 },
        ...cift({ g: G.top(.075, 12), c: K2, p: [-.12, .06, .14], s: [1, .7, 1.2] }), ...cift({ g: G.top(.07, 12), c: K2, p: [-.13, .07, -.16], s: [1, .7, 1.2] }),
        { g: G.halka(.17, .045, A * 1.3, 24), c: K, p: [.12, .36, -.27], r: [0, A / 2, -A * .15] }, { g: G.yildiz(5, .09, .04, .03), c: Y, p: [.12, .58, -.36], r: [0, A / 2, 0], parla: 1 },
        { g: G.halka(.2, .022, A * 2, 24), c: '#e5b04a', p: [0, .42, .02], r: [A / 2 - .25, 0, 0] }, { g: G.top(.04, 10), c: Y, p: [0, .37, .21], parla: 1 }]; } },
    baykus: { n: 'Bilge Baykuş · Kitap Bekçisi', y: () => { const K = '#8a5a3c', K2 = '#c79566', B = '#f1dcb8', A2 = '#e5b04a';
      return [{ g: G.top(.36), c: K, p: [0, .42, 0], s: [1, 1.08, .92] }, { g: G.top(.27), c: B, p: [0, .36, .16], s: [1, 1.05, .6] },
        ...[0, 1, 2].map(i => ({ g: G.koni(.05, .07, 3), c: K2, p: [(i - 1) * .1, .28 + (i % 2) * .08, .31], r: [A, 0, 0], s: [1, 1, .4] })),
        ...cift({ g: G.halka(.105, .022, A * 2, 22), c: A2, p: [-.13, .6, .27] }), ...cift({ g: G.top(.1, 14), c: '#fff6df', p: [-.13, .6, .25], s: [1, 1, .4], lo: .95 }),
        ...goz(-.13, .6, .29, .055, '#1e1730'), { g: G.kutu(.09, .022, .02), c: A2, p: [0, .63, .3] }, { g: G.koni(.04, .1, 4), c: '#f2a23a', p: [0, .51, .33], r: [A + .3, 0, 0] },
        ...cift({ g: G.koni(.07, .2, 5), c: K, p: [-.22, .82, .0], r: [0, 0, .5] }), ...cift({ g: G.top(.2, 14), c: K2, p: [-.32, .42, -.02], s: [.42, 1, .85], r: [0, 0, -.15] }),
        { g: G.kutu(.16, .2, .05), c: '#5a7ad8', p: [.37, .3, .12], r: [.1, -.6, .2] }, { g: G.kutu(.15, .19, .04), c: '#fff3d8', p: [.385, .3, .135], r: [.1, -.6, .2] }, { g: G.yildiz(4, .035, .014, .01), c: '#ffd36b', p: [.36, .32, .16], r: [.1, -.6, .2], parla: 1 },
        ...cift({ g: G.koni(.035, .08, 4), c: '#f2a23a', p: [-.1, .05, .12], r: [A / 2, 0, 0] }), { g: G.levha([[-.12, 0], [.12, 0], [0, -.18]], .04, .01), c: K, p: [0, .12, -.28], r: [-.5, 0, 0] }]; } },
    robo: { n: 'Mini Robo · Çark', uc: 1, y: () => { const M = '#d7dde8', M2 = '#8d97aa', I = '#5ff0ff', O = '#ffb400';
      return [{ g: G.kutu(.5, .4, .42), c: M, p: [0, .62, 0] }, { g: G.kutu(.42, .28, .03), c: '#1a1f2e', p: [0, .63, .21], lo: 1, hi: 1 },
        ...cift({ g: G.kutu(.1, .055, .01), c: I, p: [-.09, .66, .225], parla: 1 }), { g: G.halka(.05, .012, A, 12), c: I, p: [0, .57, .225], r: [0, 0, A], parla: 1 },
        { g: G.sil(.012, .012, .16, 8), c: M2, p: [0, .9, 0] }, { g: G.top(.045, 10), c: O, p: [0, 1, 0], parla: 1 }, ...cift({ g: G.sil(.07, .07, .05, 14), c: M2, p: [-.27, .64, 0], r: [0, 0, A / 2] }),
        { g: G.lathe([[.0, 0], [.16, .02], [.19, .12], [.15, .22], [0, .24]], 20), c: M2, p: [0, .2, 0] }, { g: G.halka(.17, .022, A * 2, 30), c: I, p: [0, .14, 0], r: [A / 2, 0, 0], parla: 1 }, { g: G.halka(.24, .012, A * 2, 30), c: I, p: [0, .06, 0], r: [A / 2, 0, 0], parla: 1 },
        ...cift({ g: G.kutu(.07, .2, .07), c: M2, p: [-.3, .5, .02], r: [0, 0, .25] }), ...cift({ g: G.top(.055, 10), c: O, p: [-.35, .38, .03] }),
        ...halkaDiz(8, (i, a) => ({ g: G.kutu(.06, .07, .04), c: O, p: [Math.cos(a) * .17, .55 + Math.sin(a) * .17, -.3], r: [0, 0, a] })), { g: G.sil(.14, .14, .05, 20), c: O, p: [0, .55, -.28], r: [A / 2, 0, 0] }, { g: G.top(.045, 10), c: M2, p: [0, .55, -.31] }]; } },
    cemile: { n: 'Cemile · Hamster', y: () => { const K = '#e0a15a', B = '#fff1dc', P = '#ff9fb5';
      return [{ g: G.top(.33), c: K, p: [0, .33, 0], s: [1.08, .95, 1] }, { g: G.top(.25), c: B, p: [0, .29, .14], s: [1.05, .95, .7] }, ...cift({ g: G.top(.105), c: B, p: [-.19, .4, .2], s: [1, .9, .8] }),
        ...cift({ g: G.top(.11), c: K, p: [-.22, .64, -.02], s: [1, 1, .45] }), ...cift({ g: G.top(.065), c: P, p: [-.22, .64, .02], s: [1, 1, .3] }),
        ...goz(-.11, .5, .27, .05), { g: G.top(.03, 10), c: '#8a4a3c', p: [0, .44, .32] }, ...cift({ g: G.levha([[0, .06], [.03, 0], [0, -.06], [-.03, 0]], .015, .006), c: '#6a5446', p: [-.2, .38, .29], r: [0, -.3, .4] }),
        { g: G.kubbe(.16, .5), c: '#7a4e2c', p: [0, .62, .02], r: [0, 0, .15] }, { g: G.top(.12, 14), c: '#c9894a', p: [0, .55, .02], s: [1.1, .9, 1.1], r: [0, 0, .15] }, { g: G.sil(.012, .02, .07, 6), c: '#5a3a22', p: [-.03, .79, .02], r: [0, 0, .3] }, { g: G.yaprak(.11, .04), c: '#6fbf73', p: [.02, .77, .02], r: [0, 0, -1.1] },
        ...cift({ g: G.top(.06, 10), c: P, p: [-.08, .2, .27], s: [1, .8, .8] }), ...cift({ g: G.top(.06, 10), c: K, p: [-.15, .04, .1], s: [1, .6, 1.2] })]; } },
    peri: { n: 'Ateş Perisi · Kıvılcım', uc: 1, y: () => { const O = '#ff7a1f', O2 = '#ffb400', Y = '#fff0a8';
      return [{ g: G.alev(.17, .55), c: O, p: [0, .42, 0], lo: .85, hi: 1.25 }, { g: G.alev(.12, .4), c: O2, p: [0, .46, .05], lo: .9, hi: 1.2 }, { g: G.top(.2), c: '#ffd9a8', p: [0, .5, .06], s: [1, .95, .9] },
        { g: G.alev(.13, .34), c: O, p: [0, .6, -.06], r: [-.5, 0, 0] }, ...cift({ g: G.alev(.06, .2), c: O2, p: [-.13, .64, -.02], r: [0, 0, .55] }),
        ...goz(-.075, .5, .2, .045, '#4a1a10'), { g: G.halka(.025, .008, A, 10), c: '#8a3a20', p: [0, .42, .245], r: [0, 0, A] },
        ...cift({ g: G.yaprak(.34, .13, .012), c: Y, p: [-.08, .45, -.12], r: [.3, -.5, .7], parla: 1 }), ...cift({ g: G.yaprak(.22, .09, .012), c: '#ffc46b', p: [-.07, .38, -.12], r: [.3, -.5, 2.1], parla: 1 }),
        { g: G.lathe([[0, 0], [.1, .02], [.13, .08], [.08, .16], [.03, .24], [0, .3]], 16), c: O, p: [0, .36, 0], r: [A, 0, 0], lo: 1.2, hi: .8 },
        ...[[.32, .85, .1], [-.34, .55, .15], [.28, .3, .2], [-.2, 1.05, -.05], [.4, .62, -.1]].map(p => ({ g: G.kristal(.035), c: O2, p, parla: 1 }))]; } },
    hayalet: { n: 'Hayalet Boo · Pus', uc: 1, y: () => { const K = '#e6ecff', K2 = '#b9c4ee', I = '#7fe6ff';
      return [{ g: G.lathe([[0, .1], [.2, .12], [.27, .2], [.29, .35], [.285, .5], [.25, .63], [.19, .73], [.1, .8], [0, .82]], 30), c: K, p: [0, 0, 0], lo: .8, hi: 1.08 },
        ...halkaDiz(7, (i, a) => ({ g: G.top(.09, 10), c: K2, p: [Math.sin(a) * .22, .14, Math.cos(a) * .22], s: [1, 1.3, 1] })),
        ...goz(-.1, .52, .24, .055, '#2d2b55'), ...cift({ g: G.top(.04, 10), c: '#ffb3c6', p: [-.17, .43, .22], s: [1, .6, .5] }), { g: G.halka(.03, .009, A, 10), c: '#2d2b55', p: [0, .42, .28], r: [0, 0, A] },
        ...cift({ g: G.top(.075, 10), c: K, p: [-.3, .4, .06], s: [.8, 1.2, .8], r: [0, 0, .5] }),
        { g: G.sil(.008, .008, .12, 6), c: '#8a8fb5', p: [.36, .4, .12] }, { g: G.sil(.055, .065, .13, 8), c: '#3b4170', p: [.36, .26, .12] }, { g: G.top(.05, 10), c: I, p: [.36, .26, .12], s: [1, 1.2, 1], parla: 1 }, { g: G.koni(.07, .06, 8), c: '#3b4170', p: [.36, .35, .12] },
        { g: G.yildiz(4, .04, .015, .01), c: I, p: [-.3, .85, .1], parla: 1 }]; } },
    ejder: { n: 'Mini Ejder', y: () => { const K = '#e8424f', K2 = '#ff7a7f', B = '#ffd9a8', Y = '#e5b04a';
      return [{ g: G.top(.27), c: K, p: [0, .3, -.04], s: [1, .95, 1.1] }, { g: G.top(.2), c: B, p: [0, .27, .1], s: [.9, 1, .6] }, ...[0, 1, 2].map(i => ({ g: G.halka(.12 - i * .015, .008, A, 12), c: '#e8b888', p: [0, .36 - i * .07, .21], r: [0, 0, A] })),
        { g: G.top(.27), c: K, p: [0, .7, .08], s: [1.05, .92, 1] }, { g: G.top(.14), c: '#f05a63', p: [0, .62, .27], s: [1, .68, .85] }, ...cift({ g: G.top(.016, 8), c: '#8a1f2a', p: [-.045, .66, .39] }), { g: G.halka(.06, .01, A, 12), c: '#8a1f2a', p: [0, .585, .37], r: [0, 0, A] },
        ...goz(-.11, .76, .28, .06, '#ffb400'), ...cift({ g: G.top(.02, 8), c: '#2a0e12', p: [-.11, .755, .32], s: [1, 2.2, .6], parla: 2 }),
        ...cift({ g: G.boru([[0, 0, 0], [-.03, .1, -.06], [-.02, .18, -.16]], .045, .01, 8), c: '#fff1dc', p: [-.13, .9, .02] }, { g: G.koni(.05, .1, 4), c: K2, p: [-.25, .78, -.02], r: [0, 0, 1.2] }),
        ...[0, 1, 2].map(i => ({ g: G.koni(.04, .09, 4), c: Y, p: [0, .95 - i * .2, -.12 - i * .12], r: [-.4 - i * .4, 0, 0] })),
        ...cift({ g: G.levha([[0, 0], [-.18, .16], [-.3, .1], [-.26, -.02], [-.18, .0], [-.12, -.08]], .014, .004), c: K2, p: [-.12, .42, -.2], r: [.2, .5, .1], iki: 1 }),
        { g: G.boru([[0, 0, 0], [0, -.06, -.18], [.08, -.04, -.34], [.2, .04, -.42]], .08, .02, 8), c: K, p: [0, .18, -.24] }, { g: G.levha([[0, 0], [.06, .05], [.11, 0], [.06, -.05]], .02, .006), c: Y, p: [.23, .22, -.68], r: [0, -.9, 0] },
        ...cift({ g: G.top(.075, 10), c: K, p: [-.15, .06, .1], s: [1, .65, 1.2] }), ...cift({ g: G.top(.06, 10), c: K, p: [-.2, .34, .2], s: [.8, 1, .8] })]; } },
    altin: { n: 'Altın Kaplumbağa · Hazine', y: () => { const Y = '#e9b949', Y2 = '#ffd76a', D = '#7fbf6a', R = '#e8473f'; const hex = []; for (let i = 0; i < 6; i++) { const a = i / 6 * A * 2; hex.push([Math.cos(a) * .075, Math.sin(a) * .075]); }
      return [{ g: G.kubbe(.33, .5, 24), c: Y, p: [0, .2, -.02], s: [1, .95, 1.05], lo: .75, hi: 1.15 }, { g: G.sil(.34, .34, .06, 26), c: '#c08a2e', p: [0, .2, -.02], s: [1, 1, 1.05] },
        ...halkaDiz(7, (i, a) => ({ g: G.levha(hex, .02, .008), c: Y2, p: [Math.sin(a) * .23, .43, Math.cos(a) * .24 - .02], r: [-A / 2 + Math.cos(a) * .8, 0, -Math.sin(a) * .8] })), { g: G.levha(hex, .025, .01), c: Y2, p: [0, .52, -.02], r: [-A / 2, 0, 0] },
        { g: G.kristal(.07), c: R, p: [0, .59, -.02], s: [1, 1.2, 1], parla: 1 }, { g: G.top(.16), c: D, p: [0, .33, .33], s: [1, .95, 1] }, ...goz(-.07, .37, .44, .04, '#1f2a18'), { g: G.halka(.035, .009, A, 10), c: '#2d4a24', p: [0, .29, .47], r: [0, 0, A] },
        ...cift({ g: G.top(.08, 10), c: D, p: [-.24, .1, .18], s: [1, .65, 1.2] }), ...cift({ g: G.top(.075, 10), c: D, p: [-.23, .1, -.22], s: [1, .65, 1.2] }), { g: G.koni(.05, .12, 8), c: D, p: [0, .14, -.38], r: [-A / 2, 0, 0] },
        { g: G.sil(.05, .05, .012, 16), c: Y2, p: [.3, .03, .32], r: [.1, 0, .2] }, { g: G.sil(.05, .05, .012, 16), c: Y2, p: [.37, .045, .26], r: [-.3, 0, -.1] }]; } },
    yosun: { n: 'Yosuncuk', y: () => { const S = '#8b8f9c', S2 = '#6e7280', Y = '#6fbf73', Y2 = '#4f9a5a', I = '#9dffb8';
      return [{ g: G.kristal(.3), c: S, p: [0, .34, 0], s: [1.05, 1, .95], r: [0, .4, 0] }, { g: G.top(.24, 10), c: S2, p: [0, .64, .02], s: [1.15, .85, 1] }, { g: G.kubbe(.25, .45, 16), c: Y, p: [0, .7, -.01], s: [1.12, .8, 1.02], lo: .85, hi: 1.1 },
        ...[[-.14, .78, .1], [.12, .8, -.05], [.02, .84, .05]].map(p => ({ g: G.top(.065, 10), c: Y2, p })), { g: G.sil(.012, .016, .14, 6), c: '#5a8a3a', p: [.04, .92, 0], r: [0, 0, -.15] }, ...cift({ g: G.yaprak(.12, .05), c: Y, p: [.06, .98, 0], r: [0, 0, -.9] }),
        { g: G.top(.035, 8), c: '#ffd36b', p: [-.12, .82, .17], parla: 1 }, ...goz(-.08, .62, .22, .045, '#1b2a20'), { g: G.levha([[0, .07], [.05, 0], [0, -.07], [-.05, 0]], .015, .006), c: I, p: [0, .36, .27], r: [-.3, 0, 0], parla: 1 },
        ...cift({ g: G.kristal(.11), c: S2, p: [-.3, .32, .02], s: [.8, 1.1, .8], r: [0, 0, .3] }), ...cift({ g: G.kutu(.12, .1, .14), c: S2, p: [-.13, .06, .04] }), ...cift({ g: G.top(.04, 8), c: Y, p: [-.33, .42, .05] })]; } },
    bulut: { n: 'Bulut Kuzusu', uc: 1, y: () => { const W = '#f4f6ff', W2 = '#cfd8f2', Y = '#ffd36b', F = '#3d3550';
      return [...[[0, .52, 0, .25], [-.2, .48, .05, .18], [.2, .48, .05, .18], [-.14, .62, -.08, .17], [.14, .62, -.08, .17], [0, .66, .1, .16], [-.22, .4, -.14, .15], [.22, .4, -.14, .15], [0, .4, -.22, .18], [0, .38, .14, .17]].map(q => ({ g: G.top(q[3], 14), c: q[1] > .5 ? W : W2, p: [q[0], q[1], q[2]] })),
        { g: G.top(.15, 16), c: F, p: [0, .5, .26], s: [1, 1.05, .9] }, { g: G.top(.09, 12), c: W, p: [0, .64, .26], s: [1.3, .7, 1] }, ...goz(-.06, .52, .37, .032, '#0f0c18'),
        ...cift({ g: G.halka(.06, .02, A * 1.4, 16), c: Y, p: [-.13, .58, .26], r: [0, A / 2 - .3, .5] }), ...cift({ g: G.koni(.04, .12, 6), c: F, p: [-.17, .5, .25], r: [0, 0, 1.3] }), ...cift({ g: G.sil(.025, .02, .14, 6), c: F, p: [-.1, .22, .04] }),
        { g: G.levha([[0, 0], [.06, .1], [.02, .1], [.08, .22], [-.04, .07], [.0, .07], [-.05, 0]], .025, .008), c: Y, p: [0, .42, -.4], r: [0, A / 2, -.3], parla: 1 },
        ...[[-.12, .12, .05], [.1, .08, -.02], [0, .03, .12]].map(p => ({ g: G.top(.025, 8), c: '#7fd8ff', p, s: [1, 1.5, 1], parla: 1 }))]; } },
  };
  function pet(id) { const p = PET[id]; if (!p) return null; const g = grupYap(p.y()); g.userData.uc = !!p.uc; g.userData.zip = !!p.zip; return g; }

  /* ağdan gelen kimlikler (ör. 'constructor') nesne kalıtımına ulaşamasın */
  for (const o of [SET, PAL, ESYA, PAK, PET]) Object.setPrototypeOf(o, null);
  return { G, boya, cift, ayna, tak, grupYap, SET, PAL, SINIF_SET, SINIF_PAL, zirhPal, zirh, KAS, AGIZ, IZ, yuz, yuzMaske, ESYA, esya, YENI, PAK, paket, PET, pet };
}
