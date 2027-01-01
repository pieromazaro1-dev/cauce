import { expect, test, type Page } from '@playwright/test';

/** Validación final: las tres clases, los dos idiomas y los cinco tamaños, de la aldea al combate pasando por un camino. */
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
const SIZES: [number, number][] = [[360, 640], [390, 844], [844, 390], [1280, 720], [1920, 1080]], CLS = ['warrior', 'mage', 'hunter'];
async function callar(page: Page) { for (let k = 0; k < 10; k++) { await page.waitForTimeout(180); if (await page.locator('[data-skip]').count()) await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); } await expect(page.locator('.say')).toHaveCount(0); }
/** Botones a la vista que se salen de la pantalla, se pisan entre ellos o son más pequeños que un dedo. */
const malos = (page: Page) => page.evaluate(() => {
  const b = [...document.querySelectorAll<HTMLElement>('#hud button')].filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map(e => ({ n: e.className || e.dataset.p || '?', r: e.getBoundingClientRect(), round: parseFloat(getComputedStyle(e).borderTopLeftRadius) >= e.offsetWidth / 2 - 1 || getComputedStyle(e).borderTopLeftRadius === '50%' })).filter(o => o.r.width), bad: string[] = [];
  b.forEach((o, i) => { const r = o.r; if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push('fuera ' + o.n); if (r.width < 47 || r.height < 47) bad.push(`chico ${o.n} ${Math.round(r.width)}x${Math.round(r.height)}`); for (const q of b.slice(i + 1)) { const w = Math.min(r.right, q.r.right) - Math.max(r.left, q.r.left), h = Math.min(r.bottom, q.r.bottom) - Math.max(r.top, q.r.top); if (w <= 2 || h <= 2) continue; const gap = Math.hypot(r.x + r.width / 2 - q.r.x - q.r.width / 2, r.y + r.height / 2 - q.r.y - q.r.height / 2) - (r.width + q.r.width) / 2; if (!(o.round && q.round) || gap < 0) bad.push(`encima ${o.n} / ${q.n} ${gap.toFixed(1)}`); } }); return bad; });

for (const lang of ['es', 'en']) SIZES.forEach(([width, height], i) => {
  const cls = CLS[(i + (lang === 'en' ? 1 : 0)) % 3];
  test(`${cls} · ${lang} · ${width}x${height}: aldea, camino y combate`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width, height }); await page.goto('/'); await page.waitForSelector('[data-e=play]');
    await page.evaluate(([cls, lang]) => { const p = (window as any).__vh.p; p.hero = { cls, sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.runs = 4; p.bank = 80; localStorage.setItem('valdehondo.ajustes', JSON.stringify({ lang: lang === 'en' ? 1 : 0 })); Object.assign(p.flags, { intro: 1, learn: 2, bossKills: 1, bossSeen: 1, gateForest: 1, gate: 1, news: 4 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, [cls, lang]);
    await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('#hud')).toBeVisible(); await callar(page); expect(await malos(page), 'aldea').toEqual([]);
    await page.evaluate(() => void (window as any).__vh.walk('forest')); await expect.poll(() => val(page, '!g.busy && g.room.region')).toBe('forest'); await expect(page.locator('.goal')).toHaveText(lang === 'en' ? /^Reach/ : /^Llega/); await page.waitForTimeout(400); expect(await malos(page), 'camino').toEqual([]);
    await page.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 20, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['shrine'] }));
    await expect.poll(() => val(page, '!g.busy && g.room.run && g.room.type')).toBe('combat'); await callar(page); await page.waitForTimeout(500); expect(await malos(page), 'combate').toEqual([]);
    const live = (await page.locator('#hud').innerText()).toLowerCase(); if (lang === 'en') expect(live).not.toMatch(/soltar|esquiva|vence/); expect(errors).toEqual([]);
  });
});
test('en combate, un aviso no tapa el centro de la pantalla', async ({ page }) => {
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(() => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.runs = 4; Object.assign(p.flags, { intro: 1, learn: 2, news: 4, bossSeen: 1 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); });
  await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('#hud')).toBeVisible(); await callar(page);
  await page.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 20, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['shrine'] })); await expect.poll(() => val(page, '!g.busy && g.room.run && g.room.type')).toBe('combat');
  for (const [width, height] of SIZES.slice(0, 3)) { await page.setViewportSize({ width, height }); await page.evaluate(() => { const t = document.querySelector('#toasts')!; t.innerHTML = '<div class="toast">Las placas que brillan sacan pinchos. También hieren a los muertos.</div>'; (t.firstChild as HTMLElement).style.animation = 'none'; });
    const r = await page.evaluate(() => { const t = document.querySelector('.toast')!.getBoundingClientRect(), q = document.querySelector('.goal')!, g = q.getBoundingClientRect(); return { top: t.top / innerHeight, bottom: t.bottom / innerHeight, clash: q.textContent !== '' && t.top < g.bottom && t.bottom > g.top && t.left < g.right && t.right > g.left }; }); expect(r.bottom < 0.38 || r.top > 0.62, `${width}x${height} ${JSON.stringify(r)}`).toBe(true); expect(r.clash, `${width}x${height} choca con «${await page.locator('.goal').innerText()}» ${JSON.stringify(r)} ${await page.locator('.goal').evaluate(e => e.className + JSON.stringify(e.getBoundingClientRect()))}`).toBe(false); }
});
