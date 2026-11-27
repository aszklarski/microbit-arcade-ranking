import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Ścieżki względne: ta sama paczka działa lokalnie i pod adresem
// https://aszklarski.github.io/microbit-arcade-ranking/ (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
});
