import { expect, test, type Page } from '@playwright/test';
/** Lo que arregla la rama «inicio guiado». */
const KEY = 'valdehondo.partida';
async function start(p: Page, name = 'Fran') { await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(([k, name]) => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name, style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; q.bank = 50; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1 }); localStorage.setItem(k, JSON.stringify(q)); }, [KEY, name] as const); await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.vil')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false); }
const saved = (p: Page) => p.evaluate(k => { const q = JSON.parse(localStorage.getItem(k)!); return { name: q.hero.name, bank: q.bank, xp: q.xp, coins: q.run?.coins ?? null }; }, KEY);
const sala = { seed: 5, depth: 1, type: 'treasure', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt' };
const enter = async (p: Page, s: object) => { await p.evaluate(s => void (window as any).__vh.go(s), s); await expect.poll(() => p.evaluate(() => { const g = (window as any).__vh; return !g.busy && g.room.type !== 'village' && g.room.place; })).toBe((s as typeof sala).zone); };

test('el nombre se cambia con el lápiz, avisa al escribir y se conserva al recargar y en el código', async ({ page }) => {
  await start(page); await page.click('.vil [data-p=hero]'); await expect(page.locator('.hero h2')).toHaveText('Fran'); await page.click('[data-name]'); const i = page.locator('.naming input'); await expect(i).toBeFocused(); await expect(page.locator('.naming')).toContainText('4/14');
  await i.fill('Ana<'); await expect(i).toHaveValue('Ana'); await expect(page.locator('.naming [role=alert]')).toHaveText('Ese signo no vale'); await i.fill('Maximiliana de la Torre'); await expect(i).toHaveValue('Maximiliana de'); await expect(page.locator('.naming [role=alert]')).toHaveText('Máximo 14 letras'); await expect(page.locator('.naming')).toContainText('14/14');
  const small = await page.locator('.naming button, .who-name button').evaluateAll(l => l.filter(b => { const r = b.getBoundingClientRect(); return r.width < 48 || r.height < 48 || r.right > innerWidth; }).length); expect(small).toBe(0);
  await i.fill('Nerea'); await expect(page.locator('.naming [role=alert]')).toHaveText(''); await i.press('Enter'); await expect(page.locator('.hero h2')).toHaveText('Nerea'); expect((await saved(page)).name).toBe('Nerea');
  // Cancelar no cambia nada; vacío también vale.
  await page.click('[data-name]'); await i.fill('Otra'); await page.click('[data-cancel]'); await expect(page.locator('.hero h2')).toHaveText('Nerea');
  await page.reload(); await page.locator('[data-e=saves]').click(); await page.locator('[data-k="1"]').click(); await expect(page.locator('.card')).toContainText('Nerea'); const code = await page.locator('.vault').inputValue();
  const o = await page.context().browser()!.newContext({ locale: 'en-US', viewport: { width: 360, height: 640 }, hasTouch: true }), q = await o.newPage(); await q.goto(page.url()); await q.locator('[data-e=saves]').click(); await q.locator('[data-k="2"]').click(); await q.locator('.vault').fill(code); await q.locator('[data-ok]').click(); await expect(q.locator('[data-e=play]')).toHaveText('Continue', { timeout: 20000 }); expect((await saved(q)).name).toBe('Nerea');
  await q.click('[data-e=play]'); await expect(q.locator('.vil')).toBeVisible(); await expect.poll(() => q.evaluate(() => (window as any).__vh.busy)).toBe(false); await q.click('.vil [data-p=hero]'); await q.click('[data-name]'); await q.locator('.naming input').fill('Jo@'); await expect(q.locator('.naming [role=alert]')).toHaveText('That sign is not allowed'); await q.locator('.naming input').fill(''); await q.locator('.naming .go').click(); await expect(q.locator('.hero h2')).toHaveText('Nameless'); expect((await saved(q)).name).toBe(''); await o.close();
});
test('en plena expedición el nombre se guarda, y nada más', async ({ page }) => {
  await start(page); await enter(page, sala); const before = await saved(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.bank += 500; g.p.xp += 1; g.room.run.coins += 9; }); await page.evaluate(() => void (window as any).__vh.press('hero'));
  await page.click('[data-name]'); await page.locator('.naming input').fill('Nerea'); await page.locator('.naming .go').click(); await expect(page.locator('.hero h2')).toHaveText('Nerea'); expect(await saved(page)).toEqual({ ...before, name: 'Nerea' });
  await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => page.evaluate(() => { const g = (window as any).__vh; return !g.busy && g.p.hero.name; })).toBe('Nerea');
});
test('la sombra del héroe queda por encima del suelo en todas las zonas, también en modo rendimiento', async ({ page }) => {
  await start(page); const look = () => page.evaluate(() => { const g = (window as any).__vh, f = g.stage.foot, h = g.room.hero; return { on: f.visible && f.material.opacity >= 0.5 && Math.hypot(f.position.x - h.x, f.position.z - h.z) < 0.5, y: f.position.y }; });
  for (const lite of [false, true]) {
    if (lite) { await page.evaluate(() => localStorage.setItem('valdehondo.ajustes', JSON.stringify({ lite: true }))); await start(page); }
    for (const [zone, floor] of [['crypt', 0.07], ['palace', 0.07], ['mines', 0.13], ['forest', 0], ['ruins', 0]] as const) { await enter(page, { ...sala, zone }); await page.waitForTimeout(150); const s = await look(); expect(s.on, zone).toBe(true); expect(s.y, zone).toBeGreaterThan(floor); }
  }
});
test('en el río suena un chapoteo por zancada, con la grabación cargada', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh, s = g.stage, old = s.onsplash, h = g.room.hero; (window as any).__t = []; s.onsplash = () => { (window as any).__t.push(s.time); old(); }; h.x = 11.6; h.z = 9; }); await page.keyboard.down('KeyW');
  for (let k = 0; k < 24; k++) { await page.waitForTimeout(100); await page.evaluate(() => { const h = (window as any).__vh.room.hero; h.x = 11.5 + Math.sin(h.z * 0.22) * 1.6 - 1.4; if (h.z < 2) h.z = 9; }); } await page.keyboard.up('KeyW');
  const t = await page.evaluate(() => (window as any).__t as number[]); expect(t.length).toBeGreaterThan(3); for (let k = 1; k < t.length; k++) expect(t[k] - t[k - 1]).toBeGreaterThan(0.29);
  // El golpe llega con el pie, y no más fuerte que los demás pasos.
  const hits = await page.evaluate(async () => { const out: [number, number][] = []; for (let k = 0; k < 8; k++) { let hit = false; const d: Float32Array = await (window as any).__vhSound.record(0.4, (q: any) => { if (!hit) { hit = true; q.play('splash', 0); } }); const m = d.reduce((x, v) => Math.max(x, Math.abs(v)), 0); out.push([m, d.findIndex(v => Math.abs(v) > m / 2) / 44.1]); } return out; });
  for (const [m, at] of hits) { expect(m).toBeGreaterThan(0.06); expect(m).toBeLessThan(0.35); expect(at).toBeLessThan(100); }
});
