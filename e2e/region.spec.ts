import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** Los caminos a las mazmorras, con el dedo y en la página de verdad. */
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
const OLD = readFileSync('tests/partida-0.25.0.json', 'utf8');
async function callar(page: Page) { for (let k = 0; k < 12; k++) { await page.waitForTimeout(220); if (await page.locator('[data-skip]').count()) await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); } await expect(page.locator('.say')).toHaveCount(0); }
async function partida(page: Page, save: string | object) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(save => { const p = (window as any).__vh.p; if (typeof save === 'string') { localStorage.setItem('valdehondo.partida', save); return; } p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.runs = 4; p.bank = 80; Object.assign(p.flags, { intro: 1, learn: 2, bossKills: 1, bossSeen: 1, gateForest: 1, gate: 1, news: 4 }); Object.assign(p, save); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, save);
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); await callar(page);
}
const ir = (page: Page, e: string) => page.evaluate(`(() => { const r = window.__vh.room, u = r.uses.find(u => ${e}), h = r.hero; for (let a = 0; a < 6.3; a += 0.3) { const x = u.x + Math.sin(a) * 1.5, z = u.z + Math.cos(a) * 1.5; if (!r.blockedAt(x, z, 0.5)) { h.x = x; h.z = z; return; } } h.x = u.x; h.z = u.z; })()`);
const usar = async (page: Page, e: string) => { await ir(page, e); await page.locator('.use').tap(); };
const fuera = (page: Page, z: string) => expect.poll(() => val(page, '!g.busy && g.room.region')).toBe(z);

test('primera vez en el Bosque: se va andando, se elige en los sitios y lo ganado baja contigo', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await partida(page, {}); await usar(page, "u.ref === 'forest'"); await fuera(page, 'forest'); await expect(page.locator('.goal')).toHaveText('Llega al Bosque'); await expect(page.locator('.lbl', { hasText: 'Senda de las zarzas' })).toContainText('Peligro'); await expect(page.locator('.b-dodge')).toBeVisible();
  for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1280, 720], [1920, 1080]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(200); const bad = await page.evaluate(() => { const r = (s: string) => document.querySelector(s)!.getBoundingClientRect(), a = r('.b-dodge'), m = r('.menu'); return [a.right > innerWidth, a.bottom > innerHeight, a.width < 48, a.left < m.right && m.left < a.right && a.top < m.bottom && m.top < a.bottom]; }); expect(bad, `${width}x${height}`).toEqual([false, false, false, false]); } await page.setViewportSize({ width: 390, height: 844 });
  await usar(page, "u.ref === 'rest'"); await expect(page.locator('#modal .pick')).toHaveCount(2); await page.locator('#modal .pick').nth(1).tap(); expect(await val(page, '[g.p.bank, g.trip.boons]')).toEqual([50, 1]);
  await usar(page, "u.ref === 'tale'"); await expect(page.locator('.card')).toContainText('+20 XP'); await page.click('#modal [data-k="-1"]');
  await usar(page, "u.ref === 'cache'"); await page.locator('#modal .pick').first().tap(); await expect.poll(() => val<number>(page, 'g.trip.coins')).toBeGreaterThan(10); const mine = await val<number>(page, 'g.trip.coins');
  await usar(page, "u.ref === 'bar'"); await expect.poll(() => val(page, '!g.busy && g.p.flags.cut_forest')).toBe(1); await expect(page.locator('.lbl', { hasText: 'Tronco' })).toHaveCount(0);
  await usar(page, "u.kind === 'crypt'"); await page.locator('#modal .pick').first().tap(); await expect(page.locator('.card')).toContainText('fuente', { timeout: 15000 }); await page.locator('#modal .pick').first().tap(); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('forest'); expect(await val<number>(page, 'g.room.run.coins')).toBeGreaterThanOrEqual(mine); expect(await val(page, '[g.room.run.cloth >= 2, g.room.run.boons.length >= 1, g.trip === undefined]')).toEqual([true, true, true]); expect(errors).toEqual([]);
});
test('el camino peligroso avisa y esquivar sirve; se vuelve a la aldea ante su puerta', async ({ page }) => {
  await partida(page, {}); await usar(page, "u.ref === 'forest'"); await fuera(page, 'forest');
  await page.evaluate(() => { const g = (window as any).__vh, h = g.room.hero; h.x = 5; h.z = -10.4; }); await expect(page.locator('.warn')).toHaveText('¡Esquiva!', { timeout: 9000 }); await expect(page.locator('.goal')).toHaveText(/^Llega/); await page.locator('.b-dodge').tap(); await expect.poll(() => val(page, 'g.room.hero.hp < g.room.st.maxHp'), { timeout: 15000 }).toBe(true); await expect.poll(() => page.locator('[data-v=hp]').innerText()).not.toMatch(/^(\d+) \/ \1$/);
  await usar(page, "u.kind === 'road'"); await expect.poll(() => val(page, '!g.busy && !g.room.region && g.room.type')).toBe('village'); expect(await val<number>(page, 'Math.hypot(g.room.hero.x + 16.6, g.room.hero.z - 3.6)')).toBeLessThan(6); await expect(page.locator('.menu.home')).toBeVisible(); await expect(page.locator('.b-dodge')).toHaveCount(0);
});
test('las cinco regiones se abren, y cada vecino habla con su cara', async ({ page }) => {
  await partida(page, {}); const faces = new Set<string>();
  for (const [z, who] of [['crypt', 'Petra'], ['forest', 'Fresno'], ['mines', 'Salina'], ['ruins', 'Cosme'], ['palace', 'Nevia']]) {
    await page.evaluate(z => (window as any).__vh.walk(z), z); await fuera(page, z); await usar(page, "u.kind === 'npc'"); await expect(page.locator('.say h3')).toContainText(who); const face = await page.locator('.say img').getAttribute('src'); expect(face!.length).toBeGreaterThan(900); faces.add(face!); await callar(page);
  } expect(faces.size).toBe(5);
});
test('una partida de la 0.25.0 conserva zonas, bolsa y misiones; lo conocido, directo o andando', async ({ page }) => {
  await partida(page, OLD); const was = JSON.parse(OLD), now = await val<any>(page, '({ zones: g.p.zones, bags: g.p.bags, bank: g.p.bank, level: g.p.level, seen: g.p.seen, quests: g.p.quests, gear: g.p.gear })');
  expect(now.bags).toEqual(was.bags); expect([now.bank, now.level]).toEqual([was.bank, was.level]); for (const z of ['crypt', 'forest']) expect(now.zones[z]).toMatchObject({ runs: was.zones[z].runs, wins: was.zones[z].wins, best: was.zones[z].best }); expect(now.seen).toEqual(expect.arrayContaining(was.seen)); if (was.quests) expect(now.quests).toEqual(was.quests); expect(Object.keys(now.gear)).toEqual(Object.keys(was.gear));
  await page.evaluate(() => { void (window as any).__vh.press('map'); }); await page.click('[data-z=forest]'); await expect(page.locator('.map')).not.toContainText(/anillo/i); await expect(page.locator('[data-go]')).toHaveText('Ir allí'); await expect(page.locator('.det')).toContainText('44'); await page.locator('[data-walk]').tap(); await fuera(page, 'forest');
  await page.evaluate(() => { void (window as any).__vh.press('map'); }); await page.click('[data-z=ruins]'); await expect(page.locator('.det')).toContainText('Aún no conoces el camino'); await page.locator('[data-go]').tap(); await fuera(page, 'ruins');
  await page.evaluate(() => { void (window as any).__vh.press('map'); }); await page.click('[data-z=forest]'); await page.locator('[data-go]').tap(); await expect(page.locator('.card')).toContainText('Bajar'); await page.locator('#modal .pick').first().tap(); await expect.poll(() => val(page, '!g.busy && g.room.place + g.room.run?.zone')).toBe('forestforest');
});
