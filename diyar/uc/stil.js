/* Yaxest Diyarı 3D · görünüm stili (Aralık 2026)
   Dünya: masal kitabı görünümü. Basamaklı (toon) ışık, mürekkep kontur, sıcak renkler.
   Karakterler: oyuncak görünümü. Büyük kafa, sıcak kenar ışığı, canlı renk, konturu yok.
   Bütün malzemeler MeshLambertMaterial; ışık hesabı onBeforeCompile ile değiştirilir. */
import * as T from '../../lib/three-oyun.min.js';

export const STIL = { kontur: true, kalinlik: .0021, murekkep: new T.Color('#3a2418') };
/* kontur kalınlığı: ekranda sabit piksel (uc.js her karede günceller; telefonda incelip kaybolmasın) */
export const KAL = { value: .0021 };
export const KAFA = 1.3; /* kafa kemiği ölçeği çarpanı (eski .74 değerlerinin üstüne) */
export const NEUTRAL = 7; /* THREE.NeutralToneMapping (pakette sabit adı dışa açık değil) */

/* basamaklı ışık: güneş tarafı iki tonda, gölge tarafı ortam ışığında kalır */
const TOON_PARS = `varying vec3 vViewPosition;
struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = dot( geometryNormal, directLight.direction );
  float t = smoothstep( -.02, .07, dotNL ) * .8 + smoothstep( .42, .56, dotNL ) * .2;
  reflectedLight.directDiffuse += t * directLight.color * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`;

/* oyuncak karakter: sıcak kenar ışığı ve biraz daha doygun renk */
const RIM = `{ vec3 vd = normalize( vViewPosition ); float rk = 1. - max( dot( normal, vd ), 0. );
  outgoingLight += vec3( 1., .78, .42 ) * smoothstep( .52, .9, rk ) * ( .32 + .45 * dot( diffuseColor.rgb, vec3( .33 ) ) );
  float lu = dot( outgoingLight, vec3( .299, .587, .114 ) ); outgoingLight = max( mix( vec3( lu ), outgoingLight, 1.16 ), 0. ); }
#include <opaque_fragment>`;

const TS = new WeakSet();
/* bir Lambert malzemesini stile çevirir; var olan shader değişikliklerini korur */
export function toon(m, kisi) {
  if (!m || !m.isMeshLambertMaterial || TS.has(m)) return m;
  TS.add(m); const on = m.onBeforeCompile, ck = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : '';
  m.onBeforeCompile = (s, r) => {
    if (on) on.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', TOON_PARS);
    if (kisi) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', RIM);
  };
  m.customProgramCacheKey = () => 'toon' + (kisi ? 'k' : '') + ck; m.needsUpdate = true; return m;
}

/* sahnedeki bütün Lambert malzemelerini çevirir (yeni eklenenler için birkaç saniyede bir çağrılır) */
const kisiMi = m => { try { return m.customProgramCacheKey && m.customProgramCacheKey() === 'kisi'; } catch (e) { return false; } };
export function stille(kok) {
  kok.traverse(o => { const l = o.material; if (!l) return; if (Array.isArray(l)) { for (const m of l) if (m.isMeshLambertMaterial && !TS.has(m)) toon(m, kisiMi(m)); } else if (l.isMeshLambertMaterial && !TS.has(l)) toon(l, kisiMi(l)); });
}

/* ---------- mürekkep kontur (ters kabuk) ----------
   Ağın düzgün normalli bir kopyası arka yüzünden, ekranda sabit kalınlıkta şişirilerek çizilir.
   Oyuncunun önünü kapatan çatı ve duvarlarla birlikte noktalanarak kaybolur (HV). Rüzgârda sallanan ağaçlarla birlikte sallanır. */
function kabukGeo(g) {
  const k = g.userData.kabuk; if (k) return k;
  let q = new T.BufferGeometry(); q.setAttribute('position', g.attributes.position.clone()); if (g.index) q.setIndex(g.index.clone());
  q = T.mergeVertices(q, 1e-3); q.computeVertexNormals(); return g.userData.kabuk = q;
}
const KM = {};
function konturMal(HV, SAAT, guc) {
  const k = guc || 0; if (KM[k]) return KM[k];
  return KM[k] = new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uRenk: { value: STIL.murekkep }, uK: KAL, uT: { value: 0 } }]), fog: true, side: T.BackSide,
    vertexShader: `uniform float uK; uniform float uT; uniform vec3 uHv; varying vec3 vVP;
#include <common>
#include <fog_pars_vertex>
void main() {
  vec3 tr = position; vec4 mvPosition;
  #ifdef USE_INSTANCING
  ${k ? `vec3 iw = instanceMatrix[3].xyz; float rz = sin( uT * 1.7 + iw.x * .6 + iw.z * .4 + position.y * .8 ) * ${k} * max( position.y, 0. ); tr.x += rz; tr.z += rz * .6 + sin( uT * 3.1 + position.x * 3. + iw.x ) * ${k * .3};` : ''}
  mvPosition = modelViewMatrix * instanceMatrix * vec4( tr, 1. ); vec3 n = normalize( ( modelViewMatrix * instanceMatrix * vec4( normal, 0. ) ).xyz );
  #else
  mvPosition = modelViewMatrix * vec4( tr, 1. ); vec3 n = normalize( normalMatrix * normal );
  #endif
  mvPosition.xyz += n * uK * max( -mvPosition.z, 2. ); vVP = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: `uniform vec3 uRenk; uniform vec3 uHv; varying vec3 vVP;
#include <common>
#include <fog_pars_fragment>
void main() {
  { float dz = vVP.z, hz = -uHv.z; vec2 q = -vVP.xy / dz - uHv.xy / hz; q.x *= .85; float kk = dz < hz - .9 ? 1. - smoothstep( .075, .16, length( q ) ) : 0.; if ( uHv.z <= 0. ) kk = max( kk, 1. - smoothstep( 1.6, 3.4, dz ) ); float di = fract( 52.9829 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ); if ( kk * .9 > di ) discard; }
  gl_FragColor = vec4( uRenk, 1. );
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
    onBeforeCompile: s => { s.uniforms.uHv = HV; s.uniforms.uT = SAAT; s.uniforms.uK = KAL; }
  });
}
/* m: Mesh ya da InstancedMesh. HV ve SAAT dunya.js'ten gelir (döngüsel içe aktarmayı önlemek için parametre) */
export function kontur(m, HV, SAAT, guc) {
  if (!STIL.kontur || !m.geometry || m.userData.kontur) return null;
  const g = kabukGeo(m.geometry), mt = konturMal(HV, SAAT, guc); let o;
  if (m.isInstancedMesh) { o = new T.InstancedMesh(g, mt, 1); o.instanceMatrix = m.instanceMatrix; o.count = 0; o.frustumCulled = false; o.onBeforeRender = () => { o.count = m.count; }; }
  else o = new T.Mesh(g, mt);
  o.castShadow = o.receiveShadow = false; o.renderOrder = -1; o.userData.konturu = 1; m.add(o); m.userData.kontur = o; return o;
}

/* ---------- renkler ---------- */
/* kasaba evlerinin çatıları: her eve konumuna göre sabit bir renk */
export const CATI = ['#3fa79e', '#8a5bc4', '#e0664a', '#5d8fdc', '#6aaa4c', '#e8a23a', '#d0577e'];
export const GOK = { gun: '#f2e3c4', aks: '#f3a77a', gece: '#262f5c', kizil: '#3c0c16' };
