// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://torredemejanell.com',
  // Les pàgines es continuen generant com a HTML estàtic; només /api/send-email
  // s'executa al servidor (té `export const prerender = false`).
  adapter: node({ mode: 'standalone' }),
  vite: {
    plugins: [tailwindcss()]
  }
});
