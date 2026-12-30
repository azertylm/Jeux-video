import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Chemins relatifs : l'appli marche sous /atelier-jeu-ia/ comme sous /apps/atelier-jeu-ia/.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { hmr: process.env.DISABLE_HMR !== 'true' },
});
