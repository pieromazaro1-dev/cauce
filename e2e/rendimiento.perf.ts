import { expect, test } from '@playwright/test';
test('combate lleno y aldea fluidos con procesador 4 veces más lento', async ({ page }) => {
  await page.goto('/'); const c = await page.context().newCDPSession(page); await page.waitForSelector('[data-e=play]'); await page.click('[data-e=play]'); await page.click('[data-skip]'); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const measure = (name: string) => page.evaluate(async name => { const g = (window as any).__vh, t: number[] = []; let l = performance.now(); await new Promise<void>(r => { const f = (n: number) => { t.push(n - l); l = n; if (t.length < 300) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); t.splice(0, 20); t.sort((a, b) => a - b); const i = g.stage.renderer.info, x = g.stage.renderer.getContext(), d = x.getExtension('WEBGL_debug_renderer_info'); return { name, mediana: +t[t.length >> 1].toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1), dibujos: i.render.calls, triangulos: i.render.triangles, nitidez: g.stage.ratio, gpu: d && x.getParameter(d.UNMASKED_RENDERER_WEBGL) }; }, name);
  const a = await measure('aldea');
  await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 4, type: 'elite', hp: 100, coins: 20, iron: 0, items: [], boons: ['echo'], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['boss'] }); });
  await page.waitForTimeout(900); await page.evaluate(() => { const g = (window as any).__vh, r = g.room; for (let k = 0; r.enemies.length < 12; k++) r.spawn(['minion', 'guard', 'stalker', 'mage'][k % 4], (k % 5) * 2 - 4, -6 + (k >> 2) * 2); setInterval(() => { r.hero.hp = 100; for (const e of r.enemies) if (e.state !== 'dead') e.hp = e.max; }, 30); });
  const b = await measure('combate'); console.log(JSON.stringify([a, b]));
  for (const m of [a, b]) { expect(m.mediana).toBeLessThan(18); expect(m.p95).toBeLessThan(34); }
});
