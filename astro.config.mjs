import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  // 20KB of CSS, one page: inline it so first paint does not wait on a stylesheet request.
  build: { inlineStylesheets: 'always' },
  vite: { plugins: [tailwindcss()] },
});
