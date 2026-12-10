import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rangos } from '../src/data/ideas.ts';
import { enlaceProducto } from '../src/lib/afiliados.ts';

test('todas las ideas con enlace directo llevan un enlace de Amazon válido', () => {
  for (const r of rangos) for (const i of r.ideas) if (i.enlace) assert.ok(enlaceProducto(i.enlace), `${i.t}: enlace no válido`);
});

test('el organizador de llaves está en las ideas de 10 euros con su enlace', () => {
  const idea = rangos.find((r) => r.id === '10-euros')!.ideas.find((i) => /llaves/i.test(i.t));
  assert.ok(idea, 'falta la idea');
  const u = new URL(idea.enlace!);
  assert.equal(u.hostname, 'www.amazon.es');
  assert.equal(u.pathname, '/dp/B0G6KV89ST');
  assert.equal(u.searchParams.get('tag'), 'stibios21-21');
});

test('los enlaces directos a amazon.es llevan la etiqueta de afiliado', () => {
  for (const r of rangos) for (const i of r.ideas) {
    if (i.enlace && new URL(i.enlace).hostname.endsWith('amazon.es')) assert.equal(new URL(i.enlace).searchParams.get('tag'), 'stibios21-21', i.t);
  }
});

test('la batería externa con cable está en las ideas de 20 euros con su enlace de afiliado', () => {
  const idea = rangos.find((r) => r.id === '20-euros')!.ideas.find((i) => /batería/i.test(i.t));
  assert.ok(idea, 'falta la idea');
  const u = new URL(idea.enlace!);
  assert.equal(u.hostname, 'www.amazon.es');
  assert.equal(u.pathname, '/dp/B0FHBM8K18');
  assert.equal(u.searchParams.get('tag'), 'stibios21-21');
});
