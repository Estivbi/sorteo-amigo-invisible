/**
 * Genera public/favicon.ico (16, 32 y 48 px, imágenes PNG dentro del contenedor ICO) a partir de public/favicon.svg.
 * Uso: npm run favicon
 */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const TAMANOS = [16, 32, 48];
const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url));
const pngs = await Promise.all(TAMANOS.map((t) => sharp(svg, { density: 384 }).resize(t, t).png().toBuffer()));

const cabecera = Buffer.alloc(6);
cabecera.writeUInt16LE(1, 2);
cabecera.writeUInt16LE(TAMANOS.length, 4);
let posicion = 6 + 16 * TAMANOS.length;
const entradas = pngs.map((png, i) => {
  const e = Buffer.alloc(16);
  e[0] = TAMANOS[i];
  e[1] = TAMANOS[i];
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(png.length, 8);
  e.writeUInt32LE(posicion, 12);
  posicion += png.length;
  return e;
});
writeFileSync(new URL('../public/favicon.ico', import.meta.url), Buffer.concat([cabecera, ...entradas, ...pngs]));
console.log(`favicon.ico generado (${TAMANOS.join(', ')} px)`);
