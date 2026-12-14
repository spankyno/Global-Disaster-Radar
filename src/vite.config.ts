import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss()
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.')
      }
    },
    build: {
      // MapLibre worker must stay as its own ES module (same-origin)
      worker: {
        format: 'es'
      },
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              // Keep worker out of the map vendor chunk
              if (id.includes('maplibre-gl') && id.includes('worker')) {
                return undefined;
              }
              if (
                id.includes('three') ||
                id.includes('globe.gl') ||
                id.includes('three-globe') ||
                id.includes('three-render-objects')
              ) {
                return 'vendor-globe';
              }
              if (id.includes('maplibre-gl')) {
                return 'vendor-map';
              }
              if (id.includes('react-dom') || id.includes('/react/')) {
                return 'vendor-react';
              }
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'vendor-motion';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
            }
          }
        }
      },
      chunkSizeWarningLimit: 900
    },
    optimizeDeps: {
      exclude: ['maplibre-gl']
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {}
    }
  };
});
