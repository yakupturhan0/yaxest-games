/* Unvanlar ve takma ad hakkı: sunucu tarafı kurallar (saf fonksiyonlar, worker.js ve testler kullanır).
   Unvan kimlikleri:  'a:<başarım>'  oyuncunun oyunda kazandığı başarım unvanı
                      'g:<kod>'      yöneticinin (kurucunun) verdiği unvan, profilde (u:<pk>.ut) saklanır
                      'kurucu'       yalnızca sunucuda doğrulanmış kurucu hesabı (isAdminPl) taşıyabilir
   Nadirlik: 1 yaygın, 2 nadir, 3 epik, 4 efsanevi, 5 mitik, 6 kurucu (yalnız kurucu unvanı). */
export const NADIR_MAX_VERILEN = 5;
export const KURUCU = Object.freeze({ i: 'kurucu', t: 'Kurucu', r: 6 });
/* başarım unvanları: istemcideki extra.js ACH listesiyle aynı metin; nadirlik başarımın zorluğuna göre */
export const BASARIM = {
  ilk: ['Çaylak', 1], avci: ['Avcı', 1], kasap: ['Canavar Kıyıcı', 3], madenci: ['Madenci', 1], mkral: ['Maden Kralı', 2],
  gezgin: ['Gezgin', 1], olu: ['Nefes Almayan', 1], gece: ['Gece Kuşu', 2], kirmizi: ['Kızıl Avcı', 2], yumurta: ['Hayvan Dostu', 2],
  zoo: ['Hayvanat Bekçisi', 3], zengin: ['Altın Dişli', 2], sayfa: ['Günlük Bekçisi', 4], foto: ['Fotoğrafçı', 1], pazar: ['Pazarlıkçı', 1],
  yagmur: ['Altın Avcısı', 2], hayalet: ['Kurucunun Dostu', 4], kidem: ['Kıdemli', 2], efsane: ['Efsane', 4],
  yolcu: ['Uzun Yolcu', 2], ayisigi: ['Ay Işığı', 2], objektif: ['Objektif Ustası', 2], bekci: ['Bekçi Avcısı', 2], dev: ['Dev Avcısı', 2],
  gozde: ['Tüccarın Gözdesi', 2], kanfirtina: ['Kan Fırtınası', 3], patron: ['Patron Avcısı', 3], kazici: ['Derin Kazıcı', 3], kasif: ['Diyar Kâşifi', 3],
  kizillord: ['Kızıl Ay Lordu', 3], kulucka: ['Kuluçka Ustası', 3], hazine: ['Hazine Lordu', 3], bekcikabus: ['Bekçi Kâbusu', 3], bela: ['Diyarın Belası', 4],
  titan: ['Titan Katili', 4], kanliay: ['Kanlı Ayın Efendisi', 4], yoldaskral: ['Yoldaşlar Kralı', 4], yaritanri: ['Diyarın Kahramanı', 4], milyoner: ['Milyoner', 4],
};
const NK = { 'ı': 'i', 'İ': 'i', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ş': 's', 'Ş': 's', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c' };
const sade = s => String(s || '').replace(/[ıİğĞüÜşŞöÖçÇ]/g, c => NK[c]).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
/* yöneticinin yazdığı unvan metni: 2-24 karakter, harf/rakam/boşluk ve birkaç işaret; "Kurucu"nun kendisi verilemez (tek sahibi var) */
export function unvanMetni(t) {
  const s = String(t || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (s.length < 2) return '';
  if (!/^[\p{L}\p{N} .'’!&\-·]+$/u.test(s)) return '';
  if (sade(s) === 'kurucu') return '';
  return s;
}
/* unvan kimliğini çözer; taşıyamayacağı unvan için null döner (kurucu dışı hesabın 'kurucu' isteği dahil) */
export function unvanCoz(ti, o) {
  o = o || {}; ti = String(ti == null ? '' : ti).slice(0, 40);
  if (!ti) return null;
  if (ti === 'kurucu') return o.adm ? { ...KURUCU } : null;
  if (ti.startsWith('a:')) { const b = BASARIM[ti.slice(2)]; return b ? { i: ti, t: b[0], r: b[1] } : null; }
  if (ti.startsWith('g:')) { const g = (Array.isArray(o.ut) ? o.ut : []).find(x => x && x.i === ti); return g ? { i: g.i, t: g.t, r: Math.max(1, Math.min(NADIR_MAX_VERILEN, g.r | 0)) } : null; }
  return null;
}
/* Başarım unvanının sunucuda doğrulanabilen kısmı. Seviye unvanları sunucu defterindeki seviyeyle kesin denetlenir;
   cihazda sayılan başarımlar (canavar, yürüyüş, fotoğraf…) sunucuda kanıtlanamaz, bu yüzden nadirliğe göre en az seviye ve
   sunucuda ölçülen çevrimiçi süre istenir. Karantinadaki hesap en çok "nadir" (2) unvan taşıyabilir.
   c: { lv: defterdeki seviye, pm: sunucuda ölçülen çevrimiçi ms, sus: karantinada mı } */
export const SEVIYE_UNVAN = { kidem: 20, efsane: 50, yaritanri: 100 };
export function basarimIzin(ti, c) {
  c = c || {}; const id = String(ti || '').slice(2), b = BASARIM[id]; if (!b) return false;
  const lv = c.lv | 0, pm = +c.pm || 0, r = b[1];
  if (SEVIYE_UNVAN[id]) return lv >= SEVIYE_UNVAN[id] && !(c.sus && r > 2);
  if (c.sus && r > 2) return false;
  if (r >= 4) return lv >= 30 && pm >= 36e5;
  if (r === 3) return lv >= 15;
  if (r === 2) return lv >= 5;
  return true;
}
/* herkese gönderilen kısa biçim (kimlik gitmez) */
export const unvanPub = u => u ? { t: u.t, r: u.r } : null;
/* takma ad: 3-16 harf/rakam/alt çizgi (istemcideki nickOk ile aynı) */
export const adGecerli = n => /^[A-Za-z0-9_ğüşöçıİĞÜŞÖÇ]{3,16}$/.test(String(n || ''));
/* bir kez değiştirme hakkı: kurucu sınırsız; ad zorla "Oyuncu xxxx" yapılmışsa (başkasının adı / ayrılmış) değiştirmek hak harcamaz */
export const AD_HAKKI = 1;
export function adHakki(p, adm) { if (adm) return 99; return Math.max(0, AD_HAKKI - ((p && p.nc) | 0)); }
