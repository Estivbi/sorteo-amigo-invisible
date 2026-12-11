import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlaceWhatsApp, textoCompartir } from '../src/lib/compartir.ts';
import { AVISO_LISTA_AMIGO, AVISO_LISTA_PROPIA, AVISO_LISTA_PARTICIPANTES } from '../src/lib/lista-deseos.ts';

test('el texto para compartir lleva el nombre del sorteo y el enlace a crear', () => {
  const t = textoCompartir('Oficina 2026', 'https://ejemplo.com');
  assert.ok(t.includes('"Oficina 2026"'));
  assert.ok(t.includes('https://ejemplo.com'));
  assert.ok(!t.includes('undefined'));
});

test('el enlace de WhatsApp codifica el texto', () => {
  const u = enlaceWhatsApp('hola & adiós');
  assert.equal(u, 'https://wa.me/?text=hola%20%26%20adi%C3%B3s');
});

test('los avisos de la lista de deseos explican quién ve qué', () => {
  assert.match(AVISO_LISTA_AMIGO, /solo tú/i);
  assert.match(AVISO_LISTA_PROPIA, /solo.*te regala/i);
  assert.match(AVISO_LISTA_PARTICIPANTES, /solo.*te regala/i);
});
