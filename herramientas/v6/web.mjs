/** Comprueba la web publicada en celular y PC: node herramientas/v6/web.mjs <carpeta> [partida.json] */
import { chromium } from '@playwright/test'; import { readFileSync } from 'node:fs';
const [out, save] = process.argv.slice(2), url = 'https://pieromazaro1-dev.github.io/valdehondo/', b = await chromium.launch({ channel: 'chrome' }); let bad = 0;
await Promise.all([['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['pc', { viewport: { width: 1280, height: 720 } }]].map(async ([name, o]) => {
  const c = await b.newContext(o), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => m.type() === 'error' && err.push(m.text())); p.on('response', r => r.status() >= 400 && err.push(r.status() + ' ' + r.url()));
  if (save) { const t = JSON.parse(readFileSync(save, 'utf8')); await p.addInitScript(t => { if (!localStorage.getItem('valdehondo.partida')) localStorage.setItem('valdehondo.partida', t); }, JSON.stringify(t.perfil ?? t)); }
  await p.goto(url); await p.waitForSelector('[data-e=play]'); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${name}-inicio.png` }); await p.click('[data-e=play]'); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/${name}-juego.png` });
  const pausa = await p.locator('[data-p=pause]').isVisible().catch(() => false); if (pausa) { await p.click('[data-p=pause]'); await p.click('#modal [data-e=sound]'); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/${name}-sonido.png` }); }
  const js = await p.evaluate(() => [...document.scripts].map(s => s.src.split('/').pop()).filter(Boolean)); console.log(name, { js, pausa, err }); bad += err.length + (pausa ? 0 : 1); await c.close();
})); await b.close(); process.exit(bad ? 1 : 0);
