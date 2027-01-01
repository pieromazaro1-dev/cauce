import { abre } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
async function partida(page: Page, o: object = {}) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(o => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: 'Alba', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, bossKills: 2, bossSeen: 1, forestKills: 1, ruinKills: 1, kingKills: 1, ending: 1, end1: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, news: 3 }); p.runs = 4; p.deaths = 1; p.seen.push('olmo1', 'debt1'); p.build.tavern = 1; Object.assign(p, o); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); localStorage.setItem('valdehondo.ajustes', JSON.stringify({ sound: false, music: false })); (window as any).__vh.busy = true; }, o);
  await page.goto('/'); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
}
test('se abren vitrina, aspectos y tarjeta, y un aspecto ganado se viste', async ({ page }) => {
  await partida(page, { found: ['briarheart'] }); await abre(page, 'quests'); await page.locator('[data-t=b]').tap(); await expect(page.locator('.card')).toContainText('Bestiario');
  await page.locator('[data-c=v]').tap(); await expect(page.locator('.vault .det')).toHaveCount(24); await expect(page.locator('.vault img')).toHaveCount(1);
  await page.locator('[data-c=a]').tap(); await page.locator('[data-w="6"]').tap(); expect(await val(page, 'g.p.hero.cloth')).toBe(6); await expect(page.locator('[data-w="6"]')).toBeDisabled();
  await page.locator('[data-card]').tap(); await expect(page.locator('.hcard img')).toBeVisible(); expect(await page.locator('.hcard img').evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1080, 1350]); await page.locator('[data-x]').tap(); await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => val(page, 'g.p.hero.cloth')).toBe(6);
});
test('la bolsa se ve en el mapa y desde la torre se va directo a por ella', async ({ page }) => {
  await partida(page, { bags: [{ zone: 'crypt', depth: 2, coins: 44, run: 3 }], build: { forge: 0, tavern: 1, church: 0, tower: 1, market: 0, chapel: 0 } }); await abre(page, 'map'); await expect(page.locator('.card, .mapbox').first()).toContainText('Tu bolsa'); await page.locator('[data-bag="0"]').click();
  await expect.poll(() => val(page, 'g.room.type'), { timeout: 20000 }).toBe('combat'); expect(await val(page, 'g.room.run.depth')).toBe(2); await expect(page.locator('.lbl', { hasText: 'Tu bolsa' })).toHaveCount(1);
  await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 1e6; const t = setInterval(() => { for (const e of r.enemies) if (e.state !== 'dead') r.damage(e, 9999, true); if (!r.cleared) return; clearInterval(t); r.picks.length = 0; const u = r.uses.find((u: any) => u.kind === 'bag'); r.hero.x = u.x; r.hero.z = u.z; }, 60); });
  await expect.poll(() => val(page, 'g.room.cleared'), { timeout: 20000 }).toBe(true); await expect(page.locator('.use')).toBeVisible(); const had = await val<number>(page, 'g.room.run.coins'); await page.locator('.use').tap(); await expect.poll(() => val(page, 'g.room.run.coins')).toBeGreaterThanOrEqual(had + 44); expect(await val(page, 'g.p.bags.length')).toBe(0);
});
test('la primera caída no quita nada y deja la bolsa marcada', async ({ page }) => {
  await partida(page, { deaths: 0, bags: [{ zone: 'crypt', depth: 1, coins: 5, run: 3 }], build: { forge: 0, tavern: 1, church: 0, tower: 1, market: 0, chapel: 0 } }); await abre(page, 'map'); await page.locator('[data-bag="0"]').click(); await expect.poll(() => val(page, 'g.room.type'), { timeout: 20000 }).toBe('combat'); await expect.poll(() => val(page, 'g.busy')).toBe(false);
  await page.evaluate(() => { const g = (window as any).__vh, r = g.room; r.run.coins = 40; r.run.iron = 3; g.p.iron = 0; r.st.armor = 0; r.hero.inv = 0; r.hero.hp = 1; r.hurt(999, undefined); }); await expect(page.locator('.card')).toContainText('primera caída sale gratis', { timeout: 20000 }); expect(await val(page, 'g.p.iron')).toBe(3); expect(await val(page, 'g.p.bags[0].coins')).toBe(45);
});
