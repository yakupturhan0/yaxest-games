/* Yaxest Diyarı — çok oyunculu dünya (Cloudflare Workers + Durable Object, ücretsiz plan).
   WebSocket Hibernation API: boştayken süre ücreti yok, gelen mesajlar 20:1 sayılır.
   Giriş: Firebase ID token imzası (Google JWKS) sunucuda doğrulanır. Oyuncunun herkese açık kimliği uid değil, uid'den türeyen kısa "pk"dır.
   Sosyal katman: arkadaş, DM, parti, takas, düello, klan, emote, dünya çanı. Kalıcı veri DO depolamasında (SQLite). */
import { DEGER } from './degerler.js';
import { pakTemizle, pakTemizleHam } from './kurucu.js';
import { unvanCoz, unvanPub, unvanMetni, adGecerli, adHakki, NADIR_MAX_VERILEN, basarimIzin } from './unvan.js';
import { wlOp, urun, defterPayi, butce, seviyeler, sandikAc, rastgele, ozet, gun } from './elmas.js';
const PROJECT = 'yaxest-games';
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const MAXP = 150, WORLDS = 5, NEAR = 1800, WORLD_PX = 520 * 48, MAX_SPEED = 900;
const BAD = ['amk','aq','orospu','piç','sik','yarrak','ibne','göt','oç','mal','salak','gerizekal','fuck','shit','bitch','nigg'];
const TTL = { pt: 60e3, tr: 60e3, du: 60e3 }, WEEK = 7 * 864e5;
/* Ortak veri (profil, klan, takma ad, DM, sıralama) merkezsizdir: her anahtar, adının özetine göre 5 dünyadan birinde tutulur
   (shard). Herhangi bir dünya, sahibi olan dünyaya /kv ile sorar; tek hata noktası ve tek yük merkezi yoktur.
   Eski veri Dünya 1'de duruyorsa okuma bulamayınca oraya da bakar (taşıma gerekmez). Canlı olanlar dünyaya özel kalır. */
const SHARED = k => /^(u:|c:|nk:|d:|ban:|mt:|adm:|sn:|ak:|sus:|iap:|rc:|rf:|rfn:|lg:|rip:|wl:)/.test(k) || k === 'cidx' || k === 'lb' || k === 'rp' || k === 'bugs' || k === 'bell' || k === 'bidx' || k === 'susx' || k === 'alog' || k === 'mkx' || k === 'evx' || k === 'gmhx';
const shardOf = k => { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return (h % WORLDS) + 1; };
const KINDS = ['fr', 'pt', 'tr', 'du', 'cl', 'gf'];
const WAGERS = [0, 100, 500, 1000, 5000];
let keys = null, keysAt = 0;
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const jd = s => JSON.parse(new TextDecoder().decode(b64(s)));
async function verifyPl(tok) {
  try {
    if (typeof tok !== 'string' || tok.length > 4000) return null;
    const [h, p, sg] = tok.split('.'); if (!sg) return null;
    const hd = jd(h), pl = jd(p), now = Date.now() / 1000;
    if (hd.alg !== 'RS256' || pl.aud !== PROJECT || pl.iss !== 'https://securetoken.google.com/' + PROJECT || !pl.sub || pl.exp < now || pl.iat > now + 300) return null;
    if (!keys || Date.now() - keysAt > 3600e3) { keys = (await (await fetch(JWKS)).json()).keys; keysAt = Date.now(); }
    const jwk = keys.find(k => k.kid === hd.kid); if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(sg), new TextEncoder().encode(h + '.' + p));
    return ok ? pl : null;
  } catch (e) { return null; }
}
/* Oyuncunun kendi kimliğiyle Firestore'daki ad kilidine bakar (nicks/<anahtar>.uid bu hesap mı). Yalnızca ad çakışmasında çağrılır. */
async function nickOwned(tok, nick, uid) {
  try { const r = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/nicks/' + encodeURIComponent(nickKey(nick)), { headers: { authorization: 'Bearer ' + tok } });
    if (r.status !== 200) return false; const j = await r.json(); return !!(j.fields && j.fields.uid && j.fields.uid.stringValue === uid); } catch (e) { return false; }
}
/* ad kilidinin sahibi: uid, '' (kilit yok) ya da null (ulaşılamadı) */
async function nickOwner(tok, nick) {
  try { const r = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/nicks/' + encodeURIComponent(nickKey(nick)), { headers: { authorization: 'Bearer ' + tok } });
    if (r.status === 404) return ''; if (r.status !== 200) return null; const j = await r.json(); return (j.fields && j.fields.uid && j.fields.uid.stringValue) || ''; } catch (e) { return null; }
}
async function verify(tok) { const pl = await verifyPl(tok); return pl ? pl.sub : null; }
/* hesabın açılış zamanı (ms): Firebase Auth, oyuncunun kendi kimlik jetonuyla; alınamazsa 0. Anahtar istemcide de açık duran web anahtarıdır (gizli değil). */
const FB_KEY = 'AIzaSyAquEUdjIx1NJabzsdQETMD6rLlZe5n4a0';
async function hesapAcilis(tok) {
  try { const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FB_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: String(tok || '') }) });
    if (!r.ok) return 0; const j = await r.json(); return +(j.users && j.users[0] && j.users[0].createdAt) || 0; } catch (e) { return 0; }
}
/* Yönetici yetkisi e-posta adresine değil Firebase hesap kimliğine (uid) bağlıdır: liste sunucu ortamındaki ADMIN_UIDS değişkenindedir
   (virgülle ayrılmış). Değişken boşsa kimse yönetici değildir (kapalı başarısızlık). E-postası doğrulanmamış hesap hiçbir zaman yönetici sayılmaz. */
const admUids = env => String((env && env.ADMIN_UIDS) || '').split(',').map(x => x.trim()).filter(x => /^[\w-]{6,128}$/.test(x));
/* ADMIN_UIDS tanımlı değilse eski yöntem: kurucunun e-posta adresiyle giriş (kurucu iki adımlı doğrulamayı istemedi, 13 Ara 2026) */
const ADMINS = ['yakupt196@gmail.com'];
const isAdminPl = (pl, env) => {
  if (!pl || typeof pl.sub !== 'string') return false;
  if (admUids(env).length) return pl.email_verified === true && admUids(env).includes(pl.sub);
  return ADMINS.includes(String(pl.email || '').toLowerCase()) && (pl.email_verified === true || (pl.firebase && pl.firebase.sign_in_provider === 'password'));
};
/* İkinci adım: zamana bağlı tek kullanımlık kod (TOTP, RFC 6238: 30 sn, 6 hane, HMAC-SHA1). Gizli anahtar ADMIN_TOTP (base32) ortam sırrındadır.
   Kod doğrulanınca 2 saatlik, hesaba bağlı, imzalı bir yönetici oturumu verilir; her /adm isteği hem Firebase kimliğini hem bu oturumu ister. */
const ADM_SES = 2 * 36e5, A2F_MAX = 5, A2F_WIN = 15 * 60e3;
const b32d = s => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = 0, v = 0; const out = []; for (const c of String(s || '').toUpperCase().replace(/[^A-Z2-7]/g, '')) { v = ((v << 5) | A.indexOf(c)) & 0xffff; bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); };
async function hmacB(hash, key, msg) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, typeof msg === 'string' ? new TextEncoder().encode(msg) : msg)); }
async function totpAt(key, ctr) { const m = new Uint8Array(8); let c = ctr; for (let i = 7; i >= 0; i--) { m[i] = c & 255; c = Math.floor(c / 256); } const h = await hmacB('SHA-1', key, m), o = h[19] & 15; return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0'); }
/* eşleşen zaman adımını döndürür (saat kayması için ±1 adım), yoksa -1 */
async function totpCheck(secret, code, now) { const key = b32d(secret); if (key.length < 10 || !/^\d{6}$/.test(code)) return -1; const t = Math.floor(now / 30e3); for (const d of [0, -1, 1]) if (await totpAt(key, t + d) === code) return t + d; return -1; }
const hex = u => Array.from(u, x => x.toString(16).padStart(2, '0')).join('');
const sesKey = env => hmacB('SHA-256', b32d(env.ADMIN_TOTP), 'yx-yonetici-oturum');
async function sesMake(env, uid, now) { const p = btoa(JSON.stringify({ u: uid, e: now + ADM_SES })).replace(/=+$/, ''); return { as: p + '.' + hex(await hmacB('SHA-256', await sesKey(env), p)), exp: now + ADM_SES }; }
async function sesOk(env, tok, uid, now) {
  try { if (typeof tok !== 'string' || tok.length > 400) return false; const [p, sg] = tok.split('.'); if (!p || !sg) return false;
    const want = hex(await hmacB('SHA-256', await sesKey(env), p)); if (want.length !== sg.length) return false; let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ sg.charCodeAt(i); if (d) return false;
    const o = JSON.parse(atob(p)); return o.u === uid && +o.e > now; } catch (e) { return false; }
}
async function pkOf(uid) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('yx|' + uid))); let s = 'p'; for (let i = 0; i < 7; i++) s += h[i].toString(16).padStart(2, '0'); return s; }
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const bad = t => { const l = t.toLocaleLowerCase('tr'); return BAD.some(w => l.includes(w)); };
const num = (v, lo, hi) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
const int = (v, lo, hi) => Math.floor(num(v, lo, hi));
const rid = n => crypto.randomUUID().replace(/-/g, '').slice(0, n);
const lvl = xp => Math.min(20, 1 + Math.floor(Math.sqrt(xp / 400)));
const need = l => l >= 20 ? 0 : (l * l) * 400;
/* Takma ad anahtarı: istemcideki nickKey ile aynı (Türkçe harfler sadeleşir), ayrıca harf/rakam dışı her şey atılır ve rakam taklitleri harfe çevrilir.
   Ayrılmış adlar artık sunucuda da reddedilir (yalnızca yönetici hesabı kullanabilir). */
const NKMAP = { 'ı': 'i', 'İ': 'i', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ş': 's', 'Ş': 's', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c' };
const nickKey = n => String(n || '').replace(/[ıİğĞüÜşŞöÖçÇ]/g, c => NKMAP[c]).toLowerCase().replace(/_/g, '');
const RES_ICINDE = ['yaxest', 'yonetici', 'moderator', 'yetkili', 'kurucu'];
const RES_BAS = ['admin', 'sistem', 'system', 'destek', 'support', 'resmi', 'official'];
const RES_TAM = ['mod', 'gm', 'owner', 'sahip', 'yakup', 'yakupturhan'];
const reserved = n => { if (/\u{1F6E1}/u.test(String(n))) return true; const k = nickKey(n).normalize('NFKD').replace(/[^a-z0-9]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
  return RES_ICINDE.some(w => k.includes(w)) || RES_BAS.some(w => k.startsWith(w)) || RES_TAM.includes(k); };
const pub = a => ({ id: a.id, k: a.pk, n: a.nick, ad: a.adm ? 1 : 0, ap: a.ap, lv: a.lv, x: a.x, y: a.y, cg: a.cg || '', w: a.w || 0, l: a.l || 0, un: a.un || undefined });
const cleanOffer = (g, it) => {
  const o = { g: int(g, 0, 200000), it: {} }; let n = 0;
  if (it && typeof it === 'object') for (const k of Object.keys(it)) { if (n >= 6) break; if (!/^[mrwze]:[\w:]{1,24}$/.test(k) || !validItem(k)) continue; const q = int(it[k], 0, 99999); if (q > 0) { o.it[k] = (k[0] === 'w' || k[0] === 'z') ? 1 : q; n++; } }
  return o;
};
/* ---- Sunucu defteri (lg:<pk>) ----
   Envanter hâlâ istemcide tutulur. Sunucu, istemcinin ~105 sn'de bir gönderdiği anlık görüntünün (sn) bir kopyasını tutar ve
   kendi aracılık ettiği her hareketi (takas, pazar, klan deposu/bağışı, hediye, düello bahsi, yönetici kuyruğu) bu kopyaya anında işler.
   Başka bir oyuncuya geçen her şey önce bu defterden düşülür: kimse sunucunun bildiğinden fazlasını veremez.
   Defteri büyütmenin tek yolu yeni anlık görüntüdür ve o da servet artış hızı denetiminden geçer (bkz. snap). */
const LG_FRESH = 90e3;           /* devretmeden önce anlık görüntü en çok bu kadar eski olabilir */
const LG_OUT_WIN = 30 * 60e3;    /* devredilen eşyanın "geri gelmesi" bu süre boyunca izlenir */
const REF_MIN_PM = 5 * 36e5;     /* davet ödülü için davet edilenin sunucuda ölçülen en az oyun süresi */
const REF_IP_MAX = 3, REF_IP_WIN = 30 * 864e5; /* aynı ağdan 30 günde en çok 3 davet kodu kullanımı */
const valOf = k => DEGER[k] || 0;
const validItem = k => Object.prototype.hasOwnProperty.call(DEGER, k);
const snapItems = o => { const it = {}; for (const k in o.mats) it['m:' + k] = o.mats[k]; for (const k in o.rn) it['r:' + k] = o.rn[k]; for (const k of o.ow) it['w:' + k] = 1; for (const k of o.oz) it['z:' + k] = 1; for (const k in o.pe) it['e:' + k] = o.pe[k]; return it; };
const worth = (g, it) => { let v = g || 0; for (const k in it || {}) v += valOf(k) * it[k]; return v; };
const ipNet = ip => { ip = String(ip || ''); if (ip.includes(':')) return ip.split(':').slice(0, 4).join(':'); return ip.split('.').slice(0, 3).join('.'); };
/* defter işlemi (yalnızca defterin sahibi olan dünyada, atomik çalışır) */
async function lgOp(st, b) {
  const k = b.k, now = Date.now(); let L = (await st.get(k)) || null;
  if (L) { L.it = L.it || {}; L.cc = L.cc || []; L.ox = (L.ox || []).filter(x => now - x.t < LG_OUT_WIN); L.sq = L.sq || 0; }
  if (b.a === 'get') return { ok: 1, L };
  if (b.a === 'snap') {
    const n = b.n || {}, it = {}; for (const ik in n.it || {}) if (validItem(ik)) it[ik] = int(n.it[ik], 0, 1e9);
    const gold = int(n.gold, 0, 1e12), lv = int(n.lv, 1, 150), out = { ok: 1 };
    if (L) {
      /* istemci, sunucunun son bildirdiği hareketi henüz işlememişse bu görüntü eskidir: yok say (cihaz değişince 10 dk sonra kabul) */
      if (int(n.lsq, 0, 1e12) < L.sq && now - (L.sqT || 0) < 10 * 60e3) return { ok: 0, e: 'old' };
      out.gain = worth(gold, it) - worth(L.gold, L.it); out.h = Math.max(.03, (now - L.t) / 36e5); out.plv = L.lv;
      /* başkasına devredilip kısa süre içinde yeniden ortaya çıkan değer (çoğaltma imzası) */
      const og = {}; for (const x of L.ox) og[x.k] = (og[x.k] || 0) + x.q;
      let dupe = 0; for (const ik in og) { const back = ik === 'g' ? gold - L.gold : (it[ik] || 0) - (L.it[ik] || 0); if (back > 0) dupe += Math.min(back, og[ik]) * (ik === 'g' ? 1 : valOf(ik)); }
      out.dupe = dupe;
    } else out.first = 1;
    const pm = (L ? L.pm || 0 : 0) + (L ? Math.min(now - L.t, 150e3) : 0);
    out.pm = pm;
    await st.put(k, { t: now, lv, gold, it, pm, sq: L ? L.sq : 0, sqT: L ? L.sqT || 0 : 0, cc: L ? L.cc : [], ox: L ? L.ox : [] });
    return out;
  }
  if (b.a === 'take' || b.a === 'can') {
    if (!L || (b.fresh && now - L.t > b.fresh)) return { ok: 0, e: 'sync' };
    const g = int(b.g, 0, 1e12); if ((L.gold || 0) < g) return { ok: 0, e: 'gold', k: 'g', need: g, have: L.gold || 0 };
    for (const ik in b.it || {}) { const q = int(b.it[ik], 0, 1e9); if ((L.it[ik] || 0) < q) return { ok: 0, e: 'item', k: ik, need: q, have: L.it[ik] || 0 }; }
    if (b.a === 'can') return { ok: 1 };
    if (g) { L.gold -= g; L.ox.push({ t: now, k: 'g', q: g }); }
    for (const ik in b.it || {}) { const q = int(b.it[ik], 0, 1e9); if (!q) continue; L.it[ik] -= q; if (L.it[ik] <= 0) delete L.it[ik]; L.ox.push({ t: now, k: ik, q }); }
    L.ox = L.ox.slice(-60); L.sq++; L.sqT = now; await st.put(k, L); return { ok: 1, sq: L.sq };
  }
  if (b.a === 'give') { /* alacak (eksi değer borç): sunucunun aracılık ettiği giriş; cc aynı teslimin iki kez işlenmesini önler */
    if (!L) return { ok: 1, sq: 0 }; /* defter yoksa ilk anlık görüntü gerçek durumu getirecek */
    if (b.cc) { if (L.cc.includes(b.cc)) return { ok: 1, sq: L.sq }; L.cc = L.cc.concat([b.cc]).slice(-30); }
    L.gold = Math.max(0, (L.gold || 0) + int(b.g, -1e12, 1e12));
    for (const ik in b.it || {}) { if (!validItem(ik)) continue; const v = (L.it[ik] || 0) + int(b.it[ik], -1e9, 1e9); if (v > 0) L.it[ik] = (ik[0] === 'w' || ik[0] === 'z') ? 1 : v; else delete L.it[ik]; }
    if (b.lv) L.lv = int(b.lv, 1, 150);
    if (!b.nosq) { L.sq++; L.sqT = now; } await st.put(k, L); return { ok: 1, sq: L.sq };
  }
  return { ok: 0, e: 'op' };
}

/* ---- Google Play satın alma doğrulaması ----
   Gizli değişkenler (Cloudflare > Worker > Ayarlar > Değişkenler ve Gizli Değerler):
     GP_SA  : Google Cloud servis hesabı JSON anahtarının TAM içeriği (Play Console'da bu hesaba "Finansal verileri görüntüle + Siparişleri yönet" izni)
     GP_PKG : uygulamanın paket adı (ör. com.yaxestgames.diyar)
   İkisi de yoksa satın alma kapalı kalır (istemci "Yakında" gösterir). */
const REF_MAX = 10;
const IAP_SKU = { gem_80: 1, gem_450: 1, gem_1000: 1, gem_2600: 1, starter_pack: 1 };
let gpTok = null, gpTokAt = 0;
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64us = s => b64u(new TextEncoder().encode(s));
async function gpAccess(env) {
  if (gpTok && Date.now() - gpTokAt < 45 * 60e3) return gpTok;
  const sa = JSON.parse(env.GP_SA), now = Math.floor(Date.now() / 1000);
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', b64(pem), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const unsigned = b64us(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64us(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + unsigned + '.' + b64u(sig) });
  const j = await r.json(); if (!j.access_token) throw new Error('gp-auth ' + (j.error || r.status));
  gpTok = j.access_token; gpTokAt = Date.now(); return gpTok;
}
async function gpVerify(env, sku, tok) {
  const at = await gpAccess(env);
  const u = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + encodeURIComponent(env.GP_PKG) + '/purchases/products/' + encodeURIComponent(sku) + '/tokens/' + encodeURIComponent(tok);
  const r = await fetch(u, { headers: { authorization: 'Bearer ' + at } });
  if (r.status === 404 || r.status === 400 || r.status === 410) return { ok: false, e: 'gecersiz' };
  if (!r.ok) throw new Error('gp ' + r.status);
  const j = await r.json();
  return { ok: j.purchaseState === 0, e: j.purchaseState === 1 ? 'iptal' : j.purchaseState === 2 ? 'bekliyor' : '', oid: String(j.orderId || ''), test: j.purchaseType === 0 ? 1 : 0 };
}
/* Google Play iadeleri. Voided Purchases API saatte bir taranır (wrangler.toml'daki cron).
   İade edilen ya da geri çekilen her alım için o alımla verilen elmas (Başlangıç Paketi'nde altın da)
   yönetici kuyruğuna 'take' olarak yazılır; oyuncu bağlıysa hemen, değilse bir sonraki girişinde düşülür.
   Elmas bakiyesi sıfırın altına inmez; o arada harcanmış elmas için eksi bakiye tutulmaz.
   Her iade yönetim günlüğüne "💳 iade" olarak yazılır, iade edilen jeton bir daha kabul edilmez.
   Servis hesabının Play Console'da "Finansal verileri görüntüleme" izni olmalı, yoksa tarama 403 alır ve günlüğe yazar. */
const IAP_GRANT = { gem_80: { gem: 80 }, gem_450: { gem: 504 }, gem_1000: { gem: 1250 }, gem_2600: { gem: 3640 }, starter_pack: { gem: 300, g: 10000 } };
async function gpVoided(env, start) {
  const at = await gpAccess(env), out = []; let pt = '';
  for (let i = 0; i < 20; i++) {
    const u = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + encodeURIComponent(env.GP_PKG) + '/purchases/voidedpurchases?maxResults=1000&startTime=' + Math.floor(start) + (pt ? '&token=' + encodeURIComponent(pt) : '');
    const r = await fetch(u, { headers: { authorization: 'Bearer ' + at } });
    if (!r.ok) throw new Error('gp-iade ' + r.status);
    const j = await r.json(); out.push(...(j.voidedPurchases || []));
    pt = j.tokenPagination && j.tokenPagination.nextPageToken; if (!pt) break;
  }
  return out;
}
async function sha(s) { return b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).slice(0, 32); }

export class World {
  constructor(state, env) { this.state = state; this.env = env; this.wn = 0; state.blockConcurrencyWhile(async () => { this.wn = (await state.storage.get('_wn')) || 0; }); }
  me() { return this.wn || 1; }
  async kv(w, body) {
    const r = await this.env.WORLD.get(this.env.WORLD.idFromName('dunya-' + w)).fetch('https://w/kv', { method: 'POST', body: JSON.stringify(body) });
    if (!r.ok) throw new Error('shard');
    return r;
  }
  async rd(w, k) { if (w === this.me()) { const v = await this.state.storage.get(k); return v === undefined ? null : v; } return (await (await this.kv(w, { op: 'g', k })).json()).v; }
  async fetch(req) {
    const pn = new URL(req.url).pathname;
    if (pn === '/kv') { const b = await req.json(); if (!SHARED(String(b.k))) return new Response('no', { status: 400 }); if (b.op === 'g') { const v = await this.state.storage.get(b.k); return new Response(JSON.stringify({ v: v === undefined ? null : v })); } if (b.op === 's') { await this.state.storage.put(b.k, b.v); return new Response('{}'); } if (b.op === 'd') { await this.state.storage.delete(b.k); return new Response('{}'); } if (b.op === 'mk' && b.k === 'mkx') return new Response(JSON.stringify(await this.mkApply(b))); if (b.op === 'ev' && b.k === 'evx') return new Response(JSON.stringify(await this.evApply(b))); if (b.op === 'lg' && /^lg:p[0-9a-f]{14}$/.test(b.k)) return new Response(JSON.stringify(await lgOp(this.state.storage, b))); if (b.op === 'wl' && /^wl:p[0-9a-f]{14}$/.test(b.k)) return new Response(JSON.stringify(await wlOp(this.state.storage, b))); return new Response('bad', { status: 400 }); }
    const wh = +req.headers.get('x-world') || 0; if (wh && wh !== this.wn) { this.wn = wh; await this.state.storage.put('_wn', wh); }
    if (pn === '/olcum') { try { await this.omFlush(); } catch (e) {} const day = Math.floor((Date.now() + 3 * 36e5) / 864e5), o = {}; for (let d = day - 40; d <= day; d++) { const v = await this.state.storage.get('oy:' + d); if (v) o[d] = v; } return new Response(JSON.stringify(o)); }
    if (pn === '/mh') { /* misafir hunisi (yalnızca dunya-1): mh:<gün> = {b:{id:1}, 3:{..}, c:{..}, k:{..}}; kimlik cihazda üretilen rastgele kısa koddur, kişisel veri değildir */
      if (req.method === 'POST') { let b = {}; try { b = await req.json(); } catch (e) {} const e = String(b.e || ''), id = String(b.id || '');
        if (!/^[b3ck]$/.test(e) || !/^[a-z0-9]{8,16}$/.test(id)) return new Response('{}', { status: 400 });
        const day = Math.floor((Date.now() + 3 * 36e5) / 864e5), k = 'mh:' + day, v = (await this.state.storage.get(k)) || { b: {}, 3: {}, c: {}, k: {} }, T = v[e] || (v[e] = {});
        if (!T[id] && Object.keys(T).length < 5000) { T[id] = 1; await this.state.storage.put(k, v); }
        if (!this.mhSil || this.mhSil !== day) { this.mhSil = day; for (let d = day - 90; d < day - 60; d++) await this.state.storage.delete('mh:' + d); }
        return new Response('{}'); }
      const day = Math.floor((Date.now() + 3 * 36e5) / 864e5), o = {}; for (let d = day - 40; d <= day; d++) { const v = await this.state.storage.get('mh:' + d); if (v) o[d] = v; } return new Response(JSON.stringify(o)); }
    if (pn === '/pano') { /* herkese açık topluluk panosu: yalnızca takma ad, klan etiketi/adı ve sayılar (hesap kimliği yok) */
      const L = await this.g('lb', {}), ix = await this.g('cidx', {});
      const duel = Object.keys(L).map(k => L[k]).filter(x => x && x.w > 0).sort((a, b) => b.w - a.w).slice(0, 5).map(x => ({ n: clean(x.n, 16), w: x.w | 0, l: x.l | 0 }));
      const clans = Object.keys(ix).map(t => ({ tag: clean(t, 4), n: clean(ix[t].n, 24), lv: lvl(ix[t].xp || 0), m: ix[t].m | 0, xp: ix[t].xp | 0 })).sort((a, b) => b.xp - a.xp).slice(0, 5).map(c => ({ tag: c.tag, n: c.n, lv: c.lv, m: c.m }));
      return new Response(JSON.stringify({ duel, clans }));
    }
    if (pn === '/who') return new Response(JSON.stringify(this.all().map(w => this.A(w)).filter(a => a.id).map(a => ({ w: this.me(), id: a.id, pk: a.pk, n: a.nick, lv: a.lv, x: Math.round(a.x), y: Math.round(a.y), cg: a.cg || '', ip: a.ip || '', mu: a.mu || 0 }))));
    if (pn === '/live') { const b = await req.json(); let n = 0; for (const w of this.all()) { const a = this.A(w); if (!a.id || (!b.all && a.pk !== b.pk)) continue; n++; if (b.mu !== undefined) this.setA(w, x => { x.mu = b.mu; }); if (b.ut) { const u = unvanCoz(a.ti, { adm: a.adm, ut: b.ut }), un = unvanPub(u); if (JSON.stringify(un) !== JSON.stringify(a.un || null)) { this.setA(w, x => { x.un = un; x.ti = u ? u.i : ''; }); this.bc({ t: 'ti', id: a.id, un }, w); this.snd(w, { t: 'ti', id: a.id, un, ti: u ? u.i : '' }); } } if (b.send) this.snd(w, b.send); if (b.kick) { try { w.close(1008, 'adm'); } catch (e) {} } } return new Response(String(n)); }
    if (pn === '/iade') return new Response(JSON.stringify(await this.iadeTara(Date.now())));
    if (pn === '/admop') return this.admop(await req.json());
    if (pn === '/a2f') return this.a2f(await req.json());
    if (pn === '/count') return new Response(String(this.all().filter(w => this.A(w).id).length));
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Yaxest world', { status: 426 });
    /* Bağlantı seli koruması: kimliği doğrulanmamış soketler 10 sn içinde 'hi' göndermezse kapatılır;
       doğrulanmamış toplam sayısı ve aynı IP'den gelen sayı sınırlıdır. Kapasiteyi yalnızca giriş yapmış oyuncular doldurur. */
    const ip = (req.headers.get('cf-connecting-ip') || '').slice(0, 45), t0 = Date.now();
    let authed = 0, un = 0, ipAll = 0, ipUn = 0;
    for (const w of this.all()) {
      const a = this.A(w);
      if (a.id) { authed++; if (ip && a.ip === ip) ipAll++; continue; }
      if (t0 - (a.cn || 0) > 10e3) { try { w.close(1008, 'timeout'); } catch (e) {} continue; }
      un++; if (ip && a.ip === ip) { ipUn++; ipAll++; }
    }
    if (authed >= MAXP) return new Response('full', { status: 503 });
    if (un >= 40 || ipUn >= 4 || ipAll >= 30) return new Response('busy', { status: 429 });
    const [c, s] = Object.values(new WebSocketPair());
    this.state.acceptWebSocket(s); s.serializeAttachment({ cn: t0, ip });
    return new Response(null, { status: 101, webSocket: c });
  }
  /* ---- yardımcılar ---- */
  A(w) { try { return w.deserializeAttachment() || {}; } catch (e) { return {}; } }
  all() { return this.state.getWebSockets(); }
  byId(id) { if (!id) return null; for (const w of this.all()) if (this.A(w).id === id) return w; return null; }
  byPk(pk) { if (!pk) return null; for (const w of this.all()) { const a = this.A(w); if (a.id && a.pk === pk) return w; } return null; }
  snd(w, o) { try { w.send(JSON.stringify(o)); } catch (e) {} }
  err(w, m) { this.snd(w, { t: 'sys', m }); }
  /* yalnızca yakındakilere (NEAR piksel) gönder: konum yayını yükünü kırar */
  bcNear(o, a, except) { const t = JSON.stringify(o); for (const w of this.all()) { if (w === except) continue; const b = this.A(w); if (b.id && Math.abs(b.x - a.x) < NEAR && Math.abs(b.y - a.y) < NEAR) try { w.send(t); } catch (e) {} } }
  bc(o, except) { const t = JSON.stringify(o); for (const w of this.all()) { if (w === except) continue; if (this.A(w).id) try { w.send(t); } catch (e) {} } }
  async g(k, d) {
    if (!SHARED(k)) { const v = await this.state.storage.get(k); return v === undefined ? d : v; }
    const w = shardOf(k); let v = await this.rd(w, k);
    if ((v === null || v === undefined) && w !== 1) v = await this.rd(1, k);
    return v === null || v === undefined ? d : v;
  }
  async s(k, v) { if (!SHARED(k)) { await this.state.storage.put(k, v); return; } const w = shardOf(k); if (w === this.me()) await this.state.storage.put(k, v); else await this.kv(w, { op: 's', k, v }); }
  async del(k) {
    if (!SHARED(k)) { await this.state.storage.delete(k); return; }
    for (const w of new Set([shardOf(k), 1])) { if (w === this.me()) await this.state.storage.delete(k); else await this.kv(w, { op: 'd', k }); }
  }
  async prof(pk) { const p = await this.g('u:' + pk, null); return p || { n: '', fr: {}, in: [], un: {}, cl: null, w: 0, l: 0, bl: [], gs: 0, gd: 0 }; }
  saveP(pk, p) { return this.s('u:' + pk, p); }
  fresh(r, now) { return now - r.t < (TTL[r.k] || WEEK); }
  setA(w, f) { const a = this.A(w); f(a); try { w.serializeAttachment(a); } catch (e) {} return a; }
  /* ---- defter ---- */
  async lg(pk, body) { const k = 'lg:' + pk, w = shardOf(k), b = { ...body, op: 'lg', k }; return w === this.me() ? await lgOp(this.state.storage, b) : await (await this.kv(w, b)).json(); }
  /* elmas cüzdanı (server/elmas.js): tek yazıcı, cüzdanın dünyası */
  async wl(pk, body) { const k = 'wl:' + pk, w = shardOf(k), b = { ...body, op: 'wl', k }; return w === this.me() ? await wlOp(this.state.storage, b) : await (await this.kv(w, b)).json(); }
  /* Devretmeden önce sahiplik kontrolü. Defter eskiyse ya da yetmiyorsa istemciden hemen yeni anlık görüntü istenir ve
     istek (m verilmişse) bir kez otomatik yeniden gönderilir; yeniden gönderilen istek yine yetmezse reddedilir ve yöneticiye kaydedilir. */
  /* o: { m: yeniden gönderilecek istek, take: kontrol edip düş, quiet: oyuncuya mesaj yok, late: snq'yu çağıran gönderecek } */
  async own(ws, a, g, it, o) {
    o = o || {}; let r;
    try { r = await this.lg(a.pk, { a: o.take ? 'take' : 'can', g, it, fresh: LG_FRESH }); } catch (e) { if (!o.quiet) this.err(ws, 'Envanter kaydına şu an ulaşılamıyor, biraz sonra tekrar dene.'); return null; }
    if (r.ok) return r;
    const retry = o.m && !o.m.re;
    this.setA(ws, x => { x.snq = Date.now(); }); if (!o.late) this.snd(ws, { t: 'snq', re: retry ? { ...o.m, re: 1 } : undefined });
    if (retry) return null;
    if (r.e === 'sync') { if (!o.quiet) this.err(ws, 'Envanterin sunucuyla eşitleniyor, birkaç saniye sonra tekrar dene.'); return null; }
    if (!o.quiet) this.err(ws, r.e === 'gold' ? 'Sunucudaki kayda göre bu kadar altının yok.' : 'Sunucudaki kayda göre bu eşya sende yok ya da yetersiz.');
    /* taze anlık görüntüye rağmen yetmiyorsa istemci sahip olmadığı bir şeyi teklif ediyor demektir */
    { try { await this.alog({ op: '⚠ sahiplik reddi', pk: a.pk, n: a.nick, d: (r.k || '?') + ' istenen ' + (r.need || 0) + ', kayıtta ' + (r.have || 0) }); } catch (e) {} }
    return null;
  }
  async lvOf(pk) { try { const r = await this.lg(pk, { a: 'get' }); return r.L ? r.L.lv || 1 : 1; } catch (e) { return 1; } }
  async credit(pk, g, it, extra) { try { return await this.lg(pk, { a: 'give', g, it, ...(extra || {}) }); } catch (e) { return { ok: 0 }; } }

  /* ---- giriş ---- */
  /* bot doğrulaması (Cloudflare Turnstile): yalnızca TS_KEY + TS_SECRET tanımlıysa. Doğrulanan hesap bu dünyada 24 saat yeniden sorulmaz.
     Cloudflare'e ulaşılamazsa oyuncular kilitlenmesin diye geçer (fail-open). */
  async insan(pk, tok, ip, now) {
    if (!(this.env.TS_KEY && this.env.TS_SECRET)) return true;
    const k = 'tv:' + pk, v = await this.g(k, 0); if (v && now - v < 864e5) return true;
    /* sigorta: anahtar yanlış girilirse herkes dışarıda kalmasın. Son 30 dk'da hiç başarılı doğrulama yokken 3+ farklı oyuncu
       başarısız olduysa ayar bozuk sayılır ve kapı açılır (gerçek oyuncular doğrulanabiliyorsa bot sel'i bunu tetikleyemez). */
    /* Başarısız doğrulama artık kapıyı hiçbir zaman açmaz (eskiden 3 başarısız hesap sigortayı açabiliyordu; bot sürüsü bunu tetikleyebilirdi).
       Sigorta yalnızca Cloudflare gizli anahtarın hatalı olduğunu söylediğinde açılır: bunu yalnızca ayarı yapan kişi bozabilir. */
    const red = () => false;
    const ayarBozuk = () => { if (!this.tsUy) { this.tsUy = now; console.log('TURNSTILE: TS_SECRET hatalı, sigorta açıldı (anahtarı kontrol edin)'); } return true; };
    tok = String(tok || ''); if (!tok || tok.length > 4096) return red();
    let j; try { const f = new FormData(); f.append('secret', this.env.TS_SECRET); f.append('response', tok); if (ip) f.append('remoteip', ip);
      j = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f })).json(); }
    /* Cloudflare'e ulaşılamazsa artık herkes geçmiyor: yalnızca daha önce doğrulanmış hesap geçer, yeni hesap kapıda kalır */
    catch (e) { return !!v; }
    if (j && Array.isArray(j['error-codes']) && (j['error-codes'].includes('invalid-input-secret') || j['error-codes'].includes('missing-input-secret'))) return ayarBozuk();
    const hostOk = typeof j.hostname === 'string' && /(^|\.)yaxestgames\.com$|^localhost$/.test(j.hostname);
    if (j && j.success && hostOk) { this.tsOk = now; this.tsUy = 0; await this.state.storage.put(k, now); return true; }
    console.log('TURNSTILE: doğrulanmadı', JSON.stringify({ hata: j && j['error-codes'], host: j && j.hostname, basari: !!(j && j.success) }));
    return red();
  }
  async hi(ws, m, now) {
    const prev = this.A(ws); if (prev.id) return;
    if ((prev.hn || 0) >= 3) { try { ws.close(1008, 'many'); } catch (e) {} return; }
    try { ws.serializeAttachment({ ...prev, hn: (prev.hn || 0) + 1 }); } catch (e) {}
    const vpl = await verifyPl(m.tok), uid = vpl ? vpl.sub : null, isAdm = isAdminPl(vpl, this.env);
    if (!uid) { this.snd(ws, { t: 'err', m: 'auth' }); ws.close(1008, 'auth'); return; }
    const pk = await pkOf(uid);
    const bn = await this.g('ban:' + pk, null);
    if (bn && (!bn.until || bn.until > now)) { this.snd(ws, { t: 'ban', m: bn.reason || '', until: bn.until || 0 }); try { ws.close(1008, 'ban'); } catch (e) {} return; }
    if (!(await this.insan(pk, m.ts, prev.ip, now))) { this.snd(ws, { t: 'err', m: 'bot' }); try { ws.close(1008, 'bot'); } catch (e) {} return; }
    const mtv = await this.g('mt:' + pk, 0);
    for (const o of this.all()) { if (o !== ws && this.A(o).pk === pk) { this.snd(o, { t: 'dup' }); this.bc({ t: 'leave', id: this.A(o).id }, o); try { o.serializeAttachment({}); o.close(1000, 'dup'); } catch (e) {} } }
    let nick = clean(m.nick, 16) || 'Oyuncu', nkWhy = '', nkFix = 0;
    const p = await this.prof(pk);
    /* takma ad değişikliği yalnız 'nkc' ile (bir kez hak): sunucunun kaydettiği ad (p.nk) varsa istemcideki farklı ad yok sayılır */
    if (p.nk && nick !== p.nk && adGecerli(p.nk) && (isAdm || !reserved(p.nk))) {
      /* kayıtlı ad artık başka hesabın kilidindeyse (ad çakışması düzeltmesi) yeni ad ücretsiz kabul edilir */
      const sh = await nickOwner(m.tok, p.nk); if (sh && sh !== uid) p.nk = ''; else { nick = p.nk; nkFix = 1; } }
    /* ad hesaba kilitlidir: nk: kaydı başka hesabınsa ad kullanılamaz (Firestore'daki ad kilidi bu hesabınsa kayıt ona geçer) */
    if (nkFix) {}
    else if (!isAdm && reserved(nick)) nkWhy = 'Bu ad ayrılmış';
    else if (nick !== 'Oyuncu') { const cur = await this.g('nk:' + nick.toLocaleLowerCase('tr'), null); if (cur && cur !== pk && !(await nickOwned(m.tok, nick, uid))) nkWhy = 'Bu ad başka bir hesaba ait'; }
    if (nkWhy) { this.snd(ws, { t: 'sys', m: nkWhy + ' (“' + nick + '”). Diğer oyuncular seni şimdilik “Oyuncu ' + pk.slice(-4) + '” olarak görüyor. Adını Hesap sayfasından değiştirebilirsin.' }); nick = 'Oyuncu ' + pk.slice(-4); }
    let ap = ''; try { ap = JSON.stringify(m.ap) || ''; } catch (e) {} if (ap.length > 500) ap = '';
    p.n = nick; if (!nkWhy && nick !== 'Oyuncu' && adGecerli(nick)) p.nk = nick; let cg = '';
    if (p.cl) { const C = await this.g('c:' + p.cl, null); if (C && C.mem[pk]) { cg = p.cl; C.mem[pk].n = nick; await this.s('c:' + p.cl, C); } else p.cl = null; }
    await this.saveP(pk, p); if (!nkWhy && nick !== 'Oyuncu') await this.s('nk:' + nick.toLocaleLowerCase('tr'), pk);
    /* unvan: istemcinin seçtiği kimlik sunucuda çözülür; kurucu hesabı seçim yapmamışsa Kurucu unvanını taşır */
    let un = unvanCoz(m.ti == null && isAdm ? 'kurucu' : m.ti, { adm: isAdm, ut: p.ut });
    if (un && un.i.startsWith('a:') && !(await this.unvanIzin(pk, un.i))) un = null;
    const a = { ip: prev.ip || '', id: rid(8), pk, nick, un: unvanPub(un), ti: un ? un.i : '', ap: ap ? pakTemizle(JSON.parse(ap), isAdm) : null, lv: int(m.lv, 1, 150), adm: isAdm ? 1 : 0, ev: vpl.email_verified === true ? 1 : 0, x: num(m.x, 0, WORLD_PX), y: num(m.y, 0, WORLD_PX), pt: now, ct: 0, cg, w: p.w, l: p.l, mu: mtv > now ? mtv : 0 };
    ws.serializeAttachment(a);
    const roster = this.all().map(w => this.A(w)).filter(x => x.id && x.id !== a.id).map(pub);
    this.snd(ws, { t: 'hi', id: a.id, k: pk, roster, me: { n: nick, nf: nkFix, nh: adHakki(p, isAdm), ut: p.ut || [], ti: a.ti, un: a.un, kur: isAdm ? 1 : 0 } });
    this.bc({ t: 'join', p: pub(a) }, ws);
    await this.fl(ws); await this.notifyFriends(pk);
    if (cg) await this.clanPush(cg);
    let aq = await this.g('adm:' + pk, []);
    try { aq = await this.elmasGiris(ws, a, m, vpl, aq, now); } catch (e) {}
    for (const q of aq.slice(0, 20)) this.snd(ws, { t: 'adm', q });
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 5000) return;
    let m; try { m = JSON.parse(msg); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t !== 'hi' && msg.length > (m.t === 'sn' ? 4500 : m.t === 'dgr' ? 6000 : 900)) return;
    const now = Date.now();
    if (m.t === 'hi') { try { await this.hi(ws, m, now); } catch (e) { this.snd(ws, { t: 'err', m: 'hub' }); } return; }
    const a = this.A(ws); if (!a.id) return;
    if (m.t === 'dgr') { try { await this.dgr(ws, a, m, now); } catch (e) {} return; }
    if (m.t === 'evm') return this.evm(ws, a, m, now); /* ev içi hızlı kanal: kendi hız sınırı var */
    if (m.t !== 'p' && now - (a.la || 0) < 90) return;
    if (m.t !== 'p') { a.la = now; ws.serializeAttachment(a); }
    try { await this.route(ws, this.A(ws), m, now); } catch (e) {}
  }
  async route(ws, a, m, now) {
    switch (m.t) {
      case 'p': return this.pos(ws, a, m, now);
      case 'c': return this.chat(ws, a, m, now);
      case 'sn': return this.snap(ws, a, m, now);
      case 'om': return this.olc(ws, a, m, now);
      case 'aa': return this.admAck(ws, a, m);
      case 'ti': return this.unvanSec(ws, a, m, now);
      case 'nkc': return this.adDegis(ws, a, m, now);
      case 'em': { if (now - (a.et || 0) < 800) return; const e = int(m.e, 0, 11); this.setA(ws, x => { x.et = now; }); const o = { t: 'em', id: a.id, e }; this.snd(ws, o); this.bc(o, ws); return; }
      case 'sb': { if (now - (a.sbt || 0) < 300) return; const x = int(m.x, 0, 20000), y = int(m.y, 0, 20000), vx = int(m.vx, -700, 700), vy = int(m.vy, -700, 700); this.setA(ws, q => { q.sbt = now; }); this.bc({ t: 'sb', id: a.id, x, y, vx, vy }, ws); return; }
      case 'sh': { if (now - (a.sht || 0) < 150) return; this.setA(ws, q => { q.sht = now; }); const to = this.byId(String(m.to || '')); if (to && to !== ws) this.snd(to, { t: 'sh', id: a.id, n: a.nick }); return; }
      /* Kayıp Kent Esthar: günde 1 fetih, sunucu saatiyle (Türkiye günü). Kayıt hesaba bağlı, tüm dünyalarda ortak (ak:<pk>) */
      case 'iapc': return this.snd(ws, { t: 'iapc', live: !!(this.env.GP_SA && this.env.GP_PKG) });
      case 'iap': return this.iap(ws, a, m, now);
      case 'gq': case 'gd': case 'gc': case 'gb': case 'gf': return this.elmas(ws, a, m, now);
      case 'akq': case 'akc': {
        if (now - (a.akt || 0) < 800) return; this.setA(ws, q => { q.akt = now; });
        const today = Math.floor((now + 3 * 3600e3) / 864e5), rq = int(m.rq, 0, 1e9);
        if (!a.pk) { this.snd(ws, { t: m.t, rq, err: 'auth', today }); return; }
        const rec = await this.g('ak:' + a.pk, null) || { d: -1, n: 0 };
        if (m.t === 'akq') { this.snd(ws, { t: 'akq', rq, ok: rec.d !== today, d: rec.d, n: rec.n || 0, today }); return; }
        if (rec.d === today) { this.snd(ws, { t: 'akc', rq, ok: false, d: rec.d, n: rec.n || 0, today }); return; }
        const nr = { d: today, n: (rec.n || 0) + 1, t: now, nk: a.nick || '' }; await this.s('ak:' + a.pk, nr);
        this.snd(ws, { t: 'akc', rq, ok: true, d: today, n: nr.n, today }); return;
      }
      case 'iv': return this.iv(ws, a, m, now);
      case 'ra': return this.ra(ws, a, m, now);
      case 'fd': { const k = String(m.k || ''); const p = await this.prof(a.pk); if (!p.fr[k]) return; delete p.fr[k]; await this.saveP(a.pk, p); const o = await this.prof(k); delete o.fr[a.pk]; await this.saveP(k, o); await this.fl(ws); const ow = this.byPk(k); if (ow) await this.fl(ow); return; }
      case 'dm': return this.dm(ws, a, m, now);
      case 'dmh': { const k = String(m.k || ''), p = await this.prof(a.pk); if (!p.fr[k]) return; const list = await this.g('d:' + [a.pk, k].sort().join('|'), []); if (p.un[k]) { delete p.un[k]; await this.saveP(a.pk, p); } this.snd(ws, { t: 'dmh', k, list }); return; }
      case 'bk': { const k = String(m.k || ''); if (!/^p[0-9a-f]{14}$/.test(k)) return; const p = await this.prof(a.pk); p.bl = p.bl.filter(x => x !== k); if (m.on) p.bl.push(k); p.bl = p.bl.slice(-50); await this.saveP(a.pk, p); await this.fl(ws); return; }
      case 'bg': { /* beta hata raporu: oyuncu bildirimi (k:'u') ya da otomatik JS hatası (k:'e'); bağlantı başına sınırlı */
        const k = m.k === 'u' ? 'u' : 'e', lim = k === 'u' ? 60e3 : 4e3; if (now - (a.bgt || 0) < lim) return; const nb = (a.bgn || 0) + 1; if (nb > 25) return; this.setA(ws, x => { x.bgt = now; x.bgn = nb; });
        const L = await this.g('bugs', []), msg = clean(m.m, k === 'u' ? 400 : 220), sig = k + ':' + msg.slice(0, 80);
        const ex = k === 'e' && L.find(x => x.sig === sig); if (ex) { ex.c = (ex.c || 1) + 1; ex.t = now; ex.fn = a.nick; }
        else { if (!msg) return; L.push({ sig, k, m: msg, s: clean(m.s, 120), v: clean(m.v, 24), d: clean(m.d, 90), at: clean(m.at, 60), f: a.pk, fn: a.nick, w: this.me(), t: now, c: 1 }); }
        await this.s('bugs', L.slice(-300)); if (k === 'u') this.snd(ws, { t: 'sys', m: '🐞 Hata bildirimin alındı, teşekkürler! Hemen bakacağız.' }); return; }
      case 'rfc': return this.refCode(ws, a);
      case 'rfr': return this.refRedeem(ws, a, m, now);
      case 'rp': { const L = await this.g('rp', []); L.push({ f: a.pk, fn: a.nick, k: String(m.k || '').slice(0, 20), why: clean(m.why, 80), t: now }); await this.s('rp', L.slice(-200)); this.err(ws, 'Bildirimin alındı, teşekkürler.'); return; }
      case 'pl': return this.partyLeave(ws);
      case 'pk': { const P = a.pi && await this.g('pt:' + a.pi, null); if (!P || P.lead !== a.id) return; const w = this.byId(String(m.id || '')); if (w && w !== ws && this.A(w).pi === a.pi) await this.partyLeave(w); return; }
      case 'pp': { const P = a.pi && await this.g('pt:' + a.pi, null); if (!P || now - (a.ppt || 0) < 1500) return; this.setA(ws, x => { x.ppt = now; }); const o = { t: 'pp', id: a.id, n: a.nick, x: int(m.x, 0, WORLD_PX), y: int(m.y, 0, WORLD_PX) }; for (const id of P.mem) { const w = this.byId(id); if (w) this.snd(w, o); } return; }
      case 'dh': return this.dh(ws, a, now, m);
      case 'dq': { if (!a.du) return; const ow = this.byId(a.du.o); return this.endDuel(ow, ws); }
      case 'to': case 'tl': case 'tc': case 'tx': return this.tradeAct(ws, a, m);
      case 'mkq': case 'mkl': case 'mkb': case 'mkc': case 'mkp': case 'mkk': case 'mka': case 'mkv': return this.mkt(ws, a, m, now);
      case 'evq': case 'evc': case 'evr': case 'evy': case 'evi': case 'evu': case 'evj': case 'evl': case 'evs': return this.evt(ws, a, m, now);
      case 'cc': return this.clanCreate(ws, a, m, now);
      case 'cj': return this.clanJoin(ws, a, m, now);
      case 'cm': return this.clanManage(ws, a, m);
      case 'cx': return this.clanLeave(ws, a.pk);
      case 'cd': return this.clanDonate(ws, a, m);
      case 'cdp': case 'cdw': return this.clanDepot(ws, a, m);
      case 'cdt': return this.clanDepotToggle(ws, a, m);
      case 'ce': return this.clanEdit(ws, a, m);
      case 'cs': return this.clanSearch(ws, m);
      case 'lbq': return this.lb(ws);
      case 'bell': { const last = await this.g('bell', 0); if (now - last < 20e3) return this.err(ws, 'Dünya çanı soğuyor, biraz bekle.'); const txt = clean(m.m, 80); if (!txt || bad(txt)) return; await this.s('bell', now); const o = { t: 'bell', n: a.nick, m: txt }; this.snd(ws, { t: 'bellok' }); this.snd(ws, o); this.bc(o, ws); return; }
    }
  }
  /* ---- konum ---- */
  async pos(ws, a, m, now) {
    const dt = now - a.pt; if (dt < 60) return;
    const x = num(m.x, 0, WORLD_PX), y = num(m.y, 0, WORLD_PX), d = Math.hypot(x - a.x, y - a.y);
    /* ışınlanma/portal/ölüm dönüşü: istemci j:1 ile bildirir; en çok 6 sn'de bir kabul edilir. Aksi halde hız sınırı geçerli. */
    const jump = m.j && now - (a.jt || 0) > 6000;
    if (jump) a.jt = now;
    else if (d / (dt / 1000) > MAX_SPEED && d > 120) { this.snd(ws, { t: 'snap', x: a.x, y: a.y }); return; }
    a.x = x; a.y = y; a.pt = now; a.lv = num(m.lv, 1, 150) || a.lv; a.h = m.h ? 1 : 0; /* h: oyuncu evin içinde, dünyada çizilmez */
    if (m.ap) { try { const s = JSON.stringify(m.ap); if (s.length <= 500) a.ap = pakTemizle(JSON.parse(s), a.adm); } catch (e) {} }
    ws.serializeAttachment(a);
    this.bcNear({ t: 'p', id: a.id, x: Math.round(x), y: Math.round(y), f: m.f ? 1 : 0, k: m.k ? 1 : undefined, lv: a.lv, h: a.h || undefined }, a, ws);
    if (a.du && now - a.du.t0 > 180e3) { const ow = this.byId(a.du.o); await this.endDuel(null, null, ws, ow); }
  }
  /* ---- sohbet ---- */
  async chat(ws, a, m, now) {
    if (now - a.ct < 1500) return this.err(ws, 'Çok hızlı yazıyorsun.');
    if (a.mu && a.mu > now) return this.err(ws, 'Susturuldun. Süre bitince yazabilirsin (' + Math.ceil((a.mu - now) / 60000) + ' dk).');
    const txt = clean(m.m, 120); if (!txt) return;
    if (bad(txt)) return this.err(ws, 'Mesajın uygunsuz bulundu.');
    const ch = ['l', 'w', 'k', 'p'].includes(m.ch) ? m.ch : 'w';
    this.setA(ws, x => { x.ct = now; });
    const o = { t: 'c', id: a.id, k: a.pk, n: a.nick, m: txt, ch, cg: a.cg || '', ad: a.adm ? 1 : 0 };
    if (ch === 'k') {
      if (!a.cg) return this.err(ws, 'Bir klanda değilsin.');
      const C = await this.g('c:' + a.cg, null); if (C) { C.msgs.push({ n: a.nick, m: txt, t: now }); C.msgs = C.msgs.slice(-40); await this.s('c:' + a.cg, C); }
      for (const w of this.all()) if (this.A(w).cg === a.cg) this.snd(w, o);
    } else if (ch === 'p') {
      const P = a.pi && await this.g('pt:' + a.pi, null); if (!P) return this.err(ws, 'Bir partide değilsin.');
      for (const id of P.mem) { const w = this.byId(id); if (w) this.snd(w, o); }
    } else {
      for (const w of this.all()) { const b = this.A(w); if (!b.id) continue; if (ch === 'l' && Math.hypot(b.x - a.x, b.y - a.y) > 960) continue; this.snd(w, o); }
    }
  }
  /* ---- arkadaşlar / istekler ---- */
  async fl(w) {
    const a = this.A(w); if (!a.pk) return; const p = await this.prof(a.pk), now = Date.now();
    const fr = Object.keys(p.fr).map(k => { const o = this.byPk(k), oa = o ? this.A(o) : null; return { k, n: oa ? oa.nick : p.fr[k], on: !!oa, id: oa ? oa.id : null, lv: oa ? oa.lv : 0, un: p.un[k] || 0 }; });
    this.snd(w, { t: 'fl', fr, in: p.in.filter(r => this.fresh(r, now)), bl: p.bl });
  }
  async notifyFriends(pk) { const p = await this.prof(pk); for (const k of Object.keys(p.fr)) { const w = this.byPk(k); if (w) await this.fl(w); } }
  async iv(ws, a, m, now) {
    const k = String(m.k || ''); if (!KINDS.includes(k)) return;
    if (now - (a.ir || 0) < 1500) return this.err(ws, 'Biraz yavaş: istekler arasında bekle.');
    let tpk = null, tw = null;
    if (m.to) { tw = this.byId(String(m.to)); if (tw) tpk = this.A(tw).pk; }
    else if (m.pk) { tpk = String(m.pk); tw = this.byPk(tpk); }
    else if (m.n) { tpk = await this.g('nk:' + clean(m.n, 16).toLocaleLowerCase('tr'), null); if (tpk) tw = this.byPk(tpk); }
    if (!tpk || tpk === a.pk) return this.err(ws, 'Oyuncu bulunamadı.');
    this.setA(ws, x => { x.ir = now; });
    const tp = await this.prof(tpk); if (tp.bl.includes(a.pk)) return this.err(ws, 'İstek gönderildi.');
    const me = await this.prof(a.pk); let d = {};
    const ta = tw ? this.A(tw) : null;
    if (k === 'fr') { if (me.fr[tpk]) return this.err(ws, 'Zaten arkadaşsınız.'); if (Object.keys(me.fr).length >= 50 || Object.keys(tp.fr).length >= 50) return this.err(ws, 'Arkadaş listesi dolu.'); }
    else if (k === 'gf') {
      if (!me.fr[tpk]) return this.err(ws, 'Hediye sadece arkadaşlara.');
      const day = Math.floor(now / 864e5), gs = me.gd === day ? me.gs : 0, g = int(m.g, 1, 1000);
      if (gs >= 3) return this.err(ws, 'Günde en fazla 3 hediye gönderebilirsin.');
      if (await this.susp(a.pk)) return this.err(ws, '🛡 Hesabın güvenlik incelemesinde: hediye gönderme geçici olarak kapalı.');
      const tk = await this.own(ws, a, g, {}, { m, take: true }); if (!tk) return this.setA(ws, x => { x.ir = 0; });
      me.gd = day; me.gs = gs + 1; await this.saveP(a.pk, me); d = { g }; this.snd(ws, { t: 'gok', g, lsq: tk.sq });
    }
    else if (k === 'cl') {
      if (!a.cg) return this.err(ws, 'Önce bir klanda olmalısın.');
      const C = await this.g('c:' + a.cg, null); if (!C || !['lead', 'off'].includes((C.mem[a.pk] || {}).r)) return this.err(ws, 'Davet için lider ya da subay olmalısın.');
      if (tp.cl) return this.err(ws, 'Oyuncu zaten bir klanda.'); if (Object.keys(C.mem).length >= 30) return this.err(ws, 'Klan dolu.');
      d = { tag: a.cg, name: C.name };
    } else {
      if (!tw) return this.err(ws, 'Oyuncu çevrimiçi değil.');
      if (k === 'pt') {
        if (a.pi) { const P = await this.g('pt:' + a.pi, null); if (P && P.lead !== a.id) return this.err(ws, 'Sadece parti lideri davet edebilir.'); if (P && P.mem.length >= 4) return this.err(ws, 'Parti dolu.'); }
        if (ta.pi && ta.pi === a.pi) return this.err(ws, 'Zaten aynı partidesiniz.');
      } else {
        if (a.du || a.tr || ta.du || ta.tr) return this.err(ws, 'Biri şu an düello ya da takasta.');
        if (k === 'du') { const g = int(m.g, 0, 5000); if (!WAGERS.includes(g)) return; if (g && !(await this.own(ws, a, g, {}, { m }))) return this.setA(ws, x => { x.ir = 0; }); d = { g }; }
      }
    }
    const rq = { rid: rid(8), k, f: a.pk, fn: a.nick, t: now, d };
    tp.in = tp.in.filter(x => !(x.k === k && x.f === a.pk) && this.fresh(x, now)); tp.in.push(rq); tp.in = tp.in.slice(-30);
    await this.saveP(tpk, tp);
    if (tw) { this.snd(tw, { t: 'rq', r: rq }); await this.fl(tw); }
    if (k !== 'gf') this.err(ws, 'İstek gönderildi.');
  }
  async ra(ws, a, m, now) {
    const mp = await this.prof(a.pk), i = mp.in.findIndex(x => x.rid === m.rid); if (i < 0) return;
    const r = mp.in.splice(i, 1)[0]; await this.saveP(a.pk, mp);
    if (!this.fresh(r, now)) { this.err(ws, 'İstek süresi dolmuş.'); return this.fl(ws); }
    const sw = this.byPk(r.f);
    if (!m.ok) { if (sw && TTL[r.k]) this.err(sw, a.nick + ' isteğini reddetti.'); return this.fl(ws); }
    if (r.k === 'fr') {
      const op = await this.prof(r.f), mp2 = await this.prof(a.pk); mp2.fr[r.f] = r.fn; op.fr[a.pk] = a.nick; await this.saveP(a.pk, mp2); await this.saveP(r.f, op);
      await this.fl(ws); if (sw) { this.err(sw, a.nick + ' artık arkadaşın! 🤝'); await this.fl(sw); } this.err(ws, r.fn + ' artık arkadaşın! 🤝'); return;
    }
    if (r.k === 'gf') { const g = int(r.d.g, 1, 1000), cr = await this.credit(a.pk, g, {}, { cc: 'gf:' + r.rid }); this.snd(ws, { t: 'gift', g, fn: r.fn, lsq: cr.sq }); return this.fl(ws); }
    if (r.k === 'cj') {
      const C = await this.g('c:' + String(r.d.tag || ''), null); if (!C || !['lead', 'off'].includes((C.mem[a.pk] || {}).r)) return this.fl(ws);
      const ok = await this.joinClan(r.f, r.fn, C.tag); this.err(ws, ok ? r.fn + ' klana alındı.' : 'Katılma tamamlanamadı.'); if (ok && sw) this.err(sw, C.name + ' klanına kabul edildin!'); return this.fl(ws);
    }
    if (r.k === 'cl') { await this.joinClan(a.pk, a.nick, String(r.d.tag || '')) || this.err(ws, 'Klana katılınamadı.'); return this.fl(ws); }
    if (!sw) return this.err(ws, 'Gönderen çevrimdışı.');
    const sa = this.A(sw);
    if (r.k === 'pt') { await this.partyAdd(sw, ws); return; }
    if (a.du || a.tr || sa.du || sa.tr) return this.err(ws, 'Biri şu an düello ya da takasta.');
    if (r.k === 'tr') return this.startTrade(sw, ws);
    if (r.k === 'du') return this.startDuel(sw, ws, int(r.d.g, 0, 5000), now);
  }
  async dm(ws, a, m, now) {
    if (now - (a.dt || 0) < 900) return; const k = String(m.k || ''), txt = clean(m.m, 200); if (!txt) return;
    const p = await this.prof(a.pk), o = await this.prof(k); if (!p.fr[k] || !o.fr[a.pk]) return this.err(ws, 'DM sadece arkadaşlarla.');
    if (o.bl.includes(a.pk)) return;
    if (bad(txt)) return this.err(ws, 'Mesajın uygunsuz bulundu.');
    this.setA(ws, x => { x.dt = now; });
    const key = 'd:' + [a.pk, k].sort().join('|'), L = await this.g(key, []); const e = { f: a.pk, m: txt, t: now }; L.push(e); await this.s(key, L.slice(-40));
    const ow = this.byPk(k); const out = { t: 'dm', k: a.pk, e };
    this.snd(ws, { t: 'dm', k, e });
    if (ow) this.snd(ow, out); else { o.un[a.pk] = (o.un[a.pk] || 0) + 1; await this.saveP(k, o); }
  }
  /* ---- parti ---- */
  async partyAdd(lw, jw) {
    const la = this.A(lw); let pid = la.pi, P = pid ? await this.g('pt:' + pid, null) : null;
    if (!P) { pid = rid(6); P = { lead: la.id, mem: [la.id] }; this.setA(lw, x => { x.pi = pid; }); }
    if (P.mem.length >= 4) return this.err(jw, 'Parti dolu.');
    if (this.A(jw).pi) await this.partyLeave(jw);
    this.setA(jw, x => { x.pi = pid; }); P.mem.push(this.A(jw).id); await this.s('pt:' + pid, P); await this.partyPush(pid);
  }
  async partyPush(pid) {
    if (this.ptc) delete this.ptc[pid];
    const P = await this.g('pt:' + pid, null); if (!P) return; const ms = P.mem.map(id => this.byId(id)).filter(Boolean);
    const mem = ms.map(w => { const a = this.A(w); return { id: a.id, n: a.nick, lv: a.lv, k: a.pk }; });
    for (const w of ms) this.snd(w, { t: 'pt', lead: P.lead, mem });
  }
  async partyLeave(w) {
    const a = this.A(w), pid = a.pi; if (!pid) return;
    this.setA(w, x => { x.pi = null; }); this.snd(w, { t: 'pt', lead: null, mem: [] });
    const P = await this.g('pt:' + pid, null); if (!P) return;
    P.mem = P.mem.filter(id => id !== a.id && this.byId(id));
    if (P.mem.length < 2) { for (const id of P.mem) { const x = this.byId(id); if (x) { this.setA(x, y => { y.pi = null; }); this.snd(x, { t: 'pt', lead: null, mem: [] }); } } await this.state.storage.delete('pt:' + pid); return; }
    if (!P.mem.includes(P.lead)) P.lead = P.mem[0];
    await this.s('pt:' + pid, P); await this.partyPush(pid);
  }
  /* ---- düello ---- */
  async startDuel(w1, w2, g, now) {
    const a1 = this.A(w1), a2 = this.A(w2);
    /* bahis iki taraftan da sunucu defterinde emanete alınır (istemci de 'ds' gelince düşer); kazanan 2 katını alır */
    let s1 = null, s2 = null;
    if (g) {
      s1 = await this.own(w1, a1, g, {}, { take: true }); if (!s1) return this.err(w2, 'Rakibin bahsi karşılayamadı, düello başlamadı.');
      s2 = await this.own(w2, a2, g, {}, { take: true }); if (!s2) { await this.credit(a1.pk, g, {}, { nosq: 1 }); return this.err(w1, 'Rakibin bahsi karşılayamadı, düello başlamadı.'); }
    }
    this.setA(w1, x => { x.du = { o: a2.id, hp: 300, g, ct: 0, t0: now }; }); this.setA(w2, x => { x.du = { o: a1.id, hp: 300, g, ct: 0, t0: now }; });
    const o = { t: 'ds', a: a1.id, b: a2.id, hp: 300, g, an: a1.nick, bn: a2.nick }; this.snd(w1, { ...o, lsq: s1 && s1.sq }); this.snd(w2, { ...o, lsq: s2 && s2.sq });
  }
  /* ortak zindan aktarması: yalnızca aynı partideki (aynı dünyadaki) üyelere iletir. Oyun mantığı parti liderinin istemcisinde (host). */
  async dgr(ws, a, m, now) {
    if (!a.pi) return;
    this.dgl = this.dgl || new Map(); const last = this.dgl.get(ws) || 0; if (now - last < 40) return; this.dgl.set(ws, now);
    this.ptc = this.ptc || {}; let c = this.ptc[a.pi];
    if (!c || now - c.t > 3000) { const P = await this.g('pt:' + a.pi, null); if (!P) { delete this.ptc[a.pi]; return; } c = this.ptc[a.pi] = { mem: P.mem.slice(), t: now }; }
    if (c.mem.indexOf(a.id) < 0) return;
    const k = String(m.k || '').slice(0, 4), to = m.to ? String(m.to) : null, o = JSON.stringify({ t: 'dgr', f: a.id, k, d: m.d === undefined ? null : m.d });
    for (const id of c.mem) { if (id === a.id || (to && id !== to)) continue; const w = this.byId(id); if (w) try { w.send(o); } catch (e) {} }
  }
  async dh(ws, a, now, m) {
    const d = a.du; if (!d) return; const ow = this.byId(d.o); if (!ow) return this.endDuel(ws, null);
    const b = this.A(ow); if (!b.du || b.du.o !== a.id) return;
    /* Kurucunun Gazabı: yalnızca sunucuda doğrulanmış kurucu hesabı (ADMIN_UIDS), 8 sn bekleme, 1100 px menzil, tek vuruş */
    const sp = !!(m && m.sp && a.adm);
    if (sp) { if (now - (d.spT || 0) < 8000) return; if (Math.hypot(a.x - b.x, a.y - b.y) > 1100) return this.err(ws, 'Rakip menzil dışında.'); }
    else { if (now - d.ct < 450) return; if (Math.hypot(a.x - b.x, a.y - b.y) > 240) return this.err(ws, 'Rakip menzil dışında.'); }
    const crit = !sp && Math.random() < .12, dmg = sp ? b.du.hp : Math.round((16 + Math.min(a.lv, 40) * .6) * (.85 + Math.random() * .3) * (crit ? 1.6 : 1));
    if (sp) d.spT = now;
    d.ct = now; this.setA(ws, x => { x.du = d; });
    b.du.hp = Math.max(0, b.du.hp - dmg); this.setA(ow, x => { x.du = b.du; });
    const o = { t: 'dh', f: a.id, to: b.id, d: dmg, c: crit ? 1 : 0, hp: b.du.hp, sp: sp ? 1 : 0 }; this.snd(ws, o); this.snd(ow, o);
    if (b.du.hp <= 0) await this.endDuel(ws, ow);
  }
  async endDuel(win, lose, d1, d2) {
    if (!win && !lose && !d1) return;
    if (d1 || d2) { // berabere (süre doldu)
      const g = d1 ? this.A(d1).du.g : 0;
      for (const w of [d1, d2]) if (w) { const x0 = this.A(w), cr = g && x0.pk ? await this.credit(x0.pk, g, {}) : null; this.setA(w, x => { x.du = null; }); this.snd(w, { t: 'de', w: null, g, lsq: cr && cr.sq }); }
      return;
    }
    const wa = win ? this.A(win) : null, la = lose ? this.A(lose) : null, g = (wa && wa.du ? wa.du.g : la && la.du ? la.du.g : 0);
    const wid = wa && wa.id, lid = la && la.id;
    if (win) this.setA(win, x => { x.du = null; }); if (lose) this.setA(lose, x => { x.du = null; });
    const o = { t: 'de', w: wid || null, l: lid || null, g }, cw = g && wa && wa.pk ? await this.credit(wa.pk, 2 * g, {}) : null;
    if (win) this.snd(win, { ...o, lsq: cw && cw.sq }); if (lose) this.snd(lose, o);
    if (wa && wa.pk) { const p = await this.prof(wa.pk); p.w++; await this.saveP(wa.pk, p); this.setA(win, x => { x.w = p.w; }); await this.lbSet(wa.pk, wa.nick, p); }
    if (la && la.pk) { const p = await this.prof(la.pk); p.l++; await this.saveP(la.pk, p); if (lose) this.setA(lose, x => { x.l = p.l; }); }
  }
  async lbSet(pk, n, p) { const L = await this.g('lb', {}); L[pk] = { n, w: p.w, l: p.l }; const ks = Object.keys(L).sort((x, y) => L[y].w - L[x].w).slice(0, 30); const o = {}; ks.forEach(k => o[k] = L[k]); await this.s('lb', o); }
  async lb(ws) {
    const L = await this.g('lb', {}), ix = await this.g('cidx', {});
    const duel = Object.keys(L).map(k => ({ k, ...L[k] })).sort((a, b) => b.w - a.w).slice(0, 10);
    const clans = Object.keys(ix).map(t => ({ tag: t, ...ix[t], lv: lvl(ix[t].xp) })).sort((a, b) => b.xp - a.xp).slice(0, 10);
    this.snd(ws, { t: 'lb', duel, clans });
  }

  /* ---- yönetim: ban, susturma, eşya kuyruğu, oyuncu anlık görüntüsü ---- */
  async snap(ws, a, m, now) {
    /* normalde 100 sn'de bir; sunucu bir devretme öncesi istediyse (snq) 3 sn sonra da kabul edilir */
    const asked = a.snq && now - a.snq < 30e3 && now - (a.sn || 0) > 3e3;
    if (!asked && now - (a.sn || 0) < 100e3) return; this.setA(ws, x => { x.sn = now; x.snq = 0; });
    const d = m.d; if (!d || typeof d !== 'object') return;
    const mp = (o, re, n) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, n)) if (re.test(k)) { const v = int(o[k], 0, 1e9); if (v) r[k] = v; } return r; };
    const ls = (o, n) => (o && typeof o === 'object' ? Object.keys(o).filter(k => /^\w{1,16}:\d{1,2}$/.test(k) && o[k]).slice(0, n) : []);
    const o = { cls: clean(d.cls, 14), lv: int(d.lv, 1, 999), xp: int(d.xp, 0, 1e12), gold: int(d.gold, 0, 1e12), jt: int(d.jt, 0, 1e12), wt: int(d.wt, 0, 99), at: int(d.at, 0, 99), mats: mp(d.mats, /^\w{1,16}$/, 60), rn: mp(d.rn, /^\w{1,16}$/, 40), ow: ls(d.ow, 80), oz: ls(d.oz, 80), pe: mp(d.pe, /^\w{1,16}$/, 40) };
    const pv = await this.g('sn:' + a.pk, null), inc = a.inc || 0; this.setA(ws, x => { x.inc = 0; });
    await this.s('sn:' + a.pk, { t: now, w: this.me(), n: a.nick, d: o });
    let lr = null; try { lr = await this.lg(a.pk, { a: 'snap', n: { lv: o.lv, gold: o.gold, it: snapItems(o), lsq: d.lsq } }); } catch (e) {}
    try { await this.refDone(a.pk, a.nick, o.lv, now, lr && lr.ok ? lr.pm || 0 : 0); } catch (e) {}
    /* Akla yatkınlık denetimi: altın/seviye oyunda kazanılabilecek hızın çok üstündeyse hesap karantinaya alınır (pazar + takas kapanır, yönetici görür). */
    const why = [];
    if (d.lv > 150) why.push('seviye ' + d.lv);
    if (o.gold > 5e5 + o.lv * o.lv * 1e4) why.push('altın ' + o.gold + ' (Sv ' + o.lv + ')');
    if (pv && pv.d) {
      const h = Math.max(.03, (now - pv.t) / 36e5), dg = o.gold - pv.d.gold - inc, cap = 1e5 + h * (1e5 + o.lv * 8e3);
      if (dg > cap) why.push('+' + dg + ' altın / ' + h.toFixed(2) + ' sa');
      if (pv.d.lv >= 10 && o.lv - pv.d.lv > 3 + h * 12) why.push('Sv ' + pv.d.lv + '→' + o.lv + ' / ' + h.toFixed(2) + ' sa');
    }
    /* Defter denetimi: altın + eşya değeri (server/degerler.js) birlikte, sunucunun aracılık ettiği girişler hariç.
       Başkasına devredilen değerin kısa sürede "geri gelmesi" çoğaltma imzasıdır; serveti de gerçekten artırdıysa karantina. */
    if (lr && lr.ok && !lr.first) {
      const rate = lr.h * (1e5 + o.lv * 8e3);
      if (lr.gain > 1e5 + rate) why.push('servet +' + Math.round(lr.gain) + ' / ' + lr.h.toFixed(2) + ' sa');
      if (Math.min(lr.dupe || 0, lr.gain) > 2000 + rate) why.push('devredilen değer geri geldi: ' + Math.round(lr.dupe));
    }
    if (why.length && !(await this.g('sus:' + a.pk, null))) { await this.s('sus:' + a.pk, { t: now, n: a.nick, why: why.join(', ') }); const sx = await this.g('susx', {}); sx[a.pk] = { n: a.nick, t: now, why: why.join(', ').slice(0, 120) }; const ks = Object.keys(sx); if (ks.length > 200) delete sx[ks[0]]; await this.s('susx', sx); await this.alog({ op: '🛡 karantina', pk: a.pk, n: a.nick, d: why.join(', ') }); }
    try { await this.elmasSeviye(ws, a, o, why.length); } catch (e) {}
  }
  /* Satın alma: Google'a sorulur, her jeton bir kez sayılır. first:1 ilk onayda; aynı jeton tekrar gelirse first:0 (istemci yalnız yerelde verilmemişse verir). */
  async iap(ws, a, m, now) {
    const sku = String(m.sku || ''), tok = String(m.tok || '').slice(0, 600), rq = int(m.rq, 0, 1e9), R = o => this.snd(ws, { t: 'iapr', rq, sku, ...o });
    if (!IAP_SKU[sku] || tok.length < 20) return R({ ok: false, e: 'gecersiz' });
    if (!a.pk) return R({ ok: false, e: 'auth' });
    if (!(this.env.GP_SA && this.env.GP_PKG)) return R({ ok: false, e: 'cfg' });
    if (now - (a.iapt || 0) < 1500) return R({ ok: false, e: 'hizli' }); this.setA(ws, x => { x.iapt = now; });
    const k = 'iap:' + await sha(tok), prev = await this.g(k, null);
    if (prev && prev.v) return R({ ok: false, e: 'iptal' }); /* Google Play iadesi yapılmış alım bir daha verilmez */
    if (prev) {
      if (prev.pk !== a.pk) return R({ ok: false, e: 'baska' });
      if (prev.w === undefined) return R({ ok: true, first: 0 }); /* eski kayıt: elmas o zaman cihazda verilmişti */
      if (!prev.w) { await this.iapVer(a.pk, k, prev); }
      const W = (await this.wl(a.pk, { a: 'get' })).W; return R({ ok: true, first: 0, sv: 1, rw: prev.rw || [], g: W ? W.g : 0 });
    }
    let v; try { v = await gpVerify(this.env, sku, tok); } catch (e) { return R({ ok: false, e: 'gecici' }); }
    if (!v.ok) { await this.alog({ op: '💳 red', pk: a.pk, n: a.nick, d: sku + ' ' + v.e }); return R({ ok: false, e: v.e || 'gecersiz' }); }
    const rec = { pk: a.pk, sku, t: now, oid: v.oid, w: 0, rw: sku === 'starter_pack' ? sandikAc('efsane', rastgele) : [] };
    await this.s(k, rec);
    await this.alog({ op: v.test ? '💳 test alımı' : '💳 satın alma', pk: a.pk, n: a.nick, d: sku + ' · ' + v.oid });
    const lsq = await this.iapVer(a.pk, k, rec), W = (await this.wl(a.pk, { a: 'get' })).W;
    return R({ ok: true, first: 1, sv: 1, rw: rec.rw, g: W ? W.g : 0, lsq });
  }
  /* doğrulanan alımı cüzdana (elmas) ve deftere (Başlangıç Paketi'nin altını ve sandığı) işler; iki işlem de cc ile tekrar güvenlidir */
  async iapVer(pk, k, rec) {
    const gr = IAP_GRANT[rec.sku] || {}, dp = defterPayi(rec.rw || []);
    const r = await this.wl(pk, { a: 'add', n: (gr.gem || 0) + dp.gem, cc: k, why: 'satın alma ' + rec.sku }); if (!r.ok) return 0;
    let sq = 0; if (gr.g || dp.g || Object.keys(dp.it).length) { const c = await this.credit(pk, (gr.g || 0) + dp.g, dp.it, { cc: k }); sq = c.sq || 0; }
    rec.w = 1; await this.s(k, rec); return sq;
  }
  async iadeTara(now) {
    if (!(this.env.GP_SA && this.env.GP_PKG)) return { ok: false, e: 'cfg' };
    const son = (await this.state.storage.get('vdT')) || 0, start = Math.max(now - 29 * 864e5, son - 6 * 36e5);
    let L; try { L = await gpVoided(this.env, start); } catch (e) {
      const gun = Math.floor(now / 864e5), ek = String(e && e.message || e).slice(0, 80);
      if ((await this.state.storage.get('vdE')) !== gun) { await this.state.storage.put('vdE', gun); await this.alog({ op: '💳 iade taraması başarısız', d: ek }); }
      return { ok: false, e: ek }; }
    let n = 0;
    for (const v of L) {
      const tok = String(v && v.purchaseToken || ''); if (tok.length < 20) continue;
      const k = 'iap:' + await sha(tok), rec = await this.g(k, null);
      if (!rec || rec.v) continue;
      rec.v = now; rec.vr = int(v.voidedReason, 0, 99); await this.s(k, rec);
      const gr = IAP_GRANT[rec.sku]; if (!gr) continue;
      /* elmas cüzdandan düşülür; bakiye yetmezse eksiye iner (borç), sonraki kazançlardan kapanır */
      await this.elmasEkle(rec.pk, -gr.gem, 'Google Play iadesi ' + rec.sku, 'iade:' + k, 1);
      const q = { id: rid(8), k: 'take', at: now, g: gr.g || 0, it: {}, gm: gr.gem, gs: 1, msg: '💳 Google Play iadesi' };
      const AQ = await this.g('adm:' + rec.pk, []); AQ.push(q); await this.s('adm:' + rec.pk, AQ.slice(-30));
      const w = this.byPk(rec.pk); if (w) this.snd(w, { t: 'adm', q });
      await this.alog({ op: '💳 iade', pk: rec.pk, d: rec.sku + ' · ' + (rec.oid || '') + ' · −' + gr.gem + ' 💎' + (gr.g ? ' −' + gr.g + ' 🪙' : '') });
      /* elmas/altın oyuncunun cihazında tutulduğu için düşme isteği yok sayılabilir; iade edenin değer aktarması inceleme bitene dek kapalı */
      if (!(await this.g('sus:' + rec.pk, null))) { const why = '💳 Google Play iadesi: ' + rec.sku; await this.s('sus:' + rec.pk, { t: now, n: '', why }); const sx = await this.g('susx', {}); sx[rec.pk] = { n: '', t: now, why }; const ks = Object.keys(sx); if (ks.length > 200) delete sx[ks[0]]; await this.s('susx', sx); await this.alog({ op: '🛡 karantina', pk: rec.pk, d: why }); }
      n++;
    }
    await this.state.storage.put('vdT', now);
    return { ok: true, n, bak: L.length };
  }
  /* ---- Arkadaş daveti ----
     Kod hesaba bağlı (6 harf). Yeni oyuncu (sv ≤ 10) kodu bir kez girer → hoş geldin hediyesi.
     Davet edilen sv 15'e ulaşınca (anlık görüntüden, karantinada değilse) davet edene ödül. Davet eden başına en fazla REF_MAX. */
  async refCode(ws, a) {
    if (!a.pk) return this.snd(ws, { t: 'rfc', e: 'auth' });
    const AL = 'ABCDEFGHJKLMNPRSTUVWXYZ23456789'; let h = await sha('ref|' + a.pk), code = '';
    for (let i = 0; code.length < 6 && i < h.length; i++) code += AL[h.charCodeAt(i) % AL.length];
    const ex = await this.g('rc:' + code, null); if (ex && ex !== a.pk) code += AL[(h.charCodeAt(8) + 7) % AL.length];
    if (!ex) await this.s('rc:' + code, a.pk);
    const st = await this.g('rfn:' + a.pk, { n: 0, d: 0, l: [] }), me = await this.g('rf:' + a.pk, null);
    if (st.nick !== a.nick) { st.nick = clean(a.nick, 16); await this.s('rfn:' + a.pk, st); }
    return this.snd(ws, { t: 'rfc', code, n: st.n, d: st.d, max: REF_MAX, l: (st.l || []).slice(-REF_MAX), used: me ? 1 : 0 });
  }
  async refRedeem(ws, a, m, now) {
    const R = o => this.snd(ws, { t: 'rfr', ...o });
    if (!a.pk) return R({ ok: false, e: 'auth' });
    if (now - (a.rft || 0) < 3000) return R({ ok: false, e: 'hizli' }); this.setA(ws, x => { x.rft = now; });
    const code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (code.length < 6) return R({ ok: false, e: 'kod' });
    if (await this.g('rf:' + a.pk, null)) return R({ ok: false, e: 'kullanildi' });
    if (!a.ev) return R({ ok: false, e: 'dogrula' }); /* e-postası doğrulanmamış hesap davet kodu kullanamaz (bedava hesap çiftçiliğine karşı) */
    const sn = await this.g('sn:' + a.pk, null), lv = Math.max(a.lv || 1, sn && sn.d ? sn.d.lv || 1 : 1); if (lv > 10) return R({ ok: false, e: 'lv' });
    const by = await this.g('rc:' + code, null); if (!by) return R({ ok: false, e: 'kod' }); if (by === a.pk) return R({ ok: false, e: 'kendi' });
    if (await this.susp(a.pk)) return R({ ok: false, e: 'sus' });
    const ipk = 'rip:' + await sha('ip|' + ipNet(a.ip)), ipr = (a.ip ? await this.g(ipk, []) : []).filter(t => now - t < REF_IP_WIN);
    if (ipr.length >= REF_IP_MAX) return R({ ok: false, e: 'ag' });
    const st = await this.g('rfn:' + by, { n: 0, d: 0, l: [] }); if (st.n >= REF_MAX) return R({ ok: false, e: 'dolu' });
    st.n++; st.l = (st.l || []).concat([{ n: clean(a.nick, 16), t: now, d: 0 }]).slice(-REF_MAX);
    await this.s('rfn:' + by, st); await this.s('rf:' + a.pk, { by, t: now, done: 0, n: clean(a.nick, 16) }); if (a.ip) await this.s(ipk, ipr.concat([now]).slice(-10));
    await this.elmasEkle(a.pk, 50, 'davetle geldin', 'rf:' + a.pk);
    const q = { id: rid(8), k: 'give', at: now, g: 5000, it: { 'm:pt_x': 3 }, gm: 50, gs: 1, msg: '🤝 Davetle geldin, hoş geldin hediyesi' };
    const L = await this.g('adm:' + a.pk, []); L.push(q); await this.s('adm:' + a.pk, L.slice(-30)); this.snd(ws, { t: 'adm', q });
    await this.alog({ op: '🤝 davet', pk: a.pk, n: a.nick, d: 'davet eden: ' + (st.nick || by) });
    return R({ ok: true, by: st.nick || '' });
  }
  async refDone(pk, nick, lv, now, pm) {
    /* ödül: davet edilen 15. seviye + sunucuda ölçülen en az 5 saat çevrimiçi oyun + karantinada değil */
    if (lv < 15 || (pm || 0) < REF_MIN_PM) return; const r = await this.g('rf:' + pk, null); if (!r || r.done) return; if (await this.susp(pk)) return;
    r.done = 1; r.dt = now; await this.s('rf:' + pk, r);
    const st = await this.g('rfn:' + r.by, { n: 0, d: 0, l: [] }); st.d = (st.d || 0) + 1; (st.l || []).forEach(x => { if (x.n === r.n) x.d = 1; }); await this.s('rfn:' + r.by, st);
    await this.elmasEkle(r.by, 150, 'davet ödülü: ' + clean(nick, 16), 'rfd:' + pk);
    const q = { id: rid(8), k: 'give', at: now, g: 15000, it: {}, gm: 150, gs: 1, msg: '🤝 Davet ödülü: ' + clean(nick, 16) + ' 15. seviyeye ulaştı' };
    const L = await this.g('adm:' + r.by, []); L.push(q); await this.s('adm:' + r.by, L.slice(-30));
    const w = this.byPk(r.by); if (w) this.snd(w, { t: 'adm', q });
    await this.alog({ op: '🤝 davet ödülü', pk: r.by, d: nick + ' sv15' });
  }
  /* ---- elmas (server/elmas.js) ----
     Elmas bakiyesi yalnız sunucudaki cüzdandadır (wl:<pk>). İstemcideki P.gem yalnızca gösterim kopyasıdır. */
  async unvanIzin(pk, ti) {
    let L = null; try { L = (await this.lg(pk, { a: 'get' })).L; } catch (e) { return true; } /* kayda ulaşılamazsa unvan düşürülmez */
    return basarimIzin(ti, { lv: L ? L.lv || 1 : 1, pm: L ? L.pm || 0 : 0, sus: !!(await this.susp(pk)) });
  }
  async elmasGor(ws, pk, ek) { try { const W = (await this.wl(pk, { a: 'get' })).W; if (ws) this.snd(ws, { ...ozet(W, gun(Date.now())), ...(ek || {}) }); return W; } catch (e) { return null; } }
  /* sunucunun aracılık ettiği elmas girişi/çıkışı (davet, yönetici, iade); cc aynı olayın iki kez işlenmesini önler */
  async elmasEkle(pk, n, why, cc, neg) {
    try { const r = await this.wl(pk, { a: 'add', n, why, cc, neg: neg ? 1 : 0 }); const w = this.byPk(pk); if (w && r.ok) this.snd(w, ozet(r.W, gun(Date.now()))); return r; } catch (e) { return { ok: 0 }; }
  }
  /* girişte: cüzdan yoksa cihazdaki elmas bütçeye kadar taşınır (fazlası bekletilir), kuyrukta bekleyen eski elmas kalemleri cüzdana işlenir */
  async elmasGiris(ws, a, m, vpl, aq, now) {
    const pk = a.pk; let W = (await this.wl(pk, { a: 'get' })).W;
    if (!W || !W.init) {
      const cl = int(m.gem, 0, 1e9), lvs = seviyeler(m.gl);
      let L = null; try { L = (await this.lg(pk, { a: 'get' })).L; } catch (e) {}
      const tavan = L ? L.lv || 1 : 1, lvB = {}; for (const c in lvs) lvB[c] = Math.min(lvs[c], tavan);
      const ac = await hesapAcilis(m.tok), rf = await this.g('rf:' + pk, null), rfn = await this.g('rfn:' + pk, null);
      const ek = (rf ? 50 : 0) + int(rfn && rfn.d, 0, 1e3) * 150, bt = butce(ac, lvB, ek), dl = m.dl && typeof m.dl === 'object' ? m.dl : {};
      const why = 'cihazda ' + cl + ', hesap ' + (ac ? new Date(ac).toISOString().slice(0, 10) : 'tarihi alınamadı') + ', bütçe ' + bt;
      const r = await this.wl(pk, { a: 'init', client: cl, butce: bt, lvs, gd: m.gd ? gun(now) : -1, cd: int(dl.d, -1, 1e7), cs: int(dl.s, 0, 6), why });
      if (r.ok && !r.zaten) {
        await this.alog({ op: '💎 elmas geçişi', pk, n: a.nick, d: why + ' → ' + (r.al || 0) + ' kabul' + (r.bek ? ', ' + r.bek + ' bekletildi' : '') });
        if (r.bek > 0) { const hx = await this.g('gmhx', {}); hx[pk] = { n: a.nick, t: now, bek: r.bek, why: why.slice(0, 120) }; const ks = Object.keys(hx); if (ks.length > 300) delete hx[ks[0]]; await this.s('gmhx', hx); }
      }
      W = r.W;
    }
    let ch = 0;
    for (const q of aq) if (q && q.it && q.it.gem && !q.gs) { const n = int(q.it.gem, 0, 1e6); await this.wl(pk, { a: 'add', n: (q.k === 'take' ? -1 : 1) * n, cc: 'adm:' + q.id, why: q.msg || 'yönetici' }); q.gm = n; q.gs = 1; delete q.it.gem; ch = 1; }
    if (ch) await this.s('adm:' + pk, aq);
    await this.elmasGor(ws, pk);
    return aq;
  }
  /* görüntüdeki seviye artışının elmas ödülü: şüpheli görüntüde ve karantinada verilmez */
  async elmasSeviye(ws, a, o, bad) {
    if (bad || !a.pk || await this.susp(a.pk)) return;
    const r = await this.wl(a.pk, { a: 'lvl', cls: o.cls, lv: o.lv }); if (r.ok && r.d > 0) this.snd(ws, { ...ozet(r.W, gun(Date.now())), lvd: r.d });
  }
  async elmas(ws, a, m, now) {
    const rq = String(m.rq || '').slice(0, 24), R = o => this.snd(ws, { t: 'gr', rq, k: m.t, ...o });
    if (!a.pk) return R({ ok: 0, e: 'auth' });
    if (now - (a.gmt || 0) < 250) return R({ ok: 0, e: 'hizli' }); this.setA(ws, x => { x.gmt = now; });
    const g = gun(now), pk = a.pk;
    if (m.t === 'gq') { const W = await this.elmasGor(ws, pk); return R({ ok: 1, g: W ? W.g : 0 }); }
    if (m.t === 'gd') { const r = await this.wl(pk, { a: 'daily', gun: g }); this.snd(ws, ozet(r.W, g)); return R({ ok: r.ok, e: r.e, d: r.d || 0, g: r.W ? r.W.g : 0 }); }
    if (m.t === 'gc') { const r = await this.wl(pk, { a: 'cal', gun: g }); this.snd(ws, ozet(r.W, g)); return R({ ok: r.ok, e: r.e, s: r.s, d: r.d || 0, g: r.W ? r.W.g : 0 }); }
    if (m.t === 'gb') {
      if (!/^[a-z0-9]{6,20}$/.test(rq)) return R({ ok: 0, e: 'rq' });
      const sku = String(m.sku || '').slice(0, 30);
      const W0 = (await this.wl(pk, { a: 'get' })).W, eski = W0 && (W0.rq || []).find(x => x.i === rq);
      let r, u = null, dp;
      if (eski) { r = await this.wl(pk, { a: 'buy', rq }); dp = defterPayi(r.rw); }
      else {
        let L = null; try { L = (await this.lg(pk, { a: 'get' })).L; } catch (e) { return R({ ok: 0, e: 'gecici' }); }
        const sn = await this.g('sn:' + pk, null);
        u = urun(sku, { gun: g, cls: sn && sn.d ? sn.d.cls : '', lv: L ? L.lv || 1 : 1, it: L ? L.it || {} : {}, kar: W0 ? W0.kar || [] : [] }, rastgele);
        if (u.e) return R({ ok: 0, e: u.e, need: u.need });
        if (int(m.p, 0, 1e9) !== u.p) return R({ ok: 0, e: 'fiyat', p: u.p });
        dp = defterPayi(u.rw);
        r = await this.wl(pk, { a: 'buy', rq, p: u.p, rw: u.rw, geri: dp.gem, kar: sku.startsWith('kar:') ? sku.slice(4) : '', why: u.ad });
      }
      if (!r.ok) return R({ ok: 0, e: r.e, g: r.W ? r.W.g : 0 });
      /* alınanlar (altın, rün, iksir, silah) sunucu defterine de yazılır; tekrar gelen istekte en çok 2 dk içinde (yarıda kalmış yazımı tamamlamak için) */
      let lsq = 0; if (!eski || now - eski.t < 120e3) { const c = await this.credit(pk, dp.g, dp.it, { cc: 'gb:' + rq }); lsq = c.sq || 0; }
      return R({ ok: 1, rw: r.rw, p: r.p, g: r.W.g, lsq, dup: eski ? 1 : 0 });
    }
    if (m.t === 'gf') {
      const id = String(m.id || ''); if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return R({ ok: 0, e: 'id' });
      const pl = await verifyPl(m.tok); if (!pl || (await pkOf(pl.sub)) !== pk) return R({ ok: 0, e: 'auth' });
      let f; try { const r = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/gifts/' + encodeURIComponent(id), { headers: { authorization: 'Bearer ' + m.tok } });
        if (r.status !== 200) return R({ ok: 0, e: 'yok' }); f = (await r.json()).fields || {}; } catch (e) { return R({ ok: 0, e: 'gecici' }); }
      const sv = x => x ? x.stringValue ?? x.integerValue ?? x.doubleValue ?? x.booleanValue : undefined;
      const owner = String(sv(f.uid) || ''), all = owner === '*', it = (f.items && f.items.mapValue && f.items.mapValue.fields) || {};
      if (!all && owner !== pl.sub) return R({ ok: 0, e: 'baska' });
      if (!all && sv(f.claimed) === true) return R({ ok: 0, e: 'alindi' });
      const r = await this.wl(pk, { a: 'gift', id, n: int(sv(it.gem), 0, 1e6), all: all ? 1 : 0, t: int(sv(f.t), 0, 1e15) });
      if (r.ok && r.d) await this.alog({ op: '💎 hediye', pk, n: a.nick, d: id + ' +' + r.d });
      this.snd(ws, ozet(r.W, g)); return R({ ok: r.ok, e: r.e, id, d: r.d || 0, eski: r.eski || 0, g: r.W ? r.W.g : 0 });
    }
  }
  async susp(pk) { if (!pk) return null; const v = await this.g('sus:' + pk, null); return v && !v.ok ? v : null; }
  /* unvan seçimi: oyuncu yalnız kazandığı/verilen unvanı taşır, Kurucu yalnız kurucu hesabında; değişiklik dünyadaki herkese gider */
  async unvanSec(ws, a, m, now) {
    if (now - (a.tit || 0) < 800) return; this.setA(ws, x => { x.tit = now; });
    const ti = String(m.ti || '').slice(0, 40), p = ti.startsWith('g:') ? await this.prof(a.pk) : null;
    let u = unvanCoz(ti, { adm: a.adm, ut: p && p.ut });
    if (u && u.i.startsWith('a:') && !(await this.unvanIzin(a.pk, u.i))) { u = null; if (ti) this.snd(ws, { t: 'sys', m: 'Bu unvan için sunucu kaydındaki seviyen ya da çevrimiçi oyun süren henüz yetmiyor.' }); }
    else if (ti && !u) this.snd(ws, { t: 'sys', m: 'Bu unvanı taşıyamazsın.' });
    const un = unvanPub(u);
    this.setA(ws, x => { x.un = un; x.ti = u ? u.i : ''; });
    this.snd(ws, { t: 'ti', id: a.id, un, ti: u ? u.i : '' }); this.bc({ t: 'ti', id: a.id, un }, ws);
  }
  /* takma ad değişikliği: her hesaba bir kez (kurucu sınırsız). Ad zorla "Oyuncu xxxx" yapıldıysa düzeltmek hak harcamaz. */
  async adDegis(ws, a, m, now) {
    const R = (ok, e) => this.snd(ws, { t: 'nkc', ok: 0, e: e || '', n: a.nick });
    if (now - (a.nkt || 0) < 3000) return R(0, 'Çok hızlı, biraz bekle.'); this.setA(ws, x => { x.nkt = now; });
    const n = clean(m.n, 16), p = await this.prof(a.pk), zorla = /^Oyuncu( [0-9a-f]{4})?$/.test(a.nick), hak = adHakki(p, a.adm);
    if (!adGecerli(n)) return R(0, 'Takma ad 3-16 harf/rakam olmalı (boşluk yok).');
    if (n === a.nick) return R(0, 'Bu zaten senin adın.');
    if (!zorla && hak < 1) return R(0, 'Takma ad değiştirme hakkını kullandın.');
    if (bad(n) || (!a.adm && reserved(n))) return R(0, 'Bu ad ayrılmış ya da uygun değil.');
    /* jeton bu bağlantının hesabına ait olmalı ve istemcinin önce aldığı Firestore ad kilidi bu hesapta olmalı
       (başka hesabın jetonuyla ya da kilidi başkasındaki adla değişiklik yapılamaz) */
    const tu = m.tok ? await verify(m.tok) : null;
    if (!tu || (await pkOf(tu)) !== a.pk) return R(0, 'Oturum doğrulanamadı, sayfayı yenileyip tekrar dene.');
    const sahip = await nickOwner(m.tok, n);
    if (sahip === null) return R(0, 'Ad kaydına şu an ulaşılamıyor, biraz sonra tekrar dene.');
    if (sahip !== tu) return R(0, 'Bu takma ad başka bir hesaba ait.');
    const key = n.toLocaleLowerCase('tr');
    const eski = a.nick; p.n = n; p.nk = n; if (!zorla && !a.adm) p.nc = (p.nc | 0) + 1; await this.saveP(a.pk, p);
    await this.s('nk:' + key, a.pk); if (eski && eski.toLocaleLowerCase('tr') !== key && (await this.g('nk:' + eski.toLocaleLowerCase('tr'), null)) === a.pk) await this.del('nk:' + eski.toLocaleLowerCase('tr'));
    if (a.cg) { const C = await this.g('c:' + a.cg, null); if (C && C.mem[a.pk]) { C.mem[a.pk].n = n; await this.s('c:' + a.cg, C); } }
    this.setA(ws, x => { x.nick = n; }); await this.alog({ op: 'takma ad değişti', pk: a.pk, n, d: eski + ' → ' + n });
    this.snd(ws, { t: 'nkc', ok: 1, n, eski, nh: adHakki(p, a.adm) }); this.bc({ t: 'nkn', id: a.id, n }, ws);
  }
  async admAck(ws, a, m) {
    const id = clean(m.id, 12); if (!id) return;
    const q = await this.g('adm:' + a.pk, []), r = q.filter(x => x.id !== id);
    const it = q.find(x => x.id === id); if (it && it.g > 0) this.setA(ws, x => { x.inc = (x.inc || 0) + it.g; });
    /* yönetici/davet kuyruğu teslim edilince sunucu defterine de işlenir (istemci zaten uyguladı; sıra numarası artmaz) */
    if (it && (it.k === 'give' || it.k === 'take')) { const sg = it.k === 'take' ? -1 : 1, gi = {}; for (const k of Object.keys(it.it || {})) if (validItem(k)) gi[k] = sg * it.it[k]; await this.credit(a.pk, sg * (it.g || 0), gi, { cc: 'adm:' + it.id, nosq: 1 }); }
    else if (it && it.k === 'lv') await this.credit(a.pk, 0, {}, { lv: it.v, cc: 'adm:' + it.id, nosq: 1 });
    if (r.length !== q.length) { if (r.length) await this.s('adm:' + a.pk, r); else await this.del('adm:' + a.pk); await this.alog({ op: 'teslim', pk: a.pk, n: a.nick, d: id }); }
  }
  async alog(e) { const L = await this.g('alog', []); L.push({ t: Date.now(), ...e }); await this.s('alog', L.slice(-200)); }
  async resolvePk(q) {
    q = clean(q, 20); if (!q) return null; if (/^p[0-9a-f]{14}$/.test(q)) return q;
    return await this.g('nk:' + q.toLocaleLowerCase('tr'), null);
  }
  /* yönetici ikinci adımı: yalnızca dunya-1'de, hesap başına 15 dakikada 5 yanlış denemeden sonra kilit; aynı kod iki kez kullanılamaz */
  async a2f(b) {
    const st = this.state.storage, now = Date.now(), u = String(b.u || '').slice(0, 128), fk = 'a2f:f:' + u, ck = 'a2f:c:' + u;
    const F = ((await st.get(fk)) || []).filter(t => now - t < A2F_WIN);
    if (F.length >= A2F_MAX) return this.js({ err: 'Çok fazla yanlış kod. ' + Math.ceil((A2F_WIN - (now - F[0])) / 60e3) + ' dakika sonra tekrar dene.' });
    const c = await totpCheck(this.env.ADMIN_TOTP, String(b.c || ''), now), last = (await st.get(ck)) || 0;
    if (c < 0 || c <= last) { F.push(now); await st.put(fk, F); await this.alog({ by: 'yönetici ' + u.slice(0, 6), op: '⚠ yanlış doğrulama kodu', d: F.length + '/' + A2F_MAX }); return this.js({ err: c >= 0 ? 'Bu kod az önce kullanıldı, bir sonrakini bekle.' : 'Kod yanlış.' }); }
    await st.put(ck, c); await st.delete(fk); await this.alog({ by: 'yönetici ' + u.slice(0, 6), op: 'yönetici girişi' });
    return this.js({ ok: 1 });
  }
  async admop(b) {
    const now = Date.now(), by = clean(b.by, 40), op = b.op;
    if (op === 'bans') return this.js({ bans: await this.g('bidx', {}) });
    if (op === 'bugs') return this.js({ bugs: (await this.g('bugs', [])).slice(-150).reverse(), rp: (await this.g('rp', [])).slice(-80).reverse() });
    if (op === 'bugclr') { await this.s('bugs', []); await this.alog({ by, op: 'hata raporları temizlendi' }); return this.js({ ok: 1 }); }
    if (op === 'sus') return this.js({ sus: await this.g('susx', {}) });
    if (op === 'gmx') return this.js({ gmx: await this.g('gmhx', {}) });
    if (op === 'log') return this.js({ log: (await this.g('alog', [])).slice(-100).reverse() });
    if (op === 'ann') { const m = clean(b.m, 140); if (!m) return this.js({ err: 'Boş duyuru' }); await this.alog({ by, op: 'duyuru', d: m }); return this.js({ live: { all: true, send: { t: 'sys', m: '📢 ' + m } } }); }
    const pk = await this.resolvePk(b.q); if (!pk) return this.js({ err: 'Oyuncu bulunamadı' });
    const prof = await this.g('u:' + pk, null), nick = (prof && prof.n) || clean(b.q, 16);
    if (op === 'gmok' || op === 'gmno') { const r = await this.wl(pk, { a: 'hold', ok: op === 'gmok' ? 1 : 0 }); if (!r.ok) return this.js({ err: 'Bekleyen elmas yok' });
      const hx = await this.g('gmhx', {}); delete hx[pk]; await this.s('gmhx', hx); await this.alog({ by, op: op === 'gmok' ? '💎 bekletilen elmas onaylandı' : '💎 bekletilen elmas reddedildi', pk, n: nick, d: String(r.n) });
      return this.js({ pk, n: r.n, live: { pk, send: ozet(r.W, gun(now)) } }); }
    if (op === 'find') { const W = (await this.wl(pk, { a: 'get' })).W; return this.js({ pk, n: nick, gm: W ? { g: W.g, h: W.hold, j: (W.j || []).slice(-15).reverse(), tin: W.tin, tout: W.tout } : null, cl: prof && prof.cl || null, w: prof && prof.w || 0, l: prof && prof.l || 0, sn: await this.g('sn:' + pk, null), ban: await this.g('ban:' + pk, null), mt: await this.g('mt:' + pk, 0), sus: await this.g('sus:' + pk, null), q: await this.g('adm:' + pk, []), ut: prof && prof.ut || [], nk: prof && prof.nk || '', nc: prof && prof.nc || 0 }); }
    if (op === 'ban') { const mins = int(b.mins, 0, 525600), reason = clean(b.reason, 120), until = mins ? now + mins * 60000 : 0; await this.s('ban:' + pk, { until, reason, at: now, by });
      const ix = await this.g('bidx', {}); ix[pk] = { n: nick, until, reason, at: now }; await this.s('bidx', ix); await this.alog({ by, op: 'ban', pk, n: nick, d: (mins ? mins + ' dk' : 'kalıcı') + ' ' + reason });
      return this.js({ pk, live: { pk, kick: 1, send: { t: 'ban', m: reason, until } } }); }
    if (op === 'unsus') { await this.s('sus:' + pk, { ok: 1, t: now, by }); const sx = await this.g('susx', {}); delete sx[pk]; await this.s('susx', sx); await this.alog({ by, op: 'karantina kalktı', pk, n: nick }); return this.js({ pk }); }
    if (op === 'unban') { await this.del('ban:' + pk); const ix = await this.g('bidx', {}); delete ix[pk]; await this.s('bidx', ix); await this.alog({ by, op: 'ban kalktı', pk, n: nick }); return this.js({ pk }); }
    if (op === 'mute') { const mins = int(b.mins, 1, 43200), until = now + mins * 60000; await this.s('mt:' + pk, until); await this.alog({ by, op: 'susturma', pk, n: nick, d: mins + ' dk' }); return this.js({ pk, live: { pk, mu: until, send: { t: 'sys', m: 'Yönetici seni ' + mins + ' dakika susturdu.' } } }); }
    if (op === 'unmute') { await this.del('mt:' + pk); await this.alog({ by, op: 'susturma kalktı', pk, n: nick }); return this.js({ pk, live: { pk, mu: 0, send: { t: 'sys', m: 'Susturman kaldırıldı.' } } }); }
    if (op === 'kick') { await this.alog({ by, op: 'at', pk, n: nick }); return this.js({ pk, live: { pk, kick: 1, send: { t: 'sys', m: 'Yönetici seni sunucudan attı.' } } }); }
    if (op === 'msg') { const m = clean(b.m, 140); if (!m) return this.js({ err: 'Boş mesaj' }); await this.alog({ by, op: 'mesaj', pk, n: nick, d: m }); return this.js({ pk, live: { pk, send: { t: 'sys', m: '📩 Yönetici: ' + m } } }); }
    if (op === 'unvan' || op === 'unvansil') {
      const p = await this.prof(pk); p.ut = Array.isArray(p.ut) ? p.ut : [];
      if (op === 'unvan') {
        const t = unvanMetni(b.t), r = int(b.r, 1, NADIR_MAX_VERILEN); if (!t) return this.js({ err: 'Unvan 2-24 harf olmalı ("Kurucu" tek kişiye ait, verilemez)' });
        if (p.ut.some(x => x.t.toLocaleLowerCase('tr') === t.toLocaleLowerCase('tr'))) return this.js({ err: 'Bu oyuncuda bu unvan zaten var' });
        if (p.ut.length >= 20) return this.js({ err: 'Bir oyuncuda en fazla 20 verilmiş unvan olabilir' });
        const g = { i: 'g:' + rid(6), t, r, at: now }; p.ut.push(g); await this.saveP(pk, p); await this.alog({ by, op: 'unvan verildi', pk, n: nick, d: t + ' (' + r + ')' });
        return this.js({ pk, ut: p.ut, live: { pk, ut: p.ut, send: { t: 'unv', ut: p.ut, yeni: g, giy: b.giy ? 1 : 0 } } });
      }
      const i = String(b.i || ''), x = p.ut.find(u => u.i === i); if (!x) return this.js({ err: 'Unvan bulunamadı' });
      p.ut = p.ut.filter(u => u.i !== i); await this.saveP(pk, p); await this.alog({ by, op: 'unvan geri alındı', pk, n: nick, d: x.t });
      return this.js({ pk, ut: p.ut, live: { pk, ut: p.ut, send: { t: 'unv', ut: p.ut } } });
    }
    if (op === 'give' || op === 'take' || op === 'setlv') {
      const q = { id: rid(8), k: op === 'setlv' ? 'lv' : op, at: now };
      if (op === 'setlv') q.v = int(b.v, 1, 150); else { q.g = int(b.g, 0, 1e9); q.it = {}; let n = 0; if (b.it && typeof b.it === 'object') for (const k of Object.keys(b.it)) { if (n >= 20) break; if (!/^(m|r|w|z|e):[\w:]{1,24}$/.test(k) && !/^cos\.\w+\.\w+$/.test(k) && !/^pet\.\w{1,16}$/.test(k) && k !== 'jeton' && k !== 'gem') continue; const v = int(b.it[k], 0, 1e6); if (v > 0) { q.it[k] = v; n++; } } if (!q.g && !n) return this.js({ err: 'Boş içerik' }); }
      q.msg = clean(b.msg, 100);
      if (q.it && q.it.gem) { const n = q.it.gem; delete q.it.gem; q.gm = n; q.gs = 1; await this.elmasEkle(pk, op === 'take' ? -n : n, 'yönetici (' + by + ')' + (q.msg ? ': ' + q.msg : ''), 'adm:' + q.id); }
      const L = await this.g('adm:' + pk, []); L.push(q); await this.s('adm:' + pk, L.slice(-30)); await this.alog({ by, op, pk, n: nick, d: JSON.stringify(q.v ?? { g: q.g, it: q.it }).slice(0, 200) });
      return this.js({ pk, live: { pk, send: { t: 'adm', q } } });
    }
    return this.js({ err: 'Bilinmeyen işlem' });
  }
  js(o) { return new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } }); }
  /* ---- takas ---- */
  async startTrade(w1, w2) {
    const a1 = this.A(w1), a2 = this.A(w2), tid = rid(6);
    if (a1.pk && a1.pk === a2.pk) return this.snd(w1, { t: 'tx', m: 'Kendinle takas yapamazsın.' });
    /* seviye, istemcinin o an söylediği değil sunucu defterindeki (anlık görüntü denetiminden geçmiş) seviyedir */
    if ((await this.lvOf(a1.pk)) < 5 || (await this.lvOf(a2.pk)) < 5) { for (const w of [w1, w2]) this.snd(w, { t: 'tx', m: 'Takas için iki tarafın da en az 5. seviye olması gerekir.' }); return; }
    const T = { a: { id: a1.id, n: a1.nick, g: 0, it: {}, lk: 0, ok: 0 }, b: { id: a2.id, n: a2.nick, g: 0, it: {}, lk: 0, ok: 0 } };
    this.setA(w1, x => { x.tr = tid; }); this.setA(w2, x => { x.tr = tid; }); await this.s('tr:' + tid, T); this.tpush(T);
  }
  tpush(T) { for (const s of ['a', 'b']) { const w = this.byId(T[s].id); if (w) this.snd(w, { t: 'ts', me: s, a: T.a, b: T.b }); } }
  async tradeCancel(tid, why) {
    const T = await this.g('tr:' + tid, null); if (!T) return;
    for (const s of ['a', 'b']) { const w = this.byId(T[s].id); if (w) { this.setA(w, x => { x.tr = null; }); this.snd(w, { t: 'tx', m: why || 'Takas iptal edildi.' }); } }
    await this.state.storage.delete('tr:' + tid);
  }
  /* ---- Oyuncu pazarı (ikinci el): ilanlar, satış geliri kutusu ve fiyat geçmişi tek anahtarda (mkx) ve sahibi olan dünyada atomik işlenir.
     Fiyat bandı: adil değerin %30'u – %300'ü. Satışta %5 vergi (altın gideri). İlan 72 saat sürer, dolunca eşya satıcının kutusuna döner. ---- */
  async mkApply(b) {
    const now = Date.now(), EXP = 72 * 36e5, st = this.state.storage;
    const S = (await st.get('mkx')) || { L: [], Q: {}, H: {} }; S.B = S.B || {};
    const Qf = pk => S.Q[pk] || (S.Q[pk] = { g: 0, it: [] });
    S.L = S.L.filter(l => { if (now - l.t < EXP) return true; const q = Qf(l.s); if (q.it.length < 30) q.it.push(l.k + (l.n > 1 ? '#' + l.n : '')); return false; });
    const pk = String(b.pk || ''), out = { ok: 1, a: b.a, q: b.q };
    const band = f => [Math.max(1, Math.ceil(f * .3)), Math.floor(f * 3)];
    /* Adil fiyat istemciden gelir; geçmişte en az 3 satış varsa medyanın 2 katını aşamaz (fahiş ilanla dolandırıcılığa karşı). */
    const med = k => { const h = (S.H[k] || []).slice().sort((x, y) => x - y); return h.length >= 3 ? h[h.length >> 1] : 0; };
    const fair = (k, f, n) => { const m = med(k); return m ? Math.max(1, Math.min(f, m * n * 2)) : f; };
    if (b.a === 'add') {
      const k = String(b.ik || ''), n = k[0] === 'm' ? int(b.n, 1, 9999) : 1, f = fair(k, int(b.f, 1, 5e7), n), pr = int(b.pr, 1, 2e8), [lo, hi] = band(f);
      if (!/^[mrwze]:[\w:]{1,24}$/.test(k) || !validItem(k)) out.ok = 0, out.e = 'Geçersiz eşya.';
      else if (pr < lo || pr > hi) out.ok = 0, out.e = 'Fiyat ' + lo + ' – ' + hi + ' arasında olmalı.';
      else if (S.L.filter(l => l.s === pk).length >= 8) out.ok = 0, out.e = 'En fazla 8 ilanın olabilir.';
      else if (S.L.length >= 300) out.ok = 0, out.e = 'Pazar şu an dolu, biraz sonra dene.';
      else S.L.push({ id: rid(6), s: pk, sn: clean(b.sn, 16), k, n, pr, f, t: now });
    } else if (b.a === 'buy') {
      const i = S.L.findIndex(l => l.id === String(b.id || ''));
      if (i < 0) out.ok = 0, out.e = 'İlan artık yok (satılmış ya da kaldırılmış).';
      else if (S.L[i].s === pk) out.ok = 0, out.e = 'Kendi ilanını satın alamazsın.';
      else if (int(b.pr, 0, 2e8) !== S.L[i].pr) out.ok = 0, out.e = 'İlanın fiyatı değişmiş. Listeyi yenileyip tekrar dene.';
      else if ((Qf(pk).it || []).length >= 30) out.ok = 0, out.e = 'Teslim kutun dolu, önce Oyuncu Pazarı sekmesini yenileyip topla.';
      else { const l = S.L[i]; S.L.splice(i, 1); const bq = Qf(pk); bq.it.push(l.k + (l.n > 1 ? '#' + l.n : '')); (S.B[pk] = S.B[pk] || []).push(l.id); if (S.B[pk].length > 12) S.B[pk].shift(); out.id = l.id; const q = Qf(l.s); q.g += Math.max(1, Math.floor(l.pr * .95)); q.sold = (q.sold || 0) + 1; (S.H[l.k] = S.H[l.k] || []).push(Math.max(1, Math.round(l.pr / (l.n || 1)))); if (S.H[l.k].length > 6) S.H[l.k].shift(); out.k = l.k; out.n = l.n || 1; out.pr = l.pr; }
    } else if (b.a === 'cancel') {
      const i = S.L.findIndex(l => l.id === String(b.id || '') && l.s === pk);
      if (i < 0) out.ok = 0, out.e = 'İlan bulunamadı.'; else { const l = S.L.splice(i, 1)[0], q = Qf(pk); if (q.it.length < 30) q.it.push(l.k + (l.n > 1 ? '#' + l.n : '')); }
    } else if (b.a === 'reprice') {
      const l = S.L.find(x => x.id === String(b.id || '') && x.s === pk), pr = int(b.pr, 1, 2e8);
      if (!l) out.ok = 0, out.e = 'İlan bulunamadı.'; else { const [lo, hi] = band(fair(l.k, l.f, l.n || 1)); if (pr < lo || pr > hi) out.ok = 0, out.e = 'Fiyat ' + lo + ' – ' + hi + ' arasında olmalı.'; else l.pr = pr; }
    } else if (b.a === 'collect') {
      const q = S.Q[pk]; if (q && !q.d && (q.g > 0 || q.it.length)) { q.d = { c: rid(8), g: q.g, it: q.it, n: q.sold || 0 }; q.g = 0; q.it = []; q.sold = 0; }
      if (q && q.d) out.d = q.d;
    } else if (b.a === 'verify') {
      out.id = String(b.id || ''); out.bought = (S.B[pk] || []).indexOf(out.id) >= 0;
    } else if (b.a === 'ack') {
      const q = S.Q[pk]; if (q && q.d && q.d.c === String(b.c || '')) { delete q.d; if (!q.g && !q.it.length) delete S.Q[pk]; }
    }
    await st.put('mkx', S);
    out.L = S.L.map(l => ({ id: l.id, s: l.s, sn: l.sn, k: l.k, n: l.n || 1, pr: l.pr, f: l.f, t: l.t })); out.H = S.H;
    return out;
  }
  async mkt(ws, a, m, now) {
    if (!a.pk) return;
    if (now - (a.mkt || 0) < 350) return this.snd(ws, { t: 'mkr', ok: 0, a: m.t, q: int(m.q, 0, 1e9), e: 'Çok hızlı, bir saniye bekle.' }); this.setA(ws, x => { x.mkt = now; });
    const map = { mkq: 'q', mkl: 'add', mkb: 'buy', mkc: 'cancel', mkp: 'reprice', mkk: 'collect', mka: 'ack', mkv: 'verify' };
    const b = { a: map[m.t], pk: a.pk, sn: a.nick, ik: m.k, n: m.n, f: m.f, pr: m.pr, id: m.id, c: m.c, q: int(m.q, 0, 1e9), op: 'mk', k: 'mkx' };
    if (b.a === 'add' && bad(clean(a.nick, 16))) b.sn = 'Oyuncu';
    if ((b.a === 'add' || b.a === 'buy') && await this.susp(a.pk)) return this.snd(ws, { t: 'mkr', ok: 0, a: b.a, q: b.q, e: '🛡 Hesabın güvenlik incelemesinde: pazar geçici olarak kapalı. Hata olduğunu düşünüyorsan yöneticiye yaz.' });
    /* İlan verilen eşya ve satın alma bedeli önce sunucu defterinden emanete alınır; pazar işlemi tutmazsa iade edilir.
       (İstemci de aynı anda kendi tarafında düşüyor; bu yüzden eşitleme isteği (snq) hata yanıtından SONRA gönderilir.) */
    const fail = (e, lsq) => this.snd(ws, { t: 'mkr', ok: 0, a: b.a, q: b.q, e, lsq });
    let esc = null, tk = null;
    if (b.a === 'add') {
      const k = String(m.k || ''), n = k[0] === 'm' ? int(m.n, 1, 9999) : 1;
      if (!validItem(k)) return fail('Geçersiz eşya.');
      b.n = n; b.f = Math.max(1, valOf(k) * n); /* adil değer sunucudaki tablodan (server/degerler.js), istemcinin söylediğinden değil */
      esc = { g: 0, it: { [k]: n } };
    } else if (b.a === 'buy') {
      const pr = int(m.pr, 0, 2e8); if (!pr) return fail('Oyunun eski bir sürümü açık: sayfayı yenileyip tekrar dene.');
      esc = { g: pr, it: {} };
    }
    if (esc) {
      tk = await this.own(ws, a, esc.g, esc.it, { take: true, quiet: true, late: true });
      if (!tk) { fail(esc.g ? 'Sunucudaki kayda göre bu kadar altının yok ya da envanterin henüz eşitlenmedi. Birkaç saniye sonra tekrar dene.' : 'Sunucudaki kayda göre bu eşya sende yok ya da envanterin henüz eşitlenmedi. Birkaç saniye sonra tekrar dene.'); this.snd(ws, { t: 'snq' }); return; }
    }
    let r; try { const w = shardOf('mkx'); r = w === this.me() ? await this.mkApply(b) : await (await this.kv(w, b)).json(); } catch (e) { if (esc) await this.credit(a.pk, esc.g, esc.it, { nosq: 1 }); return fail('Pazara şu an ulaşılamıyor.', tk && tk.sq); }
    if (esc) { if (!r.ok) await this.credit(a.pk, esc.g, esc.it, { nosq: 1 }); r.lsq = tk.sq; }
    if (b.a === 'collect' && r.d) {
      const it = {}; for (const e of r.d.it || []) { const [k, n] = String(e).split('#'); if (validItem(k)) it[k] = (it[k] || 0) + Math.max(1, Math.min(9999, +n || 1)); }
      const cr = await this.credit(a.pk, r.d.g || 0, it, { cc: 'mk:' + r.d.c }); r.lsq = cr.sq;
      if (r.d.g > 0) this.setA(ws, x => { x.inc = (x.inc || 0) + r.d.g; });
    }
    r.t = 'mkr'; r.me = a.pk; this.snd(ws, r);
  }

  /* ---- Kasaba evleri: 12 arsanın sahipleri, ev içi dekor, davetliler ve yatak tek anahtarda (evx), sahibi olan dünyada atomik işlenir. ---- */
  async evApply(b) {
    const now = Date.now(), st = this.state.storage, S = (await st.get('evx')) || { P: {} };
    const pk = String(b.pk || ''), id = /^p([1-9]|1[0-2])$/.test(String(b.id || '')) ? String(b.id) : '', out = { ok: 1, a: b.a, id };
    for (const k in S.P) { const g = S.P[k].g || {}; for (const u in g) if (now - g[u].t > 75e3) delete g[u]; if (S.P[k].os && now - S.P[k].os > 75e3) S.P[k].os = 0; if (S.P[k].oi && now - S.P[k].oi > 75e3) S.P[k].oi = 0; }
    const mine = () => Object.keys(S.P).find(k => S.P[k].u === pk);
    const decor = d => (Array.isArray(d) ? d : []).slice(0, 30).filter(o => o && /^[a-z0-9]{1,10}$/.test(String(o.i)) ).map(o => ({ i: String(o.i), x: int(o.x, 0, 100), y: int(o.y, 0, 100) }));
    const ap = x => { try { const t = typeof x === 'string' ? x : JSON.stringify(x || {}); return t.length < 700 ? t : '{}'; } catch (e) { return '{}'; } };
    if (b.a === 'claim') {
      if (!id) out.ok = 0, out.e = 'Geçersiz arsa.';
      else if (S.P[id] && S.P[id].u !== pk) out.ok = 0, out.e = 'Bu arsa az önce başkasına satıldı.';
      else { const o = mine(), keep = o && o !== id ? S.P[o] : S.P[id]; if (o && o !== id) delete S.P[o]; S.P[id] = { u: pk, n: clean(b.sn, 16), lv: int(b.lv, 1, 5), t: S.P[id] ? S.P[id].t : now, ap: ap(b.ap), d: keep ? keep.d || [] : [], iv: keep ? keep.iv || [] : [], g: {}, os: 0 }; }
    } else if (b.a === 'release') {
      const o = mine(); if (o) delete S.P[o];
    } else if (b.a === 'sync') {
      const o = mine(); if (!o) out.ok = 0, out.e = 'Evin yok.'; else { const p = S.P[o]; p.n = clean(b.sn, 16) || p.n; p.lv = int(b.lv, 1, 5); p.ap = ap(b.ap); if (b.d) p.d = decor(b.d); if (b.sl !== undefined) p.os = b.sl ? now : 0; if (b.in !== undefined) p.oi = b.in ? now : 0; if (b.x !== undefined) { p.ox = int(b.x, 0, 600); p.oy = int(b.y, 0, 420); } if (b.hb) { if (p.os) p.os = now; if (p.oi) p.oi = now; } }
    } else if (b.a === 'invite' || b.a === 'uninvite') {
      const o = mine(), t = String(b.ipk || '');
      if (!o) out.ok = 0, out.e = 'Evin yok.'; else if (!/^p[0-9a-f]{14}$/.test(t) || t === pk) out.ok = 0, out.e = 'Oyuncu bulunamadı.'; else { const p = S.P[o]; p.iv = p.iv || []; if (b.a === 'invite') { if (!p.iv.includes(t)) { if (p.iv.length >= 12) p.iv.shift(); p.iv.push(t); } out.inv = t; } else { p.iv = p.iv.filter(x => x !== t); if (p.g) delete p.g[t]; } }
    } else if (b.a === 'join') {
      const p = S.P[id]; if (!p) out.ok = 0, out.e = 'Bu arsada ev yok.';
      else if (p.u !== pk && !(p.iv || []).includes(pk)) out.ok = 0, out.e = 'Bu eve davetli değilsin.';
      else if (p.u !== pk) { p.g = p.g || {}; if (!p.g[pk] && Object.keys(p.g).length >= 3) out.ok = 0, out.e = 'Evde yer yok (en fazla 3 misafir).'; else p.g[pk] = { n: clean(b.sn, 16), ap: ap(b.ap), t: now, s: p.g[pk] ? p.g[pk].s : 0, x: int(b.x, 0, 600), y: int(b.y, 0, 420) }; }
    } else if (b.a === 'leave') {
      const p = S.P[id]; if (p && p.g) delete p.g[pk];
    } else if (b.a === 'sleep') {
      const p = S.P[id], on = b.on ? 1 : 0;
      if (!p) out.ok = 0, out.e = 'Ev yok.';
      else { const cnt = (p.os ? 1 : 0) + Object.keys(p.g || {}).filter(u => p.g[u].s && u !== pk).length;
        if (on && cnt >= 2) out.ok = 0, out.e = 'Yatak dolu (iki kişilik).';
        else if (p.u === pk) p.os = on ? now : 0; else if (p.g && p.g[pk]) { p.g[pk].s = on; p.g[pk].t = now; } else out.ok = 0, out.e = 'Evde değilsin.'; }
    }
    await st.put('evx', S);
    const pub = {}; for (const k in S.P) { const p = S.P[k]; pub[k] = { u: p.u, n: p.n, lv: p.lv, d: p.d, ap: p.ap, os: p.os ? 1 : 0, oi: p.oi ? 1 : 0, ox: p.ox || 0, oy: p.oy || 0, g: Object.keys(p.g || {}).map(u => ({ u, n: p.g[u].n, ap: p.g[u].ap, s: p.g[u].s ? 1 : 0, x: p.g[u].x || 0, y: p.g[u].y || 0 })), iv: (p.iv || []).includes(pk) ? 1 : 0 }; }
    out.P = pub; return out;
  }
  /* ev içi hızlı kanal: konum + uyku durumu, aynı dünyada aynı evde olanlara (en çok ~9/sn). Kalıcı kayıt yok; yetki kontrolü evx'te
     (istemci yalnızca evin sahibini ve kayıtlı misafirleri çizer). */
  evm(ws, a, m, now) {
    if (!a.pk || !a.id || (now - (a.emt || 0) < 80 && !m.o)) return; const id = /^p([1-9]|1[0-2])$/.test(String(m.id || '')) ? String(m.id) : ''; if (!id || a.evOk !== id) return; /* onaysız dinleme/gönderme yok */
    a.emt = now; a.evr = id; ws.serializeAttachment(a);
    const o = JSON.stringify({ t: 'evm', id, pk: a.pk, x: num(m.x, 0, 600), y: num(m.y, 0, 420), fl: m.fl < 0 ? -1 : 1, mv: m.mv ? 1 : 0, s: m.s ? 1 : 0, o: m.o ? 1 : undefined });
    for (const w of this.all()) { if (w === ws) continue; const b = this.A(w); if (b.evr === id && now - (b.emt || 0) < 10e3) try { w.send(o); } catch (e) {} }
  }
  async evt(ws, a, m, now) {
    if (!a.pk) return;
    if (now - (a.evt || 0) < 300) return m.t === 'evq' ? undefined : this.snd(ws, { t: 'evr', ok: 0, a: ({ evs: 'sleep', evj: 'join', evl: 'leave', evy: 'sync' })[m.t] || m.t, e: 'Çok hızlı, tekrar dene.' }); this.setA(ws, x => { x.evt = now; });
    const map = { evq: 'q', evc: 'claim', evr: 'release', evy: 'sync', evi: 'invite', evu: 'uninvite', evj: 'join', evl: 'leave', evs: 'sleep' };
    const b = { a: map[m.t], pk: a.pk, sn: bad(clean(a.nick, 16)) ? 'Oyuncu' : clean(a.nick, 16), id: m.id, lv: m.lv, ap: pakTemizleHam(m.ap, a.adm), d: m.d, sl: m.sl, hb: m.hb, in: m.in, x: m.x, y: m.y, on: m.on, op: 'ev', k: 'evx' };
    if (b.a === 'invite' || b.a === 'uninvite') { b.ipk = String(m.pk || ''); if (m.n) { const t = await this.g('nk:' + clean(m.n, 16).toLocaleLowerCase('tr'), null); if (t) b.ipk = t; } }
    let r; try { const w = shardOf('evx'); r = w === this.me() ? await this.evApply(b) : await (await this.kv(w, b)).json(); } catch (e) { return this.snd(ws, { t: 'evr', ok: 0, a: b.a, e: 'Emlak kaydına şu an ulaşılamıyor.' }); }
    r.t = 'evr'; r.me = a.pk; this.snd(ws, r);
    /* hızlı oda kanalına (evm) yalnızca o eve girmesi onaylanan katılır */ if (r.ok && ((b.a === 'join' && r.id) || (b.a === 'sync' && b.in))) { const evId = b.a === 'join' ? r.id : Object.keys(r.P || {}).find(k => r.P[k].u === a.pk); if (evId) this.setA(ws, x => { x.evOk = evId; }); } else if (b.a === 'leave' || (b.a === 'sync' && b.in === 0)) this.setA(ws, x => { x.evOk = ''; });
  }
  async tradeAct(ws, a, m) {
    if (!a.tr) return; if (m.t === 'tx') return this.tradeCancel(a.tr, 'Takas iptal edildi.');
    let T = await this.g('tr:' + a.tr, null); if (!T) return; const s = T.a.id === a.id ? 'a' : 'b';
    if (m.t === 'to') { const c = cleanOffer(m.g, m.it); T[s].g = c.g; T[s].it = c.it; T.a.lk = T.b.lk = T.a.ok = T.b.ok = 0; }
    else if (m.t === 'tl') { T[s].lk = T[s].lk ? 0 : 1; T.a.ok = T.b.ok = 0; }
    else if (m.t === 'tc') {
      if (!(T.a.lk && T.b.lk)) return;
      for (const x of ['a', 'b']) { const w = this.byId(T[x].id), pk = w && this.A(w).pk; if (pk && await this.susp(pk)) return this.tradeCancel(a.tr, '🛡 ' + T[x].n + ' hesabı güvenlik incelemesinde, takas yapılamaz.'); }
      /* onaylayan, teklif ettiğinin sunucu defterinde gerçekten kendisinde olduğunu kanıtlamalı (gerekirse yeni anlık görüntü istenir, onay bir kez otomatik yinelenir) */
      const mine = JSON.stringify([T[s].g, T[s].it]);
      if (!(await this.own(ws, a, T[s].g, T[s].it, { m }))) return;
      T = await this.g('tr:' + a.tr, null); if (!T || !(T.a.lk && T.b.lk) || JSON.stringify([T[s].g, T[s].it]) !== mine) return;
      T[s].ok = 1;
      if (T.a.ok && T.b.ok) {
        const W = { a: this.byId(T.a.id), b: this.byId(T.b.id) }, PK = { a: W.a && this.A(W.a).pk, b: W.b && this.A(W.b).pk };
        if (!PK.a || !PK.b) return this.tradeCancel(a.tr, 'Karşı taraf ayrıldı, takas iptal.');
        const day = Math.floor(Date.now() / 864e5), vol = T.a.g + T.b.g, lim = [];
        /* günlük takas hacmi 'tq:' anahtarında (eskiden 'tv:' idi ve Turnstile kaydıyla çakışıyordu) */
        for (const x of ['a', 'b']) { const k = 'tq:' + PK[x], v = await this.g(k, null), cur = v && v.d === day ? v : { d: day, n: 0, g: 0 }; cur.n++; cur.g += vol; if (cur.n > 40 || cur.g > 1000000) lim.push(T[x].n); else await this.s(k, cur); }
        if (lim.length) return this.tradeCancel(a.tr, 'Günlük takas sınırı aşıldı (' + lim.join(', ') + '). Yarın tekrar dene.');
        /* önce iki taraftan da düş (atomik, defterin sahibi dünyada), sonra karşılıklı ekle */
        const ta = await this.lg(PK.a, { a: 'take', g: T.a.g, it: T.a.it, fresh: 10 * 60e3 });
        if (!ta.ok) return this.tradeCancel(a.tr, 'Takas tamamlanamadı: ' + T.a.n + ' teklifini karşılayamıyor.');
        const tb = await this.lg(PK.b, { a: 'take', g: T.b.g, it: T.b.it, fresh: 10 * 60e3 });
        if (!tb.ok) { await this.credit(PK.a, T.a.g, T.a.it, { nosq: 1 }); return this.tradeCancel(a.tr, 'Takas tamamlanamadı: ' + T.b.n + ' teklifini karşılayamıyor.'); }
        const G = { a: await this.credit(PK.a, T.b.g, T.b.it), b: await this.credit(PK.b, T.a.g, T.a.it) };
        for (const x of ['a', 'b']) { const w = W[x], y = x === 'a' ? 'b' : 'a'; if (w) { this.setA(w, z => { z.tr = null; z.inc = (z.inc || 0) + (T[y].g || 0); }); this.snd(w, { t: 'td', give: { g: T[x].g, it: T[x].it }, get: { g: T[y].g, it: T[y].it }, fn: T[y].n, lsq: G[x].sq }); } }
        await this.state.storage.delete('tr:' + a.tr); return;
      }
    }
    await this.s('tr:' + a.tr, T); this.tpush(T);
  }
  /* ---- klan ---- */
  cstate(C) { const mem = Object.keys(C.mem).map(k => ({ k, n: C.mem[k].n, r: C.mem[k].r, c: C.mem[k].c, on: !!this.byPk(k) })); const l = lvl(C.xp); return { tag: C.tag, name: C.name, lv: l, xp: C.xp, nx: need(l), motto: C.motto, open: C.open ? 1 : 0, dep: C.dep || {}, dw: C.dw ? 1 : 0, cap: 300 + 200 * l, mem, msgs: C.msgs.slice(-30) }; }
  async clanPush(tag) { const C = await this.g('c:' + tag, null); if (!C) return; const st = { t: 'cl', c: this.cstate(C) }; for (const w of this.all()) if (this.A(w).cg === tag) this.snd(w, st); }
  async cidx(C) { const ix = await this.g('cidx', {}); if (C) ix[C.tag] = { n: C.name, xp: C.xp, m: Object.keys(C.mem).length, o: C.open ? 1 : 0 }; await this.s('cidx', ix); }
  setTag(pk, tag) { const w = this.byPk(pk); if (!w) return; const a = this.setA(w, x => { x.cg = tag || ''; }); this.bc({ t: 'ct', id: a.id, cg: tag || '' }); this.snd(w, { t: 'ct', id: a.id, cg: tag || '' }); if (!tag) this.snd(w, { t: 'cl', c: null }); }
  async clanCreate(ws, a, m, now) {
    const p = await this.prof(a.pk); if (p.cl) return this.err(ws, 'Zaten bir klandasın.');
    const tag = String(m.tag || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), name = clean(m.name, 16), motto = clean(m.motto, 40);
    if (!/^[A-Z0-9]{2,4}$/.test(tag)) return this.err(ws, 'Etiket 2–4 harf/rakam olmalı.');
    if (name.length < 3) return this.err(ws, 'Klan adı en az 3 harf olmalı.');
    if (bad(tag) || bad(name) || bad(motto)) return this.err(ws, 'Uygunsuz isim.');
    if (await this.g('c:' + tag, null)) return this.err(ws, 'Bu etiket alınmış.');
    const C = { tag, name, lead: a.pk, mem: { [a.pk]: { n: a.nick, r: 'lead', c: 0 } }, xp: 0, motto, open: 1, msgs: [], made: now };
    await this.s('c:' + tag, C); p.cl = tag; await this.saveP(a.pk, p); await this.cidx(C);
    this.setTag(a.pk, tag); this.snd(ws, { t: 'cok', cost: 5000 }); await this.clanPush(tag);
  }
  async joinClan(pk, nick, tag) {
    const p = await this.prof(pk), C = await this.g('c:' + tag, null); if (!C || p.cl || Object.keys(C.mem).length >= 30) return false;
    C.mem[pk] = { n: nick, r: 'mem', c: 0 }; C.msgs.push({ n: '📢', m: nick + ' klana katıldı.', t: Date.now() }); await this.s('c:' + tag, C); p.cl = tag; await this.saveP(pk, p); await this.cidx(C);
    this.setTag(pk, tag); await this.clanPush(tag); return true;
  }
  async clanJoin(ws, a, m, now) {
    if (a.cg) return this.err(ws, 'Zaten bir klandasın.'); const tag = String(m.tag || '').toUpperCase(), C = await this.g('c:' + tag, null); if (!C) return this.err(ws, 'Klan bulunamadı.');
    if (C.open) { return (await this.joinClan(a.pk, a.nick, tag)) ? this.err(ws, C.name + ' klanına katıldın!') : this.err(ws, 'Klan dolu.'); }
    let sent = 0;
    for (const k of Object.keys(C.mem)) { if (!['lead', 'off'].includes(C.mem[k].r)) continue; const tp = await this.prof(k); tp.in = tp.in.filter(x => !(x.k === 'cj' && x.f === a.pk) && this.fresh(x, now)); const rq = { rid: rid(8), k: 'cj', f: a.pk, fn: a.nick, t: now, d: { tag } }; tp.in.push(rq); await this.saveP(k, tp); const w = this.byPk(k); if (w) { this.snd(w, { t: 'rq', r: rq }); await this.fl(w); } sent++; }
    this.err(ws, 'Katılma isteğin klan yöneticilerine gönderildi.');
  }
  async clanManage(ws, a, m) {
    if (!a.cg) return; const C = await this.g('c:' + a.cg, null); if (!C) return; const me = C.mem[a.pk], k = String(m.u || ''), t = C.mem[k]; if (!me || !t || k === a.pk) return;
    const act = m.a;
    if (act === 'kick') { if (!(me.r === 'lead' || (me.r === 'off' && t.r === 'mem'))) return; await this.clanLeave(null, k, C, true); return; }
    if (me.r !== 'lead') return;
    if (act === 'pro' && t.r === 'mem') t.r = 'off'; else if (act === 'dem' && t.r === 'off') t.r = 'mem';
    else if (act === 'lead') { t.r = 'lead'; me.r = 'off'; C.lead = k; } else return;
    await this.s('c:' + a.cg, C); await this.clanPush(a.cg);
  }
  async clanLeave(ws, pk, C0, kicked) {
    const p = await this.prof(pk); const tag = p.cl; if (!tag) return; const C = C0 || await this.g('c:' + tag, null);
    p.cl = null; await this.saveP(pk, p); this.setTag(pk, '');
    if (!C) return; const nick = (C.mem[pk] || {}).n || ''; delete C.mem[pk];
    const left = Object.keys(C.mem);
    if (!left.length) { await this.del('c:' + tag); const ix = await this.g('cidx', {}); delete ix[tag]; await this.s('cidx', ix); return; }
    if (C.lead === pk) { const nx = left.find(k => C.mem[k].r === 'off') || left[0]; C.mem[nx].r = 'lead'; C.lead = nx; }
    C.msgs.push({ n: '📢', m: nick + (kicked ? ' klandan çıkarıldı.' : ' klandan ayrıldı.'), t: Date.now() });
    await this.s('c:' + tag, C); await this.cidx(C); await this.clanPush(tag);
  }
  async clanDonate(ws, a, m) {
    if (!a.cg) return; const g = int(m.g, 1, 100000); let C = await this.g('c:' + a.cg, null); if (!C || !C.mem[a.pk]) return;
    if (await this.susp(a.pk)) return this.err(ws, '🛡 Hesabın güvenlik incelemesinde: bağış geçici olarak kapalı.');
    /* bağış sunucu defterindeki altından düşülür: olmayan altınla klan XP'si şişirilemez */
    const tk = await this.own(ws, a, g, {}, { m, take: true }); if (!tk) return;
    C = await this.g('c:' + a.cg, null); if (!C || !C.mem[a.pk]) { await this.credit(a.pk, g, {}, { nosq: 1 }); return; }
    C.xp += g; C.mem[a.pk].c += g; C.msgs.push({ n: '📢', m: a.nick + ' kasaya ' + g + ' altın bağışladı.', t: Date.now() }); C.msgs = C.msgs.slice(-40);
    await this.s('c:' + a.cg, C); await this.cidx(C); this.snd(ws, { t: 'cdok', g, lsq: tk.sq }); await this.clanPush(a.cg);
  }
  async clanDepot(ws, a, m) {
    if (!a.cg) return; const k = String(m.k || ''); if (!/^(m:[a-z_0-9]{1,14}|r:[a-z]{2,12}|w:[a-z]{3,10}:\d{1,2})$/.test(k) || !validItem(k)) return;
    const q = (k[0] === 'w' || k[0] === 'z') ? 1 : int(m.q, 1, 999); let C = await this.g('c:' + a.cg, null); if (!C || !C.mem[a.pk]) return; C.dep = C.dep || {};
    const nm = clean(m.n, 24) || k, me = C.mem[a.pk]; let lsq;
    const room = C => { const cap = 300 + 200 * lvl(C.xp), tot = Object.values(C.dep || {}).reduce((s, v) => s + v, 0); if (tot + q > cap) return 'Klan deposu dolu (' + cap + ').'; if (Object.keys(C.dep || {}).length >= 60 && !(C.dep || {})[k]) return 'Depoda çok fazla tür var.'; return ''; };
    if (m.t === 'cdp') {
      const full = room(C); if (full) return this.err(ws, full);
      if (await this.susp(a.pk)) return this.err(ws, '🛡 Hesabın güvenlik incelemesinde: depoya koyma geçici olarak kapalı.');
      /* depoya konan eşya önce sunucu defterinden düşülür: sahip olunmayan eşya depoya bırakılamaz */
      const tk = await this.own(ws, a, 0, { [k]: q }, { m, take: true }); if (!tk) return;
      C = await this.g('c:' + a.cg, null); const full2 = C && C.mem[a.pk] ? room(C) : 'Klan bulunamadı.';
      if (full2) { await this.credit(a.pk, 0, { [k]: q }, { nosq: 1 }); return this.err(ws, full2); }
      C.dep = C.dep || {}; C.dep[k] = (C.dep[k] || 0) + q; lsq = tk.sq; C.msgs.push({ n: '📦', m: a.nick + ' depoya ' + q + '× ' + nm + ' koydu.', t: Date.now() });
    }
    else { if (!(me.r === 'lead' || me.r === 'off' || C.dw)) return this.err(ws, 'Bu klanda depodan sadece lider ve subaylar alabilir.'); if ((C.dep[k] || 0) < q) return this.err(ws, 'Depoda yeterli yok.'); C.dep[k] -= q; if (!C.dep[k]) delete C.dep[k]; C.msgs.push({ n: '📦', m: a.nick + ' depodan ' + q + '× ' + nm + ' aldı.', t: Date.now() }); }
    C.msgs = C.msgs.slice(-40); await this.s('c:' + a.cg, C);
    if (m.t !== 'cdp') { const cr = await this.credit(a.pk, 0, { [k]: q }); lsq = cr.sq; }
    this.snd(ws, { t: 'cdr', a: m.t === 'cdp' ? 'p' : 'w', k, q, lsq }); await this.clanPush(a.cg);
  }
  async clanDepotToggle(ws, a, m) {
    if (!a.cg) return; const C = await this.g('c:' + a.cg, null); if (!C || !C.mem[a.pk] || C.mem[a.pk].r !== 'lead') return;
    C.dw = m.on ? 1 : 0; C.msgs.push({ n: '📦', m: 'Lider depodan alma yetkisini ' + (C.dw ? 'tüm üyelere açtı.' : 'subaylara kısıtladı.'), t: Date.now() }); C.msgs = C.msgs.slice(-40); await this.s('c:' + a.cg, C); await this.clanPush(a.cg);
  }
  async clanEdit(ws, a, m) {
    if (!a.cg) return; const C = await this.g('c:' + a.cg, null); if (!C || C.mem[a.pk].r !== 'lead') return;
    if (m.motto !== undefined) { const t = clean(m.motto, 40); if (bad(t)) return; C.motto = t; } if (m.open !== undefined) C.open = m.open ? 1 : 0;
    await this.s('c:' + a.cg, C); await this.cidx(C); await this.clanPush(a.cg);
  }
  async clanSearch(ws, m) {
    const q = clean(m.q, 16).toLowerCase(), ix = await this.g('cidx', {});
    const list = Object.keys(ix).map(t => ({ tag: t, ...ix[t], lv: lvl(ix[t].xp) })).filter(c => !q || c.tag.toLowerCase().includes(q) || c.n.toLowerCase().includes(q)).sort((x, y) => y.xp - x.xp).slice(0, 10);
    this.snd(ws, { t: 'cs', list });
  }

  /* ---- oyuncu ölçümü: her dünya kendi 'oy:<gün>' kaydını tutar ({pk: [ilk gün, aktif dakika, oturum]}), 60 gün saklanır.
     Gün = Türkiye gece yarısı. Bellekte toplanır, dakikada bir diske yazılır; yönetici özeti (/adm op:olcum) 5 dünyayı birleştirir. ---- */
  async olc(ws, a, m, now) {
    if (!a.pk) return;
    const st = !!m.s; if (st) { if (a.oms) return; } else if (now - (a.omt || 0) < 50e3) return;
    this.setA(ws, x => { if (st) x.oms = 1; else x.omt = now; });
    const day = Math.floor((now + 3 * 36e5) / 864e5), f0 = Math.floor(+m.fd) || 0, fd = f0 >= day - 3650 && f0 <= day ? f0 : 0;
    if (!this.omb || this.omb.day !== day) { await this.omFlush(); this.omb = { day, p: {}, t: now }; }
    const P = this.omb.p, e = P[a.pk] || (P[a.pk] = [fd, 0, 0]); if (fd && (!e[0] || fd < e[0])) e[0] = fd; if (st) e[2]++; else e[1]++;
    if (now - this.omb.t > 60e3) await this.omFlush();
  }
  async omFlush() {
    const B = this.omb; if (!B) return; this.omb = { day: B.day, p: {}, t: Date.now() };
    const ks = Object.keys(B.p); if (!ks.length) return;
    const k = 'oy:' + B.day, S = (await this.state.storage.get(k)) || {}; let n = Object.keys(S).length;
    for (const pk of ks) { const v = B.p[pk], o = S[pk]; if (!o) { if (n >= 20000) continue; n++; S[pk] = v; } else { if (v[0] && (!o[0] || v[0] < o[0])) o[0] = v[0]; o[1] += v[1]; o[2] += v[2]; } }
    await this.state.storage.put(k, S);
    try { await this.state.storage.delete('oy:' + (B.day - 61)); } catch (e) {}
  }
  /* ---- kopmalar ---- */
  async webSocketClose(ws) {
    const a = this.A(ws); if (!a.id) return;
    try { await this.omFlush(); } catch (e) {}
    try { ws.serializeAttachment({}); } catch (e) {}
    this.bc({ t: 'leave', id: a.id }, ws);
    try {
      if (a.du) { const ow = this.byId(a.du.o); if (ow) await this.endDuel(ow, null); }
      if (a.tr) await this.tradeCancel(a.tr, 'Karşı taraf ayrıldı, takas iptal.');
      if (a.pi) { this.setA(ws, x => { x.pi = a.pi; }); await this.partyLeave(ws); try { ws.serializeAttachment({}); } catch (e) {} }
      await this.notifyFriends(a.pk);
      if (a.cg) await this.clanPush(a.cg);
    } catch (e) {}
  }
  webSocketError(ws) { return this.webSocketClose(ws); }
}
/* ---- Masa oyunu odaları (Tavla, Okey, Pişti, Satranç): halka açık MQTT aracıları yerine kendi aktarıcımız.
   Her oda (oyun + oda kodu) ayrı bir Durable Object. Kimse oda listesini göremez; oda kodunu bilen girer.
   Kimlik sunucuda tutulur: oda sahibi (h) yalnızca bir bağlantıdır ve oda sahibi anahtarıyla (hk) yeniden bağlanabilir;
   misafir mesajları sunucunun bildiği misafir kimliğiyle oda sahibine iletilir, kimse başkası adına "hi", hamle ya da "hostbye" gönderemez.
   Bağlantı kopunca 25 sn beklenir (telefon ağı değişimi), dönülmezse karşı tarafa ayrıldı bildirilir. ---- */
const ODA_GRACE = 25e3, ODA_MAX_G = 8, ODA_MSG = 16384;
const odaId = x => typeof x === 'string' && /^[A-Za-z0-9_-]{8,24}$/.test(x);
export class Oda {
  constructor(state, env) { this.state = state; this.env = env; }
  A(ws) { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } }
  sock(tag) { return this.state.getWebSockets(tag).filter(w => !this.A(w).gone); }
  snd(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) {} }
  drop(ws, why) { try { ws.serializeAttachment({ ...this.A(ws), gone: 1 }); ws.close(1000, why || 'bye'); } catch (e) {} }
  async fetch(req) {
    const u = new URL(req.url), r = u.searchParams.get('r'), id = u.searchParams.get('k'), st = this.state.storage, now = Date.now();
    if (req.headers.get('upgrade') !== 'websocket' || !odaId(id) || (r !== 'h' && r !== 'g')) return new Response('bad', { status: 400 });
    const [c, s] = Object.values(new WebSocketPair());
    const hk = await st.get('hk');
    if (r === 'h') {
      if (hk && hk !== id && (this.sock('h').length || (await st.get('hd')))) { this.state.acceptWebSocket(s, ['x']); this.snd(s, { t: 'busy' }); this.drop(s, 'busy'); return new Response(null, { status: 101, webSocket: c }); }
      for (const w of this.sock('h')) this.drop(w, 'yeni');
      await st.put('hk', id); await st.delete('hd');
      this.state.acceptWebSocket(s, ['h']); s.serializeAttachment({ r: 'h' }); this.snd(s, { t: 'up' });
      if (hk !== id) { for (const w of this.sock('g')) { this.snd(w, { t: 'hostbye' }); this.drop(w, 'host'); } await st.delete('gd'); }
      else for (const w of this.sock('g')) this.snd(s, { t: 'hi', f: this.A(w).id }); /* geri dönen oda sahibi, yokken gelen misafirleri de öğrensin */
      return new Response(null, { status: 101, webSocket: c });
    }
    const hd = await st.get('hd');
    if (!hk || (!this.sock('h').length && !hd) || id === hk) { this.state.acceptWebSocket(s, ['x']); this.snd(s, { t: 'nohost' }); this.drop(s, 'nohost'); return new Response(null, { status: 101, webSocket: c }); }
    const old = this.state.getWebSockets('g:' + id).filter(w => !this.A(w).gone), gd = (await st.get('gd')) || {};
    if (!old.length && !gd[id] && this.sock('g').length >= ODA_MAX_G) { this.state.acceptWebSocket(s, ['x']); this.snd(s, { t: 'full' }); this.drop(s, 'full'); return new Response(null, { status: 101, webSocket: c }); }
    for (const w of old) this.drop(w, 'yeni');
    const back = !!gd[id] || old.length > 0; if (gd[id]) { delete gd[id]; await st.put('gd', gd); }
    this.state.acceptWebSocket(s, ['g', 'g:' + id]); s.serializeAttachment({ r: 'g', id });
    this.snd(s, { t: 'ok' });
    if (!back) for (const h of this.sock('h')) this.snd(h, { t: 'hi', f: id });
    return new Response(null, { status: 101, webSocket: c });
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > ODA_MSG) return;
    const a = this.A(ws), now = Date.now(); if (!a.r || a.gone) return;
    /* bağlantı başına saniyede en çok 25 mesaj */
    const w0 = a.w0 && now - a.w0 < 1000 ? a.w0 : now, wn = w0 === a.w0 ? (a.wn || 0) + 1 : 1; if (wn > 25) return; ws.serializeAttachment({ ...a, w0, wn });
    let m; try { m = JSON.parse(msg); } catch (e) { return; } if (!m || typeof m !== 'object') return;
    if (a.r === 'h') {
      if (m.t === 'hostbye') { await this.close(); return; }
      if (!odaId(m.to)) return;
      for (const g of this.state.getWebSockets('g:' + m.to).filter(w => !this.A(w).gone)) {
        if (m.t === 'd') this.snd(g, { t: 'd', d: m.d });
        else if (m.t === 'bye') { this.snd(g, { t: 'bye' }); this.drop(g, 'kick'); }
      }
      return;
    }
    if (m.t !== 'd' && m.t !== 'bye') return;
    for (const h of this.sock('h')) this.snd(h, m.t === 'd' ? { f: a.id, t: 'd', d: m.d } : { f: a.id, t: 'bye' });
    if (m.t === 'bye') this.drop(ws, 'bye');
  }
  async close() {
    for (const w of this.state.getWebSockets()) { if (this.A(w).r === 'g') this.snd(w, { t: 'hostbye' }); this.drop(w, 'host'); }
    await this.state.storage.deleteAll();
  }
  async webSocketClose(ws) {
    const a = this.A(ws), st = this.state.storage, now = Date.now(); if (a.gone || !a.r) return;
    try { ws.serializeAttachment({ ...a, gone: 1 }); } catch (e) {}
    if (a.r === 'h') { if (!this.sock('h').length) { await st.put('hd', now); await this.arm(now + ODA_GRACE); } return; }
    if (this.state.getWebSockets('g:' + a.id).some(w => !this.A(w).gone)) return;
    const gd = (await st.get('gd')) || {}; gd[a.id] = now; await st.put('gd', gd); await this.arm(now + ODA_GRACE);
  }
  webSocketError(ws) { return this.webSocketClose(ws); }
  async arm(t) { const st = this.state.storage, cur = await st.getAlarm(); if (!cur || cur > t || cur < Date.now()) await st.setAlarm(t); }
  async alarm() {
    const st = this.state.storage, now = Date.now(), hd = await st.get('hd');
    if (hd && now - hd >= ODA_GRACE - 50 && !this.sock('h').length) { await this.close(); return; }
    const gd = (await st.get('gd')) || {}; let next = 0;
    for (const id of Object.keys(gd)) {
      if (now - gd[id] >= ODA_GRACE - 50) { delete gd[id]; for (const h of this.sock('h')) this.snd(h, { f: id, t: 'bye' }); }
      else next = next ? Math.min(next, gd[id] + ODA_GRACE) : gd[id] + ODA_GRACE;
    }
    await st.put('gd', gd); if (hd && !this.sock('h').length) next = next ? Math.min(next, hd + ODA_GRACE) : hd + ODA_GRACE;
    if (next) await st.setAlarm(next);
  }
}
export default {
  /* saatlik cron: Google Play iadelerini tara (yalnızca dunya-1 yapar, kayıtlar ortak) */
  async scheduled(ev, env, ctx) {
    if (!(env.GP_SA && env.GP_PKG)) return;
    ctx.waitUntil(env.WORLD.get(env.WORLD.idFromName('dunya-1')).fetch('https://w/iade', { method: 'POST' }).catch(() => {}));
  },
  async fetch(req, env) {
    const u = new URL(req.url);
    const CORS = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (u.pathname === '/worlds') {
      const out = [];
      for (let i = 1; i <= WORLDS; i++) { let n = 0; try { n = +(await (await env.WORLD.get(env.WORLD.idFromName('dunya-' + i)).fetch('https://w/count')).text()) || 0; } catch (e) {} out.push({ w: i, n, max: MAXP }); }
      return new Response(JSON.stringify(out), { headers: CORS });
    }
    if (u.pathname === '/pano') { /* ana sayfa canlı panosu; 60 sn önbellek (her ziyaretçi 5 dünyayı yormasın) */
      const now = Date.now();
      if (!globalThis.__pano || now - globalThis.__pano.t > 60e3) {
        const w = []; for (let i = 1; i <= WORLDS; i++) { let n = 0; try { n = +(await (await env.WORLD.get(env.WORLD.idFromName('dunya-' + i)).fetch('https://w/count')).text()) || 0; } catch (e) {} w.push({ w: i, n, max: MAXP }); }
        let top = { duel: [], clans: [] }; try { top = await (await env.WORLD.get(env.WORLD.idFromName('dunya-1')).fetch('https://w/pano')).json(); } catch (e) {}
        globalThis.__pano = { t: now, d: { t: now, worlds: w, online: w.reduce((s, x) => s + x.n, 0), ...top } };
      }
      return new Response(JSON.stringify(globalThis.__pano.d), { headers: { ...CORS, 'cache-control': 'public, max-age=30' } });
    }
    if (u.pathname === '/ts') return new Response(JSON.stringify({ k: (env.TS_KEY && env.TS_SECRET) ? env.TS_KEY : '' }), { headers: { ...CORS, 'cache-control': 'public, max-age=300' } });
    if (u.pathname === '/mh') { /* misafir hunisi olayı: hesapsız oyuncu başladı / Sv3 / davette "Hesap aç"a bastı / hesap açtı */
      const org = req.headers.get('origin') || '', okO = /^https:\/\/(www\.)?yaxestgames\.com$/.test(org) || /^http:\/\/localhost(:\d+)?$/.test(org);
      const H = { 'access-control-allow-origin': okO ? org : 'https://yaxestgames.com', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'vary': 'origin', 'content-type': 'application/json' };
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
      if (req.method !== 'POST' || !okO) return new Response('{}', { status: 403, headers: H });
      const t = (await req.text()).slice(0, 200), ip = (req.headers.get('cf-connecting-ip') || '').slice(0, 45), gun = Math.floor((Date.now() + 3 * 36e5) / 864e5);
      globalThis.__mhIp = globalThis.__mhIp && globalThis.__mhIp.g === gun ? globalThis.__mhIp : { g: gun, m: new Map() }; const sy = (globalThis.__mhIp.m.get(ip) || 0) + 1; globalThis.__mhIp.m.set(ip, sy); if (sy > 12 || globalThis.__mhIp.m.size > 50000) return new Response('{}', { status: 429, headers: H });
      const r = await env.WORLD.get(env.WORLD.idFromName('dunya-1')).fetch('https://w/mh', { method: 'POST', body: t });
      return new Response('{}', { status: r.status, headers: H });
    }
    if (u.pathname === '/adm') {
      const org = req.headers.get('origin') || '', okO = /^https:\/\/(www\.)?yaxestgames\.com$/.test(org) || /^http:\/\/localhost(:\d+)?$/.test(org);
      const H = { 'access-control-allow-origin': okO ? org : 'https://yaxestgames.com', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'vary': 'origin', 'content-type': 'application/json' };
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
      if (req.method !== 'POST') return new Response('{"err":"POST"}', { status: 405, headers: H });
      let b; try { b = await req.json(); } catch (e) { return new Response('{"err":"json"}', { status: 400, headers: H }); }
      const pl = await verifyPl(b && b.tok); if (!isAdminPl(pl, env)) return new Response('{"err":"yetki yok"}', { status: 403, headers: H });
      const D = i => env.WORLD.get(env.WORLD.idFromName('dunya-' + i)), now = Date.now();
      /* iki adımlı doğrulama isteğe bağlı: ADMIN_TOTP yoksa şifreyle giriş yeterli */
      const a2 = b32d(env.ADMIN_TOTP).length >= 10;
      if (!a2 && b.op === 'giris') return new Response(JSON.stringify({ as: '', exp: now + ADM_SES, a2: 0 }), { headers: H });
      if (a2 && b.op === 'giris') { const r = await (await D(1).fetch('https://w/a2f', { method: 'POST', body: JSON.stringify({ u: pl.sub, c: String(b.kod || '').replace(/\s/g, '').slice(0, 6) }) })).json();
        if (!r.ok) return new Response(JSON.stringify({ err: r.err || 'Kod yanlış.', e2: 'kod' }), { status: 401, headers: H });
        return new Response(JSON.stringify(await sesMake(env, pl.sub, now)), { headers: H }); }
      if (a2 && !(await sesOk(env, b.as, pl.sub, now))) return new Response('{"err":"Doğrulama kodu gerekli.","e2":"kod"}', { status: 401, headers: H });
      const live = async l => { let n = 0; for (let i = 1; i <= WORLDS; i++) { try { n += +(await (await D(i).fetch('https://w/live', { method: 'POST', body: JSON.stringify(l) })).text()) || 0; } catch (e) {} } return n; };
      const who = async () => { const out = []; for (let i = 1; i <= WORLDS; i++) { try { out.push(...await (await D(i).fetch('https://w/who')).json()); } catch (e) {} } return out; };
      if (b.op === 'online') return new Response(JSON.stringify({ list: await who() }), { headers: H });
      if (b.op === 'olcum') { /* oyuncu ölçümü: 5 dünyanın günlük kayıtlarını birleştir; günlük aktif, yeni, dakika, oturum, D1/D7 geri dönüş */
        const M = {}; for (let i = 1; i <= WORLDS; i++) { try { const o = await (await D(i).fetch('https://w/olcum')).json(); for (const d in o) { const T = M[d] || (M[d] = {}); for (const pk in o[d]) { const v = o[d][pk], e = T[pk]; if (!e) T[pk] = v.slice(0, 3); else { if (v[0] && (!e[0] || v[0] < e[0])) e[0] = v[0]; e[1] += v[1]; e[2] += v[2]; } } } } catch (e) {} }
        const today = Math.floor((Date.now() + 3 * 36e5) / 864e5), days = Object.keys(M).map(Number).sort((x, y) => x - y), fdOf = {};
        for (const d of days) for (const pk in M[d]) { const f = M[d][pk][0]; if (f && (!fdOf[pk] || f < fdOf[pk])) fdOf[pk] = f; }
        const coh = {}; for (const pk in fdOf) (coh[fdOf[pk]] || (coh[fdOf[pk]] = [])).push(pk);
        const ret = (d, n) => { const c = coh[d] || []; if (!c.length || d + n > today) return null; const t = M[d + n] || {}; return { n: c.length, r: c.filter(k => t[k]).length }; };
        const gunler = days.map(d => { const T = M[d], ks = Object.keys(T); return { d, aktif: ks.length, yeni: (coh[d] || []).length, dk: ks.reduce((s, k) => s + T[k][1], 0), oturum: ks.reduce((s, k) => s + T[k][2], 0), d1: ret(d, 1), d7: ret(d, 7) }; });
        const w7 = new Set(); days.filter(d => d > today - 7).forEach(d => Object.keys(M[d]).forEach(k => w7.add(k)));
        return new Response(JSON.stringify({ today, gunler, haftalik: w7.size }), { headers: H }); }
      if (b.op === 'misafir') { /* misafir hunisi: son 40 gün; başlayanların kaçı Sv3'e geldi, davete tıkladı, hesap açtı (kimlik bazında, günler arası) */
        const o = await (await D(1).fetch('https://w/mh')).json(), today = Math.floor((Date.now() + 3 * 36e5) / 864e5), ilk = {}, set = { 3: new Set(), c: new Set(), k: new Set() };
        const days = Object.keys(o).map(Number).sort((x, y) => x - y);
        for (const d of days) { for (const id in o[d].b || {}) if (!ilk[id]) ilk[id] = d; for (const e of ['3', 'c', 'k']) for (const id in o[d][e] || {}) set[e].add(id); }
        const gunler = days.map(d => { const c = Object.keys(ilk).filter(id => ilk[id] === d); return { d, b: c.length, s3: c.filter(id => set[3].has(id)).length, c: c.filter(id => set.c.has(id)).length, k: c.filter(id => set.k.has(id)).length, kGun: Object.keys(o[d].k || {}).length }; });
        const say = f => gunler.filter(f).reduce((a, g) => ({ b: a.b + g.b, s3: a.s3 + g.s3, c: a.c + g.c, k: a.k + g.k }), { b: 0, s3: 0, c: 0, k: 0 });
        return new Response(JSON.stringify({ today, gunler, h7: say(g => g.d > today - 7), h30: say(g => g.d > today - 30) }), { headers: H }); }
      const r = await (await D(1).fetch('https://w/admop', { method: 'POST', body: JSON.stringify({ ...b, tok: undefined, as: undefined, by: 'yönetici ' + pl.sub.slice(0, 6) }) })).json();
      if (r.live) { r.sent = await live(r.live); delete r.live; }
      if (b.op === 'find') { const on = (await who()).filter(x => x.pk === r.pk)[0]; r.on = on || null; }
      return new Response(JSON.stringify(r), { headers: H });
    }
    if (u.pathname === '/oda') { /* masa oyunu odası: oyun adı + oda kodu bir Durable Object'e gider; yalnızca kendi sitemizden, IP başına dakikada 30 bağlantı */
      const org = req.headers.get('origin') || '', okO = /^https:\/\/(www\.)?yaxestgames\.com$/.test(org) || /^http:\/\/localhost(:\d+)?$/.test(org);
      const g = u.searchParams.get('g') || '', c = String(u.searchParams.get('c') || '').toUpperCase();
      if (!okO || !env.ODA || !/^[a-z]{2,16}$/.test(g) || !/^[A-Z0-9]{4,8}$/.test(c)) return new Response('bad', { status: 400 });
      const ip = (req.headers.get('cf-connecting-ip') || '').slice(0, 45), dk = Math.floor(Date.now() / 60e3);
      globalThis.__odaIp = globalThis.__odaIp && globalThis.__odaIp.d === dk ? globalThis.__odaIp : { d: dk, m: new Map() }; const n = (globalThis.__odaIp.m.get(ip) || 0) + 1; globalThis.__odaIp.m.set(ip, n);
      if (n > 30) return new Response('slow', { status: 429 });
      return env.ODA.get(env.ODA.idFromName(g + '/' + c)).fetch(req);
    }
    if (u.pathname === '/ws') { const w = Math.floor(+u.searchParams.get('w')) || 1; if (w < 1 || w > WORLDS) return new Response('bad world', { status: 400 }); const rq = new Request(req); rq.headers.set('x-world', String(w)); return env.WORLD.get(env.WORLD.idFromName('dunya-' + w)).fetch(rq); }
    return new Response('Yaxest Diyarı sunucusu çalışıyor.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
};
