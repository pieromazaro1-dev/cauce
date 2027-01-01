// Fluidez, carga y memoria de los exteriores frente a la aldea, en el mismo móvil simulado. Uso: node exterior-fluidez.mjs <url> <vueltas> [zonas]
import { chromium } from '@playwright/test';
const [url, n = '2', list = 'forest'] = process.argv.slice(2), res = {}, put = (k, r) => (res[k] ??= []).push(r);
for (let k = 0; k < +n; k++) {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-precise-memory-info'] }), p = await (await b.newContext({ locale: 'es-ES', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(), c = await p.context().newCDPSession(p);
  await p.goto(url); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const g = window.__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(g.p.flags, { intro: 1, learn: 2 }); localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await p.click('[data-e=play]'); await p.waitForSelector('.menu.home'); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const order = k % 2 ? [...list.split(','), 'aldea'] : ['aldea', ...list.split(',')];
  for (const z of order) {
    const ms = await p.evaluate(async z => { const g = window.__vh, t = performance.now(); g.stage.forced = { hour: 'day', weather: 'clear' }; if (z === 'aldea') { g.showVillage(); g.hud.build(true, g.p); } else await g.walk(z); return Math.round(performance.now() - t); }, z); await p.waitForTimeout(900);
    put(z, { ms, ...await p.evaluate(async () => { const g = window.__vh, h = g.room.hero, t = []; let l = performance.now(); await new Promise(r => { const f = q => { t.push(q - l); l = q; t.length < 260 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); t.splice(0, 20); const o = [...t].sort((a, b) => a - b), i = g.stage.renderer.info; return { p50: +o[120].toFixed(1), p95: +o[228].toFixed(1), slow: +(t.filter(x => x > 20).length / 2.4).toFixed(1), tri: Math.round(i.render.triangles / 1000), calls: i.render.calls, geo: i.memory.geometries, tex: i.memory.textures, mb: Math.round(performance.memory.usedJSHeapSize / 1e6) }; }) });
  }
  await b.close();
}
for (const [z, r] of Object.entries(res)) console.log(z.padEnd(7), Object.keys(r[0]).map(k => `${k} ${r.map(x => x[k]).join('/')}`).join(' · '));
