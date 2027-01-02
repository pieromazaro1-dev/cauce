import { abre, ajustes, seguir } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
async function village(p: Page, lang = 0) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]');
  await p.evaluate(lang => { const g = (window as any).__vh, q = g.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Maximiliana', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(q.flags, { intro: 1, gate: 1, tipUse: 1 }); q.level = 24; q.runs = 9; q.points = 5; q.bank = 12345; q.iron = 99; q.cloth = 99; q.essence = 99; q.silver = 99; Object.assign(q.build, { forge: 1, tavern: 1 }); q.bag = [{ uid: 900, base: 'plate', rarity: 3, plus: 4, affixes: [] }, { uid: 901, base: 'wolfhelm', rarity: 2, plus: 0, affixes: [] }]; q.nextUid = 902; localStorage.setItem('valdehondo.partida', JSON.stringify(q)); localStorage.setItem('valdehondo.ajustes', JSON.stringify({ lang })); }, lang);
  await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false);
}
const cut = (p: Page) => p.evaluate(() => [...document.querySelectorAll('#modal .card, #modal .card *')].filter(e => { if (e.closest('svg')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) || e.matches('button') && e.scrollWidth > e.clientWidth + 2; }).map(e => e.outerHTML.slice(0, 110)));
const SIZES = [[320, 568], [360, 740], [390, 844], [844, 390]] as const;
for (const lang of [0, 1]) test(`texto grande: se lee más y ninguna ventana se corta (${lang ? 'inglés' : 'español'})`, async ({ page }) => {
  test.setTimeout(90000); await village(page, lang); await page.click('[data-p=pause]'); await ajustes(page, 'eyes'); const h = () => page.locator('#modal h2').evaluate(e => e.getBoundingClientRect().height), before = await h();
  await page.click('[data-s=text]'); expect(await h()).toBeGreaterThan(before * 1.1); const bad: string[] = [];
  const check = async (n: string) => { for (const [width, height] of SIZES) { await page.setViewportSize({ width, height }); for (const c of await cut(page)) bad.push(`${n} ${width}: ${c}`); } await page.setViewportSize({ width: 390, height: 844 }); };
  for (const t of ['hands', 'eyes', 'lang', 'game', 'help']) { await page.click(`#modal [data-tab=${t}]`); await check(`ajustes/${t}`); } await page.click('#modal [data-x]'); await expect(page.locator('#modal .pausa')).toBeVisible(); await check('pausa'); await page.click('#modal [data-e=""]');
  for (const w of ['gear', 'hero', 'quests', 'map']) {
    await abre(page, w); await expect(page.locator('#modal .card').first()).toBeVisible(); await check(w);
    for (const t of await page.locator('#modal [data-tab]').evaluateAll(l => l.map(e => (e as HTMLElement).dataset.tab!))) { await page.click(`#modal [data-tab="${t}"]`); await check(`${w}/${t}`); }
    for (const t of w === 'quests' ? await page.locator('#modal .tab[data-t]').evaluateAll(l => l.map(e => (e as HTMLElement).dataset.t!)) : []) { await page.click(`#modal .tab[data-t="${t}"]`); await check(`${w}/${t}`); }
    if (w === 'gear') { await page.click('#modal [data-i="900"]'); await check('pieza'); }
    for (let k = 0; k < 3 && await page.locator('#modal').evaluate(m => m.children.length); k++) await page.locator('#modal [data-x], #modal .x').first().click();
  }
  expect(bad).toEqual([]); await page.reload(); await expect(page.locator('body')).toHaveClass(/text/);
});
test('avisos con rayas: el ataque enemigo se reconoce sin color y el propio sigue liso', async ({ page }) => {
  await village(page); await page.click('[data-p=pause]'); await ajustes(page, 'eyes'); await page.click('[data-s=marks]'); await seguir(page);
  await page.evaluate(() => (window as any).__vh.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['shrine'] })); await expect.poll(() => page.evaluate(() => { const g = (window as any).__vh; return !g.busy && g.room.type; })).toBe('combat');
  await page.evaluate(() => { const r = (window as any).__vh.room; setInterval(() => { r.hero.hp = 100; for (const e of r.enemies) { e.x = 0; e.z = -40; } }, 16); r.zone(r.hero.x + 1, r.hero.z - 3.5, 2.4, 9, 0, 0); r.zone(r.hero.x - 2, r.hero.z + 1.5, 1.4, 9, 0, 0, { friendly: true }); }); await page.waitForTimeout(1500);
  const shot = (await page.screenshot({ path: 'test-results/rayas.png' })).toString('base64');
  const [yellow, black] = await page.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d')!; x.drawImage(i, 0, 0); const d = x.getImageData(0, Math.floor(i.height * .25), i.width, Math.floor(i.height * .35)).data; let y = 0, b = 0; for (let k = 0; k < d.length; k += 4) { if (d[k] > 120 && d[k + 1] > 95 && d[k + 2] < d[k + 1] * .72) y++; if (d[k] + d[k + 1] + d[k + 2] < 130) b++; } return [y, b]; }, shot);
  expect(yellow).toBeGreaterThan(800); expect(black).toBeGreaterThan(400);
});
