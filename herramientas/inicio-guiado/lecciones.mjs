// Capturas de las lecciones y las puertas. Uso: node lecciones.mjs <url> <carpeta> ['{"lefty":true}']
import { chromium } from '@playwright/test';
const [url, out, set = '{}'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
const sala = o => ({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt', boss: 'boss', ...o });
await Promise.all([[390, 844, 1], [844, 390, 1], [1280, 720, 0]].map(async ([w, h, t]) => {
  const p = await (await b.newContext({ locale: 'es-ES', viewport: { width: w, height: h }, hasTouch: !!t, isMobile: !!t })).newPage(); p.on('pageerror', e => console.log(w, 'ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log(w, m.text())); const shot = k => p.screenshot({ path: `${out}/${w}-${k}.jpg`, type: 'jpeg', quality: 75 }), hit = s => t ? p.tap(s) : p.click(s);
  await p.goto(url); await p.evaluate(s => localStorage.setItem('valdehondo.ajustes', s), set); await p.reload(); await p.waitForSelector('[data-e=play]'); await hit('[data-e=play]'); await p.click('.film-in [data-skip]'); await p.click('[data-ok]'); await p.waitForSelector('.iknow'); await p.waitForTimeout(1500); await shot('0');
  await p.evaluate(() => { const g = window.__vh; Object.assign(g.p.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99 }); g.p.seen.push('tomo1'); g.p.potions = 2; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await p.waitForSelector('[data-e=play]'); await hit('[data-e=play]'); await p.waitForTimeout(1800);
  const go = async o => { await p.evaluate(s => void window.__vh.go(s), sala(o)); await p.waitForFunction(t => !window.__vh.busy && window.__vh.room.type === t, o.type ?? 'combat'); await p.waitForTimeout(600); };
  await go({}); await p.evaluate(() => { const r = window.__vh.room; r.enemies.length = 0; for (let k = 0; k < 3; k++) { const e = r.spawn('minion', r.hero.x + Math.sin(k * 2) * 1.9, r.hero.z + Math.cos(k * 2) * 1.9); e.hp = e.max = 1e6; } setInterval(() => { r.hero.hp = 90; for (const e of r.enemies) e.cd = 9; r.zones = []; }, 20); }); await p.waitForTimeout(2200); await shot('1');
  await go({ type: 'treasure', coins: 20 }); await p.waitForTimeout(2200); await shot('2'); await p.context().close();
}));
await b.close();
