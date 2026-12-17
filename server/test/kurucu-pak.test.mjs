/* Kurucu 3B kostüm paketi yalnızca kurucu hesabında kalır. Çalıştır: node --test server/test/kurucu-pak.test.mjs */
import assert from 'node:assert/strict';
import test from 'node:test';
import { pakTemizle, pakTemizleHam } from '../kurucu.js';

const g = p => 'insan.e.0.0.1.0.0.0.0.1.0.none.none.none.none.sinif.' + p + '.0.0.0.2.2';
test('kurucu olmayan hesabın kurucu paketi sunucuda silinir', () => {
  assert.equal(pakTemizle({ cl: 'savasci', g: g('kurucu') }, 0).g, g('none'));
  assert.equal(pakTemizle({ g: g('kurucug') }, 0).g, g('none'));
  assert.equal(pakTemizle({ g: g('ninja') }, 0).g, g('ninja'));
});
test('kurucu hesabında paket olduğu gibi kalır', () => {
  assert.equal(pakTemizle({ g: g('kurucu') }, 1).g, g('kurucu'));
  assert.equal(pakTemizle(null, 0), null);
  assert.deepEqual(pakTemizle({ cl: 'okcu' }, 0), { cl: 'okcu' });
});

test('ev kaydındaki görünümde de kurucu paketi silinir', () => {
  assert.equal(JSON.parse(pakTemizleHam(JSON.stringify({ g: g('kurucu') }), 0)).g, g('none'));
  assert.equal(pakTemizleHam({ g: g('kurucu') }, 0).g, g('none'));
  assert.equal(pakTemizleHam({ g: g('kurucu') }, 1).g, g('kurucu'));
});
