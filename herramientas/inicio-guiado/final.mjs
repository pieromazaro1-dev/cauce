// Capturas del final de la expedición. Uso: node final.mjs <url> <carpeta> [es|en]
import { chromium } from '@playwright/test';
const [url, out, lang = 'es'] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu'] });
const bases = ['greatsword', 'sword', 'plate', 'ring', 'sword', 'plate', 'ring', 'greatsword', 'sword', 'plate', 'ring', 'sword'];
await Promise.all([[390, 844], [844, 390], [360, 640], [1280, 720]].map(async ([w, h]) => {
  const t = w < 1000, p = await (await b.newContext({ locale: lang, viewport: { width: w, height: h }, hasTouch: t, isMobile: t })).newPage(); p.on('pageerror', e => console.log(w, 'ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log(w, m.text()));
  await p.goto(url); await p.waitForSelector('[data-e=play]');
  for (const [k, n] of [['0', 0], ['1', 1], ['12', 12], ['vuelta', 2], ['caida', 2]]) {
    await p.evaluate(() => { const q = window.__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99, bossSeen: 1, learn: 2, taughtWin: 1 }); q.seen.push('tomo1'); q.runs = 3; q.level = 3; q.xp = 20; q.deaths = 1; q.bag = []; q.run = null; q.bank = 0; delete q.flags.bossKills; delete q.flags.danger; localStorage.setItem('valdehondo.partida', JSON.stringify(q)); });
    await p.reload(); await p.waitForSelector('[data-e=play]'); await p.click('[data-e=play]'); await p.waitForFunction(() => document.querySelector('.menu.home') && !window.__vh.busy);
    await p.evaluate(([n, bases, k]) => { const g = window.__vh, q = g.p; void g.go({ seed: 5, depth: k === 'vuelta' ? 2 : 5, type: 'treasure', hp: 100, coins: n === 0 ? 0 : 47, iron: 4, cloth: 2, items: Array.from({ length: n }, (_, j) => ({ uid: 900 + j, base: bases[j], rarity: [3, 2, 1, 0][j % 4], plus: 0, affixes: [], need: 1 })), boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 21, next: ['elite', 'shrine'], danger: 0, foes: 2, gen: 9, zone: 'crypt', boss: 'boss', from: { level: 3, xp: 20, danger: 0, zones: ['crypt'] } }); }, [n, bases, k]); await p.waitForFunction(() => !window.__vh.busy && window.__vh.room.type === 'treasure');
    await p.evaluate(k => { const g = window.__vh; if (k === 'caida') return void g.fall(); if (k !== 'vuelta') { g.p.flags.bossKills = 1; g.p.flags.danger = 1; g.p.level = 4; g.p.points++; g.p.xp = 60; } void g.bringHome(k !== 'vuelta'); }, k);
    await p.waitForSelector('.end'); if (k === '1') { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${w}-fiesta.jpg`, type: 'jpeg', quality: 75 }); } await p.waitForSelector('.end.still'); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${w}-${k}.jpg`, type: 'jpeg', quality: 75 });
  } await p.context().close();
})); await b.close();
