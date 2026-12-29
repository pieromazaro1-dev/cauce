import { defineConfig } from '@playwright/test';
const movil = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, chrome = { ...movil, channel: 'chrome', launchOptions: { args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] } };
export default defineConfig({
  testDir: 'e2e', timeout: 40000, workers: 3, fullyParallel: true, reporter: 'line',
  use: { baseURL: 'http://localhost:4181', headless: true, locale: 'es-ES' },
  projects: [
    { name: 'movil', testMatch: '*.spec.ts', use: chrome },
    // Mismo motor que Safari: lo más parecido a un iPhone que se puede probar aquí.
    { name: 'safari', testMatch: '*.webkit.ts', use: { ...movil, browserName: 'webkit' } },
    { name: 'rendimiento', testMatch: '*.perf.ts', dependencies: ['movil', 'safari'], use: chrome },
  ],
  webServer: { command: 'npx vite preview --port 4181 --strictPort', url: 'http://localhost:4181', reuseExistingServer: false },
});
