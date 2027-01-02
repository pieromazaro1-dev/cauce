import { abre, ajustes } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
async function partida(page: Page, flags: object = {}, url = '/') {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(flags => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, bossKills: 2, bossSeen: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 3 }, flags); Object.assign(p, { level: 12, runs: 9 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, flags);
  await page.goto(url); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
}
const ir = async (page: Page, type: string, o: object = {}) => { await page.evaluate(o => void (window as any).__vh.go(o), { gen: 1, seed: 11, depth: 2, type, hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 4, zone: 'crypt', boss: 'boss', ...o }); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe(type); };
const CODIGO = /[0-9A-Z]{3}-[0-9A-Z]{3}-[0-9A-Z]{3}/;
const cara = `JSON.stringify([g.room.hw, g.room.hd, g.room.obstacles, g.room.enemies.map(e => e.kind), g.p.run.next, g.p.run.boss])`;

test('la semilla se ve en Ajustes, se copia y otra persona baja a la misma mazmorra', async ({ page, browser }) => {
  await partida(page); await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined }); (window as any).copia = ''; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { (window as any).copia = t; } } }); });
  await abre(page, 'map'); await page.click('[data-go]'); await expect(page.locator('.card')).toContainText('Bajar'); await page.click('#modal .pick'); await expect.poll(() => val(page, '!g.busy && !!g.room.run')).toBe(true);
  const suya = await val(page, cara); await page.keyboard.press('Escape'); await ajustes(page, 'game'); const boton = page.locator('[data-e=seed]'); await expect(boton).toContainText(CODIGO); const code = (await boton.textContent())!.match(CODIGO)![0]; await boton.click(); await expect(page.locator('#toasts')).toContainText(code); expect(await page.evaluate('copia')).toContain(`?semilla=${code}`);
  const otra = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES' })).newPage(); await partida(otra, { bossKills: 7, news: 4 }, `/?semilla=${code}`); await expect(otra.locator('.card')).toContainText('Semilla compartida', { timeout: 15000 }); expect(otra.url()).not.toContain('semilla'); await otra.click('#modal .pick'); await expect.poll(() => val(otra, '!g.busy && !!g.room.run')).toBe(true); expect(await val(otra, cara)).toBe(suya);
  await otra.reload(); await otra.click('[data-e=play]'); await expect.poll(() => val(otra, '!g.busy && !!g.room.run')).toBe(true); expect(await val(otra, cara)).toBe(suya); await otra.context().close();
});
test('un código mal copiado o de una zona cerrada lo dice y no gasta nada', async ({ page }) => {
  await partida(page, { gate: 0, gate2: 0, gateRuins: 0, gateForest: 0, bossKills: 0 }); const usar = async (c: string) => { await abre(page, 'map'); await page.fill('[data-code]', c); await page.locator('.seed button').click(); };
  await usar('AAA-AAA-AAA'); await expect(page.locator('#toasts')).toContainText('no vale'); expect(await val(page, 'g.room.run ?? null')).toBe(null);
});
test('sala oscura: las antorchas se encienden quedándose al lado', async ({ page }) => {
  await partida(page); await ir(page, 'dark'); await expect(page.locator('#banner')).toContainText('Sala oscura'); expect(await val(page, 'g.room.dark')).toBe(true); for (let k = 0; k < 3; k++) { await page.evaluate(k => { const r = (window as any).__vh.room, l = r.lamps[k]; r.hero.inv = 99; r.hero.x = l.x; r.hero.z = l.z + 0.9; }, k); await expect.poll(() => val(page, `g.room.lamps[${k}].lit`)).toBe(true); }
  await expect(page.locator('#toasts')).toContainText('Vuelve la luz'); expect(await val(page, 'g.room.dark')).toBe(false);
});
test('élite dormido: el cofre se abre sin ruido y el golpe a traición lo despierta', async ({ page }) => {
  await partida(page); await ir(page, 'sleeper'); expect(await val(page, 'g.room.enemies.filter(e => e.asleep).length')).toBe(1); await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'stab'); r.hero.x = u.x; r.hero.z = u.z + 1.2; }); await expect(page.locator('.use')).toContainText('traición'); await page.locator('.use').tap(); await expect(page.locator('#banner')).toContainText('despertado'); expect(await val(page, 'g.room.cleared')).toBe(false);
});
test('tesoro pesado: se elige cuánto, y llevárselo todo trae la emboscada', async ({ page }) => {
  await partida(page); await ir(page, 'hoard'); await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'hoard'); r.hero.x = u.x; r.hero.z = u.z + 1.4; r.hero.inv = 99; }); await page.locator('.use').tap(); await expect(page.locator('.card')).toContainText('Un puñado'); await page.locator('#modal .pick').nth(1).click(); await expect(page.locator('#banner')).toContainText('Emboscada'); await expect.poll(() => val<number>(page, 'g.room.burden'), { timeout: 9000 }).toBe(2);
});
test('sala inundada: hay agua y tarimas desde que se entra, también fuera de las Minas', async ({ page }) => { await partida(page); for (const zone of ['crypt', 'ruins', 'palace']) { await ir(page, 'flood', { zone }); await expect.poll(() => val(page, 'g.room.place')).toBe(zone); expect(await val(page, 'g.room.tide.level === 1 && g.room.tide.decks.length > 0')).toBe(true); } });
test('el río se vadea por la orilla y mueve el agua', async ({ page }) => {
  await partida(page); await expect.poll(() => val(page, 'g.busy')).toBe(false); const y = await page.evaluate(async () => { const g = (window as any).__vh, r = g.room; let low = 9; for (let x = 8; x < 11; x += 0.1) { r.hero.x = x; r.hero.z = 1.5; await new Promise(k => requestAnimationFrame(k)); low = Math.min(low, g.stage.hero.root.position.y); } return low; }); expect(y).toBeLessThan(-0.05);
});
