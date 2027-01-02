import { ajustes, seguir } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [], outside: string[] = [];
test.beforeEach(async ({ page }, t) => { if (!t.title.startsWith('de serie')) await page.addInitScript(() => { (window as any).__anuncios = true; }); errors.length = outside.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('request', r => { if (/^https?:/.test(r.url()) && !/\/\/(localhost|127\.0\.0\.1)/.test(r.url())) outside.push(r.url()); }); });
test.afterEach(() => { expect(errors).toEqual([]); expect(outside).toEqual([]); });
const val = (p: Page, js: string) => p.evaluate(js => new Function('g', 'return ' + js)((window as any).__vh), js);
async function skip(page: Page) { for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); } }
async function partida(page: Page, more: object = {}, query = '') {
  await page.goto('/' + query); await page.waitForSelector('[data-e=play]');
  await page.evaluate(more => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.level = 10; p.runs = 4; p.deaths = 1; p.bank = 100; Object.assign(p.flags, { intro: 1, world: 1, bossKills: 2, bossSeen: 1, tipDodge: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 4 }); Object.assign(p, more); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, more);
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); await page.waitForTimeout(400); await skip(page);
}
const sala = (type = 'combat') => ({ seed: 5, depth: 1, type, hp: 100, coins: 20, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 4, zone: 'crypt' });

test('elegir, ver, cobrar y esperar diez minutos, también al recargar', async ({ page }) => {
  await partida(page); const b = page.locator('.adb'); await expect(b).toContainText(/listo|ready/); const box = (await b.boundingBox())!; expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
  await b.tap(); await expect(page.locator('.ads')).toContainText(/de prueba|test/); await expect(page.locator('.ads .pick')).toHaveCount(4); await page.locator('.ads [data-k=xp]').tap();
  await expect(page.locator('.adplay')).toContainText(/ANUNCIO DE PRUEBA|TEST AD/); await expect(page.locator('.adplay [data-ok]')).toBeDisabled(); await expect(page.locator('.adplay [data-no]')).toBeEnabled(); await page.locator('.adplay [data-ok]').tap({ timeout: 9000 });
  expect(await val(page, 'g.p.ads.pct')).toBe(10); expect(await val(page, 'g.p.ads.left')).toBe(300); await expect(b).toContainText(/^🎬(9:5\d|10:00)$/);
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(b).toContainText(/9:\d\d/); await skip(page); await b.tap(); await expect(page.locator('.ads .pick:not([disabled])')).toHaveCount(0); await expect(page.locator('.ads .now')).toContainText('+10 %'); await page.locator('.ads [data-k=""]').tap(); await expect(page.locator('.ads')).toHaveCount(0);
});
test('cerrar antes o quedarse sin anuncio no gasta nada', async ({ page }) => {
  await partida(page); await page.locator('.adb').tap(); await page.locator('.ads [data-k=potion]').tap(); await page.locator('.adplay [data-no]').tap(); await expect(page.locator('.toast').last()).toContainText(/No has gastado nada|Nothing was used up/); expect(await val(page, 'g.p.ads')).toBeFalsy(); expect(await val(page, 'g.p.potions')).toBe(1); await expect(page.locator('.adb')).toContainText(/listo|ready/);
  await partida(page, {}, '?sinanuncio'); await page.evaluate(() => history.replaceState(null, '', '?sinanuncio')); await page.locator('.adb').tap(); await page.locator('.ads [data-k=potion]').tap(); await expect(page.locator('.toast').last()).toContainText(/Ahora no hay anuncio|No ad right now/); expect(await val(page, 'g.p.ads')).toBeFalsy();
});
test('levantarse una vez con media bolsa; la segunda caída es la de siempre', async ({ page }) => {
  await partida(page); await page.evaluate(o => void (window as any).__vh.go(o), sala()); await expect.poll(() => val(page, 'g.room.run && !g.busy')).toBe(true); await page.waitForTimeout(300); await skip(page);
  const die = () => page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 0; r.hurt(1e6); }); await die(); await expect(page.locator('[data-r="1"]')).toBeVisible(); const [x, y] = await Promise.all([page.locator('[data-r="0"]').boundingBox(), page.locator('[data-r="1"]').boundingBox()]); expect(Math.abs(x!.width - y!.width)).toBeLessThan(2);
  await page.locator('[data-r="1"]').tap(); await page.locator('.adplay [data-ok]').tap({ timeout: 9000 }); await expect.poll(() => val(page, 'g.room.hero.state !== "dead" && !g.busy')).toBe(true); expect(await val(page, 'g.room.run.coins')).toBeLessThanOrEqual(12);
  await page.evaluate(() => { (window as any).__vh.p.ads.next = 0; }); await die(); await expect(page.locator('.card h2')).toHaveText(/Has caído|You have fallen/); await expect(page.locator('[data-r]')).toHaveCount(0);
});
test('se pueden quitar del todo, y sin ellos nada cambia', async ({ page }) => {
  await partida(page); await page.locator('[data-p=pause]').tap(); await ajustes(page, 'game'); await page.locator('[data-s=ads]').tap(); await expect(page.locator('[data-e=ads]')).toHaveCount(0); await seguir(page); await expect(page.locator('.adb')).toHaveCount(0);
  await page.evaluate(o => void (window as any).__vh.go(o), sala()); await expect.poll(() => val(page, 'g.room.run && !g.busy')).toBe(true); await page.waitForTimeout(300); await skip(page); await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 0; r.hurt(1e6); }); await expect(page.locator('.card h2')).toHaveText(/Has caído|You have fallen/); await expect(page.locator('[data-r]')).toHaveCount(0);
});
test('de serie no hay ningún anuncio: ni en la aldea, ni en Pausa, ni al caer', async ({ page }) => {
  await partida(page); await expect(page.locator('.adb')).toHaveCount(0); await page.locator('[data-p=pause]').tap(); const sin = async () => { await expect(page.locator('[data-e=ads], [data-s=ads]')).toHaveCount(0); await expect(page.locator('#modal')).not.toContainText(/anuncio/i); }; await sin(); for (const t of ['hands', 'eyes', 'lang', 'game', 'help'] as const) { await ajustes(page, t); await sin(); await page.click('#modal [data-x]'); } await page.locator('#modal .go').tap();
  await page.evaluate(o => void (window as any).__vh.go(o), sala()); await expect.poll(() => val(page, 'g.room.run && !g.busy')).toBe(true); await page.waitForTimeout(300); await skip(page); await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 0; r.hurt(1e6); }); await expect(page.locator('.card h2')).toHaveText(/Has caído|You have fallen/); await expect(page.locator('[data-r]')).toHaveCount(0);
});
