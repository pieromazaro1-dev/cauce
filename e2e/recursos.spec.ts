import { expect, test, type Page } from '@playwright/test';
/** Los recursos dicen su nombre al tocarlos y la primera vez que se consiguen. */
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); }); test.afterEach(() => expect(errors).toEqual([]));
async function aldea(p: Page, over = {}) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(over => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99, bossSeen: 1 }); q.seen.push('tomo1'); Object.assign(q, over); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, over); await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false);
}
async function sala(p: Page) { await p.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt' })); await expect.poll(() => p.evaluate(() => { const g = (window as any).__vh; return !g.busy && g.room.type; }), { timeout: 15000 }).toBe('combat'); await p.evaluate(() => { const r = (window as any).__vh.room; r.enemies.length = 0; r.hold = true; r.cleared = false; }); }
const drop = (p: Page, kind: string, n: number) => p.evaluate(([kind, n]) => { const r = (window as any).__vh.room; for (let k = 0; k < (n as number); k++) r.drop(kind, r.hero.x, r.hero.z); }, [kind, n] as const);
const NAMES = { coins: 'Monedas', iron: 'Hierro', cloth: 'Retales', essence: 'Esencia', silver: 'Plata ahogada', key: 'Llave' } as const;
async function tocar(p: Page, chips: string) {
  for (const k of await p.locator(`${chips} [data-good]`).evaluateAll(l => l.map(e => (e as HTMLElement).dataset.good as keyof typeof NAMES))) {
    const b = (await p.locator(`${chips} [data-good=${k}]`).boundingBox())!; await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); const t = p.locator('.tip'); await expect(t).toHaveCount(1); await expect(t.locator('b')).toContainText(NAMES[k]);
    expect(await t.evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }), k).toBe(true);
  }
}
test('tocar un recurso dice su nombre y para qué sirve, unos 2 segundos: aldea, sala y forja', async ({ page }) => {
  await aldea(page, { bank: 120, iron: 30, cloth: 20, essence: 7, silver: 3 });
  for (const [width, height] of [[360, 640], [667, 375], [1280, 720]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(150); await tocar(page, '#hud .res'); } await expect(page.locator('.tip')).toHaveCount(0, { timeout: 4000 });
  // Con el dedo un poco por encima también vale: la zona táctil es más alta que el dibujo.
  const b = (await page.locator('#hud .res [data-good=coins]').boundingBox())!; await page.touchscreen.tap(b.x + 6, b.y - 9); await expect(page.locator('.tip')).toContainText('Monedas');
  await sala(page); await page.evaluate(() => { Object.assign((window as any).__vh.room.run, { iron: 2, cloth: 3, essence: 1, silver: 1, keys: 1 }); }); await page.setViewportSize({ width: 360, height: 640 }); await expect(page.locator('#hud .res [data-good=silver]')).toBeVisible(); await tocar(page, '#hud .res');
});
test('en las ventanas, con dedo y con teclado', async ({ page }) => {
  await aldea(page, { bank: 120, iron: 30, cloth: 20, essence: 7, silver: 3 }); await page.evaluate(() => { const g = (window as any).__vh, u = g.room.uses.find((u: any) => u.kind === 'shop' || u.ref === 'olmo'); g.using(u); }); await expect(page.locator('#modal .res')).toBeVisible(); await tocar(page, '#modal .res');
  await expect(page.locator('.tip')).toHaveCount(0, { timeout: 4000 }); await page.locator('#modal [data-x]').first().focus(); for (let k = 0; k < 6 && !await page.locator('.tip').count(); k++) await page.keyboard.press('Tab'); await expect(page.locator('.tip')).toBeVisible();
});
test('la primera vez, «+3 Hierro»; después, solo icono y cantidad; quien ya tenía no lo ve', async ({ page }) => {
  await aldea(page, { iron: 0, cloth: 9 }); await sala(page); await drop(page, 'iron', 3); await expect(page.locator('.toast', { hasText: '+3 Hierro' })).toHaveCount(1); await expect(page.locator('.toast').last()).toContainText('forja'); await expect(page.locator('.toast')).toHaveCount(0, { timeout: 8000 });
  await drop(page, 'iron', 1); await expect(page.locator('.num', { hasText: '+1 ⛏' })).toHaveCount(1); await drop(page, 'cloth', 1); await expect(page.locator('.num', { hasText: '+1 🧵' })).toHaveCount(1); await page.waitForTimeout(900); await expect(page.locator('.toast', { hasText: 'Hierro' })).toHaveCount(0); await expect(page.locator('.toast', { hasText: 'Retales' })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.partida')!).flags.ya_res_iron)).toBe(1);
});
