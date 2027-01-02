import { abre } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); }); test.afterEach(() => expect(errors).toEqual([]));
async function aldea(page: Page) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(() => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.level = 10; p.runs = 4; Object.assign(p.flags, { intro: 1, world: 1, bossKills: 2, bossSeen: 1, tipDodge: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 99 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); });
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); }
}
test('la web no descarga nada de la app', async ({ page }) => {
  const asked: string[] = []; page.on('request', r => asked.push(r.url())); await aldea(page); await page.locator('[data-p=pause]').tap(); await expect(page.locator('a.lic').first()).toHaveAttribute('href', './LICENCIAS-TERCEROS.txt'); expect(asked.filter(u => /native-|\/web-/.test(u))).toEqual([]);
});
test('en la app, Atrás pausa y reanuda, y los documentos se abren fuera', async ({ page }) => {
  // Un Android de mentira: lo justo para que el botón Atrás llegue al juego. El de verdad lo prueba herramientas/probar-apk.mjs.
  await page.addInitScript(() => { const w = window as any; w.androidBridge = { postMessage() {} }; w.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', PluginHeaders: [{ name: 'App', methods: [{ name: 'addListener', rtype: 'callback' }, { name: 'minimizeApp', rtype: 'promise' }] }], nativeCallback: (_p: string, _m: string, o: any, cb: any) => { if (o.eventName === 'backButton') w.atras = () => cb({ canGoBack: false }); if (o.eventName === 'appStateChange') w.estado = (isActive: boolean) => cb({ isActive }); return '1'; }, nativePromise: async (_p: string, m: string) => { w.dejada = m; } }; });
  await aldea(page); const back = () => page.evaluate(() => (window as any).atras()); await expect.poll(() => page.evaluate(() => typeof (window as any).atras)).toBe('function');
  // Atrás cierra primero el menú y deja la partida como estaba.
  await page.locator('.menu').tap(); await expect(page.locator('#menu')).toBeVisible(); await back(); await expect(page.locator('#menu')).toBeHidden(); await expect(page.locator('#modal > *')).toHaveCount(0);
  // Con el nombre a medio escribir, Atrás cancela la edición y deja abierta la ficha.
  await abre(page, 'hero'); await page.click('[data-name]'); await page.locator('.naming input').fill('Otra'); await back(); await expect(page.locator('.naming')).toHaveCount(0); await expect(page.locator('.hero h2')).toHaveText('Sin nombre'); await back(); await expect(page.locator('.card')).toHaveCount(0);
  // Un toque que Android tomó por pulsación larga, en los dos órdenes en que llega, pulsa el botón una sola vez.
  const press = (order: string[]) => page.evaluate(order => { const b = document.querySelector('.mute')!; for (const t of order) b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true })); }, order), mute = () => page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.ajustes') ?? '{}').mute ?? false);
  await press(['pointerdown', 'pointerup', 'contextmenu']); expect(await mute()).toBe(true); await press(['pointerdown', 'contextmenu', 'pointerup']); expect(await mute()).toBe(false);
  await back(); await expect(page.locator('#modal [data-e=sound]')).toBeVisible(); await page.click('[data-gfx]'); await back(); await expect(page.locator('[data-lite]')).toHaveCount(0); await expect(page.locator('#modal [data-e=sound]')).toBeVisible(); await expect(page.locator('a.lic').first()).toHaveAttribute('href', /^https:\/\/pieromazaro1-dev/); await back(); await expect(page.locator('#modal [data-e=sound]')).toHaveCount(0);
  await abre(page, 'hero'); await expect(page.locator('#modal > *')).toHaveCount(1); await back(); await expect(page.locator('#modal > *')).toHaveCount(0);
  await page.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 4, zone: 'crypt' })); await expect.poll(() => page.evaluate(() => (window as any).__vh.room.type === 'combat' && !(window as any).__vh.busy)).toBe(true); await page.evaluate(() => (window as any).estado(false)); await expect(page.locator('#modal [data-e=sound]')).toBeVisible(); await expect.poll(() => page.evaluate(() => (window as any).__vhSound.nowPlaying().state)).toBe('suspended'); await page.evaluate(() => (window as any).estado(true)); await expect.poll(() => page.evaluate(() => (window as any).__vhSound.nowPlaying().state)).toBe('running');
  await page.reload(); await page.waitForSelector('[data-e=play]'); await expect.poll(() => page.evaluate(() => typeof (window as any).atras)).toBe('function'); await back(); await expect.poll(() => page.evaluate(() => (window as any).dejada)).toBe('minimizeApp');
});
test('Esc vuelve de Gráficos a la Pausa, y de la Pausa al juego (E3)', async ({ page }) => {
  await aldea(page); await page.locator('[data-p=pause]').click(); await page.click('[data-gfx]'); await expect(page.locator('[data-lite]')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('[data-lite]')).toHaveCount(0); await expect(page.locator('#modal [data-e=sound]')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#modal > *')).toHaveCount(0);
});
