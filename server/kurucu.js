/* Kurucu 3B kostüm paketi yalnızca sunucuda doğrulanmış kurucu hesabında görünür; başkası gönderirse 'none' yapılır (ap.g alan 16 = pak). */
export const pakTemizle = (ap, adm) => { if (!adm && ap && typeof ap.g === 'string') { const f = ap.g.split('.'); if (/^kurucu/.test(f[16] || '')) { f[16] = 'none'; ap.g = f.join('.'); } } return ap; };
/* ev kaydındaki görünüm: nesne ya da JSON metni gelebilir */
export const pakTemizleHam = (x, adm) => { if (adm || !x) return x; try { if (typeof x === 'string') return JSON.stringify(pakTemizle(JSON.parse(x), 0)); if (typeof x === 'object') return pakTemizle(JSON.parse(JSON.stringify(x)), 0); } catch (e) { return '{}'; } return x; };
