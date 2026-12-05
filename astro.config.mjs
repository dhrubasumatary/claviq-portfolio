import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  vite: { plugins: [tailwindcss()] },
});
