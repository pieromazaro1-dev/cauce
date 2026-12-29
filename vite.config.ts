import { defineConfig } from 'vite';
// Rutas relativas: los portales web sirven el juego desde subcarpetas.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 2000 } });
