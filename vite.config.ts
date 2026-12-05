import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base` lets the site be served from a sub-path (GitHub Pages project sites).
// Set VITE_BASE=/repo-name/ at build time; defaults to "/" (Vercel, custom domains, user sites).
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1100, // the 3D chunks are lazy-loaded; they never block the text pages
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('@react-three')) return 'r3f';
        },
      },
    },
  },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
