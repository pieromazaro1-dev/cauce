import { expect, test } from '@playwright/test';

// Se ejecutan de una en una y solas: medir con otras pruebas a la vez falsea el resultado.
test.describe.configure({ mode: 'serial' });

// La velocidad en pantalla debe coincidir con la de las reglas, sin depender de los fotogramas.
test('el dedo mueve a la velocidad prevista', async ({ page }) => {
  await page.goto('/?test&seed=5');
  await page.waitForFunction('window.cauce?.scene?.sim?.time > 0');
  await page.evaluate('cauce.scene.sim.enemies=[];cauce.scene.sim.spawnIn=1e9');
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove', x: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y: 600 }] });
  await send('touchStart', 200); await send('touchMove', 260);
  const read = () => page.evaluate('({t:performance.now()/1000,s:cauce.scene.sim.time,x:cauce.scene.sim.player.x,fps:cauce.game.loop.actualFps,m:cauce.scene.sim.onWet,w:cauce.scene.sim.water})') as Promise<Record<string, number>>;
  await page.waitForTimeout(700);
  const a = await read(); await page.waitForTimeout(700); const b = await read();
  console.log('VELOCIDAD', JSON.stringify(a), JSON.stringify(b));
  expect((b.x - a.x) / (b.s - a.s)).toBeGreaterThan(6.5);
  expect((b.s - a.s) / (b.t - a.t)).toBeGreaterThan(0.9);
});

test('fluidez con CPU 4 veces más lenta, bosque y puerta abierta', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('/?test&seed=5');
  await page.waitForFunction('window.cauce?.scene?.sim?.time > 0');
  await page.evaluate(() => {
    const c = (window as any).cauce;
    const s = c.scene.sim, w = s.world; s.lives = 3; s.invuln = 1e9;
    for (let i = 0; i < w.cells.length; i++) if (w.ring[i] === 1 && w.cells[i] === 0 && i % 97 !== 60) w.set(i, 2);
    s.checkGates(); const g = w.gates[0]; s.player = { x: 48 + Math.cos(g.angle) * 22, y: 48 + Math.sin(g.angle) * 22 };
  });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: 'capturas/7-bosque.png' });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r = await page.evaluate(() => new Promise<number[]>(done => { const a: number[] = []; let p = performance.now(); const f = (t: number) => { a.push(t - p); p = t; if (a.length < 240) requestAnimationFrame(f); else done(a.slice(5)); }; requestAnimationFrame(f); }));
  r.sort((a, b) => a - b);
  console.log(`FLUIDEZ mediana ${r[r.length >> 1].toFixed(1)} ms, p95 ${r[Math.floor(r.length * .95)].toFixed(1)} ms`, await page.evaluate('cauce.game.renderer.type === 2 ? "WebGL" : "Canvas"'));
  // Umbral holgado: detecta retrocesos graves. La fluidez de verdad se mide en un móvil.
  expect(r[r.length >> 1]).toBeLessThan(20);
  expect(errors).toEqual([]);
});
