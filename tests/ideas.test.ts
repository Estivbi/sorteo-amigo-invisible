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
  assert.equal(idea.enlace, 'https://link.amazon/B0ih3r2FU');
});
