// Capturas de la aldea y de las puertas de una sala en los cinco tamaños. Uso: node rotulos.mjs <url> <carpeta>
import { chromium } from '@playwright/test';
const [url, out] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
const sala = { seed: 5, depth: 1, type: 'treasure', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt' };
for (const [w, h, t] of [[360, 640, 1], [390, 844, 1], [844, 390, 1], [1280, 720, 0], [1920, 1080, 0]]) {
  const p = await (await b.newContext({ locale: 'es-ES', viewport: { width: w, height: h }, hasTouch: !!t, isMobile: !!t })).newPage(); p.on('pageerror', e => console.log(w, 'ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log(w, m.text()));
  await p.goto(url); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const g = window.__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; g.p.flags.intro = 1; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await (t ? p.tap('[data-e=play]') : p.click('[data-e=play]')); await p.waitForTimeout(1500);
  const at = (x, z) => p.evaluate(([x, z]) => { const r = window.__vh.room; r.hero.x = x; r.hero.z = z; }, [x, z]), shot = k => p.screenshot({ path: `${out}/${w}-${k}.jpg`, type: 'jpeg', quality: 75 });
  await shot('1-entrada'); const u = await p.evaluate(() => { const u = window.__vh.room.uses.find(u => u.ref === 'tomo'); return [u.x, u.z]; }); await at(u[0], u[1] + 1.6); await p.waitForTimeout(900); await shot('2-tomo'); await at(0, -10.6); await p.waitForTimeout(900); await shot('3-cripta');
  await p.evaluate(s => void window.__vh.go(s), sala); await p.waitForFunction(() => !window.__vh.busy && window.__vh.room.type === 'treasure'); await at(0, 1); await p.waitForTimeout(1500); await shot('4-puertas'); await p.context().close();
}
await b.close();
