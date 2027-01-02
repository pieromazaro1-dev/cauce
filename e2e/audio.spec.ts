import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
type Now = { track?: string; danger: number; phase?: number; state?: string };
const now = (p: Page) => p.evaluate(() => (window as any).__vhSound.nowPlaying() as Now), track = (p: Page) => async () => (await now(p)).track;
async function partida(page: Page, set: object = {}) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(set => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.level = 10; p.runs = 4; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, world: 1, bossKills: 2, bossSeen: 1, tipDodge: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 4 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); localStorage.setItem('valdehondo.ajustes', JSON.stringify(set)); }, set);
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); }
}
const sala = (zone: string, type = 'combat') => ({ seed: 5, depth: 1, type, hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: type === 'boss' ? [] : ['elite', 'shrine'], danger: 0, foes: 4, zone, ...(type === 'boss' ? { boss: 'boss' } : {}) });

test('cada zona tiene su música y el peligro sube en combate', async ({ page }) => {
  await partida(page); await expect.poll(async () => (await now(page)).state).toBe('running'); await expect.poll(track(page)).toBe('village'); expect((await now(page)).danger).toBe(0);
  for (const z of ['forest', 'ruins', 'crypt', 'mines', 'palace']) { await page.evaluate(o => void (window as any).__vh.go(o), sala(z)); await expect.poll(track(page)).toBe(z); await expect.poll(async () => (await now(page)).danger).toBeGreaterThan(0.5); }
  await page.evaluate(o => void (window as any).__vh.go(o), sala('crypt', 'boss')); await expect.poll(track(page)).toBe('boss');
  // Al bajar de dos tercios de vida, la música cambia de fase en el siguiente compás.
  await expect.poll(() => page.evaluate(() => !!(window as any).__vh.room.boss && !(window as any).__vh.busy)).toBe(true); expect((await now(page)).phase).toBe(0); await page.locator('[data-skip]').first().click({ timeout: 6000 }); await expect(page.locator('[data-skip]')).toHaveCount(0); await page.evaluate(() => { const g = (window as any).__vh, b = g.room.boss; g.room.st.maxHp = g.room.hero.hp = 1e5; b.state = 'rest'; b.hp = b.max * 0.6; g.room.damage(b, 1, false); }); await expect.poll(async () => (await now(page)).phase, { timeout: 9000 }).toBe(1);
});
test('silenciar de un toque, volúmenes por separado y se recuerdan', async ({ page }) => {
  await partida(page); const set = () => page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.ajustes')!)); const b = page.locator('.mute'); await expect(b).toHaveText('🔊'); const box = (await b.boundingBox())!; expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
  await b.tap(); await expect(b).toHaveText('🔇'); expect((await set()).mute).toBe(true); await b.tap(); expect((await set()).mute).toBe(false);
  await page.locator('[data-p=pause]').tap(); await page.locator('[data-e=sound]').tap(); await expect(page.locator('#modal .two [data-vol]')).toHaveCount(3); await page.locator('#modal .two [data-vol=music]').fill('2'); expect((await set()).vol).toEqual({ music: 2, fx: 8, amb: 7 }); await page.reload(); await page.waitForSelector('[data-e=play]'); expect((await set()).vol.music).toBe(2);
});
test('en las salas el equipo está solo en el menú, y los botones de arriba no se tapan', async ({ page }) => {
  await partida(page); await page.evaluate(o => void (window as any).__vh.go(o), { ...sala('crypt'), items: [{ uid: 7, base: 'sword', rarity: 1, plus: 0, affixes: [] }] }); await expect(page.locator('.menu .dot')).toBeVisible(); await expect(page.locator('#hud [data-p=gear]')).toHaveCount(1); // Fuera de la aldea, el sitio de Silencio es del menú: se silencia en Pausa o con la N.
  await expect(page.locator('.mute')).toHaveCount(0); await page.keyboard.press('KeyN'); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.ajustes')!).mute)).toBe(true); await page.locator('[data-p=pause]').click(); await page.locator('[data-e=sound]').click(); await expect(page.locator('#modal [data-mute]')).toHaveAttribute('aria-checked', 'true'); await page.locator('#modal [data-x]').click(); await page.locator('#modal [data-e=""]').click();
  for (const [width, height] of [[320, 640], [390, 844], [844, 390], [1280, 720]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(150); const all = (await Promise.all(['.menu', '.goal', '[data-p=pause]', '.who'].map(s => page.locator(s).boundingBox()))).map(b => b!); for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) { const p = all[a], q = all[b]; expect(p.x < q.x + q.width && q.x < p.x + p.width && p.y < q.y + q.height && q.y < p.y + p.height, `${width}x${height} ${a}-${b}`).toBe(false); } }
});
test('quien tenía la música apagada la conserva apagada', async ({ page }) => {
  await partida(page, { lang: 0, sound: true, music: false }); await page.locator('[data-p=pause]').tap(); await page.locator('[data-e=sound]').tap(); await expect(page.locator('#modal .two [data-vol=music]')).toHaveValue('0'); await expect(page.locator('#modal .two [data-vol=fx]')).toHaveValue('8');
});
test('el sonido sale, no satura y el silencio es silencio', async ({ page }) => {
  await partida(page); const peak = (js: string) => page.evaluate(async js => { const d: Float32Array = await (window as any).__vhSound.record(8, eval(js)); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return m; }, js);
  const loud = await peak("(d, t) => { if (!t) d.band.play('boss', { zone: 'mines' }); d.band.threat(1); d.band.run(.6); d.play('boom'); d.play('ultWarrior'); d.play('hurt'); }"); expect(loud).toBeGreaterThan(0.3); expect(loud).toBeLessThan(0.89);
  await page.locator('.mute').tap(); expect(await peak("(d, t) => { if (!t) d.band.play('village'); d.band.run(.6); d.play('boom'); }")).toBe(0);
});
test('en un móvil el sonido arranca al primer toque, y vuelve tras una llamada', async ({ page }) => {
  // Como un iPhone: resume() solo vale dentro de un gesto que el navegador reconoce, y pointerdown con el dedo no lo es.
  await page.addInitScript(() => {
    const w = window as any, go = AudioContext.prototype.resume, real = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state')!; w.locked = 'suspended'; Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } });
    AudioContext.prototype.resume = function () { if (!['touchend', 'pointerup', 'click', 'keydown'].includes(window.event?.type ?? '')) return new Promise(() => {}); w.locked = ''; return go.call(this); };
    Object.defineProperty(BaseAudioContext.prototype, 'state', { get() { return this instanceof AudioContext && w.locked || real.get!.call(this); } });
  });
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.touchscreen.tap(20, 20); await expect.poll(async () => (await now(page)).state).toBe('running'); expect(await page.evaluate(() => (navigator as any).audioSession.type)).toBe('playback');
  await page.evaluate(() => { (window as any).locked = 'interrupted'; }); await page.touchscreen.tap(20, 20); await expect.poll(async () => (await now(page)).state).toBe('running');
});
