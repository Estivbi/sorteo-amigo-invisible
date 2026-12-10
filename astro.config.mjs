// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';
import { URL_SITIO_POR_DEFECTO } from './src/lib/sitio.ts';

// URL pública: se usa para canonical, sitemap y Open Graph.
const site = process.env.SITE_URL || URL_SITIO_POR_DEFECTO;

// https://astro.build/config
export default defineConfig({
  site,
  integrations: [icon()],
  output: 'server',
  adapter: vercel(),
  trailingSlash: 'never',
  vite: { plugins: [tailwindcss()] },
});
