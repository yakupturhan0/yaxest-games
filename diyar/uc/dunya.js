/* Yaxest Diyarı 3D · dünya: arazi, dokular, bitki örtüsü, su, kasaba, zindan odası */
import * as T from '../../lib/three-oyun.min.js';
import { STIL, kontur, toon, CATI } from './stil.js?v=20261217b';
const V = '?v=20261217b';
export const SAAT = { value: 0 };
const Y = () => window.YD;
const kis = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const H = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974634777) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vn(x, y, s) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(H(i, j, s), H(i + 1, j, s), u), mix(H(i, j + 1, s), H(i + 1, j + 1, s), u), v); }
export { H, kis, mix, sm, vn };

/* ---------- dokular ---------- */
const yol = new URL('./doku/', import.meta.url).href, yuk = new T.TextureLoader(), D = {};
export function doku(ad, tekrar = 1) { const k = ad + tekrar; if (D[k]) return D[k]; const t = yuk.load(yol + ad + '.webp' + V); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(tekrar, tekrar); t.colorSpace = ad === 'su' ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = 8; return D[k] = t; }
const KAT = ['cimen', 'orman', 'kaya', 'kaldirim', 'toprak', 'kum', 'kar', 'lav', 'camur'];
async function katDoku() {
  const N = 512, d = new Uint8Array(N * N * 4 * KAT.length), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  await Promise.all(KAT.map(a => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = yol + a + '.webp' + V; }))).then(l => l.forEach((im, i) => { x.drawImage(im, 0, 0, N, N); d.set(x.getImageData(0, 0, N, N).data, i * N * N * 4); }));
  const t = new T.DataArrayTexture(d, N, N, KAT.length); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

/* ---------- yükseklik ---------- */
const SU = -.3;
function golet(x, z) { const px = (x - .5) / 6.2, pz = (z - 23.5 - (Y().PD || 0)) / 4.4; return Math.sqrt(px * px + pz * pz); }
export const iskele = (x, z) => Y().pier(Math.floor(x) + Y().CX, Math.floor(z) + Y().CY);
const kenarU = (x, z) => { const y = Y(); return Math.min(x + y.CX, z + y.CY, y.MW - x - y.CX, y.MH - z - y.CY); };
export function yer(x, z) {
  const d = Math.hypot(x, z) / (Y().WF || 1), amp = sm(20, 34, d) * .75 + sm(48, 74, d) * 1.7;
  let h = 0;
  if (amp > 0) { const n = vn(x / 17 + 50, z / 17 + 50, 5) * .68 + vn(x / 6.5 + 50, z / 6.5 + 50, 8) * .24 + vn(x / 2.6, z / 2.6, 9) * .08; h = Math.max(-.12, (n - .36) * amp * 1.9); }
  const e = golet(x, z); if (e < 1.5) h = mix(-1.1, h, sm(.72, 1.22, e));
  const k = kenarU(x, z); if (k < 8) h = mix(-1.6, h, sm(1, 7, k));
  return h;
}
export const zemin = (x, z) => iskele(x, z) ? .14 : Math.max(yer(x, z), SU - .25);
/* bölge: [buz, kum, bataklık, lav] ağırlıkları */
export function bolge(x, z) { const d = Math.hypot(x, z) / (Y().WF || 1), g = sm(62, 74, d + (vn(x / 7, z / 7, 31) - .5) * 9); if (g <= 0) return null; const p = sm(-5, 5, x + (vn(x / 9, z / 9, 12) - .5) * 8), q = sm(-5, 5, z + (vn(x / 9, z / 9, 13) - .5) * 8); return [p * (1 - q) * g, p * q * g, (1 - p) * q * g, (1 - p) * (1 - q) * g]; }
const zon = new Map(); function zona(tx, ty) { const k = ty * 1024 + tx; let v = zon.get(k); if (v === undefined) { if (zon.size > 90000) zon.clear(); v = Y().zoneAt(tx, ty); zon.set(k, v); } return v; }
export { zona };
function agirlik(x, z, o, i) {
  const y = Y(), w = [0, 0, 0, 0, 0, 0, 0, 0, 0]; let s = 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = (a || b) ? (a && b ? .5 : .8) : 1.2, zz = zona(Math.floor(x + a * .9) + y.CX, Math.floor(z + b * .9) + y.CY); w[zz === 4 ? 3 : zz === 3 ? 5 : zz] += q; s += q; }
  for (let k = 0; k < 9; k++) w[k] /= s;
  const d = Math.hypot(x, z) / (Y().WF || 1), ax = Math.abs(x + (vn(z / 4, 3, 2) - .5) * 2.4), az = Math.abs(z + (vn(x / 4, 7, 2) - .5) * 2.4), kari = (l, t) => { for (let k = 0; k < 9; k++) w[k] *= 1 - t; w[l] += t; };
  if (d > 16 && d < 60) { const t = Math.max(1 - sm(.8, 2, ax), 1 - sm(.8, 2, az)) * (1 - sm(44, 60, d)) * .9; if (t > 0) kari(4, t); }
  const ben = sm(.6, .72, vn(x / 5, z / 5, 77)) * .55; if (w[0] + w[1] > .2) kari(4, ben * (w[1] > .3 ? .5 : .75));
  const e = golet(x, z); if (e < 1.5) kari(5, (1 - sm(1.12, 1.42, e)) * .9);
  const B = bolge(x, z); if (B) { kari(6, B[0] * .95); kari(5, B[1] * .95); kari(8, B[2] * .95); kari(7, B[3] * (.5 + .5 * vn(x / 8, z / 8, 91))); if (B[3] > 0) kari(2, B[3] * .3); }
  for (let k = 0; k < 9; k++) o[k][i] = w[k];
}

/* ---------- araziyi çizen malzeme ---------- */
export async function araziMalzeme() {
  const A = await katDoku(), m = new T.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = s => {
    s.uniforms.uA = { value: A }; s.uniforms.uN = { value: doku('su') };
    s.vertexShader = 'attribute vec3 w0;attribute vec3 w1;attribute vec3 w2;varying vec3 vw0;varying vec3 vw1;varying vec3 vw2;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvw0=w0;vw1=w1;vw2=w2;vW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'precision highp sampler2DArray;uniform sampler2DArray uA;uniform sampler2D uN;varying vec3 vw0;varying vec3 vw1;varying vec3 vw2;varying vec3 vW;\nvec2 gx,gy;vec3 kt(float l,float k){return textureGrad(uA,vec3(vW.xz*k*.3,l),gx*k,gy*k).rgb;}\n' + s.fragmentShader.replace('#include <map_fragment>', `
      gx=dFdx(vW.xz)*.3;gy=dFdy(vW.xz)*.3;vec3 c=vec3(0.);float nn=texture2D(uN,vW.xz*.021).r,n2=texture2D(uN,vW.xz*.11).b;
      vec3 a=vw0,b=vw1,e=vw2;float k=(n2-.5)*.55;
      a=clamp(a+a*(1.-a)*k*vec3(1.,-1.,1.)*2.,0.,1.);b=clamp(b+b*(1.-b)*k*vec3(-1.,-1.,1.)*2.,0.,1.);float sm=a.x+a.y+a.z+b.x+b.y+b.z+e.x+e.y+e.z;
      if(a.x>.03)c+=a.x*kt(0.,1.);if(a.y>.03)c+=a.y*kt(1.,0.9);if(a.z>.03)c+=a.z*kt(2.,0.72);
      if(b.x>.03)c+=b.x*kt(3.,1.06);if(b.y>.03)c+=b.y*kt(4.,0.8);if(b.z>.03)c+=b.z*kt(5.,0.7);
      if(e.x>.03)c+=e.x*kt(6.,0.6);if(e.y>.03)c+=e.y*kt(7.,0.6);if(e.z>.03)c+=e.z*kt(8.,0.6);
      c/=max(sm,.01);c*=.86+nn*.28;
      diffuseColor.rgb*=c;`).replace('#include <emissivemap_fragment>', 'if(vw2.y>.05){float kor=smoothstep(.1,.5,diffuseColor.r-diffuseColor.b);totalEmissiveRadiance+=vec3(1.,.32,.05)*kor*vw2.y*1.1;}');
  };
  return toon(m);
}
const PB = 32;
export class Arazi {
  constructor(sahne, mal, r) { this.s = sahne; this.m = mal; this.r = r; this.p = new Map(); }
  kur(cx, cz) {
    const n = PB, g = new T.BufferGeometry(), N = n + 1, ps = new Float32Array(N * N * 3), w = [0, 1, 2].map(() => new Float32Array(N * N * 3)), nr = new Float32Array(N * N * 3), idx = [], o = Array.from({ length: 9 }, () => [0]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = cx * n + i, z = cz * n + j, q = (j * N + i) * 3, hx = yer(x + .6, z) - yer(x - .6, z), hz = yer(x, z + .6) - yer(x, z - .6), l = Math.hypot(hx, 1.2, hz); ps[q] = x; ps[q + 1] = yer(x, z); ps[q + 2] = z; nr[q] = -hx / l; nr[q + 1] = 1.2 / l; nr[q + 2] = -hz / l; agirlik(x, z, o, 0); for (let k = 0; k < 9; k++) w[k / 3 | 0][q + k % 3] = o[k][0]; if (i < n && j < n) { const a = j * N + i; idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); } }
    g.setAttribute('position', new T.BufferAttribute(ps, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 3)); w.forEach((x, i) => g.setAttribute('w' + i, new T.BufferAttribute(x, 3))); g.setIndex(idx); const m = new T.Mesh(g, this.m); m.receiveShadow = true; m.renderOrder = 1; this.s.add(m); return m;
  }
  guncelle(x, z, hepsi) {
    const cx = Math.floor(x / PB), cz = Math.floor(z / PB), R = this.r; let en = null, ed = 1e9;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const k = (cx + i) + ',' + (cz + j); if (this.p.has(k)) continue; if (hepsi) { this.p.set(k, this.kur(cx + i, cz + j)); continue; } const d = i * i + j * j; if (d < ed) { ed = d; en = [cx + i, cz + j, k]; } }
    if (en) this.p.set(en[2], this.kur(en[0], en[1]));
    for (const [k, m] of this.p) { const [a, b] = k.split(',').map(Number); if (Math.abs(a - cx) > R + 1 || Math.abs(b - cz) > R + 1) { this.s.remove(m); m.geometry.dispose(); this.p.delete(k); } }
  }
}

/* ---------- su ---------- */
export function suYap(sahne) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uS: { value: null }, uT: SAAT, uG: { value: 1 } }]), vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform sampler2D uS;uniform float uT;uniform float uG;varying vec3 vW;\n#include <fog_pars_fragment>\nvoid main(){vec2 p=vW.xz*.09;vec3 a=texture2D(uS,p+vec2(uT*.012,uT*.007)).rgb,b=texture2D(uS,p*1.7-vec2(uT*.01,uT*.014)).rgb;vec2 n=(a.rg+b.gr-1.);vec3 N=normalize(vec3(n.x*1.3,1.,n.y*1.3)),E=normalize(cameraPosition-vW);float f=pow(1.-max(dot(N,E),0.),3.);vec3 c=mix(vec3(.05,.24,.32),vec3(.55,.74,.86),f*.8+.08);float s=pow(max(dot(reflect(-normalize(vec3(.5,.8,.35)),N),E),0.),60.);c=c*(.25+.75*uG)+s*uG*.9;gl_FragColor=vec4(c,.78+f*.2);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}' });
  m.uniforms.uS.value = doku('su'); m.uniforms.uT = SAAT;
  const q = new T.Mesh(new T.PlaneGeometry((Y().MW || 400) + 40, (Y().MH || 400) + 40), m); q.rotation.x = -Math.PI / 2; q.position.y = SU; sahne.add(q); return m;
}

/* ---------- geometri yardımcıları ---------- */
const M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E3 = new T.Euler();
export function yerlestir(g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) { g.applyMatrix4(M4.compose(new T.Vector3(...p), Q4.setFromEuler(E3.set(...r)), new T.Vector3(...(Array.isArray(s) ? s : [s, s, s])))); return g; }
export function renk(g, hex, oy = .0) { const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 1 + (Math.random() - .5) * oy; a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
export function birles(l) { const t = l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); if (!q.attributes.color) renk(q, '#ffffff'); return q; }); return T.mergeGeometries(t); }
/* doku ölçeği gerçek boya göre ayarlanan kutu */
export function kutu(w, h, d, o = .5) { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, b = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const q = f * 4 + i; u.setXY(q, u.getX(q) * b[f][0] * o, u.getY(q) * b[f][1] * o); } return g; }
/* üçgen çatı: w en, h yükseklik, d boy; eğimli iki yüz */
export function cati(w, h, d, o = .6) {
  const x = w / 2, z = d / 2, L = Math.hypot(x, h), p = [], n = [], u = [], q = (A, B, C, E, N, uw, uh) => { [A, B, C, A, C, E].forEach(v => { p.push(...v); n.push(...N); }); u.push(0, 0, uw * o, 0, uw * o, uh * o, 0, 0, uw * o, uh * o, 0, uh * o); };
  q([x, 0, z], [x, 0, -z], [0, h, -z], [0, h, z], [h / L, x / L, 0], d, L); q([-x, 0, -z], [-x, 0, z], [0, h, z], [0, h, -z], [-h / L, x / L, 0], d, L); q([x, -.06, z], [0, h - .06, z], [0, h - .06, -z], [x, -.06, -z], [-h / L, -x / L, 0], L, d); q([-x, -.06, -z], [0, h - .06, -z], [0, h - .06, z], [-x, -.06, z], [h / L, -x / L, 0], L, d);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g;
}
function alin(w, h, d) { const g = new T.BufferGeometry(), x = w / 2, z = d / 2; g.setAttribute('position', new T.Float32BufferAttribute([-x, 0, z, x, 0, z, 0, h, z, x, 0, -z, -x, 0, -z, 0, h, -z], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, w * .5, 0, w * .25, h * .5, 0, 0, w * .5, 0, w * .25, h * .5], 2)); return g; }
export const bozuk = (g, k, t) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (vn(x * 2.1 + t * 7 + 20, y * 2.1 + z * 1.7 + 20, t) - .5) * k; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; };

/* oyuncunun önünü kapatan çatı, ağaç ve duvarları noktalayarak saydamlaştırır */
export const HV = { value: new T.Vector3(0, 0, -12) };
export function kesik(m, ad) { const on = m.onBeforeCompile, ck = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : ''; m.onBeforeCompile = (s, r) => { on.call(m, s, r); s.uniforms.uHv = HV; s.fragmentShader = 'uniform vec3 uHv;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
{float dz=vViewPosition.z,hz=-uHv.z;vec2 q=-vViewPosition.xy/dz-uHv.xy/hz;q.x*=.85;float k=dz<hz-.9?1.-smoothstep(.075,.16,length(q)):0.;if(uHv.z<=0.)k=max(k,1.-smoothstep(1.6,3.4,dz));float di=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(k*.9>di)discard;}`); }; m.customProgramCacheKey = () => 'kesik' + (ad || '') + ck; return m; }
/* malzemeler */
const MAL = {};
export function mal(ad) { if (MAL[ad]) return MAL[ad]; let m; if (ad === 'duz') m = new T.MeshLambertMaterial({ vertexColors: true }); else if (ad === 'isik') m = new T.MeshBasicMaterial({ vertexColors: true, fog: true }); else if (ad === 'pencere') m = new T.MeshLambertMaterial({ color: 0x2c3a4c, emissive: 0xffb257, emissiveIntensity: 0 }); else m = new T.MeshLambertMaterial({ map: doku(ad), vertexColors: true }); if (ad === 'duz') m.side = T.DoubleSide; if (ad !== 'isik') { kesik(m); toon(m); } return MAL[ad] = m; }
/* aynı malzemedeki yüzlerce parçayı tek çizime indir */
export class Yigin {
  constructor() { this.k = {}; this.x = 0; this.y = 0; this.z = 0; this.a = 0; }
  yer(x, y, z, a = 0) { this.x = x; this.y = y; this.z = z; this.a = a; return this; }
  ekle(ad, g, p = [0, 0, 0], r = [0, 0, 0], hex = '#ffffff', s = 1) { if (g.index) g = g.toNonIndexed(); yerlestir(g, p, r, s); yerlestir(g, [this.x, this.y, this.z], [0, this.a, 0]); renk(g, hex, .06); (this.k[ad] = this.k[ad] || []).push(g); return this; }
  bitir(sahne, golge = true) { const G = new T.Group(); const B = {}; /* büyük yapılar dörde bölünür: kameranın görmediği çeyrek çizilmez */ for (const ad in this.k) { const l = this.k[ad]; if (l.length < 60) { B[ad] = l; continue; } for (const g of l) { g.computeBoundingBox(); const b = g.boundingBox, q = ad + '|' + (b.min.x + b.max.x > 0 ? 1 : 0) + (b.min.z + b.max.z > 0 ? 1 : 0); (B[q] = B[q] || []).push(g); } } for (const an in B) { const ad = an.split('|')[0], m = new T.Mesh(birles(B[an]), mal(ad)); m.castShadow = golge && ad !== 'isik'; m.receiveShadow = ad !== 'isik'; G.add(m); if (ad !== 'isik' && ad !== 'pencere') kontur(m, HV, SAAT); } sahne.add(G); return G; }
}

/* ---------- ağaç, kaya, maden ---------- */
const ruzgar = (m, guc) => { m.onBeforeCompile = s => { s.uniforms.uT = SAAT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  vec3 iw=instanceMatrix[3].xyz;float rz=sin(uT*1.7+iw.x*.6+iw.z*.4+position.y*.8)*${guc}*max(position.y,0.);transformed.x+=rz;transformed.z+=rz*.6+sin(uT*3.1+position.x*3.+iw.x)*${guc * .3};
  #endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 'ruzgar' + guc; m.userData.guc = guc; return guc < .1 ? kesik(m) : m; };
function yapraklar(n, R, boy, oy, ic) { const l = []; for (let i = 0; i < n; i++) { const t = Math.acos(1 - 2 * (i + .5) / n), f = i * 2.39996, nx = Math.sin(t) * Math.cos(f), ny = Math.cos(t), nz = Math.sin(t) * Math.sin(f), k = ic + (1 - ic) * H(i, 3, 5); const g = new T.PlaneGeometry(boy, boy); yerlestir(g, [nx * R * k, oy + ny * R * .78 * k, nz * R * k], [Math.asin(-ny) * .8 + (H(i, 1, 2) - .5), Math.atan2(nx, nz), H(i, 7, 1) * 6.28]); const a = g.attributes.normal, p = g.attributes.position; for (let q = 0; q < 4; q++) { const v = new T.Vector3(p.getX(q), (p.getY(q) - oy) * 1.1 + .35 * R, p.getZ(q)).normalize(); a.setXYZ(q, v.x, v.y, v.z); } renk(g, '#ffffff'); const c = g.attributes.color, sh = .62 + .42 * (ny * .5 + .5); for (let q = 0; q < 4; q++) c.setXYZ(q, sh, sh, sh); l.push(g); } return l; }
const govde = (r1, r2, h, n = 7) => { const g = new T.CylinderGeometry(r1, r2, h, n, 3); g.translate(0, h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) * (1 + Math.max(0, .25 - y) * 2) + Math.sin(y * 3) * .06); p.setZ(i, p.getZ(i) * (1 + Math.max(0, .25 - y) * 2)); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 1.5); return g; };
const dal = (g, p, r, s) => yerlestir(g, p, r, s);
export class Bitki {
  constructor(sahne, kal) {
    this.s = sahne; this.kal = kal; this.on = new Map(); this.x = 1e9; this.z = 1e9; this.R = kal > 2 ? 84 : kal > 1 ? 46 : 32; this.imza = '';
    const yp = hex => toon(ruzgar(new T.MeshLambertMaterial({ color: hex, vertexColors: true }), .035)), KB = toon(kesik(new T.MeshLambertMaterial({ map: doku('kabuk') }))), YP = yp('#7cc25a'), IG = yp('#3f9a6a'), KY = toon(kesik(new T.MeshLambertMaterial({ map: doku('kaya', 1), vertexColors: true })));
    const rnkY = (m, hex) => { const q = m.clone(); q.color.set(hex); q.onBeforeCompile = m.onBeforeCompile; const ck = m.customProgramCacheKey(); q.customProgramCacheKey = () => ck; q.userData.guc = m.userData.guc; return q; };
    /* masal ağacı: yumuşak top kümeleri; alttan üste açılan renk sahte gölge verir */
    const top = (r, p, t) => { let g = new T.IcosahedronGeometry(r, 1); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = bozuk(T.mergeVertices(g), .22, t); g.translate(...p); return g; }, golgele = (g, y0, y1) => { renk(g, '#ffffff'); const P = g.attributes.position, C = g.attributes.color; for (let i = 0; i < P.count; i++) { const k = .72 + .34 * sm(y0, y1, P.getY(i)); C.setXYZ(i, k, k, k); } return g; };
    const mes = birles([govde(.11, .19, 1.75), dal(govde(.05, .09, .9, 5), [.02, 1.25, 0], [0, 0, -.75]), dal(govde(.05, .09, .8, 5), [0, 1.2, 0], [.8, 1, .3])]);
    const tac = golgele(birles([top(.95, [0, 2.45, 0], 1), top(.62, [.68, 2.0, .12], 2), top(.58, [-.55, 2.05, .42], 3), top(.55, [-.1, 2.1, -.66], 4), top(.5, [.2, 3.05, .18], 5)]), 1.4, 3.4);
    const cam = [0, 1, 2].map(k => { let g = new T.ConeGeometry(.98 - k * .24, 1.25 - k * .15, 9, 2); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = bozuk(T.mergeVertices(g), .12, k + 7); g.translate(0, 1.55 + k * .68, 0); return golgele(g, 1, 3.8); });
    const kuru = birles([govde(.09, .17, 1.9), dal(govde(.03, .07, 1, 5), [.03, 1.3, 0], [0, 0, -.9]), dal(govde(.03, .07, .9, 5), [0, 1.5, 0], [.9, .4, .2]), dal(govde(.03, .06, .8, 5), [0, 1.1, 0], [-.7, 0, .7])]);
    const kak = birles([new T.CapsuleGeometry(.22, 1.3, 4, 9).translate(0, .85, 0), dal(new T.CapsuleGeometry(.13, .5, 3, 7), [.42, 1.1, 0]), dal(new T.CapsuleGeometry(.11, .3, 3, 7), [.28, .85, 0], [0, 0, 1.57]), dal(new T.CapsuleGeometry(.12, .4, 3, 7), [-.4, 1.35, 0]), dal(new T.CapsuleGeometry(.1, .3, 3, 7), [-.26, 1.12, 0], [0, 0, 1.57])]);
    const tas = (t, s) => { const g = bozuk(new T.IcosahedronGeometry(.5, 2), .75, t); yerlestir(g, [0, .22 * s, 0], [0, t, 0], [s * 1.15, s * .85, s]); return g; };
    const kaya = birles([tas(1, 1), yerlestir(tas(2, .55), [.52, -.02, .2]), yerlestir(tas(3, .4), [-.45, -.02, .35])]);
    const kris = hex => birles([[0, .5, 0, 0, 0, 1], [.24, .42, .1, .3, -.5, .75], [-.22, .4, .12, .35, .55, .7], [.04, .4, -.24, -.5, .1, .65], [.1, .34, .3, .7, 0, .5]].map(q => renk(yerlestir(new T.OctahedronGeometry(.17, 0), [q[0], q[1], q[2]], [q[3], 0, q[4]], [q[5] * .85, q[5] * 2.1, q[5] * .85]), hex, .5)));
    const KM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .25, emissive: 0xffffff, emissiveIntensity: .12 }); KM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=diffuseColor.rgb*.55;'); };
    const cali = golgele(birles([top(.42, [0, .3, 0], 8), top(.3, [.34, .22, .1], 9), top(.28, [-.3, .2, .16], 10)]), 0, .7);
    const K = this.K = {}; const ek = (ad, ...p) => { K[ad] = p.map(([g, m, gol]) => { const q = new T.InstancedMesh(g, m, kal > 2 ? 4000 : kal > 1 ? 900 : 500); q.count = 0; q.castShadow = gol !== 0; q.receiveShadow = true; q.frustumCulled = false; sahne.add(q); if (!m.alphaTest && m.isMeshLambertMaterial) kontur(q, HV, SAAT, m.userData.guc); return q; }); };
    ek('agac', [mes, KB], [tac, YP]); ek('agac2', [mes, KB], [tac, rnkY(YP, '#d8c06a')]); ek('cam', [govde(.1, .16, 1.6), KB], [birles(cam), IG]); ek('camkar', [govde(.1, .16, 1.6), KB], [birles(cam), rnkY(IG, '#dfeefc')]); ek('kuru', [kuru, KB]); ek('kaktus', [kak, toon(new T.MeshLambertMaterial({ color: 0x6fb85a }))]); ek('yasli', [mes, KB], [tac, rnkY(YP, '#ff9d5c')]);
    ek('kaya', [kaya, KY]); ek('cali', [cali, YP]);
    for (const k in Y().NODE) if (!['tree', 'oldtree', 'rock'].includes(k)) ek('m_' + k, [kaya, KY], [kris(Y().NODE[k].sp || '#ffffff'), KM]);
    /* çimen */
    const OM = ruzgar(new T.MeshLambertMaterial({ map: doku('ot'), alphaTest: .4, side: T.DoubleSide }), .11), og = []; for (let i = 0; i < 2; i++) { const g = new T.PlaneGeometry(.95, .55); yerlestir(g, [0, .25, 0], [0, i * 1.57 + .3, 0]); const n = g.attributes.normal; for (let q = 0; q < 4; q++) n.setXYZ(q, 0, 1, 0); og.push(g); }
    this.ot = new T.InstancedMesh(birles(og), OM, kal > 2 ? 26000 : kal > 1 ? 7000 : 2200); this.ot.frustumCulled = false; this.ot.receiveShadow = true; this.ot.count = 0; sahne.add(this.ot); this.ox = 1e9;
    const cc = []; for (let i = 0; i < 5; i++) cc.push(renk(yerlestir(new T.CircleGeometry(.055, 6), [Math.cos(i * 1.257) * .07, .3, Math.sin(i * 1.257) * .07], [-1.2, 0, 0]), '#ffffff')); cc.push(renk(yerlestir(new T.SphereGeometry(.04, 6, 5), [0, .31, 0]), '#ffd84a'), renk(yerlestir(new T.CylinderGeometry(.012, .012, .3, 4), [0, .15, 0]), '#4d7a2e'));
    this.cic = new T.InstancedMesh(birles(cc), ruzgar(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), .11), 500); this.cic.count = 0; this.cic.frustumCulled = false; sahne.add(this.cic);
  }
  tur(tx, ty) { const k = ty * 1024 + tx; let v = this.on.get(k); if (v !== undefined) return v; if (this.on.size > 80000) this.on.clear(); const n = Y().nodeAt(tx, ty); v = null; if (n) { const x = tx + .5 - Y().CX, z = ty + .5 - Y().CY; if (n === 'tree') { const B = bolge(x, z); let t = H(tx, ty, 3); v = 'agac'; if (B) { const m = Math.max(...B); if (t < m) { const i = B.indexOf(m); v = ['camkar', 'kaktus', 'kuru', 'kuru'][i]; } } if (v === 'agac') { const d = Math.hypot(x, z); v = d > 33 ? (t < .42 ? 'cam' : t > .9 ? 'agac2' : 'agac') : (t < .12 ? 'agac2' : 'agac'); } } else if (n === 'oldtree') v = 'yasli'; else if (n === 'rock') v = 'kaya'; else v = 'm_' + n; } else { const z0 = zona(tx, ty); if (z0 <= 1 && H(tx, ty, 99) < (z0 ? .07 : .022) && Math.hypot(tx - Y().CX, ty - Y().CY) > 20) v = 'cali'; } this.on.set(k, v); return v; }
  guncelle(x, z, G, kam) {
    let im = 0, yeni = false; for (const k in G.dep) if (G.dep[k] > G.t) im++; const say = {};
    if (Math.abs(x - this.x) > 5 || Math.abs(z - this.z) > 5 || im !== this.imza) {
      this.x = x; this.z = z; this.imza = im; yeni = true; for (const k in this.K) say[k] = 0; const R = this.R, y = Y(), o = new T.Object3D(), cx = Math.floor(x) + y.CX, cz = Math.floor(z) + y.CY;
      for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { if (a * a + b * b > R * R) continue; const tx = cx + a, ty = cz + b; if (tx < 3 || ty < 3 || tx > y.MW - 4 || ty > y.MH - 4) continue; const t = this.tur(tx, ty); if (!t || !this.K[t]) continue; if (t !== 'cali' && G.dep[tx + ',' + ty] > G.t) continue; const L = this.K[t], i = say[t]; if (i >= L[0].instanceMatrix.count) continue; const wx = tx + .5 - y.CX, wz = ty + .5 - y.CY, h = H(tx, ty, 11), s = (t === 'yasli' ? 1.75 : t === 'cali' ? .7 : .82) + h * .42; o.position.set(wx + (H(tx, ty, 5) - .5) * .3, yer(wx, wz) - .05, wz + (H(tx, ty, 6) - .5) * .3); o.rotation.set(0, h * 40, 0); o.scale.set(s, s * (.92 + H(tx, ty, 8) * .3), s); o.updateMatrix(); for (const q of L) q.setMatrixAt(i, o.matrix); say[t]++; }
      for (const k in this.K) for (const q of this.K[k]) { q.count = say[k]; q.visible = say[k] > 0; q.instanceMatrix.needsUpdate = true; this.sakla(q); }
    }
    if (Math.abs(x - this.ox) > 2.5 || Math.abs(z - this.oz) > 2.5) {
      this.ox = x; this.oz = z; const R = this.kal > 2 ? 40 : this.kal > 1 ? 21 : 13, adm = this.kal > 1 ? .56 : .66, o = new T.Object3D(), c = new T.Color(); let n = 0, m = 0; const y = Y(), mx = this.ot.instanceMatrix.count, A = Math.floor((x - R) / adm), B = Math.floor((x + R) / adm), E = Math.floor((z - R) / adm), F = Math.floor((z + R) / adm);
      for (let j = E; j <= F && n < mx; j++) for (let i = A; i <= B && n < mx; i++) { const h = H(i, j, 41), wx = (i + h) * adm, wz = (j + H(i, j, 42)) * adm; if ((wx - x) ** 2 + (wz - z) ** 2 > R * R) continue; const zz = zona(Math.floor(wx) + y.CX, Math.floor(wz) + y.CY); if (zz > 1) continue; const ben = vn(wx / 5, wz / 5, 77); if (ben > .64 || (zz === 1 && h < .62) || (zz === 0 && h < .12)) continue; if (Math.abs(wx) < 1.8 && Math.abs(wz) < 50 || Math.abs(wz) < 1.8 && Math.abs(wx) < 50) continue; if (golet(wx, wz) < 1.3) continue; const Bq = bolge(wx, wz); if (Bq && Math.max(...Bq) > .3 && Bq[2] < .3) continue;
        const s = .55 + H(i, j, 43) * .75; o.position.set(wx, yer(wx, wz) - .03, wz); o.rotation.set(0, h * 60, 0); o.scale.set(s * 1.1, s, s * 1.1); o.updateMatrix(); this.ot.setMatrixAt(n, o.matrix); const t = vn(wx / 9, wz / 9, 14); c.setRGB(.8 + t * .35, .85 + t * .2, .7 + t * .1); if (zz === 1 || (Bq && Bq[2] > .2)) c.multiplyScalar(.72); this.ot.setColorAt(n++, c);
        if (zz === 0 && m < 500 && H(i, j, 44) > .955) { o.scale.setScalar(.8 + s * .4); o.updateMatrix(); this.cic.setMatrixAt(m, o.matrix); c.set(['#ffffff', '#ffd34d', '#ff7f9f', '#b98cff', '#ff9a4d'][Math.floor(vn(wx / 4, wz / 4, 17) * 4.99)]); this.cic.setColorAt(m++, c); } }
      for (const [q, k] of [[this.ot, n], [this.cic, m]]) { q.count = k; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; this.sakla(q); } yeni = true;
    }
    if (kam && this.kal < 3) this.suz(kam, yeni);
  }
  /* yalnızca kameranın gördüğü ağaç ve otlar çizilir: tam liste saklanır, kamera dönünce görünenler başa dizilir */
  sakla(q) { if (this.kal > 2) return; const u = q.userData; u.n = q.count; u.m = q.instanceMatrix.array.slice(0, u.n * 16); u.c = q.instanceColor ? q.instanceColor.array.slice(0, u.n * 3) : null; }
  suz(kam, zorla) {
    const e = kam.matrixWorld.elements, px = e[12], pz = e[14], L = Math.hypot(e[8], e[10]) || 1, fx = -e[8] / L, fz = -e[10] / L, S = this.sz || (this.sz = [9, 9, 1e9, 1e9]);
    if (!zorla && fx * S[0] + fz * S[1] > .993 && Math.abs(px - S[2]) < 1.5 && Math.abs(pz - S[3]) < 1.5) return; S[0] = fx; S[1] = fz; S[2] = px; S[3] = pz;
    const t = Math.tan(kam.fov * .00873) * Math.max(kam.aspect, .6); for (const l of [...Object.values(this.K), [this.ot, this.cic]]) for (const q of l) { const u = q.userData; if (!u.m) continue; const A = q.instanceMatrix.array, M = u.m; let n = 0; for (let i = 0; i < u.n; i++) { const o = i * 16, a = M[o + 12] - px, b = M[o + 14] - pz, f = a * fx + b * fz; if (f < -8 || Math.abs(a * fz - b * fx) > Math.max(f, 0) * t + 9) continue; for (let w = 0; w < 16; w++) A[n * 16 + w] = M[o + w]; if (u.c) { const C = q.instanceColor.array; C[n * 3] = u.c[i * 3]; C[n * 3 + 1] = u.c[i * 3 + 1]; C[n * 3 + 2] = u.c[i * 3 + 2]; } n++; } q.count = n; if (q !== this.ot && q !== this.cic) q.visible = n > 0; q.instanceMatrix.needsUpdate = true; if (u.c) q.instanceColor.needsUpdate = true; }
  }
  goster(v) { for (const k in this.K) for (const q of this.K[k]) q.visible = v && q.count > 0; this.ot.visible = this.cic.visible = v; }
}

/* ---------- kasaba ---------- */
const TA = '#b98a5c';
function ev(Z, o) { /* yarı ahşap ev: sıva duvar, ahşap kiriş, kiremit çatı */
  const s = (o.w || 80) / 80, w = 2.3 * s, d = 1.9 * s, h = 1.35 * s, rk = new T.Color(o.c || '#a8553a').lerp(new T.Color('#ffffff'), .16), cK = '#' + rk.getHexString();
  Z.ekle('kaya', kutu(w + .16, .34, d + .16, .5), [0, .17, 0]); Z.ekle('siva', kutu(w, h, d, .45), [0, .3 + h / 2, 0], [0, 0, 0], o.wall && o.wall[0] === '#' ? o.wall : '#fff4e2');
  for (const x of [-1, 1]) for (const z of [-1, 1]) Z.ekle('tahta', kutu(.13, h + .04, .13, .6), [x * w / 2, .3 + h / 2, z * d / 2], [0, 0, 0], TA);
  for (const z of [-1, 1]) { Z.ekle('tahta', kutu(w + .1, .12, .1, .6), [0, .3 + h, z * d / 2], [0, 0, 0], TA); Z.ekle('tahta', kutu(w, .09, .08, .6), [0, .3 + h * .52, z * d / 2], [0, 0, 0], TA); Z.ekle('tahta', kutu(.09, h, .08, .6), [w * .24, .3 + h / 2, z * d / 2], [0, 0, .5], TA); }
  const ch = 1.15 * s, cw = w + .62, cd = d + .7; Z.ekle('siva', alin(w, ch * w / cw, d - .02), [0, .3 + h, 0], [0, 0, 0], '#f0e2c8'); Z.ekle('kiremit', cati(cw, ch + .1, cd, .55), [0, .3 + h - .12, 0], [0, 0, 0], cK);
  for (const z of [-1, 1]) for (const x of [-1, 1]) Z.ekle('tahta', kutu(Math.hypot(cw / 2, ch) + .06, .11, .09, .6), [x * cw / 4, .3 + h - .12 + ch / 2 + .04, z * cd / 2], [0, 0, -x * Math.atan2(ch, cw / 2)], TA);
  Z.ekle('tugla', kutu(.34, 1, .34, .7), [w * .25, .3 + h + ch * .75, -d * .15]); Z.ekle('tahta', kutu(.56, .92, .08, 1), [-w * .18, .74, d / 2 + .03], [0, 0, 0], '#8a5a36'); Z.ekle('kaya', kutu(.8, .12, .4, .7), [-w * .18, .24, d / 2 + .25]);
  for (const x of [w * .12, w * .36]) { Z.ekle('pencere', new T.BoxGeometry(.3, .36, .05), [x, 1.02 * s, d / 2 + .03]); Z.ekle('tahta', kutu(.4, .06, .09, .6), [x, 1.02 * s - .21, d / 2 + .05], [0, 0, 0], TA); Z.ekle('tahta', kutu(.04, .36, .07, .6), [x, 1.02 * s, d / 2 + .05], [0, 0, 0], TA); }
  Z.ekle('pencere', new T.BoxGeometry(.28, .3, .05), [0, .3 + h + ch * .32, d / 2 + .03]);
  for (const z of [-.4, .35]) Z.ekle('pencere', new T.BoxGeometry(.05, .34, .28), [w / 2 + .03, 1.02 * s, z * d * .6]);
}
function fener(Z, x, z) { Z.yer(x, yer(x, z), z); Z.ekle('kaya', new T.CylinderGeometry(.16, .22, .2, 8), [0, .1, 0]); Z.ekle('duz', new T.CylinderGeometry(.045, .06, 1.7, 6), [0, 1, 0], [0, 0, 0], '#2c2a30'); Z.ekle('duz', new T.ConeGeometry(.2, .16, 6), [0, 2.16, 0], [0, 0, 0], '#2c2a30'); Z.ekle('isik', new T.OctahedronGeometry(.11, 1), [0, 1.98, 0], [0, 0, 0], '#ffd48a'); }
function tente(Z, w, d, c1, c2) { for (const x of [-1, 1]) for (const z of [-1, 1]) Z.ekle('tahta', kutu(.09, z < 0 ? 1.9 : 1.6, .09, .6), [x * w / 2, (z < 0 ? 1.9 : 1.6) / 2, z * d / 2], [0, 0, 0], TA); const n = 7; for (let i = 0; i < n; i++) Z.ekle('duz', new T.BoxGeometry(w / n + .03, .05, d * 1.25), [-w / 2 + (i + .5) * w / n, 1.79, .06], [.24, 0, 0], i % 2 ? c1 : c2); Z.ekle('tahta', kutu(w, .75, .5, .6), [0, .38, d * .32], [0, 0, 0], TA); Z.ekle('tahta', kutu(w + .12, .07, .62, .6), [0, .78, d * .32], [0, 0, 0], '#d8b080'); }
/* ---------- yazılı ahşap tabelalar ---------- */
const YZ = {}; function yaziDoku(t, hex) {
  const k = t + hex; if (YZ[k]) return YZ[k]; const c = document.createElement('canvas'); c.width = 768; c.height = 176; const x = c.getContext('2d'), d = YZ[k] = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 8;
  const ciz = () => {
    const g = x.createLinearGradient(0, 0, 0, 176); g.addColorStop(0, '#6d4526'); g.addColorStop(.5, '#553218'); g.addColorStop(1, '#3d2210'); x.fillStyle = g; x.fillRect(0, 0, 768, 176);
    for (let i = 0; i < 70; i++) { x.strokeStyle = 'rgba(' + (i % 2 ? '20,8,0' : '220,160,100') + ',.07)'; x.lineWidth = 1 + i % 3; const y = (i * 53.7) % 176; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(250, y + (i % 7 - 3) * 2, 500, y - (i % 5 - 2) * 3, 768, y); x.stroke(); }
    x.fillStyle = 'rgba(15,6,0,.55)'; x.fillRect(0, 87, 768, 3);
    x.strokeStyle = '#1c0e05'; x.lineWidth = 16; x.strokeRect(8, 8, 752, 160); x.strokeStyle = hex; x.lineWidth = 5; x.strokeRect(18, 18, 732, 140);
    for (const q of [[34, 34], [734, 34], [34, 142], [734, 142]]) { x.fillStyle = '#d9b15a'; x.beginPath(); x.arc(q[0], q[1], 8, 0, 7); x.fill(); }
    let s = 84; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = '800 ' + s + 'px Georgia,"Times New Roman",serif'; s -= 2; } while (x.measureText(t).width > 650 && s > 24);
    x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = '#1a0c03'; x.strokeText(t, 384, 93); x.fillStyle = '#ffe9ad'; x.fillText(t, 384, 93); d.needsUpdate = true;
  };
  ciz(); try { document.fonts.load('800 60px Georgia', t).then(ciz); } catch (e) { } return d;
}
/* iki yüzünden de okunan levha; yx: yere göre konum, e: öne eğim */
export function levha(G, t, x, y, z, w = 2.4, don = 0, e = .16, hex = '#c8962f') { const h = w * .229, g = new T.Group(); g.position.set(x, y, z); g.rotation.set(e, don, 0, 'YXZ'); const k = new T.Mesh(new T.BoxGeometry(w + .08, h + .08, .07), new T.MeshLambertMaterial({ color: 0x3a2210 })); k.castShadow = true; const m = new T.MeshLambertMaterial({ map: yaziDoku(t, hex), emissive: 0xffffff, emissiveMap: yaziDoku(t, hex), emissiveIntensity: .22 }), p = new T.PlaneGeometry(w, h), o = new T.Mesh(p, m), a = new T.Mesh(p, m); o.position.z = .04; a.position.z = -.04; a.rotation.y = Math.PI; g.add(k, o, a); G.add(g); return g; }
export function kasaba(sahne, G) {
  const Z = new Yigin(), R = Y().KR || 17.4, GW = 1.9, g = 1.25, KS = Y().KS || 1;
  /* surlar */
  const n = 92; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; if (Math.abs(x) < GW + .5 && Math.abs(z) > 3 || Math.abs(z) < GW + .5 && Math.abs(x) > 3) continue; const L = 2 * Math.PI * R / n + .06; Z.yer(x, -.1, z, -a + Math.PI / 2); Z.ekle('tugla', kutu(L, 2.5, .8, .42), [0, g, 0]); Z.ekle('kaya', kutu(L, .4, 1.02, .5), [0, .2, 0]); Z.ekle('kaya', kutu(L, .16, .98, .5), [0, 2.55, 0], [0, 0, 0], '#e6e0d4'); Z.ekle('tugla', kutu(L * .5, .5, .24, .5), [0, 2.85, -.36]); Z.ekle('tugla', kutu(L * .5, .28, .2, .5), [0, 2.74, .38]); }
  const kule = (x, z, b, yuz) => { const r = b ? 1.15 : .95, h = b ? 4.6 : 3.9; Z.yer(x, -.1, z, yuz || 0); const gv = (ad, g, p, c) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3, u.getY(i) * 2); Z.ekle(ad, g, p, [0, 0, 0], c); }; gv('tugla', new T.CylinderGeometry(r * .92, r * 1.1, h, 14), [0, h / 2, 0]); gv('kaya', new T.CylinderGeometry(r * 1.22, r * 1.05, .5, 14), [0, h, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; Z.ekle('tugla', kutu(.38, .5, .22, .6), [Math.cos(a) * r * 1.1, h + .45, Math.sin(a) * r * 1.1], [0, -a + 1.57, 0]); } gv('kiremit', new T.ConeGeometry(r * 1.3, 1.9, 14), [0, h + 1.75, 0], '#8fa6d8'); Z.ekle('tahta', kutu(.06, 1.2, .06), [0, h + 3.1, 0]); Z.ekle('duz', new T.BoxGeometry(.7, .4, .03), [.38, h + 3.4, 0], [0, 0, 0], '#e8b93c'); Z.ekle('pencere', new T.BoxGeometry(.2, .6, .1), [0, h * .6, r + .02]); Z.ekle('pencere', new T.BoxGeometry(.2, .6, .1), [0, h * .6, -r - .02]); };
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; kule(Math.cos(a) * R, Math.sin(a) * R); const b = i * Math.PI / 2, dx = Math.round(Math.cos(b)), dz = Math.round(Math.sin(b)); for (const s of [-1, 1]) kule(dx * R + -dz * s * 2.75, dz * R + dx * s * 2.75, 1);
    Z.yer(dx * R, 0, dz * R, dx ? Math.PI / 2 : 0); Z.ekle('tugla', kutu(4.4, .9, 1, .45), [0, 3.5, 0]); Z.ekle('kaya', kutu(4.6, .18, 1.2, .5), [0, 3.02, 0]); for (let k = -2; k <= 2; k++) Z.ekle('tugla', kutu(.45, .5, .26, .6), [k * .85, 4.2, .4]), Z.ekle('tugla', kutu(.45, .5, .26, .6), [k * .85, 4.2, -.4]); for (const f of [-1, 1]) { Z.ekle('duz', new T.BoxGeometry(1.1, 1.5, .05), [0, 2.9, f * .56], [0, 0, 0], '#8d2430'); Z.ekle('duz', new T.BoxGeometry(.75, 1.1, .055), [0, 2.95, f * .57], [0, 0, 0], '#b8323c'); Z.ekle('duz', new T.OctahedronGeometry(.26, 0), [0, 2.95, f * .6], [0, 0, 0], '#f1c24a', [1, 1.3, .3]); } }
  /* meydan: taş halka + heykel kaidesi */
  Z.yer(0, 0, 0); const hal = new T.RingGeometry(3.1 * (Y().WF || 1), 3.5 * (Y().WF || 1), 64); Z.ekle('kaya', hal, [0, .025, 0], [-Math.PI / 2, 0, 0], '#e0d8c8');
  const WF = Y().WF || 1; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; fener(Z, Math.cos(a) * 6.4 * WF, Math.sin(a) * 6.4 * WF); fener(Z, Math.cos(a) * 14.6 * KS, Math.sin(a) * 14.6 * KS); }
  for (const o of G.houses) { if (o.hid) continue; const x = o.x / 48 - Y().CX, z = o.y / 48 - Y().CY; Z.yer(x, 0, z, Math.atan2(-x, -z)); ev(Z, Object.assign({}, o, { c: CATI[Math.floor(H(o.x | 0, o.y | 0, 61) * CATI.length)] })); }
  /* istasyonlar */
  const P = {}; G.npcs.forEach(o => P[o.id] = [o.x / 48 - Y().CX, o.y / 48 - Y().CY]);
  const at = (id, dx, dz) => { const p = P[id]; if (!p) return false; Z.yer(p[0] + dx, 0, p[1] + dz); return true; };
  if (at('smith', -.2, -1)) { tente(Z, 3, 1.9, '#5a4a44', '#6d5a50'); Z.ekle('tugla', kutu(1, 1.1, .8, .6), [-.9, .55, -.5]); Z.ekle('isik', new T.BoxGeometry(.5, .3, .05), [-.9, .65, -.08], [0, 0, 0], '#ff7a2a'); Z.ekle('tahta', new T.CylinderGeometry(.25, .28, .5, 8), [1.9, .25, .8]); Z.ekle('duz', new T.BoxGeometry(.62, .18, .26), [1.9, .62, .8], [0, .3, 0], '#4b4f58'); Z.ekle('duz', new T.ConeGeometry(.12, .3, 4), [2.3, .64, .68], [0, 0, -1.57], '#4b4f58'); }
  if (at('trader', .2, -1)) { tente(Z, 3, 1.9, '#2f8f8a', '#f2ead6'); for (let i = 0; i < 6; i++) Z.ekle('duz', new T.SphereGeometry(.12, 8, 6), [-1 + i * .4, .9, .6], [0, 0, 0], ['#c9422f', '#e5a53a', '#6a9a3a'][i % 3]); Z.ekle('tahta', kutu(.6, .6, .6, .8), [2, .3, .4]); Z.ekle('tahta', kutu(.5, .5, .5, .8), [2.1, .8, .3], [0, .4, 0]); }
  if (at('second', .3, -1)) { tente(Z, 2.8, 1.8, '#7a4aa8', '#e8dcc0'); Z.ekle('tahta', new T.CylinderGeometry(.32, .32, .8, 10), [-1.9, .4, .5]); }
  if (at('tailor', -.1, -1)) { tente(Z, 2.4, 1.7, '#c0508a', '#f4e4ec'); }
  if (at('rune', 0, -1.3)) { Z.ekle('kaya', new T.CylinderGeometry(1.1, 1.3, .3, 8), [0, .15, 0]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; Z.ekle('kaya', kutu(.32, 1.5, .24, .6), [Math.cos(a) * 1.05, .9, Math.sin(a) * .95], [0, -a, .06]); Z.ekle('isik', new T.BoxGeometry(.08, .3, .26), [Math.cos(a) * 1.02, 1.1, Math.sin(a) * .95], [0, -a, 0], '#8f6bff'); } Z.ekle('isik', new T.OctahedronGeometry(.3, 0), [0, 1.3, 0], [0, 0, 0], '#b79bff'); }
  if (at('smelt', 0, -.2)) { Z.ekle('tugla', new T.CylinderGeometry(.75, 1.05, 1.9, 10), [0, .95, 0]); Z.ekle('kaya', new T.CylinderGeometry(.4, .55, 1, 10), [0, 2.3, 0]); Z.ekle('isik', new T.SphereGeometry(.4, 10, 8), [0, .6, .72], [0, 0, 0], '#ff7a22', [1, .8, .5]); }
  if (at('guild', 0, -1.6)) { const o = { w: 128, c: '#5a3a8a' }; ev(Z, o); Z.ekle('tahta', kutu(2.3, .5, .1, .7), [0, 2.35, 1.75], [0, 0, 0], '#8a5a36'); }
  if (at('trade', 1.4, 0)) { Z.ekle('tahta', kutu(1.6, .5, .9, .7), [0, .75, 0]); for (const x of [-.55, .55]) for (const z of [-.5, .5]) Z.ekle('tahta', new T.CylinderGeometry(.34, .34, .1, 12), [x, .34, z], [1.57, 0, 0], '#8a6038'); Z.ekle('duz', new T.CylinderGeometry(.62, .62, 1.6, 12, 1, false, 0, Math.PI), [0, 1, 0], [0, 0, 1.57], '#e8dcc0'); }
  if (at('second', .3, -.85)) for (const x of [-1, 1]) Z.ekle('tahta', kutu(.08, .85, .08, .6), [x, 1.95, .85], [0, 0, 0], TA); for (const [id, a, b] of [['smith', -.2, -.9], ['trader', .2, -.9], ['tailor', -.1, -1]]) if (at(id, a, b)) for (const x of [-.7, .7]) Z.ekle('tahta', kutu(.08, .85, .08, .6), [x, 1.95, .92], [0, 0, 0], TA); if (at('rune', 0, -1.1)) for (const x of [-.95, .95]) Z.ekle('tahta', kutu(.1, 2.9, .1, .6), [x, 1.45, -.06], [0, 0, 0], TA); if (at('trade', 1.4, .5)) for (const x of [-.95, .95]) Z.ekle('tahta', kutu(.09, 2.3, .09, .6), [x, 1.15, -.06], [0, 0, 0], TA); Z.yer(-2.1, 0, 18.85); for (const x of [-.95, .95]) Z.ekle('tahta', kutu(.1, 1.7, .1, .6), [x, .85, 0], [0, 0, 0], TA); if (at('realty', 0, -1.4)) ev(Z, { w: 84, c: '#2f6f8a' });
  if (at('shop', 0, -1.2)) tente(Z, 2.4, 1.7, '#b8860b', '#fff0c8');
  /* maden ağzı */
  Z.yer(G.pit.x / 48 - Y().CX, 0, G.pit.y / 48 - Y().CY - .9); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; Z.ekle('kaya', bozuk(new T.IcosahedronGeometry(.85, 1), .7, i), [Math.cos(a) * 1.7, .3 + Math.sin(a) * 1.35, -.5 - (i % 2) * .3]); } Z.ekle('duz', new T.PlaneGeometry(2, 1.9), [0, .95, .1], [0, 0, 0], '#0b0908'); for (const x of [-.85, .85]) Z.ekle('tahta', kutu(.2, 1.9, .24, .6), [x, .95, .22], [0, 0, 0], TA); Z.ekle('tahta', kutu(2.1, .22, .28, .6), [0, 1.9, .22], [0, 0, 0], TA);
  /* iskele */
  for (let ty = 16; ty <= 23 + (Y().PD || 0); ty++) for (let tx = -4; tx <= 4; tx++) if (iskele(tx + .5, ty + .5) && yer(tx + .5, ty + .5) < .1) { Z.yer(tx + .5, 0, ty + .5); Z.ekle('tahta', kutu(1, .1, 1, .8), [0, .06, 0], [0, 0, 0], '#e0bb8a'); if ((tx + ty) % 2 === 0) for (const s of [-.45, .45]) Z.ekle('tahta', new T.CylinderGeometry(.07, .07, 1.5, 6), [s, -.4, 0]); }
  const KG = Z.bitir(sahne), direk = [], lv = (id, t, dx, y, dz, w, hex) => { const p = P[id]; if (p) levha(KG, t, p[0] + dx, y, p[1] + dz, w, 0, .16, hex); };
  lv('guild', 'MACERACI LONCASI', 0, 2.62, .42, 3.7, '#c89bff'); lv('realty', 'EMLAK OFİSİ', 0, 2.05, .02, 2.3, '#7fc4e8');
  lv('smith', 'DEMİRCİ', -.2, 2.28, .12, 2.3, '#e2743a'); lv('trader', 'TİCARETHANE', .2, 2.28, .12, 2.5, '#59c9c0'); lv('second', 'İKİNCİ EL PAZARI', .3, 2.28, .08, 2.6, '#b98aff'); lv('tailor', 'TERZİ', -.1, 2.28, .02, 1.9, '#ff8cc6'); lv('shop', 'TİCARETHANE', 0, 2.28, -.2, 2.3, '#ffd23f');
  lv('rune', 'RÜN USTASI', 0, 2.75, -1.1, 2.3, '#a58bff'); lv('smelt', 'ERİTME OCAĞI', 0, 3.25, .1, 2.4, '#ff8a3a'); lv('trade', 'KERVAN TAKASI', 1.4, 2.15, .5, 2.3, '#ffb35a');
  levha(KG, 'MADEN OCAĞI', G.pit.x / 48 - Y().CX, 2.5, G.pit.y / 48 - Y().CY - .5, 2.4, 0, .16, '#c9c2b4'); levha(KG, 'BALIKÇI İSKELESİ', -2.1, 1.55, 18.9 + (Y().PD || 0), 2.3, 0, .16, '#7be0ff');
  for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2, dx = Math.round(Math.sin(b)), dz = Math.round(-Math.cos(b)); levha(KG, ['KUZEY KAPISI', 'DOĞU KAPISI', 'GÜNEY KAPISI', 'BATI KAPISI'][i], dx * R - dx * .56, 3.62, dz * R - dz * .56, 2.5, Math.atan2(-dx, -dz), .1); levha(KG, 'YAXEST DİYARI', dx * R + dx * .56, 3.62, dz * R + dz * .56, 2.5, Math.atan2(dx, dz), .1); }
  return KG;
}

/* ---------- kapı, sandık, kamp, kristal kapı vb. ---------- */
/* ======== oyuncu evleri (konut mahallesi) ========
   Seviye 1 kulübe → 2 bahçe çiti → 3 çiçek tarhları → 4 ek bina → 5 kuleli malikâne. Kendi evinde altın bayrak. Boş arsa: çit ve tabela. */
export function oyuncuEvi(lv, cati, benim) {
  lv = Math.max(1, Math.min(5, lv | 0)); const G = new T.Group(), Z = new Yigin(), w = [0, 74, 84, 96, 104, 118][lv];
  Z.yer(0, 0, 0); ev(Z, { w, c: cati || '#a8553a' }); const s = w / 80, W = 2.3 * s, D = 1.9 * s;
  if (lv >= 2) { const a = W / 2 + 1.1, b = D / 2 + 1.4; for (let i = -4; i <= 4; i++) for (const z of [-b, b]) { if (z > 0 && Math.abs(i) < 1) continue; Z.ekle('tahta', kutu(.1, .55, .1), [i * a / 4, .27, z], [0, 0, 0], TA); }
    for (let j = -3; j <= 3; j++) for (const x of [-a, a]) Z.ekle('tahta', kutu(.1, .55, .1), [x, .27, j * b / 3], [0, 0, 0], TA);
    for (const z of [-b, b]) for (const sx of [-1, 1]) Z.ekle('tahta', kutu(a - (z > 0 ? .35 : 0), .07, .06), [sx * (a + (z > 0 ? .35 : 0)) / 2, .42, z], [0, 0, 0], TA); for (const x of [-a, a]) Z.ekle('tahta', kutu(.06, .07, b * 2), [x, .42, 0], [0, 0, 0], TA); }
  if (lv >= 3) for (let i = 0; i < 14; i++) { const x = (H(i, 3, lv) - .5) * W * 1.5, z = D / 2 + .55 + H(i, 7, lv) * .5; Z.ekle('duz', new T.SphereGeometry(.09, 6, 4), [x, .12, z], [0, 0, 0], ['#ff7aa8', '#ffd24a', '#8ad0ff', '#ff6a4a', '#c79bff'][i % 5]); Z.ekle('duz', new T.SphereGeometry(.13, 6, 4), [x, .06, z], [0, 0, 0], '#4f9a48'); }
  if (lv >= 4) { Z.yer(W / 2 + 1.15, 0, -.25); ev(Z, { w: 52, c: cati }); Z.yer(0, 0, 0); }
  if (lv >= 5) { const tx = -W / 2 - .7; Z.ekle('kaya', new T.CylinderGeometry(.55, .62, 2.9, 10), [tx, 1.45, -.2]); Z.ekle('kiremit', new T.ConeGeometry(.78, 1.1, 10), [tx, 3.45, -.2], [0, 0, 0], cati || '#a8553a'); Z.ekle('pencere', new T.BoxGeometry(.22, .3, .05), [tx, 2.2, .37]);
    for (const x of [-1, 1]) { Z.ekle('tahta', kutu(.08, 1.1, .08), [x * (W / 2 + .8), .55, D / 2 + 1.4], [0, 0, 0], TA); Z.ekle('isik', new T.SphereGeometry(.12, 8, 6), [x * (W / 2 + .8), 1.15, D / 2 + 1.4], [0, 0, 0], '#ffd980'); } }
  if (benim) { Z.ekle('tahta', kutu(.06, 2.4, .06), [W / 2 - .2, 1.2 + 1.3 * s, -D / 2 + .2], [0, 0, 0], TA); Z.ekle('duz', kutu(.6, .38, .03), [W / 2 + .1, 2.1 + 1.3 * s, -D / 2 + .2], [0, 0, 0], '#ffc21a'); }
  Z.bitir(G); return G;
}
export function bosArsa(fiyat) {
  const G = new T.Group(), Z = new Yigin(); Z.ekle('toprak', new T.PlaneGeometry(3.6, 3), [0, .02, 0], [-Math.PI / 2, 0, 0], '#8a6a46');
  for (let i = -3; i <= 3; i++) for (const z of [-1.5, 1.5]) Z.ekle('tahta', kutu(.09, .45, .09), [i * .6, .22, z], [0, 0, 0], TA);
  for (const x of [-1.8, 1.8]) for (let j = -2; j <= 2; j++) Z.ekle('tahta', kutu(.09, .45, .09), [x, .22, j * .75], [0, 0, 0], TA);
  Z.bitir(G); const t = tabela('SATILIK' + (fiyat ? ' · ' + fiyat : '')); t.position.set(0, 0, 1.7); G.add(t); return G;
}
export function portalYap(hex) {
  const G = new T.Group(), Z = new Yigin(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; Z.ekle('kaya', kutu(.5, .72, .6, .6), [Math.cos(a) * 1.35, 1.2 + Math.sin(a) * 1.35, 0], [0, 0, a]); } for (const x of [-1.35, 1.35]) { Z.ekle('tugla', kutu(.52, 1.3, .62, .6), [x, .6, 0]); Z.ekle('kaya', kutu(.8, .25, .9, .6), [x, .1, 0]); Z.ekle('isik', new T.OctahedronGeometry(.16, 0), [x, 1.6, .4], [0, 0, 0], hex); } Z.ekle('kaya', kutu(3.6, .14, 1.8, .5), [0, .05, .3]); Z.bitir(G);
  const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: SAAT, c: { value: new T.Color(hex) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uT;uniform vec3 c;varying vec2 v;void main(){vec2 p=v*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=sin(a*4.+r*9.-uT*3.)*.5+.5,s2=sin(a*7.-r*14.+uT*4.)*.5+.5;float k=smoothstep(1.,.75,r)*(.35+.65*s*s2+.5*smoothstep(.5,0.,r));gl_FragColor=vec4(c*k*1.25,k);}' });
  const q = new T.Mesh(new T.CircleGeometry(1.2, 40), m); q.position.set(0, 1.25, .05); q.scale.y = 1.08; G.add(q); return G;
}
export function sandik() { const G = new T.Group(), Z = new Yigin(); Z.ekle('tahta', kutu(.9, .45, .6, 1), [0, .24, 0]); const k = new T.CylinderGeometry(.3, .3, .9, 12, 1, false, 0, Math.PI); Z.ekle('tahta', k, [0, .46, 0], [0, 0, 1.57], '#e0b080'); for (const x of [-.36, 0, .36]) Z.ekle('duz', new T.BoxGeometry(.09, .5, .63), [x, .25, 0], [0, 0, 0], '#e8b93c'); Z.ekle('isik', new T.BoxGeometry(.14, .18, .06), [0, .48, .32], [0, 0, 0], '#fff0a8'); Z.bitir(G); return G; }
export function cadir(hex, bozukMu) { const G = new T.Group(), Z = new Yigin(); Z.ekle('duz', new T.ConeGeometry(1.15, bozukMu ? .9 : 1.7, 7, 1, true), [0, bozukMu ? .4 : .85, 0], [0, .4, bozukMu ? .3 : 0], hex); for (let i = 0; i < 4; i++) Z.ekle('tahta', kutu(.06, 2.1, .06), [Math.cos(i * 1.57) * .15, .95, Math.sin(i * 1.57) * .15], [.12 * Math.sin(i * 1.57), 0, -.12 * Math.cos(i * 1.57)], TA); Z.bitir(G); return G; }
export function kampAtesi() { const G = new T.Group(), Z = new Yigin(); for (let i = 0; i < 7; i++) Z.ekle('kaya', bozuk(new T.IcosahedronGeometry(.14, 0), .5, i), [Math.cos(i * .9) * .42, .06, Math.sin(i * .9) * .42]); for (let i = 0; i < 4; i++) Z.ekle('tahta', kutu(.1, .6, .1), [0, .16, 0], [1.2, i * .8, 0], TA); for (const [s, c, y] of [[.28, '#ff5a1a', .3], [.18, '#ffae3a', .38], [.09, '#fff0b0', .42]]) Z.ekle('isik', new T.ConeGeometry(s, s * 2.8, 7), [0, y + s, 0], [0, 0, 0], c); Z.bitir(G); return G; }
export function han() { const G = new T.Group(), Z = new Yigin(); Z.yer(0, 0, -2.3); ev(Z, { w: 96, c: '#4a7a3a' }); Z.yer(0, 0, 0); for (const x of [-2.6, 2.6]) { Z.ekle('tahta', kutu(.12, 2.6, .12), [x, 1.3, .3], [0, 0, 0], TA); Z.ekle('duz', new T.BoxGeometry(.6, 1, .04), [x + .36, 2, .3], [0, 0, 0], '#3f8f5a'); } for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; if (Math.abs(Math.sin(a)) < .3 || Math.sin(a) > .8) continue; Z.ekle('tahta', new T.CylinderGeometry(.11, .13, 1.2, 6), [Math.cos(a) * 4.4, .6, Math.sin(a) * 4 - .4], [0, 0, 0], TA); } Z.bitir(G); levha(G, 'KAMP HANI', 0, 2.3, -.85, 2.6); G.add(kampAtesi()); return G; }
/* Diyar Gazetesi panosu: taş kaideli, iki kalın direkli, kiremit çatılı büyük ilan panosu; üstünde altın harfli levha, iki fener, raptiyeli gazete sayfaları */
export function gazetePano() {
  const G = new T.Group(), Z = new Yigin(), TK = '#7a4b2a', KOYU = '#4a2c16', ALTIN = '#e8b93c', KAGIT = '#f4ecd6';
  /* kaide: iki basamaklı taş */
  Z.ekle('kaya', kutu(3.5, .26, 1.15), [0, .13, 0], [0, 0, 0], '#a8a196'); Z.ekle('kaya', kutu(3.1, .2, .85), [0, .36, 0], [0, 0, 0], '#b8b1a6');
  /* direkler ve başlıkları */
  for (const x of [-1.42, 1.42]) { Z.ekle('tahta', kutu(.26, 3.0, .26), [x, 1.95, 0], [0, 0, 0], TK); Z.ekle('tahta', kutu(.36, .16, .36), [x, .54, 0], [0, 0, 0], KOYU); Z.ekle('duz', new T.BoxGeometry(.32, .08, .32), [x, 3.0, 0], [0, 0, 0], ALTIN); }
  /* çerçeve ve mantar pano */
  Z.ekle('tahta', kutu(2.72, 1.9, .16), [0, 1.85, 0], [0, 0, 0], KOYU); Z.ekle('duz', new T.BoxGeometry(2.42, 1.62, .04), [0, 1.85, .085], [0, 0, 0], '#c38b55');
  Z.ekle('duz', new T.BoxGeometry(2.76, .06, .05), [0, 2.81, .09], [0, 0, 0], ALTIN); Z.ekle('duz', new T.BoxGeometry(2.76, .06, .05), [0, .89, .09], [0, 0, 0], ALTIN);
  /* çatı: iki eğimli kiremit kanat, mahya kirişi */
  for (const sx of [-1, 1]) Z.ekle('kiremit', kutu(1.86, .12, 1.15), [sx * .84, 3.66, 0], [0, 0, -sx * .42], '#9a3b2c');
  Z.ekle('tahta', kutu(.14, .14, 1.25), [0, 4.02, 0], [0, 0, 0], KOYU);
  /* gazete sayfaları: büyük ön sayfa + üç küçük ilan, başlık şeridi ve satırlar */
  const sayfa = (x, y, w, h, a) => { Z.ekle('duz', new T.BoxGeometry(w, h, .012), [x, y, .115], [0, 0, a], KAGIT); Z.ekle('duz', new T.BoxGeometry(w * .84, h * .12, .006), [x - Math.sin(a) * h * .34, y + h * .34, .124], [0, 0, a], '#2b2318'); for (let i = 0; i < 4; i++) { const yy = y + h * (.12 - i * .14); Z.ekle('duz', new T.BoxGeometry(w * .8, h * .035, .006), [x - Math.sin(a) * (yy - y), yy, .124], [0, 0, a], '#8a7a60'); } Z.ekle('duz', new T.SphereGeometry(.035, 8, 6), [x - Math.sin(a) * h * .46, y + h * .46, .14], [0, 0, 0], '#e04a4a'); };
  sayfa(-.42, 1.9, 1.0, 1.25, -.03); sayfa(.55, 2.25, .7, .62, .06); sayfa(.62, 1.42, .62, .58, -.05); Z.ekle('duz', new T.BoxGeometry(.34, .34, .012), [-1.0, 1.25, .115], [0, 0, .12], '#fff4a8');
  /* fenerler: direklerden uzanan kollarda sıcak ışık */
  for (const sx of [-1, 1]) { const x = sx * 1.42; Z.ekle('tahta', kutu(.5, .07, .07), [x + sx * .26, 3.05, .12], [0, 0, 0], KOYU); Z.ekle('duz', new T.CylinderGeometry(.13, .1, .1, 8), [x + sx * .5, 2.97, .12], [0, 0, 0], '#2a2018'); Z.ekle('isik', new T.CylinderGeometry(.1, .1, .26, 8), [x + sx * .5, 2.8, .12], [0, 0, 0], '#ffd27a'); Z.ekle('duz', new T.ConeGeometry(.15, .14, 8), [x + sx * .5, 3.05, .12], [0, 0, 0], '#2a2018'); }
  /* kaidenin önünde iki çiçek saksısı */
  for (const sx of [-1, 1]) { Z.ekle('duz', new T.CylinderGeometry(.17, .13, .24, 10), [sx * 1.1, .58, .38], [0, 0, 0], '#b5643a'); Z.ekle('duz', new T.SphereGeometry(.19, 10, 8), [sx * 1.1, .78, .38], [0, 0, 0], '#4f8f3a'); for (let i = 0; i < 4; i++) Z.ekle('isik', new T.SphereGeometry(.045, 6, 5), [sx * 1.1 + Math.cos(i * 1.6) * .12, .86 + (i % 2) * .05, .38 + Math.sin(i * 1.6) * .12], [0, 0, 0], i % 2 ? '#ff8fb0' : '#fff2a0'); }
  Z.bitir(G);
  levha(G, 'DİYAR GAZETESİ', 0, 3.15, .2, 2.3, 0, 0, '#ffd23f');
  return G;
}
export function tabela(t) { const G = new T.Group(), Z = new Yigin(); Z.ekle('tahta', kutu(.12, 1.5, .12), [0, .75, 0], [0, 0, 0], TA); Z.ekle('tahta', kutu(1.5, .5, .08, .8), [0, 1.25, .07]); Z.bitir(G); if (t) levha(G, t, 0, 1.35, .14, 2, 0, .1); return G; }
export function orkKamp(bz) { const G = new T.Group(), Z = new Yigin(); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; if (Math.abs(Math.sin(a)) < .16) continue; const h = bz && i % 3 === 0 ? .5 : 1.5 + (i % 2) * .3; Z.ekle('tahta', new T.CylinderGeometry(.13, .16, h, 6), [Math.cos(a) * 5.2, h / 2, Math.sin(a) * 4.1], [0, 0, (H(i, 1, 1) - .5) * .14], TA); Z.ekle('tahta', new T.ConeGeometry(.13, .3, 6), [Math.cos(a) * 5.2, h + .15, Math.sin(a) * 4.1], [0, 0, 0], '#d8b888'); } Z.ekle('tahta', kutu(.16, 2.6, .16), [1.1, 1.3, .7], [0, 0, 0], TA); Z.ekle('duz', new T.SphereGeometry(.3, 10, 8), [1.1, 2.6, .7], [0, 0, 0], '#e8e0cc'); Z.ekle('duz', new T.BoxGeometry(.9, 1, .04), [1.1, 1.7, .82], [0, 0, 0], '#8a2420'); Z.bitir(G); [[-1.9, -1.2, '#7a3b24'], [1.8, -1, '#5d6a2e'], [-.2, 1.6, '#6a2a20']].forEach(t => { const c = cadir(t[2], bz); c.position.set(t[0], 0, t[1]); G.add(c); }); if (!bz) { const f = kampAtesi(); f.position.set(-.2, 0, -.1); G.add(f); } return G; }
export function antikKapi() { const G = new T.Group(), Z = new Yigin(); for (let i = 0; i < 3; i++) Z.ekle('kaya', new T.CylinderGeometry(2.6 - i * .6, 2.8 - i * .6, .18, 6), [0, .09 + i * .16, 0], [0, .52, 0], '#8fa0b0'); for (const x of [-1.6, 1.6]) { Z.ekle('kaya', kutu(.55, 2.8, .55, .5), [x, 1.7, 0], [0, 0, 0], '#7f8f9f'); for (let k = 0; k < 5; k++) Z.ekle('isik', new T.BoxGeometry(.14, .2, .6), [x, .8 + k * .42, 0], [0, 0, 0], '#7ff3ff'); } Z.ekle('isik', new T.TorusGeometry(1.1, .07, 8, 40), [0, 1.8, 0], [0, 0, 0], '#7ff3ff'); Z.bitir(G); const p = portalYap('#58e0f0'); const q = p.children[p.children.length - 1]; q.position.y = 1.8; q.scale.setScalar(.9); G.add(q); return G; }
export function halka(R, hex) { const G = new T.Group(), n = 64, l = []; for (let i = 0; i < n; i += 2) { const g = new T.PlaneGeometry(.22, R * 6.283 / n * 1.1); yerlestir(g, [R, 0, 0], [-Math.PI / 2, 0, 0]); yerlestir(g, [0, 0, 0], [0, i / n * 6.283, 0]); l.push(g); } const m = new T.Mesh(birles(l), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: .6, depthWrite: false, side: T.DoubleSide })); G.add(m); return G; }

/* ---------- zindan odası ---------- */
const TEMA = { cave: ['toprak', 'kaya', '#8a745c', '#ffb060'], crystal: ['kaya', 'kaya', '#6f8fc0', '#6fd6ff'], castle: ['kaldirim', 'tugla', '#9a96a8', '#ffa066'], crypt: ['kaldirim', 'tugla', '#76708a', '#8aff9a'], ice: ['kar', 'kaya', '#9cc8ee', '#bfeaff'], desert: ['kum', 'tugla', '#d8b070', '#ffd25a'], swamp: ['camur', 'kaya', '#7c9468', '#9aff6a'], lava: ['lav', 'kaya', '#8a4c40', '#ff6a2a'], sky: ['kaldirim', 'tugla', '#a0b4e8', '#d8e6ff'], temple: ['kaldirim', 'tugla', '#c8ac78', '#ffe08a'], void: ['kaya', 'tugla', '#7a52b8', '#c07cff'] };
export const tema = th => TEMA[th] || TEMA.cave;
export function oda(AW, AH, th) {
  const t = tema(th), G = new T.Group(), Z = new Yigin(), c = new T.Color(t[2]).lerp(new T.Color('#fff'), .35), hx = '#' + c.getHexString(); Z.ekle(t[0], (() => { const g = new T.PlaneGeometry(AW, AH); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * AW * .22, u.getY(i) * AH * .22); return g; })(), [0, 0, 0], [-Math.PI / 2, 0, 0], hx);
  const duvar = (x, z, w, d, h) => { Z.ekle(t[1], kutu(w, h, d, .4), [x, h / 2, z], [0, 0, 0], hx); Z.ekle('kaya', kutu(w + (d < w ? 0 : .2), .3, d + (w < d ? 0 : .2), .5), [x, .15, z], [0, 0, 0], hx); };
  duvar(0, -AH / 2 + .4, AW, .8, 3.6); duvar(-AW / 2 + .4, 0, .8, AH, 3.2); duvar(AW / 2 - .4, 0, .8, AH, 3.2); duvar(0, AH / 2 - .4, AW, .8, .7);
  for (let i = -4; i <= 4; i++) { if (i) { Z.ekle(t[1], kutu(.9, 4, .9, .4), [i * AW / 9, 2, -AH / 2 + .6], [0, 0, 0], hx); const x = i * AW / 9 + (i < 0 ? 1.6 : -1.6); Z.ekle('tahta', kutu(.1, .5, .1), [x, 1.7, -AH / 2 + .95], [.4, 0, 0], TA); Z.ekle('isik', new T.ConeGeometry(.13, .42, 6), [x, 2.15, -AH / 2 + 1.05], [0, 0, 0], t[3]); } }
  for (const x of [-1, 1]) for (let j = -2; j <= 2; j++) { Z.ekle(t[1], kutu(.9, 3.6, .9, .4), [x * (AW / 2 - .6), 1.8, j * AH / 6], [0, 0, 0], hx); Z.ekle('isik', new T.ConeGeometry(.13, .42, 6), [x * (AW / 2 - 1.15), 1.9, j * AH / 6 + 1], [0, 0, 0], t[3]); }
  for (let i = 0; i < 26; i++) { const x = (H(i, 2, 7) - .5) * (AW - 3), z = (H(i, 5, 7) < .5 ? -1 : 1) * (AH / 2 - 1.4 - H(i, 6, 7)); Z.ekle('kaya', bozuk(new T.IcosahedronGeometry(.16 + H(i, 8, 1) * .2, 1), .8, i), [x, .08, z], [0, 0, 0], hx); }
  Z.bitir(G); return { g: G, isik: t[3] };
}
export function sutun(th, r) { const t = tema(th), G = new T.Group(), Z = new Yigin(), g = new T.CylinderGeometry(r * .78, r * .86, 3.6, 12), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 1.6); const c = '#' + new T.Color(t[2]).lerp(new T.Color('#fff'), .4).getHexString(); Z.ekle(t[1], g, [0, 1.8, 0], [0, 0, 0], c); Z.ekle('kaya', kutu(r * 2.1, .35, r * 2.1, .5), [0, .17, 0], [0, 0, 0], c); Z.ekle('kaya', kutu(r * 2, .3, r * 2, .5), [0, 3.5, 0], [0, 0, 0], c); Z.bitir(G); return G; }
/* kış şenliği: ışıklı çam, fenerler, kardan adamlar */
export function senlik() {
  const G = new T.Group(), Z = new Yigin(), w = Y().WF || 1, P = [[-85, -70], [85, -70], [-110, 40], [110, 50], [-60, 115], [60, 125], [0, -120], [0, 170]].map(p => [p[0] / 48 * w, p[1] / 48 * w]), R = ['#ff5b6e', '#ffd23f', '#6bd6ff', '#9bff8a'];
  for (const p of P) { Z.yer(p[0], 0, p[1]); Z.ekle('duz', new T.CylinderGeometry(.04, .05, 1.7, 6), [0, .85, 0], [0, 0, 0], '#b8323c'); Z.ekle('isik', new T.SphereGeometry(.11, 8, 6), [0, 1.72, 0], [0, 0, 0], '#ffe3a0'); }
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 4.8 * w) continue; for (let k = 1; k < 12; k++) { const u = k / 12; Z.yer(mix(a[0], b[0], u), 1.65 - Math.sin(u * Math.PI) * .45, mix(a[1], b[1], u)); Z.ekle('isik', new T.OctahedronGeometry(.05, 0), [0, 0, 0], [0, 0, 0], R[(k + i) % 4]); } }
  Z.yer(3.54 * w, 0, .62 * w); Z.ekle('tahta', new T.CylinderGeometry(.16, .22, .8, 8), [0, .4, 0]); for (let k = 0; k < 5; k++) { const r = 1.25 - k * .22; Z.ekle('duz', new T.ConeGeometry(r, 1.05, 12), [0, 1.1 + k * .55, 0], [0, k, 0], k % 2 ? '#2c7a48' : '#246a3e'); Z.ekle('duz', new T.ConeGeometry(r * .6, .42, 12), [0, 1.43 + k * .55, 0], [0, k, 0], '#e8f2fa'); for (let i = 0; i < 8 - k; i++) { const a = i / (8 - k) * 6.283 + k; Z.ekle('isik', new T.SphereGeometry(.07, 7, 5), [Math.cos(a) * r * .82, .78 + k * .55, Math.sin(a) * r * .82], [0, 0, 0], R[(i + k) % 4]); } } Z.ekle('isik', new T.OctahedronGeometry(.22, 0), [0, 3.95, 0], [0, 0, 0], '#ffe36a');
  [[-40, 150], [205, 125], [-215, -150]].forEach(s => { Z.yer(s[0] / 48 * w, 0, s[1] / 48 * w); for (const [r, y] of [[.42, .36], [.3, .95], [.21, 1.36]]) Z.ekle('duz', new T.SphereGeometry(r, 14, 10), [0, y, 0], [0, 0, 0], '#f4f8ff'); Z.ekle('duz', new T.ConeGeometry(.05, .26, 6), [0, 1.36, .3], [1.57, 0, 0], '#ff8a2a'); Z.ekle('duz', new T.CylinderGeometry(.17, .17, .26, 12), [0, 1.66, 0], [0, 0, 0], '#26222c'); Z.ekle('duz', new T.CylinderGeometry(.28, .28, .04, 12), [0, 1.54, 0], [0, 0, 0], '#26222c'); Z.ekle('duz', new T.TorusGeometry(.2, .06, 6, 14), [0, 1.17, 0], [1.57, 0, 0], '#c9323c'); for (const x of [-.08, .08]) Z.ekle('duz', new T.SphereGeometry(.03, 6, 5), [x, 1.42, .19], [0, 0, 0], '#111111'); });
  Z.bitir(G); const f = kampAtesi(); f.position.set(4.9 * w, 0, .17 * w); G.add(f); return G;
}
export { T };
