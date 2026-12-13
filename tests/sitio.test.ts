import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORGANIZACION_STIBIOS, URL_SITIO_POR_DEFECTO } from '../src/lib/sitio.ts';
import { construirCorreo } from '../src/lib/email.ts';
import type { DatosSorteo, Participante } from '../src/lib/sorteo.ts';

const leer = (ruta: string) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');

test('sin SITE_URL, el sitio por defecto es el dominio público y no el de vercel.app (que redirige)', () => {
  assert.equal(URL_SITIO_POR_DEFECTO, 'https://amigoinvisible.stibios.com');
  for (const archivo of ['astro.config.mjs', 'src/lib/email.ts']) {
    assert.ok(!leer(archivo).includes('sorteo-amigo-invisible.vercel.app'), `${archivo} no debe usar el dominio de vercel.app`);
  }
});

test('el correo enlaza al dominio público cuando no hay SITE_URL', () => {
  const anterior = process.env.SITE_URL;
  delete process.env.SITE_URL;
  try {
    const ana: Participante = { id: '0', name: 'Ana', email: 'ana@ejemplo.com' };
    const beto: Participante = { id: '1', name: 'Beto', email: 'beto@ejemplo.com' };
    const juego: DatosSorteo = { gameName: 'Casa', budget: null, eventDate: null, participants: [ana, beto], exceptions: [] };
    const correo = construirCorreo({ giver: ana, receiver: beto }, juego);
    assert.ok(correo.text.includes('https://amigoinvisible.stibios.com'));
    assert.ok(!correo.html.includes('vercel.app'));
  } finally {
    if (anterior !== undefined) process.env.SITE_URL = anterior;
  }
});

test('la organización que publica es Stibios Labs, con el mismo @id que usa www.stibios.com', () => {
  assert.equal(ORGANIZACION_STIBIOS['@type'], 'Organization');
  assert.equal(ORGANIZACION_STIBIOS['@id'], 'https://www.stibios.com/#organization');
  assert.equal(ORGANIZACION_STIBIOS.name, 'Stibios Labs');
  assert.equal(ORGANIZACION_STIBIOS.url, 'https://www.stibios.com/');
});

test('la web y las guías declaran a Stibios Labs como editor', () => {
  assert.match(leer('src/layouts/Layout.astro'), /parentOrganization:\s*ORGANIZACION_STIBIOS/);
  assert.match(leer('src/layouts/Layout.astro'), /publisher:\s*ORGANIZACION_STIBIOS/);
  assert.match(leer('src/pages/guias/[slug].astro'), /publisher:\s*ORGANIZACION_STIBIOS/);
});
