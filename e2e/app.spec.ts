import { expect, test, type Page } from '@playwright/test';
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); }); test.afterEach(() => expect(errors).toEqual([]));
async function aldea(page: Page) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(() => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.level = 10; p.runs = 4; Object.assign(p.flags, { intro: 1, world: 1, bossKills: 2, bossSeen: 1, tipDodge: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 99 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); });
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.vil')).toBeVisible(); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); }
}
test('la web no descarga nada de la app', async ({ page }) => {
  const asked: string[] = []; page.on('request', r => asked.push(r.url())); await aldea(page); await page.locator('[data-p=pause]').tap(); await expect(page.locator('a.lic').first()).toHaveAttribute('href', './LICENCIAS-TERCEROS.txt'); expect(asked.filter(u => /native-|\/web-/.test(u))).toEqual([]);
});
test('en la app, Atrás pausa y reanuda, y los documentos se abren fuera', async ({ page }) => {
  // Un Android de mentira: lo justo para que el botón Atrás llegue al juego. El de verdad lo prueba herramientas/probar-apk.mjs.
  await page.addInitScript(() => { const w = window as any; w.androidBridge = { postMessage() {} }; w.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', PluginHeaders: [{ name: 'App', methods: [{ name: 'addListener', rtype: 'callback' }, { name: 'minimizeApp', rtype: 'promise' }] }], nativeCallback: (_p: string, _m: string, o: any, cb: any) => { if (o.eventName === 'backButton') w.atras = () => cb({ canGoBack: false }); return '1'; }, nativePromise: async (_p: string, m: string) => { w.dejada = m; } }; });
  await aldea(page); const back = () => page.evaluate(() => (window as any).atras()); await expect.poll(() => page.evaluate(() => typeof (window as any).atras)).toBe('function');
  await back(); await expect(page.locator('[data-vol=music]')).toBeVisible(); await expect(page.locator('a.lic').first()).toHaveAttribute('href', /^https:\/\/pieromazaro1-dev/); await back(); await expect(page.locator('[data-vol=music]')).toHaveCount(0);
  await page.locator('.vil [data-p=hero]').tap(); await expect(page.locator('#modal > *')).toHaveCount(1); await back(); await expect(page.locator('#modal > *')).toHaveCount(0);
  await page.reload(); await page.waitForSelector('[data-e=play]'); await expect.poll(() => page.evaluate(() => typeof (window as any).atras)).toBe('function'); await back(); await expect.poll(() => page.evaluate(() => (window as any).dejada)).toBe('minimizeApp');
});
