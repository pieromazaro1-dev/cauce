// Capturas y medidas de un exterior. Uso: node exterior.mjs <url> <zona> <carpeta>
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [url, zone = 'forest', out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
await Promise.all([['movil', 390, 844], ['apaisado', 844, 390], ['pc', 1280, 720]].map(async ([n, w, h]) => {
  const p = await (await b.newContext({ locale: 'es-ES', viewport: { width: w, height: h }, deviceScaleFactor: n === 'pc' ? 1 : 2, hasTouch: n !== 'pc', isMobile: n !== 'pc' })).newPage(), bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text()));
  await p.goto(url); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const g = window.__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(g.p.flags, { intro: 1, learn: 2, bossKills: 1, gateForest: 1, gateMines: 1, forestKills: 1, gateRuins: 1, ruinKills: 1, gatePalace: 1 }); localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await p.click('[data-e=play]');
  await p.waitForSelector('.menu.home'); for (let k = 0; k < 6; k++) { await p.waitForTimeout(350); if (await p.locator('[data-skip]').count()) await p.click('[data-skip]'); } const was = await p.evaluate(() => window.__vh.stage.renderer.info.memory.geometries);
  const ms = await p.evaluate(async z => { const g = window.__vh, t = performance.now(); g.stage.forced = { hour: 'day', weather: 'clear' }; await g.walk(z); return Math.round(performance.now() - t); }, zone); await p.waitForTimeout(3200);
  const at = (x, z) => p.evaluate(([x, z]) => { const h = window.__vh.room.hero; h.x = x; h.z = z; h.hp = 999; }, [x, z]);
  const info = await p.evaluate(() => { const i = window.__vh.stage.renderer.info; return { geo: i.memory.geometries, tex: i.memory.textures, heap: Math.round(performance.memory.usedJSHeapSize / 1e6) }; });
  await p.screenshot({ path: `${out}/${n}-salida.jpg`, quality: 85, type: 'jpeg' });
  const uses = await p.evaluate(() => window.__vh.room.uses.map(u => [u.kind + '-' + (u.ref ?? ''), u.x, u.z])); for (const [k, x, z] of uses.filter(u => /spot|crypt/.test(u[0]))) { await at(x + (x < 0 ? 2 : -2), z - 1.2); await p.waitForTimeout(1100); await p.screenshot({ path: `${out}/${n}-${k}.jpg`, quality: 85, type: 'jpeg' }); }
  console.log(n, 'entrar', ms, 'ms · geometrías', was, '→', info.geo, '· texturas', info.tex, '· memoria JS', info.heap, 'MB', bad.length ? 'ERRORES ' + bad.slice(0, 3).join(' | ') : '· sin errores');
}));
await b.close();
