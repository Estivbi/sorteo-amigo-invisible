import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RASTREADORES_IA, generarLlmsTxt, generarRobots, migasLd, ultimaModificacion } from '../src/lib/seo.ts';

test('robots.txt permite todo salvo las rutas privadas y apunta al sitemap', () => {
  const r = generarRobots('https://ejemplo.com/sitemap.xml');
  assert.ok(r.startsWith('User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /amigo/\nDisallow: /estadisticas'));
  assert.ok(r.includes('Sitemap: https://ejemplo.com/sitemap.xml'));
});

test('cada rastreador de IA está permitido y también respeta las rutas privadas', () => {
  const r = generarRobots('https://ejemplo.com/sitemap.xml');
  for (const n of RASTREADORES_IA) assert.ok(r.includes(`User-agent: ${n}\n`), n);
  const grupoIa = r.slice(r.indexOf('User-agent: GPTBot'));
  assert.ok(grupoIa.includes('Allow: /\nDisallow: /api/\nDisallow: /amigo/\nDisallow: /estadisticas'));
  assert.ok(!/Disallow: \/\s*$/m.test(r), 'ningún bloqueo total');
});

test('llms.txt sigue el formato: título, resumen y enlaces absolutos', () => {
  const t = generarLlmsTxt('https://ejemplo.com/', [{ titulo: 'Crear un sorteo', ruta: '/crear', descripcion: 'formulario.' }]);
  assert.ok(t.startsWith('# Amigo Invisible\n\n> '));
  assert.ok(t.includes('- [Crear un sorteo](https://ejemplo.com/crear): formulario.'));
  assert.ok(t.includes('(https://ejemplo.com/privacidad)'));
  assert.ok(t.includes('entre 3 y 40 participantes'));
});

test('las migas de pan son un BreadcrumbList con posiciones y URLs absolutas', () => {
  const ld = migasLd([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Reglas', ruta: '/reglas' }], 'https://ejemplo.com/');
  assert.equal(ld['@type'], 'BreadcrumbList');
  assert.deepEqual(ld.itemListElement, [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://ejemplo.com/' },
    { '@type': 'ListItem', position: 2, name: 'Reglas', item: 'https://ejemplo.com/reglas' },
  ]);
});

test('cada página tiene su fecha de última modificación y no son todas la misma', () => {
  const rutas = ['/', '/crear', '/ideas-regalo', '/reglas', '/guias', '/contacto', '/privacidad'];
  const fechas = rutas.map((r) => ultimaModificacion(r));
  for (const f of fechas) assert.match(f, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(new Set(fechas).size > 1);
  assert.match(ultimaModificacion('/ruta-desconocida'), /^\d{4}-\d{2}-\d{2}$/);
});
