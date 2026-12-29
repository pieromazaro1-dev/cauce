import { defineConfig } from '@playwright/test';
const movil = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
export default defineConfig({
  testDir: 'e2e', timeout: 40000, workers: 3, fullyParallel: true, reporter: 'line',
  use: { baseURL: 'http://localhost:4181', channel: 'chrome', headless: true, locale: 'es-ES', launchOptions: { args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] } },
  projects: [
    { name: 'movil', testMatch: '*.spec.ts', use: movil },
    { name: 'rendimiento', testMatch: '*.perf.ts', dependencies: ['movil'], use: movil },
  ],
  webServer: { command: 'npx vite preview --port 4181 --strictPort', url: 'http://localhost:4181', reuseExistingServer: false },
});
