/** Dominio público del sorteo. Se usa si falta SITE_URL (el de vercel.app redirige aquí con 301). */
export const URL_SITIO_POR_DEFECTO = 'https://amigoinvisible.stibios.com';

/** Stibios Labs, con el mismo @id que su entidad en www.stibios.com, para que Google enlace ambos sitios. */
export const ORGANIZACION_STIBIOS = {
  '@type': 'Organization',
  '@id': 'https://www.stibios.com/#organization',
  name: 'Stibios Labs',
  url: 'https://www.stibios.com/',
} as const;
