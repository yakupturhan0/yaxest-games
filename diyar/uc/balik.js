/* Yaxest Diyarı 3D · balık tutma sahnesi. Kurallar extra2.js'te (YX3.F); burası karakterin eline olta verir, misinayı, şamandırayı ve balığı dünyada oynatır. */
import { T } from './dunya.js?v=20261217ku';
const ESYA = /Sword|Shield|Axe|Mug|Book|book|Wand|Staff|Knife|Crossbow|Throwable|Blade|Arrow|Quiver/, SU = -.28;
const RENK = { hamsi: '#8fa8c8', sazan: '#b98f4a', alabalik: '#e38a68', levrek: '#7f9bb0', cipura: '#d2c9ae', yayin: '#4d5e4c', mersin: '#5c6d92', altin: '#ffc52e', hayalet: '#cfe8ff', yilan: '#ffe04a', yaxest: '#ff7eb9', leviathan: '#3a8f7c', ahtapot: '#b56aff' };
const L = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .12 }), top = new T.SphereGeometry(1, 14, 10), koni = new T.ConeGeometry(1, 1, 8), kutu = new T.BoxGeometry(1, 1, 1);
function p(g, geo, m, x, y, z, a, b, c, rx = 0, ry = 0, rz = 0) { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.scale.set(a, b, c); q.rotation.set(rx, ry, rz); q.castShadow = true; g.add(q); return q; }
function balikYap(f) {
  const g = new T.Group(), id = f.id, k = id === 'leviathan' ? 2.6 : Math.min(1.7, .8 + Math.log10(Math.max(1, f.v)) * .28);
  if (id === 'cizme') { const m = L('#6b4527'); p(g, kutu, m, 0, .2, 0, .2, .5, .22); p(g, kutu, m, 0, -.02, .12, .2, .16, .44); p(g, kutu, L('#2a1a10'), 0, -.12, .12, .23, .06, .48); }
  else if (id === 'sise') { p(g, new T.CylinderGeometry(.13, .15, .42, 12), new T.MeshLambertMaterial({ color: '#6fd0a0', transparent: true, opacity: .75 }), 0, 0, 0, 1, 1, 1); p(g, new T.CylinderGeometry(.05, .06, .18, 8), L('#6fd0a0'), 0, .3, 0, 1, 1, 1); p(g, new T.CylinderGeometry(.05, .05, .26, 8), L('#f4e6c0'), 0, 0, 0, 1, 1, 1); }
  else if (id === 'ahtapot' || id === 'leviathan') { const m = L(RENK[id]); p(g, top, m, 0, .12, 0, .28, .34, .28); for (let i = 0; i < 8; i++) { const a = i * .785; p(g, koni, m, Math.cos(a) * .22, -.22, Math.sin(a) * .22, .07, .5, .07, Math.PI + Math.sin(a) * -.6, 0, Math.cos(a) * .6); } for (const x of [-1, 1]) { p(g, top, L('#ffffff'), x * .12, .16, .24, .07, .08, .05); p(g, top, L('#15101c'), x * .12, .16, .28, .035, .05, .03); } }
  else { const c = RENK[id] || '#8fa8c8', m = L(c), uz = id === 'yilan' ? 2 : 1, kr = L('#' + new T.Color(c).multiplyScalar(.6).getHexString()); p(g, top, m, 0, 0, 0, .12 / Math.sqrt(uz), .19 / uz, .4 * uz); p(g, top, L('#f6efe2'), 0, -.05 / uz, .03, .1 / Math.sqrt(uz), .14 / uz, .33 * uz); p(g, koni, kr, 0, 0, -.5 * uz, .05, .28, .2, Math.PI / 2); p(g, koni, kr, 0, .17 / uz, -.02, .03, .2, .2, -.5); for (const x of [-1, 1]) { p(g, koni, kr, x * .12, -.05, .12, .04, .18, .1, .6, 0, x * 1.3); p(g, top, L('#ffffff'), x * .085, .05 / uz, .27 * uz, .035, .045, .045); p(g, top, L('#120d18'), x * .105, .05 / uz, .28 * uz, .022, .028, .028); } }
  g.scale.setScalar(k); return g;
}
export function balikKur(C) {
  const { sahne, YK, X, Z, parca, plaka, proj, her, API, kis3, saat } = C; let a = null; const v = new T.Vector3(), v2 = new T.Vector3();
  const zt = new T.CylinderGeometry(.5, .5, 1, 6).rotateX(Math.PI / 2), seg = (m, A, B, w) => { m.position.copy(A).add(B).multiplyScalar(.5); m.scale.set(w, w, Math.max(.001, A.distanceTo(B))); m.lookAt(B); };
  const suMu = (x, z) => { const y = window.YD, tx = Math.floor(x) + y.CX, ty = Math.floor(z) + y.CY; return y.zoneAt(tx, ty) === 3 && !(y.pier && y.pier(tx, ty)); };
  function ac(G) {
    const x = X(G.px), z = Z(G.py), f0 = Math.atan2(G.fx || 0, G.fy || 1); let en = null, es = -1e9;
    for (let i = 0; i < 32; i++) { const t = i / 32 * 6.283, sx = Math.sin(t), cz = Math.cos(t); for (let u = 2; u <= 4.4; u += .4) { if (!suMu(x + sx * u, z + cz * u)) continue; let pu = Math.cos(t - f0) * .8 - Math.abs(u - 3.2) * .6; for (const q of [-.7, .7]) pu += (suMu(x + sx * (u + q), z + cz * (u + q)) ? 1 : 0) + (suMu(x + cz * q + sx * u, z - sx * q + cz * u) ? 1 : 0); if (pu > es) { es = pu; en = [sx, cz, u]; } } }
    if (!en) en = [Math.sin(f0), Math.cos(f0), 2.6];
    const g = new T.Group(), odun = L('#7a4d2a'), cubuk = [], misina = []; for (let i = 0; i < 6; i++) cubuk.push(p(g, zt, i < 2 ? L('#3a2214') : odun, 0, 0, 0, 1, 1, 1)); const MM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 }); for (let i = 0; i < 12; i++) { const q = p(g, zt, MM, 0, 0, 0, 1, 1, 1); q.castShadow = false; misina.push(q); }
    const mak = p(g, new T.TorusGeometry(.07, .03, 6, 14), L('#c9c3d4'), 0, 0, 0, 1, 1, 1), sam = new T.Group(); p(sam, top, L('#f03a5f'), 0, .02, 0, .1, .1, .1); p(sam, top, L('#ffffff'), 0, -.035, 0, .092, .08, .092); p(sam, new T.CylinderGeometry(.012, .012, .2, 6), L('#ffffff'), 0, .16, 0, 1, 1, 1); g.add(sam);
    const gol = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#04121c', transparent: true, opacity: .5, depthWrite: false })); gol.renderOrder = 3; g.add(gol); const hal = [0, 1, 2].map(() => { const h = new T.Mesh(new T.RingGeometry(.9, 1, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#dff4ff', transparent: true, depthWrite: false })); h.renderOrder = 3; g.add(h); return h; }); sahne.add(g);
    if (API.fpp) API.fppAyar(false); API.oto = null; a = { g, cubuk, misina, mak, sam, gol, hal, dx: en[0], dz: en[1], hx: x + en[0] * en[2], hz: z + en[1] * en[2], ph: 'idle', t: 9, kt: 0, e: .8, ek: { yaw: API.yaw, egim: API.egim, uzak: API.uzak }, kac: null, b: new T.Vector3(), tut: null, res: null, giz: [] };
    const ya = Math.atan2(-a.dx, -a.dz) + (innerWidth < innerHeight ? .5 : .85); let dd = ya - API.yaw; a.yaw = API.yaw + Math.atan2(Math.sin(dd), Math.cos(dd)); API.bk = a; a.an = 'Idle'; a.hiz = 1; const ok = innerWidth < innerHeight ? 1.7 : 1.3; a.ox = a.dx * ok; a.oz = a.dz * ok;
  }
  function kapat() { if (!a) return; a.g.removeFromParent(); a.g.traverse(o => { if (o.isMesh) o.material.dispose(); }); for (const m of a.giz) m.visible = true; API.yaw = a.ek.yaw; API.egim = a.ek.egim; API.uzak = a.ek.uzak; a = API.bk = null; }
  const el = new T.Vector3(), uc = new T.Vector3(), o = new T.Vector3(), pts = [];
  return function (dt, G) {
    const F = window.YX3 && YX3.F; if (!F || !F.open || G.mode !== 'world') { kapat(); return; } if (!a) ac(G);
    const ben = kis3.get('ben'); if (!ben) return; const k = ben.k, t = saat.value; G.fx = a.dx; G.fy = a.dz; k.g.visible = true;
    if (a.kim !== k) { a.kim = k; a.giz = []; a.el = null; k.ic.traverse(q => { if (q.isMesh && q.visible && ESYA.test(q.name)) { q.visible = false; a.giz.push(q); } if (/^handslot\.?r$/.test(q.name)) a.el = q; }); }
    a.kt += dt; if (a.kt < 1.3) { const u = 1 - Math.exp(-dt * 5); API.yaw += (a.yaw - API.yaw) * u; API.egim += (.3 - API.egim) * u; API.uzak += (5.4 - API.uzak) * u; }
    /* durum değişti mi */
    if (F.ph !== a.ph) { const es = a.ph; a.ph = F.ph; a.t = 0; if (F.ph === 'wait') { k.bir('Throw', 1.25); a.sic = 0; } else if (F.ph === 'bite') { parca(a.hx, SU + .1, a.hz, '#e8f8ff', 16, 2.2, .14, .6, 3); } else if (F.ph === 'reel') parca(a.hx, SU + .1, a.hz, '#bfe9ff', 22, 2.6, .16, .7, 3.6); else if (F.ph === 'idle') { if (F.res) { if (a.tut) a.tut.removeFromParent(); a.tut = balikYap(F.res.f); a.g.add(a.tut); a.res = F.res; a.bas = a.b.clone(); k.bir('Cheer', 1); parca(a.b.x, SU + .1, a.b.z, '#e8f8ff', 34, 3.2, .18, .8, 5); } else if (es !== 'idle') parca(a.b.x, SU + .1, a.b.z, '#cfeeff', 12, 2, .13, .5, 2.4); } }
    a.t += dt; const ph = a.ph, atis = ph === 'wait' && a.t < 1.05, cek = ph === 'reel', vur = ph === 'bite';
    a.an = ph === 'idle' ? k.dur : '2H_Ranged_Shoot'; a.hiz = ph === 'idle' ? 1 : 0;
    /* olta: elden başlar, yüke göre bükülür */
    if (a.el) a.el.getWorldPosition(el); else el.set(her.x + a.dx * .35, her.y + .95, her.z + a.dz * .35); el.y = Math.max(el.y, her.y + .55);
    const eg = atis ? (a.t < .38 ? .7 + a.t / .38 * 1.6 : 2.3 - Math.min(1, (a.t - .38) / .22) * 1.75) : cek ? 1.0 + Math.sin(t * 9) * .09 : vur ? .34 + Math.sin(t * 34) * .06 : a.tut ? 1.2 : ph === 'idle' ? .85 : .52; a.e += (eg - a.e) * Math.min(1, dt * (atis ? 26 : 9));
    const buk = cek ? .62 + Math.sin(t * 7) * .12 : vur ? .4 : atis && a.t > .38 && a.t < .7 ? -.35 : .07, LN = 2.15, yx = a.dx * Math.cos(a.e), yz = a.dz * Math.cos(a.e), yy = Math.sin(a.e), yan = cek ? Math.sin(t * 2.3) * .28 : 0;
    let onc = v.copy(el); for (let i = 0; i < 6; i++) { const s = (i + 1) / 6; uc.set(el.x + (yx + a.dz * yan * s) * LN * s + a.dx * buk * s * s, el.y + yy * LN * s - buk * s * s * 1.1, el.z + (yz - a.dx * yan * s) * LN * s + a.dz * buk * s * s); seg(a.cubuk[i], v2.copy(onc), uc, .062 - i * .008); onc = v.copy(uc); }
    a.mak.position.set(el.x + yx * .25, el.y + yy * .25 - .09, el.z + yz * .25); if (cek) a.mak.rotation.x += dt * 16;
    /* şamandıra */
    const suda = ph !== 'idle' && !(atis && a.t < .95); let sark = .5; a.sam.visible = true;
    if (ph === 'idle') { o.set(uc.x, uc.y - .55 + Math.sin(t * 2) * .03, uc.z); a.b.lerp(o, Math.min(1, dt * 7)); sark = .03; if (a.tut) a.sam.visible = false; }
    else if (atis) { if (a.t < .44) a.b.set(uc.x, uc.y - .3, uc.z), sark = .02; else { if (!a.c0) a.c0 = a.b.clone(); const u = Math.min(1, (a.t - .44) / .55); a.b.lerpVectors(a.c0, o.set(a.hx, SU, a.hz), u); a.b.y += Math.sin(u * Math.PI) * 1.25; sark = -.35 * (1 - u); } }
    else { a.c0 = null; if (!a.sic) { a.sic = 1; parca(a.hx, SU + .05, a.hz, '#e8f8ff', 14, 1.6, .12, .5, 2.6); } const yal = cek ? Math.sin(t * 2.3) * .95 + Math.sin(t * 5.1) * .25 : 0; a.b.set(a.hx + a.dz * yal - (cek ? a.dx * .35 * (1 + Math.sin(t * 1.4)) : 0), SU + Math.sin(t * 2.4) * .025 - (vur ? .1 + Math.abs(Math.sin(t * 16)) * .12 : cek ? .07 : 0), a.hz - a.dx * yal - (cek ? a.dz * .35 * (1 + Math.sin(t * 1.4)) : 0)); sark = cek || vur ? .02 : .55; if (cek && Math.random() < dt * 22) parca(a.b.x, SU + .05, a.b.z, '#e8f8ff', 2, 1.6, .11, .45, 2.6); if (vur) plaka(proj(her.x * 48 + 7680, her.z * 48 + 7680, 2.35), 'Çek!', '#ffd24a'); }
    a.sam.position.copy(a.b); a.sam.rotation.z = suda ? Math.sin(t * 2) * .12 : 0;
    /* misina */
    onc = v.copy(uc); for (let i = 0; i < 12; i++) { const s = (i + 1) / 12; v2.lerpVectors(uc, a.b, s); v2.y -= Math.sin(s * Math.PI) * sark; if (v2.y < SU && s < .95) v2.y = SU + .01; seg(a.misina[i], o.copy(onc), v2, .012); a.misina[i].visible = !a.tut || true; onc = v.copy(v2); }
    /* halkalar ve su altındaki gölge */
    a.hal.forEach((h, i) => { h.visible = suda; const s = (t * (cek || vur ? 1.3 : .45) + i / 3) % 1; h.position.set(a.b.x, SU + .03, a.b.z); h.scale.setScalar(.1 + s * (cek || vur ? .95 : .5)); h.material.opacity = (1 - s) * .55; });
    a.gol.visible = suda; const go = ph === 'wait' ? 1.1 : .25; a.gol.position.set(a.b.x + Math.cos(t * 1.1) * go, SU + .015, a.b.z + Math.sin(t * 1.1) * go); a.gol.rotation.y = -t * 1.1; a.gol.scale.set(.14, 1, .34);
    /* yakalanan balık: sudan fırlar, karakter başının üstünde tutar */
    if (a.tut) { if (!F.res || F.res !== a.res) { a.tut.removeFromParent(); a.tut = null; } else { const u = Math.min(1, a.t / .85), q = u * u * (3 - 2 * u); o.set(her.x + a.dx * .25, her.y + 2.15, her.z + a.dz * .25); a.tut.position.lerpVectors(a.bas, o, q); a.tut.position.y += Math.sin(u * Math.PI) * 1.3; a.tut.rotation.set(u < 1 ? a.t * 9 : 0, t * 1.6, u < 1 ? a.t * 5 : Math.sin(t * 14) * .12); a.b.copy(a.tut.position); if (u >= 1 && Math.random() < dt * 9) parca(a.tut.position.x, a.tut.position.y, a.tut.position.z, '#ffe08a', 1, .8, .13, .8, 1.4); } }
  };
}
