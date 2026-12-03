import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-charts': ['recharts'],
          'vendor-db': ['dexie', '@supabase/supabase-js'],
          'vendor-ui': ['lucide-react', 'canvas-confetti', 'clsx', 'tailwind-merge']
        }
      }
    }
  }
});
