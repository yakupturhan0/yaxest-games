/* Yaxest Games · ana sayfanın 3B sahnesi (Three.js).
   Yaxest Diyarı'nın karlı gecesi tamamen kodla kurulur: kasaba, sur, ork kampı, Esthar ışığı, kuzey ışıkları.
   Kamera, vitrindeki her slayt için başka bir noktaya uçar (CEKIM). Kullanan: js/vitrin.js */
import {
  WebGLRenderer, Scene, PerspectiveCamera, FogExp2, Color, Vector2, Vector3, Matrix4, Quaternion, Euler, Group, Mesh, InstancedMesh,
  BoxGeometry, PlaneGeometry, SphereGeometry, ConeGeometry, BufferGeometry, BufferAttribute, Points,
  MeshLambertMaterial, MeshBasicMaterial, ShaderMaterial, HemisphereLight, DirectionalLight, PointLight, PCFShadowMap,
  AdditiveBlending, BackSide, DoubleSide, ACESFilmicToneMapping, HalfFloatType, MathUtils,
  EffectComposer, RenderPass, UnrealBloomPass, OutputPass,
} from "../lib/three.min.js";

/* Slayt sırası: kasaba · Esthar · ork kampı · Kış Şenliği */
const CEKIM = [
  { p: [0.6, 11.6, 37], h: [0.4, 6.2, 4], sis: "#101a38", a1: "#2fe0b4", a2: "#3a74ff", ay: 1 },
  { p: [-2, 8.5, -24], h: [14, 11, -66], sis: "#08222f", a1: "#4be9ff", a2: "#1f7bd6", ay: 0.7 },
  { p: [-23.5, 4.2, -2.5], h: [-38, 4.4, -18], sis: "#260f14", a1: "#ff6a2e", a2: "#b01e2c", ay: 0.45 },
  { p: [5.4, 2.6, 13.6], h: [2.2, 4.3, 0], sis: "#141b3a", a1: "#2fd6a0", a2: "#e8b35a", ay: 0.85 },
];

const KASABA = [0, 0, 17.5], ORK = [-38, -18, 11], ESTHAR = [17, -66, 15];

/* Tekrarlanabilir rastgelelik: sahne her açılışta aynı görünür */
function zar(t) {
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const yumusak = MathUtils.smoothstep;
function gurultu(x, z) {
  return Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13) + 0.5 * Math.sin(x * 0.27 + z * 0.21) + 0.25 * Math.sin(x * 0.6 - z * 0.52);
}
const uzak = (x, z, b) => Math.hypot(x - b[0], z - b[1]);
function yukseklik(x, z) {
  let y = Math.max(0, gurultu(x, z) * 1.5 + 0.8);
  y += yumusak(Math.hypot(x, z + 10), 48, 92) * 13;
  for (const b of [KASABA, ORK, ESTHAR]) y *= yumusak(uzak(x, z, b), b[2], b[2] + 7);
  y = MathUtils.lerp(y, 7, yumusak(z, 21.5, 25) * (1 - yumusak(Math.abs(x - 3), 13, 26)));
  return Math.round(y * 2) / 2;
}

export function kur(tuval, secenek = {}) {
  const mobil = secenek.mobil, sakin = secenek.sakin;
  const r = zar(1996);
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: "high-performance" });
  cizer.toneMapping = ACESFilmicToneMapping;
  cizer.toneMappingExposure = 1.25;
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = PCFShadowMap;

  const sahne = new Scene();
  const kamera = new PerspectiveCamera(40, 1, 0.1, 260);
  sahne.fog = new FogExp2(CEKIM[0].sis, 0.0135);

  /* ---------- Kutu inşaatçısı: bütün dünya iki InstancedMesh ---------- */
  const mat = [], isik = [];
  const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3();
  let kok = new Matrix4();
  const yer = (x, y, z, don = 0, olcek = 1) => kok.compose(v.set(x, y, z), q.setFromEuler(e.set(0, don, 0)), s.set(olcek, olcek, olcek));
  // y: kutunun tabanı
  const kutu = (x, y, z, w, h, d, renk, parlak = 0, ry = 0) => {
    m4.compose(v.set(x, y + h / 2, z), q.setFromEuler(e.set(0, ry, 0)), s.set(w, h, d)).premultiply(kok);
    const c = new Color(renk);
    if (parlak) c.multiplyScalar(parlak);
    (parlak ? isik : mat).push([m4.clone(), c]);
  };
  const sifirla = () => kok.identity();

  /* Arazi */
  const K = 1.5;
  for (let x = -81; x <= 81; x += K)
    for (let z = -98; z <= 45; z += K) {
      const y = yukseklik(x, z), d = uzak(x, z, KASABA);
      const yol = d < 14 || (Math.abs(x) < 2 && z > 0 && z < 24);
      const ton = 0.86 + r() * 0.14;
      const c = new Color(yol && r() < 0.55 ? "#77809b" : uzak(x, z, ORK) < 8 ? "#8c8490" : "#cfdcf6").multiplyScalar(ton);
      const taban = Math.min(y - 1.5, y - 5);
      kutu(x, taban, z, K, y - taban + (yol ? r() * 0.08 : 0), K, c);
    }

  /* Ev */
  const CATI = ["#8e3b31", "#2f5d8a", "#5b3f86", "#2f7a5a", "#8a5a2b"];
  function ev(x, z, don, i, b = 1) {
    yer(x, yukseklik(x, z), z, don, b);
    kutu(0, 0, 0, 3.6, 0.5, 3, "#6a6f80");
    kutu(0, 0.5, 0, 3.3, 1.8, 2.7, "#c9a777");
    for (const k of [-1.65, 1.65]) for (const l of [-1.35, 1.35]) kutu(k, 0.5, l, 0.25, 1.8, 0.25, "#5a3a22");
    kutu(0, 0.5, 1.36, 0.75, 1.25, 0.12, "#3c2415");
    for (const k of [-1, 1]) {
      kutu(k, 1.1, 1.36, 0.62, 0.62, 0.1, "#ffb14a", 2.6);
      kutu(k, 1.1, -1.36, 0.62, 0.62, 0.1, "#ffb14a", 2.2);
    }
    for (let t = 0; t < 5; t++) kutu(0, 2.3 + t * 0.36, 0, 4.1 - t * 0.14, 0.36, 3.5 - t * 0.7, CATI[i % CATI.length]);
    kutu(0, 4.06, 0, 3.6, 0.16, 0.9, "#e9f1ff");
    kutu(0, 2.62, 1.5, 4.0, 0.1, 0.4, "#e9f1ff");
    kutu(0, 2.62, -1.5, 4.0, 0.1, 0.4, "#e9f1ff");
    kutu(1.1, 3, -0.5, 0.5, 1.7, 0.5, "#6d4038");
    sifirla();
  }
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.3;
    if (Math.abs(Math.sin(a) - 1) < 0.12) continue;
    const R = 10.6 + (i % 2) * 1.8;
    ev(Math.cos(a) * R, Math.sin(a) * R, Math.atan2(-Math.cos(a), -Math.sin(a)), i, 0.95 + (i % 3) * 0.12);
  }

  /* Sur ve kapı */
  for (let i = 0; i < 76; i++) {
    const a = (i / 76) * Math.PI * 2, x = Math.cos(a) * 17, z = Math.sin(a) * 17;
    if (Math.abs(x) < 2.6 && z > 0) continue;
    yer(x, 0, z, -a + Math.PI / 2);
    kutu(0, 0, 0, 1.5, 2.4, 0.9, i % 2 ? "#59617c" : "#626b88");
    if (i % 2) kutu(0, 2.4, 0, 0.9, 0.6, 0.9, "#626b88");
    kutu(0, i % 2 ? 3 : 2.4, 0, i % 2 ? 0.9 : 1.5, 0.1, 0.9, "#e9f1ff");
    sifirla();
  }
  for (const [x, z, h] of [[-3.4, 16.8, 5.4], [3.4, 16.8, 5.4], [-12.2, -12.2, 7], [12.2, -12.2, 7], [16.8, 3, 6], [-16.8, 3, 6]]) {
    kutu(x, 0, z, 2.6, h, 2.6, "#6b7494");
    kutu(x, h, z, 3.1, 0.5, 3.1, "#69728f");
    for (let t = 0; t < 5; t++) kutu(x, h + 0.5 + t * 0.55, z, 2.8 - t * 0.56, 0.55, 2.8 - t * 0.56, "#8e3b31");
    kutu(x, h + 3.2, z, 0.4, 0.2, 0.4, "#f2f6ff");
    kutu(x, h - 1.6, z + 1.32, 0.45, 0.9, 0.08, "#ffb14a", 2.6);
    kutu(x, h - 1.6, z - 1.32, 0.45, 0.9, 0.08, "#ffb14a", 2.6);
  }
  kutu(0, 3.4, 16.8, 4.4, 1.2, 1.4, "#6b7494");

  /* Meydan: şenlik ağacı, fenerler, ışık telleri */
  const AGAC = [2.6, 0, 1];
  yer(AGAC[0], 0, AGAC[2]);
  kutu(0, 0, 0, 0.8, 1, 0.8, "#4b2f1c");
  const SUS = ["#ff4d5e", "#ffd23f", "#5fd0ff", "#ff8ad0"];
  for (let t = 0; t < 9; t++) {
    const w = 4.6 - t * 0.48;
    kutu(0, 0.9 + t * 0.66, 0, w, 0.68, w, t % 2 ? "#1c5c43" : "#237052");
    kutu(0, 1.55 + t * 0.66, 0, w * 0.96, 0.07, w * 0.96, "#dfeaff");
    for (let k = 0; k < 9 - t; k++) {
      const yon = Math.floor(r() * 4), u = (r() - 0.5) * w * 0.9, g = w / 2 + 0.04;
      kutu(yon === 0 ? u : yon === 1 ? u : yon === 2 ? g : -g, 1.05 + t * 0.66, yon === 0 ? g : yon === 1 ? -g : u, 0.2, 0.2, 0.2, SUS[Math.floor(r() * 4)], 2.8);
    }
  }
  kutu(0, 6.85, 0, 0.34, 1.1, 0.34, "#ffe08a", 2);
  kutu(0, 7.22, 0, 1.1, 0.34, 0.34, "#ffe08a", 2);
  sifirla();
  for (const [x, z, c] of [[4.6, 3.4, "#b8323f"], [5.2, 2.6, "#2f6fb0"], [1.2, 3.8, "#d7a12b"], [4.0, 4.0, "#2d8a5a"]]) {
    kutu(x, 0, z, 0.6, 0.55, 0.6, c);
    kutu(x, 0, z, 0.64, 0.58, 0.14, "#f4e7c3");
  }
  const FENER = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2, x = Math.cos(a) * 7, z = Math.sin(a) * 7;
    FENER.push([x, z]);
    kutu(x, 0, z, 0.2, 2.6, 0.2, "#2b2f3f");
    kutu(x, 2.6, z, 0.5, 0.55, 0.5, "#ffb347", 1.9);
    kutu(x, 3.15, z, 0.65, 0.14, 0.65, "#e9f1ff");
    for (let k = 1; k < 14; k++) {
      const u = k / 14;
      kutu(MathUtils.lerp(x, AGAC[0], u), MathUtils.lerp(2.9, 5.6, u) - Math.sin(u * Math.PI) * 1.1, MathUtils.lerp(z, AGAC[2], u), 0.11, 0.11, 0.11, SUS[k % 4], 3);
    }
  }
  /* Pazar tezgâhları ve kardan adamlar */
  for (const [x, z, d, c] of [[-5, 3.5, 0.6, "#b8323f"], [-4, -5.5, -0.4, "#2f6fb0"]]) {
    yer(x, 0, z, d);
    kutu(0, 0, 0, 2.6, 0.9, 1.2, "#6d4a2c");
    for (const k of [-1.2, 1.2]) kutu(k, 0, -0.5, 0.14, 2.3, 0.14, "#4b2f1c");
    for (let k = 0; k < 6; k++) kutu(-1.25 + k * 0.5, 2.2, 0, 0.5, 0.16, 1.7, k % 2 ? "#eae3d2" : c);
    sifirla();
  }
  for (const [x, z] of [[-2, 6.5], [6.5, -3], [-7, 12]]) {
    kutu(x, 0, z, 1, 0.9, 1, "#e4edff");
    kutu(x, 0.9, z, 0.75, 0.7, 0.75, "#eef4ff");
    kutu(x, 1.6, z, 0.6, 0.1, 0.6, "#15161d");
    kutu(x, 1.7, z, 0.4, 0.45, 0.4, "#15161d");
    kutu(x, 1.15, z + 0.45, 0.1, 0.1, 0.35, "#ff8b2e");
  }

  /* Ağaçlar */
  for (let i = 0; i < 620; i++) {
    const x = -78 + r() * 156, z = -94 + r() * 136, o = 0.8 + r() * 1.1;
    if (uzak(x, z, KASABA) < 20 || uzak(x, z, ORK) < 10 || uzak(x, z, ESTHAR) < 15) continue;
    if (z > 12 && Math.abs(x - 3) < 15) continue;
    if (Math.abs(x - 8) < 16 && z < -22 && z > -52) continue;
    if (Math.hypot(x + 25, z + 4) < 8) continue;
    yer(x, yukseklik(x, z) - 0.2, z, r() * 3, o);
    kutu(0, 0, 0, 0.45, 1, 0.45, "#3a2a22");
    const c = ["#1f4a55", "#255a62", "#21504a"][Math.floor(r() * 3)];
    for (let t = 0; t < 4; t++) {
      const w = 2.3 - t * 0.55;
      kutu(0, 0.8 + t * 0.75, 0, w, 0.75, w, c);
      kutu(0, 1.5 + t * 0.75, 0, w * 0.92, 0.1, w * 0.92, "#c8d8f5");
    }
    sifirla();
  }

  /* Ork kampı */
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    if (a > 0.45 && a < 1.25) continue;
    kutu(ORK[0] + Math.cos(a) * 9, 0, ORK[1] + Math.sin(a) * 9, 0.5, 2 + r() * 1.2, 0.5, "#4a3324", 0, r());
  }
  for (const [x, z, o] of [[-5, -2.5, 1.3], [0, -6, 1.6], [4.6, -3.6, 1.2], [-5, 3.5, 1]]) {
    yer(ORK[0] + x, 0, ORK[1] + z, r() * 3, o);
    for (let t = 0; t < 7; t++) kutu(0, t * 0.5, 0, 3.4 - t * 0.48, 0.5, 3.4 - t * 0.48, t % 2 ? "#6b2a22" : "#7d352a");
    kutu(0, 0, 1.66, 0.9, 1.3, 0.12, "#140a0a");
    kutu(0, 3.5, 0, 0.14, 1.2, 0.14, "#2c1c12");
    sifirla();
  }
  for (let i = 0; i < 6; i++) kutu(ORK[0] + Math.cos(i) * 0.6, 0, ORK[1] + Math.sin(i) * 0.6, 0.35, 0.5, 1.2, "#3a2417", 0, i);
  for (const [x, z] of [[-2.4, 0.4], [2.2, 1], [0.6, 2.6], [-1.8, -2.2], [3.4, -1.4]]) {
    yer(ORK[0] + x, 0, ORK[1] + z, Math.atan2(13, 14) + (r() - 0.5) * 0.8, x === 0.6 ? 1.35 : 1);
    kutu(-0.28, 0, 0, 0.36, 0.7, 0.42, "#3b2a22");
    kutu(0.28, 0, 0, 0.36, 0.7, 0.42, "#3b2a22");
    kutu(0, 0.7, 0, 1.15, 0.95, 0.7, "#5a3526");
    kutu(-0.78, 0.65, 0, 0.36, 1, 0.42, "#4f7a3a");
    kutu(0.78, 0.65, 0, 0.36, 1, 0.42, "#4f7a3a");
    kutu(0, 1.65, 0.05, 0.85, 0.75, 0.75, "#5c8c43");
    kutu(-0.2, 2, 0.43, 0.14, 0.1, 0.05, "#ff3b2e", 4);
    kutu(0.2, 2, 0.43, 0.14, 0.1, 0.05, "#ff3b2e", 4);
    kutu(-0.24, 1.68, 0.46, 0.1, 0.26, 0.1, "#efe6cf");
    kutu(0.24, 1.68, 0.46, 0.1, 0.26, 0.1, "#efe6cf");
    kutu(0.86, 0.5, 0.45, 0.14, 2.1, 0.14, "#2c1c12");
    kutu(0.86, 2, 0.7, 0.16, 0.7, 0.7, "#8b93a8");
    sifirla();
  }
  for (const [x, z] of [[-4.6, 4.8], [7.6, -2.2]]) {
    kutu(ORK[0] + x, 0, ORK[1] + z, 0.22, 4.4, 0.22, "#2c1c12");
    kutu(ORK[0] + x + 0.95, 2.7, ORK[1] + z, 1.7, 1.5, 0.1, "#8f1f24");
    kutu(ORK[0] + x, 4.4, ORK[1] + z, 0.5, 0.5, 0.5, "#e8e0cc");
  }

  /* Esthar: ışığın kenti */
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.28, R = 2.5 + Math.sqrt(r()) * 10, h = (13 - R) * (0.5 + r() * 0.75) + 1.5, w = 1 + r() * 1.3;
    const x = ESTHAR[0] + Math.cos(a) * R, z = ESTHAR[1] + Math.sin(a) * R;
    kutu(x, 0, z, w, h, w, "#16323f");
    kutu(x, h, z, w * 0.6, h * 0.22, w * 0.6, "#1d4552");
    for (let k = 1; k < h; k += 1.3) if (r() < 0.7) kutu(x, k, z + w / 2, w * 0.5, 0.2, 0.06, "#5fe8ff", 2.4);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28;
    kutu(ESTHAR[0] + Math.cos(a) * 14, 0, ESTHAR[1] + Math.sin(a) * 14, 1.2, 3 + (i % 3) * 1.6, 1.2, "#22303f");
  }

  const kutuG = new BoxGeometry(1, 1, 1);
  const ek = (liste, malzeme, golge) => {
    const im = new InstancedMesh(kutuG, malzeme, liste.length);
    liste.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); });
    im.castShadow = im.receiveShadow = golge;
    im.frustumCulled = false;
    sahne.add(im);
  };
  ek(mat, new MeshLambertMaterial(), true);
  ek(isik, new MeshBasicMaterial({ toneMapped: false }), false);

  /* ---------- Tepedeki savaşçı ---------- */
  const savasci = new Group(), pelerin = [];
  {
    const p = (x, y, z, w, h, d, renk, ust = savasci, parlak = 0) => {
      const ml = parlak ? new MeshBasicMaterial({ color: new Color(renk).multiplyScalar(parlak), toneMapped: false }) : new MeshLambertMaterial({ color: renk });
      const k = new Mesh(kutuG, ml);
      k.scale.set(w, h, d);
      k.position.set(x, y, z);
      k.castShadow = true;
      ust.add(k);
      return k;
    };
    p(-0.24, 0.45, 0, 0.36, 0.9, 0.42, "#3b4157");
    p(0.24, 0.45, 0, 0.36, 0.9, 0.42, "#3b4157");
    p(0, 1.4, 0, 0.98, 1.05, 0.58, "#8d97b4");
    p(0, 0.95, 0, 1.02, 0.18, 0.62, "#5a3a22");
    p(-0.66, 1.42, 0, 0.34, 1, 0.42, "#6f7896");
    p(0.66, 1.42, 0, 0.34, 1, 0.42, "#6f7896");
    p(-0.66, 1.95, 0, 0.5, 0.3, 0.6, "#b0bad4");
    p(0.66, 1.95, 0, 0.5, 0.3, 0.6, "#b0bad4");
    p(0, 2.32, 0, 0.74, 0.74, 0.72, "#a6b0cb");
    p(0, 2.74, -0.02, 0.16, 0.22, 0.8, "#ffd23f");
    p(0, 2.3, -0.37, 0.56, 0.14, 0.04, "#ffd98a", savasci, 2.5);
    const kilic = new Group();
    kilic.position.set(0.8, 1.02, -0.15);
    kilic.rotation.set(0.15, 0, -0.5);
    p(0, 0, 0, 0.12, 0.5, 0.12, "#5a3a22", kilic);
    p(0, -0.26, 0, 0.56, 0.1, 0.16, "#ffd23f", kilic);
    p(0, -1.2, 0, 0.2, 1.8, 0.07, "#dfe9ff", kilic);
    savasci.add(kilic);
    let ust = savasci;
    for (let i = 0; i < 4; i++) {
      const g = new Group();
      g.position.set(0, i ? -0.44 : 1.98, i ? 0 : 0.34);
      p(0, -0.22, 0, 0.92 + i * 0.13, 0.46, 0.08, i === 3 ? "#8f1c2b" : "#b3273a", g);
      ust.add(g);
      pelerin.push(g);
      ust = g;
    }
    savasci.position.set(3.1, yukseklik(3, 27), 26.6);
    savasci.rotation.y = 0.25;
    savasci.scale.setScalar(1.25);
    sahne.add(savasci);
  }

  /* ---------- Dağlar ---------- */
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI * 1.12 + (i / 33) * Math.PI * 1.24, R = 112 + (i % 3) * 14, h = 26 + r() * 30;
    const g = new ConeGeometry(22 + r() * 14, h, 9, 6), gp = g.attributes.position, kayma = r() * 50;
    // Kenarları konuma göre kaydır: düzgün külah yerine kayalık sırt
    for (let j = 0; j < gp.count; j++) {
      const X = gp.getX(j), Y0 = gp.getY(j), Z = gp.getZ(j), k = 1 + 0.32 * Math.sin(X * 0.5 + Y0 * 0.4 + kayma) * Math.cos(Z * 0.45 - Y0 * 0.3);
      gp.setXYZ(j, X * k, Y0 + Math.sin(X * 0.7 + Z * 0.6 + kayma) * 1.6, Z * k);
    }
    g.computeVertexNormals();
    const d = new Mesh(g, new MeshLambertMaterial({ color: "#a9bbe6", flatShading: true }));
    d.position.set(Math.cos(a) * R, h / 2 - 6, Math.sin(a) * R - 10);
    d.rotation.y = r() * 6;
    sahne.add(d);
  }

  /* ---------- Gök: yıldız ve kuzey ışıkları ---------- */
  const gokU = { t: { value: 0 }, sis: { value: new Color(CEKIM[0].sis) }, a1: { value: new Color(CEKIM[0].a1) }, a2: { value: new Color(CEKIM[0].a2) } };
  const gok = new Mesh(
    new SphereGeometry(200, 40, 24),
    new ShaderMaterial({
      side: BackSide, depthWrite: false, fog: false, uniforms: gokU,
      vertexShader: "varying vec3 y; void main(){ y = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `
        varying vec3 y; uniform float t; uniform vec3 sis, a1, a2;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        float fb(vec2 p){ return n(p)*.55 + n(p*2.1+3.)*.3 + n(p*4.3)*.15; }
        void main(){
          vec3 d = normalize(y); float yk = max(d.y, 0.);
          vec3 c = mix(sis * 1.5, vec3(.006,.009,.026), smoothstep(0., .55, yk));
          vec2 g = vec2(atan(d.z, d.x) * 70., d.y * 70.); vec2 gi = floor(g);
          float yl = step(.985, h(gi)) * smoothstep(.28, .0, length(fract(g) - .5));
          c += yl * (.5 + .5 * sin(t * 2. + h(gi + 7.) * 40.)) * smoothstep(.08, .3, yk) * .9;
          vec2 p = vec2(atan(d.x, -d.z) * 2.2, yk);
          float perde = 0.;
          for (int i = 0; i < 3; i++) {
            float k = float(i);
            float merkez = .16 + k * .085 + (fb(vec2(p.x * 1.3 + k * 4. + t * .03, t * .04 + k)) - .5) * .34;
            float f = p.y - merkez;
            float isin = .45 + .55 * n(vec2(p.x * 26. + k * 9., t * .25));
            perde += smoothstep(-.02, .015, f) * exp(-max(f, 0.) * 9.) * isin * (.55 + .45 * fb(vec2(p.x * 2. - t * .05, k)));
          }
          vec3 ak = mix(a1, a2, smoothstep(.12, .5, p.y));
          c += ak * perde * .5;
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  );
  sahne.add(gok);
  const ayM = new Mesh(new SphereGeometry(6.5, 32, 24), new MeshBasicMaterial({ color: new Color("#dfe9ff").multiplyScalar(1.35), fog: false, toneMapped: false }));
  ayM.position.set(62, 70, -160);
  sahne.add(ayM);

  /* ---------- Işık sütunu (Esthar) ---------- */
  const sutunU = { t: gokU.t, g: { value: 1 } };
  const sutun = new Mesh(
    new PlaneGeometry(16, 120),
    new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: sutunU,
      vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `varying vec2 u; uniform float t, g;
        void main(){ float x = abs(u.x - .5) * 2.; float w = .9 + .1 * sin(t * 1.6);
          float o = exp(-x * x * 260.) * 1.7 + exp(-x * x * 26.) * .28 * w;
          o *= smoothstep(1., .25, u.y) * (.85 + .15 * sin(u.y * 60. - t * 5.)) * smoothstep(1., .8, x);
          gl_FragColor = vec4(vec3(.42,.93,1.) * o * g, o); }`,
    }),
  );
  sutun.position.set(ESTHAR[0], 60, ESTHAR[1]);
  sahne.add(sutun);

  /* ---------- Parçacıklar: kar, kor, duman yok (hafif kalsın) ---------- */
  function parcacik(adet, uret, vs, fs, ek2 = {}) {
    const g = new BufferGeometry(), p = new Float32Array(adet * 3), k = new Float32Array(adet);
    for (let i = 0; i < adet; i++) { p.set(uret(), i * 3); k[i] = r(); }
    g.setAttribute("position", new BufferAttribute(p, 3));
    g.setAttribute("k", new BufferAttribute(k, 1));
    const n = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: gokU.t, kam: { value: new Vector3() }, o: olcekU, ...ek2 }, vertexShader: vs, fragmentShader: fs }));
    n.frustumCulled = false;
    sahne.add(n);
    return n;
  }
  const olcekU = { value: 1 };
  const kar = parcacik(
    mobil ? 900 : 2200,
    () => [r() * 60, r() * 36, r() * 60],
    `attribute float k; uniform float t, o; uniform vec3 kam; varying float s;
     void main(){ vec3 p = position; p.y -= t * (1.1 + k * 1.6); p.x += sin(t * .5 + k * 30.) * 1.2 - t * .5; p.z += cos(t * .4 + k * 20.) * .9;
       vec3 b = vec3(60.,36.,60.); p = mod(p - kam + b * .5, b) - b * .5 + kam;
       vec4 m = modelViewMatrix * vec4(p, 1.); s = smoothstep(1., 5., -m.z) * smoothstep(34., 12., -m.z) * (.35 + .65 * k);
       gl_PointSize = min(o * (.045 + .06 * k) * 900. / -m.z, 16. * o); gl_Position = projectionMatrix * m; }`,
    "varying float s; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.82,.9,1.), smoothstep(.5,.15,d) * s * .8); }",
  );
  const atesler = [[ORK[0], 0.4, ORK[1], 1.6, 190]];
  for (const [ax, ay, az, b, n] of atesler)
    parcacik(
      n,
      () => [ax + (r() - 0.5) * b, ay, az + (r() - 0.5) * b],
      `attribute float k; uniform float t, o; varying float s; varying float y;
       void main(){ float f = fract(t * (.25 + k * .55) + k * 17.); y = f; vec3 p = position; float kor = step(.72, k);
         p.y += f * mix(2.1, 7.5, kor); p.x = mix(p.x, ${ax.toFixed(1)}, f * .8 * (1. - kor)) + sin(t * 2. + k * 50.) * f * mix(.15, 1.8, kor); p.z = mix(p.z, ${az.toFixed(1)}, f * .8 * (1. - kor));
         s = (1. - f) * mix(.5, 1., kor); vec4 m = modelViewMatrix * vec4(p, 1.);
         gl_PointSize = o * mix((1. - f) * .9, .07, kor) * 900. / -m.z; gl_Position = projectionMatrix * m; }`,
      "varying float s; varying float y; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(vec3(2.4,1.3,.35), vec3(1.6,.22,.06), y), smoothstep(.5,.05,d) * s); }",
    );

  /* ---------- Işıklar ---------- */
  sahne.add(new HemisphereLight("#5f79c9", "#141a33", 1.25));
  const ay = new DirectionalLight("#a9c1ff", 1.9);
  ay.position.set(38, 46, -34);
  ay.castShadow = true;
  ay.shadow.mapSize.set(mobil ? 1024 : 2048, mobil ? 1024 : 2048);
  Object.assign(ay.shadow.camera, { left: -52, right: 34, top: 44, bottom: -44, near: 1, far: 150 });
  ay.shadow.bias = -0.0008;
  ay.shadow.normalBias = 0.06;
  sahne.add(ay);
  const lamba = (x, y, z, c, g, m) => { const l = new PointLight(c, g, m, 1.7); l.position.set(x, y, z); sahne.add(l); return l; };
  lamba(AGAC[0] + 2.6, 3.4, AGAC[2] + 3.4, "#ffb45e", 70, 26);
  lamba(-5, 3.2, -3, "#ff9c48", 80, 22);
  lamba(0, 3.5, 13.5, "#ffab55", 55, 18);
  const kamp = lamba(ORK[0], 2, ORK[1], "#ff8440", 170, 26);
  lamba(ORK[0] + 8, 4, ORK[1] + 9.5, "#ff9a5c", 110, 18);
  const est = lamba(ESTHAR[0], 9, ESTHAR[1] + 4, "#5fe8ff", 420, 60);
  const kenar = lamba(0.5, 11, 31, "#ffc59a", 20, 13); // savaşçının kenar ışığı

  /* ---------- Son işlem ---------- */
  const bilesen = new EffectComposer(cizer);
  bilesen.addPass(new RenderPass(sahne, kamera));
  const parilti = new UnrealBloomPass(new Vector2(256, 256), 0.38, 0.5, 0.95);
  bilesen.addPass(parilti);
  bilesen.addPass(new OutputPass());

  /* ---------- Kamera durumu: gsap doğrudan bu nesneyi yürütür ---------- */
  const dur = { px: 0, py: 0, pz: 0, hx: 0, hy: 0, hz: 0, ay: 1, kaydir: 0, giris: sakin ? 0 : 1 };
  const renk = { sis: new Color(), a1: new Color(), a2: new Color() };
  const yaz = (c) => ({ px: c.p[0], py: c.p[1], pz: c.p[2], hx: c.h[0], hy: c.h[1], hz: c.h[2], ay: c.ay });
  Object.assign(dur, yaz(CEKIM[0]));
  const hedefRenk = (c) => { renk.sis.set(c.sis); renk.a1.set(c.a1); renk.a2.set(c.a2); };
  hedefRenk(CEKIM[0]);
  const fare = { x: 0, y: 0, hx: 0, hy: 0 };
  const bak = new Vector3(), konum = new Vector3(), yon = new Vector3();

  let G = 1, Y = 1, oran = 1;
  const azami = Math.min(devicePixelRatio || 1, mobil ? 1.25 : 1.6);
  let kalite = azami;
  function boyut() {
    const k = tuval.parentElement.getBoundingClientRect();
    G = Math.max(1, Math.round(k.width));
    Y = Math.max(1, Math.round(k.height));
    oran = G / Y;
    cizer.setPixelRatio(kalite);
    cizer.setSize(G, Y, false);
    bilesen.setPixelRatio(kalite);
    bilesen.setSize(G, Y);
    olcekU.value = (Y * kalite) / 900;
    kamera.aspect = oran;
    kamera.fov = oran < 0.8 ? 56 : oran < 1.3 ? 46 : 40;
    // Yazı solda/altta durur: konuyu kadrajda sağa (telefonda yukarı) kaydır
    if (oran > 1.15) kamera.setViewOffset(G, Y, -G * 0.075, 0, G, Y);
    else kamera.setViewOffset(G, Y, 0, Y * 0.17, G, Y);
    kamera.updateProjectionMatrix();
    if (!calisiyor || sakin) ciz(0);
  }

  let son = 0, calisiyor = false, kimlik = 0, sayac = 0, toplam = 0, zaman = 0;
  function ciz(dt) {
    zaman += dt;
    gokU.t.value = zaman;
    fare.x += (fare.hx - fare.x) * Math.min(1, dt * 2.5);
    fare.y += (fare.hy - fare.y) * Math.min(1, dt * 2.5);
    const s1 = sakin ? 0 : Math.sin(zaman * 0.16), s2 = sakin ? 0 : Math.cos(zaman * 0.12);
    konum.set(dur.px, dur.py + dur.kaydir * 7 + dur.giris * 9, dur.pz);
    bak.set(dur.hx, dur.hy + dur.kaydir * 13 + dur.giris * 10, dur.hz);
    yon.subVectors(bak, konum).normalize();
    konum.addScaledVector(yon, -dur.giris * 5);
    const sx = -yon.z, sz = yon.x; // sağ yön
    const yx = s1 * 0.7 + fare.x * 0.9;
    konum.x += sx * yx; konum.z += sz * yx; konum.y += s2 * 0.25 - fare.y * 0.5;
    kamera.position.copy(konum);
    kamera.lookAt(bak);
    const f = dt ? Math.min(1, dt * 1.6) : 1;
    gokU.sis.value.lerp(renk.sis, f);
    gokU.a1.value.lerp(renk.a1, f);
    gokU.a2.value.lerp(renk.a2, f);
    sahne.fog.color.copy(gokU.sis.value);
    ay.intensity = 1.9 * dur.ay;
    gok.position.copy(konum);
    kar.material.uniforms.kam.value.copy(konum);
    sutun.rotation.y = Math.atan2(konum.x - sutun.position.x, konum.z - sutun.position.z);
    kamp.intensity = 170 * (0.85 + 0.15 * Math.sin(zaman * 9) + 0.1 * Math.sin(zaman * 23));
    est.intensity = 420 * (0.9 + 0.1 * Math.sin(zaman * 1.6));
    pelerin.forEach((g, i) => {
      g.rotation.x = -(i ? 0.09 : 0.2) + Math.sin(zaman * 2.3 - i * 0.8) * 0.07 * (i + 1);
      g.rotation.z = Math.sin(zaman * 1.7 - i * 0.6) * 0.018;
    });
    bilesen.render(dt);
  }
  function dongu(t) {
    if (!calisiyor) return;
    kimlik = requestAnimationFrame(dongu);
    const ham = (t - son) / 1000;
    son = t;
    ciz(Math.min(0.05, Math.max(0.001, ham)));
    // Kare hızı düşükse çözünürlüğü, o da yetmezse parıltıyı kıs
    if (ham < 0.25) { sayac++; toplam += ham; }
    if (sayac >= 70) {
      const ort = toplam / sayac;
      sayac = toplam = 0;
      if (ort > 0.026) {
        if (kalite > 0.8) { kalite = Math.max(0.75, kalite * 0.8); boyut(); }
        else if (parilti.enabled) parilti.enabled = false;
      }
    }
  }
  boyut();
  cizer.shadowMap.autoUpdate = false;
  cizer.shadowMap.needsUpdate = true;
  ciz(0);
  new ResizeObserver(boyut).observe(tuval.parentElement);

  return {
    durum: dur,
    cekim: CEKIM,
    hedef: (i) => yaz(CEKIM[i]),
    renge: (i) => { hedefRenk(CEKIM[i]); if (sakin) { Object.assign(dur, yaz(CEKIM[i])); ciz(0); } },
    fare: (x, y) => { fare.hx = x; fare.hy = y; },
    baslat() { if (calisiyor || sakin) return; calisiyor = true; son = performance.now(); kimlik = requestAnimationFrame(dongu); },
    durdur() { calisiyor = false; cancelAnimationFrame(kimlik); },
  };
}
