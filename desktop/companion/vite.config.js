import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';

// The companion's page. It imports Study Hub's own modules from ../../src, so
// it is built with the root project's Vite and Svelte (npm run companion:build).
const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig({
  root: here,
  base: './',
  envDir: repo,
  plugins: [svelte()],
  server: { port: 5174, strictPort: true, fs: { allow: [repo] } },
  preview: { port: 5174, strictPort: true },
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022' },
});
