import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
    // Local dev stand-in for the Vercel Function in api/scoreboard.ts
    proxy: {
      '/api/scoreboard': {
        target: 'https://www.sportas.lt',
        changeOrigin: true,
        rewrite: () => '/Uploads/scoreboard.js',
      },
    },
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
