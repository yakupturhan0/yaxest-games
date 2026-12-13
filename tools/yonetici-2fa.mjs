/* Yönetici paneli için iki adımlı doğrulama anahtarı üretir. Yalnızca kendi bilgisayarında çalıştır; hiçbir yere istek göndermez.
   Kullanım:
     node tools/yonetici-2fa.mjs              → yeni gizli anahtar ve doğrulayıcı uygulama bağlantısı yazar
     node tools/yonetici-2fa.mjs ANAHTAR      → o anahtarın şu anki kodunu yazar (uygulamanla karşılaştırmak için)
   Anahtarı kimseyle paylaşma, depoya yazma. Sunucuya "wrangler secret put ADMIN_TOTP" ile gir. */
import { randomBytes, createHmac } from 'node:crypto';
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const enc = b => { let bits = 0, v = 0, o = ''; for (const x of b) { v = ((v << 8) | x) & 0xffff; bits += 8; while (bits >= 5) { o += A[(v >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) o += A[(v << (5 - bits)) & 31]; return o; };
const dec = s => { let bits = 0, v = 0; const o = []; for (const c of s.toUpperCase().replace(/[^A-Z2-7]/g, '')) { v = ((v << 5) | A.indexOf(c)) & 0xffff; bits += 5; if (bits >= 8) { o.push((v >>> (bits - 8)) & 255); bits -= 8; } } return Buffer.from(o); };
const kod = (key, t) => { const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(t)); const h = createHmac('sha1', key).update(m).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); };
const arg = process.argv[2];
if (arg) { console.log('Şu anki kod:', kod(dec(arg), Math.floor(Date.now() / 30e3))); }
else {
  const s = enc(randomBytes(20));
  console.log('Gizli anahtar (ADMIN_TOTP):\n  ' + s);
  console.log('\nDoğrulayıcı uygulamaya (Google Authenticator, 1Password, Aegis…) "anahtarı elle gir" ile ekle, ya da bu bağlantıyı QR koda çevirip okut:');
  console.log('  otpauth://totp/Yaxest%20Y%C3%B6netim?secret=' + s + '&issuer=Yaxest&digits=6&period=30');
}
