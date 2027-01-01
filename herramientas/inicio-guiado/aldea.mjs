// Solo la parte de la aldea de la prueba oficial, con navegador recién abierto cada vez y versiones alternadas. Uso: node aldea.mjs <dir1> <dir2> <vueltas>
import { chromium } from '@playwright/test';
const [u1, u2, n] = process.argv.slice(2), res = { 1: [], 2: [] };
for (let k = 0; k < +n; k++) for (const v of k % 2 ? [2, 1] : [1, 2]) {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await (await b.newContext({ locale: 'es-ES', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(), c = await p.context().newCDPSession(p);
  await p.goto(v === 1 ? u1 : u2); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const g = window.__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; g.p.flags.intro = 1; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await p.click('[data-e=play]'); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => { const g = window.__vh; g.stage.forced = { hour: 'evening', weather: 'rain' }; g.stage.enter(g.room, g.p); }); await p.waitForTimeout(900);
  res[v].push(await p.evaluate(async () => { const t = []; let l = performance.now(); await new Promise(r => { const f = q => { t.push(q - l); l = q; t.length < 300 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); t.splice(0, 20); const slow = t.filter(x => x > 20).length, o = [...t].sort((a, b) => a - b); return { p95: +o[Math.floor(o.length * .95)].toFixed(1), slow: +(slow / t.length * 100).toFixed(1), ultimo: t.findLastIndex(x => x > 20) }; })); await b.close();
}
for (const v of [1, 2]) console.log('versión', v, '· p95', res[v].map(r => r.p95).join(' '), '· lentos %', res[v].map(r => r.slow).join(' '), '· último lento (de 280)', res[v].map(r => r.ultimo).join(' '));
