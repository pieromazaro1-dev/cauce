import { abre } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
async function partida(page: Page, flags: object = {}, more: object = {}) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(([flags, more]) => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, chapter: 1 }, flags); Object.assign(p, { level: 8, runs: 4 }, more); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, [flags, more]);
  await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
}
test('intro entera: se avanza tocando, crea personaje, enseña con el dedo y llega a la aldea', async ({ page }) => {
  await page.goto('/'); await page.click('[data-e=play]'); const said: string[] = [];
  for (let k = 0; k < 5; k++) { const p = page.locator('.film-in p'); await expect(p).not.toHaveText(said.at(-1) ?? ''); said.push(await p.innerText()); await page.waitForTimeout(450); await page.locator('.film-in').tap({ position: { x: 190, y: 400 } }); }
  expect(new Set(said).size).toBe(5); await page.click('[data-ok]'); await expect(page.locator('.goal')).toContainText('Arrastra'); expect(await val(page, 'g.room.enemies.length')).toBeLessThan(2);
  const c = await page.context().newCDPSession(page), at = (type: string, x = 0, y = 0) => c.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await at('touchStart', 150, 480); await at('touchMove', 150, 420); await expect(page.locator('.goal')).toContainText('círculo rojo'); await expect(page.locator('.b-dodge.pulse')).toBeVisible(); await at('touchMove', 215, 420); await expect.poll(() => val(page, 'g.lesson.step'), { timeout: 12000 }).toBe('fight'); await at('touchEnd');
  for (let k = 0; k < 40 && !(await val(page, 'g.room.cleared')); k++) { await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead') r.damage(e, 999, false); }); await page.waitForTimeout(120); }
  await expect.poll(() => val(page, 'g.room.uses.filter(u => u.kind === "chest").every(u => g.stage.place.marks.has(u.id))')).toBe(true); await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -0.6; }); await page.locator('.use').tap(); await expect(page.locator('.meter.load.t2')).toBeVisible(); await expect(page.locator('.b-drop.pulse')).toBeVisible(); await page.locator('.b-drop').tap(); await expect(page.locator('.goal')).toContainText('luz', { timeout: 18000 }); const left = await val<number>(page, 'g.room.run.coins'); await page.waitForTimeout(3600); expect(await val(page, 'g.room.run.coins')).toBe(left);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -6; }); await page.locator('.use').tap(); await page.click('[data-skip]', { timeout: 15000 }); await expect(page.locator('#banner')).toContainText('Despertar sin nombre'); await expect(page.locator('.coach')).toHaveCount(0); expect(await val(page, '[g.busy, g.p.flags.intro, g.p.flags.chapter]')).toEqual([false, 1, 1]);
});
test('diario: capítulo, objetivo, lo que se sabe y la intro otra vez', async ({ page }) => {
  await partida(page, { bossKills: 1, chapter: 1, gate: 1, gateForest: 1, q_boss: 1 }, { seen: ['tomo1', 'brasa1', 'note:mines1'] }); await expect(page.locator('#banner')).toContainText('Con tu propia letra'); await page.locator('.goal').tap();
  const m = page.locator('#modal'); await expect(m).toContainText('Capítulo 2'); await expect(m).toContainText('Madre Zarza'); await expect(m).toContainText('años que a cada uno le quedaban'); await expect(m).toContainText('Hojas sueltas · 1/18'); await expect(m).toContainText('por descubrir');
  await page.click('[data-film]'); await expect(page.locator('.film-in')).toBeVisible(); await page.click('.film-in [data-skip]'); await expect(page.locator('.menu.home')).toBeVisible(); await expect.poll(() => val(page, 'g.busy')).toBe(false);
});
test('hoja suelta: se lee en una sala limpia, queda en el diario y no se repite', async ({ page }) => {
  await partida(page); await page.evaluate(() => void (window as any).__vh.go({ seed: 4, depth: 1, type: 'treasure', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'combat'], danger: 0, foes: 0, zone: 'crypt', boss: 'boss' })); await expect.poll(() => val(page, '!g.busy && g.room.uses.some(u => u.kind === "note")')).toBe(true);
  await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'note'); r.hero.x = u.x * 0.8; r.hero.z = u.z; }); await expect(page.locator('.use')).toHaveText('Leer'); await page.locator('.use').tap(); await expect(page.locator('.leaf')).toContainText('1/18'); await page.click('.leaf [data-x]'); await expect(page.locator('.use')).toBeHidden(); expect(await val(page, 'g.p.seen.filter(s => s.startsWith("note:")).length')).toBe(1);
});
test('los jefes hablan al cambiar de fase, y el objetivo se ve siempre sin tapar nada', async ({ page }) => {
  await partida(page, { bossSeen: 1 }); await page.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 5, type: 'boss', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: [], danger: 0, foes: 0, zone: 'crypt', boss: 'boss' })); await expect.poll(() => val(page, '!g.busy && !!g.room.boss')).toBe(true); await expect(page.locator('.goal')).toHaveText('Rompe su armadura de monedas');
  await page.evaluate(() => { const r = (window as any).__vh.room; setInterval(() => { r.hero.hp = 100; }, 30); const t = setInterval(() => { const b = r.boss; if (!b || b.state === 'spawn') return; clearInterval(t); b.gold = 0; r.damage(b, b.max * 0.4, false); }, 50); }); await expect(page.locator('.shout')).toContainText('contado');
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [667, 375]]) { await page.setViewportSize({ width, height }); const hit = await page.evaluate(() => { const box = (s: string) => document.querySelector(s)!.getBoundingClientRect(), g = box('.goal'), out: string[] = []; for (const s of ['.boss', '.who', '.bars', '[data-p=pause]', '.act .b-ult']) { const b = box(s); if (g.left < b.right && b.left < g.right && g.top < b.bottom && b.top < g.bottom) out.push(s); } return out; }); expect(hit, `${width}x${height}`).toEqual([]); }
});
test('los legendarios cuentan su historia', async ({ page }) => {
  await partida(page, {}, { bag: [{ uid: 900, base: 'widow', rarity: 3, plus: 0, affixes: [], need: 1 }], nextUid: 950 }); await abre(page, 'gear'); await page.click('[data-i="900"]'); await expect(page.locator('.lore')).toContainText('panadera');
});
