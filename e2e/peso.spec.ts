import { expect, test, type Page } from '@playwright/test';
/** Soltar monedas, el estado de la carga y los recursos: que se vea lo que hace falta, y solo entonces. */
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); }); test.afterEach(() => expect(errors).toEqual([]));
async function sala(p: Page, over = {}, flags = {}) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(flags => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99, bossSeen: 1 }, flags); q.seen.push('tomo1'); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, flags); await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false);
  await p.evaluate(o => void (window as any).__vh.go(o), { seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt', ...over }); await expect.poll(() => p.evaluate(() => { const g = (window as any).__vh; return !g.busy && g.room.type; }), { timeout: 15000 }).toBe('combat'); await p.evaluate(() => { const r = (window as any).__vh.room; r.enemies.length = 0; r.hold = true; r.cleared = false; setInterval(() => { r.hero.hp = 100; }, 30); });
}
const coins = (p: Page, share: number) => p.evaluate(s => { const r = (window as any).__vh.room; r.run.coins = Math.ceil(r.st.carry * s); return r.run.coins as number; }, share), have = (p: Page) => p.evaluate(() => (window as any).__vh.room.run.coins as number);
test('soltar aparece solo con carga, dice su nombre hasta usarse una vez y la tecla F obedece igual', async ({ page }) => {
  await sala(page); const b = page.locator('.b-drop'); await expect(b).toBeHidden(); const few = await coins(page, 0.3); await page.waitForTimeout(200); await expect(b).toBeHidden(); await page.keyboard.press('KeyF'); await page.waitForTimeout(200); expect(await have(page)).toBe(few);
  const some = await coins(page, 0.9); await expect(b).toBeVisible(); await expect(page.locator('.drop-tag')).toHaveText('Soltar'); await expect(page.locator('.drop-tag')).toBeVisible(); await page.keyboard.press('KeyF'); await expect.poll(() => have(page)).toBeLessThan(some); await expect(page.locator('.drop-tag')).toBeHidden(); await expect(b).toBeVisible();
  await page.evaluate(() => { (window as any).__vh.room.picks.length = 0; }); await coins(page, 0.1); await expect(b).toBeHidden(); await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => page.evaluate(() => (window as any).__vh.p.flags.ya_soltar)).toBe(1);
});
test('la carga dice ligero, cargado o pesado, con icono, palabra y color, entera en todas las pantallas', async ({ page }) => {
  await sala(page); const bar = page.locator('.meter.load'), looks = new Set<string>();
  for (const [share, word, icon] of [[0.2, 'ligero', '👣'], [0.7, 'cargado', '⚖'], [4, 'pesado', '🪨']] as const) {
    await coins(page, share); await expect(bar).toContainText(`${icon} ${word}`); looks.add(await bar.locator('i').evaluate(e => getComputedStyle(e).backgroundImage));
    for (const [width, height] of [[360, 640], [390, 844], [844, 390], [667, 375], [1024, 600], [1280, 720], [1180, 820]]) for (const large of [false, true]) {
      await page.setViewportSize({ width, height }); await page.evaluate(l => document.body.classList.toggle('text', l), large); await page.waitForTimeout(80);
      expect(await bar.evaluate(e => { const s = e.querySelector('span')!, r = document.createRange(); r.selectNodeContents(s); const t = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return t.left >= b.left && t.right <= b.right && r.getClientRects().length === 1; }), `${word} ${width}×${height} ${large}`).toBe(true);
    }
  }
  expect(looks.size).toBe(3);
});
test('al cambiar de carga, un aviso con su efecto real; lo que va y viene enseguida no avisa', async ({ page }) => {
  await sala(page); const t = page.locator('.toast'); await coins(page, 0.7); await expect(t.last()).toContainText('Cargado: 12 % más lento, mejor botín'); await coins(page, 1.2); await expect(t.last()).toContainText('Pesado: 26 % más lento. El Cobrador te busca'); await coins(page, 0.1); await expect(t.last()).toContainText('Ligero: corres y esquivas a tope'); await expect(t).toHaveCount(0, { timeout: 8000 });
  await coins(page, 0.7); await page.waitForTimeout(200); await coins(page, 0.1); await page.waitForTimeout(900); await expect(t).toHaveCount(0);
});
