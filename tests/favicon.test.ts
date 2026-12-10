import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('public/favicon.ico es un icono válido con 16, 32 y 48 píxeles', () => {
  const b = readFileSync(new URL('../public/favicon.ico', import.meta.url));
  assert.equal(b.readUInt16LE(0), 0, 'reservado');
  assert.equal(b.readUInt16LE(2), 1, 'tipo icono');
  const n = b.readUInt16LE(4);
  const anchos = Array.from({ length: n }, (_, i) => b[6 + i * 16] || 256).sort((x, y) => x - y);
  assert.deepEqual(anchos, [16, 32, 48]);
  for (let i = 0; i < n; i++) {
    const tam = b.readUInt32LE(6 + i * 16 + 8);
    const pos = b.readUInt32LE(6 + i * 16 + 12);
    assert.equal(b.subarray(pos, pos + 8).toString('hex'), '89504e470d0a1a0a', 'imagen PNG');
    assert.ok(pos + tam <= b.length);
  }
});

test('el layout enlaza el favicon.ico', () => {
  const l = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.ok(l.includes('href="/favicon.ico"'));
});
