import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
async function partida(page: Page, o: object = {}) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(o => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(p.flags, { intro: 1, bossKills: 2, bossSeen: 1, forestKills: 1, ruinKills: 1, kingKills: 1, ending: 1, end1: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 3 }); Object.assign(p, { level: 24, runs: 30, points: 3, mlevel: 4 }, o); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, o);
  await page.goto('/'); await page.click('[data-e=play]'); await expect(page.locator('.vil')).toBeVisible();
}
test('el daño se lee como arma + atributo = total, y cada clase usa el suyo', async ({ page }) => {
  await partida(page); await page.locator('.vil [data-p=hero]').tap(); const box = page.locator('[data-dmg]'); await expect(box).toContainText('Fuerza'); const n = async () => (await box.locator('p').first().locator('span').allInnerTexts()).map(t => parseFloat(t.replace(',', '.'))); const a = await n(); expect(Math.abs(a[0] + a[1] - a[2])).toBeLessThan(0.15);
  await page.locator('[data-t=str]').tap(); const b = await n(); expect(b[0]).toBe(a[0]); expect(b[1]).toBeGreaterThan(a[1]); await expect(page.locator('.attr.lead')).toContainText('Fuerza'); await expect(page.locator('.lvl')).not.toContainText('/');
});
test('la maestría sale tras el Rey y se guarda', async ({ page }) => {
  await partida(page); await page.locator('.vil [data-p=hero]').tap(); await page.locator('[data-tab=mastery]').tap(); await expect(page.locator('.card')).toContainText('Puntos de maestría'); await page.locator('[data-node=edge]').tap(); expect(await val(page, 'g.p.mastery.edge')).toBe(1); await page.locator('[data-x]').tap(); await page.reload(); await page.click('[data-e=play]'); expect(await val(page, 'g.p.mastery.edge')).toBe(1);
});
test('la Pesadilla enseña sus reglas, se baja, y tras el jefe se puede seguir', async ({ page }) => {
  await partida(page); await page.locator('.vil [data-p=map]').tap(); await page.locator('[data-night]').tap(); await expect(page.locator('.card')).toContainText('Piso 1'); await page.click('#modal .pick'); await expect.poll(() => val(page, '!g.busy && g.room.run?.night'), { timeout: 15000 }).toBe(1); expect(await val(page, 'g.room.run.mods.length')).toBe(2);
  const zona = await val<string>(page, 'g.room.run.zone'); await page.evaluate(() => { const g = (window as any).__vh, r = g.p.run; g.p.flags[({ crypt: r.boss === 'bell' ? 'bellSeen' : 'bossSeen', forest: 'matronSeen', mines: 'foremanSeen', ruins: 'archivistSeen', palace: 'kingSeen' } as any)[r.zone]] = 1; r.depth = 5; r.type = 'boss'; r.next = []; void g.go(r); });
  await expect.poll(() => val(page, 'g.room.type'), { timeout: 15000 }).toBe('boss');
  const pasa = async (listo: string) => { for (let k = 0; k < 60; k++) { if (await val(page, listo)) return; await page.evaluate(() => { const g = (window as any).__vh; g.room.hero.inv = 99; }); const talk = page.locator('#modal button, .talk'); if (await talk.count()) await talk.last().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(250); } throw new Error('no llega: ' + listo); };
  await pasa('!g.busy && !!g.room.boss'); await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) { e.gold = 0; e.phase = 9; } r.damage(r.boss, 1e7, false); }); await pasa('g.room.uses.some(u => u.ref === "deep")'); expect(await val(page, 'g.p.records.deep')).toBe(1); await page.waitForTimeout(2500); await pasa('!g.busy && !document.querySelector("#modal")?.children.length');
  await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.ref === 'deep'); r.hero.inv = 99; r.hero.x = u.x; r.hero.z = u.z + 1; r.picks.length = 0; }); await page.waitForTimeout(700); await pasa('!g.busy && !document.querySelector(".use")?.hidden && !document.querySelector("#modal")?.children.length'); await page.locator('.use').tap(); await expect.poll(() => val(page, '!g.busy && g.room.run?.night'), { timeout: 15000 }).toBe(2); expect(await val(page, 'g.room.run.zone')).not.toBe(zona);
});
test('contratos, renombre y semilla de la semana están a la vista', async ({ page }) => {
  await partida(page); await page.locator('.vil [data-p=quests]').last().tap(); await page.locator('[data-t=q]').tap(); await expect(page.locator('.job')).toHaveCount(5); await expect(page.locator('.card')).toContainText('Contratos de hoy'); await page.locator('[data-t=r]').tap(); for (const t of ['La Fragua', 'Los Caminantes', 'Los Custodios', 'Colección', 'Marcas']) await expect(page.locator('.card')).toContainText(t); await page.locator('[data-x]').tap();
  await page.locator('.vil [data-p=map]').tap(); await page.locator('[data-week]').tap(); await expect(page.locator('.card')).toContainText('Las mismas salas para todo el mundo');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
