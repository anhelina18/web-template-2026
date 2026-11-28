import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import ejs from 'ejs';
import * as data from './src/views/data.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const API_TARGET = 'http://localhost:5174';

/**
 * Renders EJS inside .html pages before Vite processes them,
 * so partials (header, footer, card, icon) are reused across pages.
 */
function ejsHtml(locals) {
  return {
    name: 'ejs-html',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        return ejs.render(html, locals, { filename: ctx.filename });
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.ejs')) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
      return undefined;
    },
  };
}

/**
 * Demo data for GitHub Pages (no json-server there):
 * the topic-10 part of api/db.json is served / published as data/db.json.
 */
function demoData() {
  const read = () => {
    const db = JSON.parse(readFileSync(resolve(root, 'api/db.json'), 'utf8'));
    return JSON.stringify(Object.fromEntries(Object.entries(db).filter(([key]) => key.startsWith('t10_'))));
  };
  return {
    name: 'demo-data',
    configureServer(server) {
      server.middlewares.use('/data/db.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(read());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'data/db.json', source: read() });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [ejsHtml({ ...data }), demoData()],
  server: { port: 5173, proxy: { '/topic10': API_TARGET } },
  preview: { port: 4173, proxy: { '/topic10': API_TARGET } },
  css: {
    preprocessorOptions: { scss: { api: 'modern-compiler' } },
    devSourcemap: true,
  },
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        recipes: resolve(root, 'recipes.html'),
        recipe: resolve(root, 'recipe.html'),
        favorites: resolve(root, 'favorites.html'),
      },
    },
  },
});
