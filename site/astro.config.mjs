import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Served on GitHub Pages next to the staging bundles (index.js, styles.css),
// so nothing here may build to those names. /prototype/ comes later.
export default defineConfig({
  site: 'https://brandvm.github.io',
  base: '/wf-texada',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
