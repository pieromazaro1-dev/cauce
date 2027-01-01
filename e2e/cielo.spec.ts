import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && /THREE|WebGL|shader/i.test(m.text())) errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
async function partida(page: Page) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(() => { const p = (window as any).__vh.p; p.hero = { cls: 'mage', sex: 'f', name: '', style: 2, skin: 1, hair: 3, cloth: 0, hat: false }; p.level = 10; p.runs = 4; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, world: 1, bossKills: 2, bossSeen: 1, tipDodge: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 4 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); });
  await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
}
const sala = (zone: string) => ({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 4, zone });
const poner = (page: Page, hour: string, weather: string) => page.evaluate(([hour, weather]) => { const g = (window as any).__vh; g.stage.forced = { hour, weather }; g.stage.enter(g.room, g.p); }, [hour, weather]);

test('hora y tiempo cambian luz y color sin tocar el combate', async ({ page }) => {
  await partida(page); const look = () => val<string>(page, 'JSON.stringify([g.stage.sun.intensity.toFixed(2), g.stage.sun.color.getHex(), g.stage.lens.final.uniforms.low.value])'), seen = new Set<string>();
  for (const [h, w] of [['morning', 'mist'], ['day', 'clear'], ['evening', 'gale'], ['night', 'rain'], ['day', 'cloudy']]) { await poner(page, h, w); await page.waitForTimeout(120); seen.add(await look()); } expect(seen.size).toBe(5);
  for (const z of ['forest', 'ruins']) {
    await page.evaluate(o => void (window as any).__vh.go(o), sala(z)); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe(z); const rules = () => val<string>(page, 'JSON.stringify([g.room.st.maxHp, g.room.st.speed, g.room.enemies.map(e => e.maxHp)])'), was = await rules();
    for (const [h, w] of [['night', 'rain'], ['evening', 'gale'], ['morning', 'mist']]) { await poner(page, h, w); await page.waitForTimeout(120); } expect(await rules()).toBe(was);
  }
});
test('la capa se queda atrás al correr y vuelve al parar', async ({ page }) => {
  await partida(page); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); }
  const pull = () => val<number>(page, 'g.stage.hero.mat.userData.drag.value.length()'); await page.evaluate(() => { const g = (window as any).__vh, r = g.room, st = r.step.bind(r); g.__go = 1; r.step = (dt: number, i: object) => st(dt, { ...i, x: g.__go * (r.hero.x > 1 ? -1 : 1), z: 0 }); });
  await expect.poll(pull, { timeout: 15000 }).toBeGreaterThan(0.5); await page.evaluate(() => { (window as any).__vh.__go = 0; }); await expect.poll(pull, { timeout: 8000 }).toBeLessThan(0.1);
});
