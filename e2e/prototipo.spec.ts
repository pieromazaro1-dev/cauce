import { expect, test, type Page } from '@playwright/test';

const ev = <R>(page: Page, f: (c: any) => R) => page.evaluate(`(${f.toString()})(window.cauce)`) as Promise<R>;
async function start(page: Page, query = 'seed=5') {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/?test&' + query);
  await page.waitForFunction('window.cauce?.scene?.sim?.time > 0');
  return errors;
}
const calm = (c: any) => { c.scene.sim.enemies = []; c.scene.sim.spawnIn = 1e9; };

test('con el dedo: trazar, cerrar y florecer', async ({ page }) => {
  const errors = await start(page);
  await page.screenshot({ path: 'capturas/1-inicio.png' });
  await expect(page.locator('#hint')).toHaveText('Arrastra el dedo para moverte');
  await ev(page, calm);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  // Cada tramo apoya el dedo de nuevo y espera a la posición, no al reloj.
  const leg = async (dx: number, dy: number, done: string) => {
    await touch('touchStart', 200, 600); await touch('touchMove', 200 + dx * 60, 600 + dy * 60);
    await page.waitForFunction(`(({x,y},s)=>${done})(cauce.scene.sim.player,cauce.scene.sim)`);
  };
  await leg(1, 0, 'x>57');
  await expect(page.locator('#stick')).toBeVisible();
  await page.screenshot({ path: 'capturas/2-trazo.png' });
  await touch('touchEnd'); await leg(0, 1, 'y>55');
  await touch('touchEnd'); await leg(-1, 0, 'x<48');
  await touch('touchEnd'); await leg(0, -1, 's.stats.closes>0');
  await touch('touchEnd');
  await expect.poll(() => ev(page, c => c.scene.sim.stats.closes)).toBeGreaterThan(0);
  await expect(page.locator('#stick')).toBeHidden();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'capturas/3-florecido.png' });
  expect(errors).toEqual([]);
});

test('mejoras, pausa, idioma, derrota y reinicio', async ({ page }) => {
  const errors = await start(page);
  await ev(page, c => { c.scene.sim.xp = 999; c.scene.sim.checkLevel(); });
  await expect(page.locator('.card')).toHaveCount(3);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'capturas/4-mejoras.png' });
  for (let k = 0; k < 9 && await page.locator('.card').count(); k++) { await page.locator('.card').first().click(); await page.waitForTimeout(400); }
  await page.locator('#pause').click();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible();
  const t = await ev(page, c => c.scene.sim.time); await page.waitForTimeout(300);
  expect(await ev(page, c => c.scene.sim.time)).toBe(t);
  await page.screenshot({ path: 'capturas/5-pausa.png' });
  await page.getByRole('button', { name: 'Resume' }).click();
  await ev(page, c => c.scene.sim.finish(false));
  await expect(page.getByRole('heading', { name: 'The river ran dry' })).toBeVisible();
  await page.screenshot({ path: 'capturas/6-fin.png' });
  await page.getByRole('button', { name: 'Play again' }).click();
  await expect.poll(() => ev(page, c => c.scene.sim.state)).toBe('play');
  expect(await ev(page, c => c.scene.sim.lives)).toBe(3);
  expect(errors).toEqual([]);
});
