// Capturas del menú en los cinco tamaños: aldea cerrado, aldea abierto y pelea. Uso: node menu.mjs <url> <carpeta> ['{"lefty":true}']
import { chromium } from '@playwright/test';
const [url, out, set = '{}'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
const sala = { seed: 5, depth: 1, type: 'combat', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 3, zone: 'crypt' };
for (const [w, h, t] of [[360, 640, 1], [390, 844, 1], [844, 390, 1], [1280, 720, 0], [1920, 1080, 0]]) {
  const p = await (await b.newContext({ locale: 'es-ES', viewport: { width: w, height: h }, hasTouch: !!t, isMobile: !!t })).newPage(); p.on('pageerror', e => console.log(w, 'ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log(w, m.text()));
  await p.goto(url); await p.waitForSelector('[data-e=play]'); await p.evaluate(set => { const g = window.__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; g.p.flags.intro = 1; g.p.flags.chapter = 9; g.p.points = 2; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); localStorage.setItem('valdehondo.ajustes', set); }, set); await p.reload(); const hit = s => t ? p.tap(s) : p.click(s); await hit('[data-e=play]'); await p.waitForTimeout(1800);
  const shot = k => p.screenshot({ path: `${out}/${w}-${k}.jpg`, type: 'jpeg', quality: 75 }); await p.evaluate(() => { const r = window.__vh.room; r.hero.x = 0; r.hero.z = -10.6; }); await p.waitForTimeout(700); await shot('1'); await hit('.menu'); await p.waitForTimeout(300); await shot('2'); await hit('.menu');
  await p.evaluate(s => void window.__vh.go(s), sala); await p.waitForFunction(() => !window.__vh.busy && window.__vh.room.type === 'combat'); await p.waitForTimeout(1200); await shot('3'); await p.context().close();
}
await b.close();
