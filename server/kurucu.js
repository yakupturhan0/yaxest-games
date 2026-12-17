/* Kurucu 3B kostüm paketi yalnızca sunucuda doğrulanmış kurucu hesabında görünür; başkası gönderirse 'none' yapılır (ap.g alan 16 = pak). */
export const pakTemizle = (ap, adm) => { if (!adm && ap && typeof ap.g === 'string') { const f = ap.g.split('.'); if (/^kurucu/.test(f[16] || '')) { f[16] = 'none'; ap.g = f.join('.'); } } return ap; };
