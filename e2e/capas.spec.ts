import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
async function village(p: Page, cls = 'warrior') {
  await p.goto('/'); await p.waitForSelector('[data-e=play]');
  await p.evaluate(cls => { const q = (window as any).__vh.p; q.hero = { cls, sex: 'm', name: 'Prueba', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(q.flags, { intro: 1, gate: 1, tipUse: 1 }); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, cls);
  await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false);
}
const gear = (p: Page) => p.evaluate(() => { const n: string[] = []; (window as any).__vh.stage.hero.root.traverse((o: any) => { if (o.isMesh && o.name) n.push(o.name); }); return n; });
test('gráficos: cada capa se apaga y se enciende sin salir de la partida, y se recuerda', async ({ page }) => {
  await village(page); expect(await gear(page)).toEqual(expect.arrayContaining(['capa', 'falda', 'hombreras']));
  await page.click('[data-p=pause]'); await page.click('[data-gfx]'); const all = await page.locator('[data-layer]').evaluateAll(l => l.map(e => (e as HTMLElement).dataset.layer!));
  for (const k of all) { await page.click(`[data-layer=${k}]`); await expect(page.locator(`[data-layer=${k}]`)).toHaveAttribute('aria-pressed', 'false'); }
  expect(await gear(page)).not.toContain('capa'); await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible(); expect(await gear(page)).not.toContain('capa');
  await page.click('[data-p=pause]'); await page.click('[data-gfx]'); for (const k of all) await page.click(`[data-layer=${k}]`); expect(await gear(page)).toContain('capa'); await page.click('[data-lite]'); await expect(page.locator('[data-lite]')).toHaveAttribute('aria-pressed', 'true');
});
test('la física nunca mueve al jugador: quieto un rato, no cambia de sitio', async ({ page }) => {
  await village(page, 'hunter'); const at = () => page.evaluate(() => { const h = (window as any).__vh.room.hero; return [h.x, h.z]; }), a = await at(); await page.waitForTimeout(2500); expect(await at()).toEqual(a);
});

test('el aspecto completo se prepara en plena partida de uno en uno, y llega entero (E6)', async ({ page }) => {
  await page.addInitScript(() => { const P = WebGL2RenderingContext.prototype, link = P.linkProgram, w = window as any; w.__turn = 0; w.__links = []; P.linkProgram = function (p) { w.__links.push(w.__turn); return link.call(this, p); }; const f = () => { w.__turn++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await village(page); const full = () => page.evaluate(() => (window as any).__vh.stage.renderer.info.programs.filter((p: any) => /materia,\d,\dtrue/.test(p.cacheKey)).length), from = await page.evaluate(() => (window as any).__turn);
  await expect.poll(full, { timeout: 20000 }).toBeGreaterThanOrEqual(6); await expect.poll(() => page.evaluate(() => (window as any).__vh.stage.changing), { timeout: 20000 }).toBe(false);
  const most = await page.evaluate(from => { const n: Record<number, number> = {}; for (const t of (window as any).__links) if (t > from) n[t] = (n[t] ?? 0) + 1; return Math.max(0, ...Object.values(n)); }, from); expect(most).toBe(1);
});

test('la calidad no se da por inútil comparando dos sitios distintos (E8)', async ({ page }) => {
  await village(page); const low = (fps: number[]) => page.evaluate(fps => { const s = (window as any).__vh.stage; s.calm = 99; for (const f of fps) s.tune(f); return [s.tier, s.ratio]; }, fps);
  // Todo en la misma escena y sin mejorar: el límite no es el dibujo, se devuelve la calidad.
  await page.evaluate(() => { const g = (window as any).__vh, s = g.stage; s.tier = 0; s.quality(0); s.enter(g.room, g.p); }); const top = await page.evaluate(() => (window as any).__vh.stage.ratio); expect(await low([50, 50, 50, 50, 50])).toEqual([9, top]);
  // Empieza a bajar en un sitio y termina en otro más pesado: no se pueden comparar, y se sigue bajando.
  await page.evaluate(() => { const g = (window as any).__vh, s = g.stage; s.tier = 0; s.quality(0); s.enter(g.room, g.p); }); await low([51, 51, 51]); await page.evaluate(() => { const g = (window as any).__vh; g.stage.enter(g.room, g.p); }); expect(await low([45, 45])).toEqual([5, 1]);
});
