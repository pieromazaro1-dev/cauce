import { expect, test, type Page } from '@playwright/test';
const KEY = 'valdehondo.partida';
/** Deja en el navegador una partida de Fran, en la clave que se pida. */
const plant = (page: Page, key: string, level = 11) => page.evaluate(([key, level]) => { const p = JSON.parse(JSON.stringify((window as any).__vh.p)); p.hero = { cls: 'hunter', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 2, cloth: 1, hat: false }; p.level = level; p.runs = 7; p.bank = 143; Object.assign(p.flags, { intro: 1, world: 1, bossKills: 1, news: 4, gate: 1, chapter: 2 }); localStorage.setItem(key as string, JSON.stringify(p)); }, [key, level] as const);
const open = async (page: Page) => { await page.goto('/'); await page.waitForSelector('[data-e=play], .card'); };
const saved = (page: Page, key = KEY) => page.evaluate(k => { const p = JSON.parse(localStorage.getItem(k) ?? 'null'); return p && [p.hero?.name, p.level]; }, key);
test('sin partida aquí pero sí en un enlace de prueba: se ofrece sola y se recupera', async ({ page }) => {
  await open(page); await plant(page, 'valdehondo.rpg9.partida'); await page.reload(); await expect(page.locator('.card')).toContainText('Fran · nivel 11'); await expect(page.locator('.card')).toContainText('Enlace de prueba 9');
  await page.locator('[data-k="0"]').tap(); await expect(page.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); expect(await saved(page)).toEqual(['Fran', 11]);
});
test('empezar de cero guarda la anterior y se puede volver a ella', async ({ page }) => {
  await open(page); await plant(page, KEY); await page.reload(); await page.locator('[data-e=new]').tap(); await page.locator('[data-k="0"]').tap(); await expect.poll(() => saved(page, KEY + '.borrada')).toEqual(['Fran', 11]); await page.reload();
  await expect(page.locator('.card')).toContainText('Fran · nivel 11'); await page.locator('[data-k="0"]').tap(); await expect(page.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); expect(await saved(page)).toEqual(['Fran', 11]);
});
test('si la partida se daña, se avisa y se ofrece la última buena', async ({ page }) => {
  await open(page); await plant(page, KEY); await page.reload(); await expect(page.locator('[data-e=play]')).toHaveText('Continuar'); await page.evaluate(k => localStorage.setItem(k, '{"v":1,"gear"'), KEY); await page.reload();
  await expect(page.locator('.card')).toContainText('No se pudo abrir'); await page.locator('[data-k="-1"]').tap(); await expect(page.locator('.card')).toContainText('Fran · nivel 11');
});
test('el código pasa la partida a otro navegador, y uno cortado no cambia nada', async ({ page, browser }) => {
  await open(page); await plant(page, KEY); await page.reload(); await page.locator('[data-e=saves]').tap(); await page.locator('[data-k="1"]').tap(); const code = await page.locator('.vault').inputValue(); expect(code).toMatch(/^VH1/);
  const other = await browser.newContext({ locale: 'es-ES', viewport: { width: 320, height: 640 }, hasTouch: true }), q = await other.newPage(); await q.goto(page.url()); await q.locator('[data-e=saves]').tap(); await q.locator('[data-k="2"]').tap();
  await q.locator('.vault').fill(code.slice(0, -8)); await q.locator('[data-ok]').tap(); await expect(q.locator('.bad')).toContainText('cortado'); expect(await saved(q)).toBeNull();
  expect(await q.evaluate(() => [...document.querySelectorAll('.card, .card *')].every(e => e.getBoundingClientRect().right <= innerWidth + 1))).toBe(true);
  await q.locator('.vault').fill(code); await q.locator('[data-ok]').tap(); await expect(q.locator('[data-e=play]')).toHaveText('Continuar', { timeout: 20000 }); expect(await saved(q)).toEqual(['Fran', 11]); await other.close();
});
test('una pestaña vieja no pisa lo que se jugó en otra', async ({ page }) => {
  await open(page); await plant(page, KEY); await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); await page.waitForTimeout(600); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); }
  const b = await page.context().newPage(); await b.goto('/'); await b.waitForSelector('[data-e=play]'); await plant(b, KEY, 15); await b.close(); await page.bringToFront();
  await page.evaluate(() => (window as any).__vh.home()); await expect(page.locator('.card')).toContainText('otra pestaña'); expect(await saved(page)).toEqual(['Fran', 15]); await page.locator('[data-k="-1"]').tap(); await expect(page.locator('[data-e=play]')).toBeVisible({ timeout: 20000 }); expect(await saved(page)).toEqual(['Fran', 15]);
});
