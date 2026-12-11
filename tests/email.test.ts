import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AVISO_NO_RESPONDER, CABECERAS_AUTOMATICAS, construirCorreo, escaparHtml } from '../src/lib/email.ts';
import type { DatosSorteo, Participante } from '../src/lib/sorteo.ts';

const ana: Participante = { id: '0', name: 'Ana', email: 'ana@ejemplo.com' };
const beto: Participante = { id: '1', name: 'Beto <b>', email: 'beto@ejemplo.com', wishlist: 'libros & café' };
const juego: DatosSorteo = { gameName: 'Oficina "2026"', budget: 20, eventDate: '2026-12-23', participants: [ana, beto], exceptions: [] };

test('el correo avisa de que no se puede responder, en texto y en HTML', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego);
  assert.ok(c.text.includes(AVISO_NO_RESPONDER));
  assert.ok(c.html.includes(AVISO_NO_RESPONDER));
});

test('el correo no define Reply-To y las cabeceras lo marcan como automático', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego) as unknown as Record<string, unknown>;
  assert.ok(!('replyTo' in c) && !('reply_to' in c));
  assert.equal(CABECERAS_AUTOMATICAS['Auto-Submitted'], 'auto-generated');
  assert.equal(CABECERAS_AUTOMATICAS['X-Auto-Response-Suppress'], 'All');
});

test('los datos del usuario se escapan en el HTML', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego);
  assert.ok(!c.html.includes('<b>'));
  assert.ok(c.html.includes('Beto &lt;b&gt;'));
  assert.ok(c.html.includes('Oficina &quot;2026&quot;'));
  assert.equal(escaparHtml(`<a href="x">&'`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
});

test('el enlace privado solo aparece si se pasa, y lleva el botón en HTML', () => {
  const sin = construirCorreo({ giver: ana, receiver: beto }, juego);
  assert.ok(!sin.text.includes('enlace privado'));
  const con = construirCorreo({ giver: ana, receiver: beto }, juego, 'https://ejemplo.com/amigo/abc');
  assert.ok(con.text.includes('https://ejemplo.com/amigo/abc'));
  assert.ok(con.html.includes('href="https://ejemplo.com/amigo/abc"'));
});

test('incluye presupuesto, fecha y la lista del amigo invisible', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego);
  assert.ok(c.text.includes('Presupuesto: 20'));
  assert.ok(c.text.includes('23 de diciembre de 2026'));
  assert.ok(c.text.includes('libros & café'));
});

test('los botones son de tabla, con el fondo en la celda, y no se parten en móviles estrechos', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego, 'https://ejemplo.com/amigo/abc');
  assert.ok(c.html.includes('<table role="presentation"'));
  assert.ok(c.html.includes('bgcolor="#b3262e"'));
  assert.ok(c.html.includes('bgcolor="#1f5d46"'));
  assert.ok(!c.html.includes('border-radius:999px'), 'sin enlaces en línea con relleno redondeado');
  assert.ok(c.html.includes('Mi enlace privado'));
});

test('declara soporte de modo claro y oscuro', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego);
  assert.ok(c.html.includes('<meta name="color-scheme" content="light dark">'));
});

test('el correo explica a quien no lo esperaba que puede ignorarlo', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego);
  assert.ok(c.text.includes('Si no esperabas este correo'));
  assert.ok(c.html.includes('Si no esperabas este correo'));
});

test('en el correo, los enlaces de la lista de deseos salen resumidos y se remite al enlace privado', () => {
  const conEnlace: Participante = { ...beto, wishlist: 'un libro https://www.amazon.es/dp/B0123?tag=otro' };
  const c = construirCorreo({ giver: ana, receiver: conEnlace }, juego, 'https://ejemplo.com/amigo/abc');
  for (const parte of [c.text, c.html]) {
    assert.ok(parte.includes('[enlace de amazon.es]'));
    assert.ok(!parte.includes('B0123'));
    assert.ok(!parte.includes('tag=otro'));
  }
  assert.ok(c.text.includes('enlaces'), 'avisa de que los enlaces están en el enlace privado');
});

test('sin enlace privado, el correo no promete enlaces que no puede dar', () => {
  const conEnlace: Participante = { ...beto, wishlist: 'un libro https://www.amazon.es/dp/B0123' };
  const c = construirCorreo({ giver: ana, receiver: conEnlace }, juego);
  assert.ok(c.text.includes('[enlace de amazon.es]'));
  assert.ok(!c.text.includes('tu enlace privado'));
});

test('el correo incluye el pie para organizar otro amigo invisible gratis con enlace a la web', () => {
  const c = construirCorreo({ giver: ana, receiver: beto }, juego, undefined, 'https://sorteo-ejemplo.com');
  assert.ok(c.text.includes('¿Organizas otro amigo invisible?'));
  assert.ok(c.text.includes('https://sorteo-ejemplo.com/crear?utm_source=correo&utm_medium=email&utm_campaign=pie-correo'));
  assert.ok(c.html.includes('¿Organizas otro amigo invisible?'));
  assert.ok(c.html.includes('href="https://sorteo-ejemplo.com/crear?utm_source=correo&amp;utm_medium=email&amp;utm_campaign=pie-correo"'));
  assert.ok(c.html.includes('Crea el tuyo gratis en sorteo-ejemplo.com'));
});
