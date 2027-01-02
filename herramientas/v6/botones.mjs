/** Fotos de los mandos de pelea: node herramientas/v6/botones.mjs <url> <carpeta> [estados|limpio|dedo] */
import { chromium } from '@playwright/test';
const [url, out, mode = ''] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome' }), errors = [];
const SIZES = { movil: [844, 390, true], vertical: [390, 844, true], pc: [1280, 720, false] };
async function shoot(cls, size) {
  const [width, height, touch] = SIZES[size], c = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1, locale: 'es-ES' }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url); await p.waitForSelector('[data-e=play]'); await p.evaluate(async cls => { const q = window.__vh.p; q.hero = { cls, sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.skills = { warrior: ['spin', 'charge', 'ward'], mage: ['meteor', 'nova', 'blink'], hunter: ['volley', 'trap', 'leap'] }[cls]; q.run = null; q.level = 6; q.runs = 3; q.potions = 2; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99 }); q.seen.push('tomo1'); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, cls);
  await p.reload(); await p.click('[data-e=play]'); await p.waitForFunction(() => !window.__vh.busy && window.__vh.room);
  await p.evaluate(() => void window.__vh.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt' })); await p.waitForFunction(() => !window.__vh.busy && window.__vh.room.run); await p.evaluate(() => { const r = window.__vh.room; window.fija = { ult: 45 }; setInterval(() => { r.hero.hp = r.st.maxHp; Object.assign(r.hero, window.fija); if (window.cds) window.cds.forEach((v, k) => r.hero.skillCd[k] = v); }, 10); r.run.coins = r.st.carry; }); await p.waitForTimeout(1800);
  const pic = n => p.screenshot({ path: `${out}/${cls}-${size}-${n}.png` });
  await p.evaluate(() => { window.cds = [0, 0, 0]; }); await p.waitForTimeout(600); await pic('lista');
  if (mode) {
    await p.evaluate(() => { window.cds = [5.4, 2.2, 0]; window.fija = { ult: 100, dodgeCd: 0.5 }; window.__vh.p.potions = 0; }); await p.waitForTimeout(700); await pic('espera');
    await p.evaluate(() => { window.cds = [0, 0, 0]; window.fija = { ult: 100 }; }); await p.waitForTimeout(110); await pic('vuelve');
  }
  if (mode === 'dedo' && touch) { // Pulsada, en espera tocada y el aro de una lección (la clase se pone a mano).
    const at = await p.locator('.b-skill').boundingBox(), cdp = await c.newCDPSession(p), hit = async n => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x + at.width / 2, y: at.y + at.height / 2 }] }); await p.waitForTimeout(40); await pic(n); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500); };
    await hit('pulsada'); await p.evaluate(() => document.querySelector('.b-dodge').classList.add('pulse')); await p.waitForTimeout(350); await pic('leccion');
  }
  if (mode === 'limpio') { await p.addStyleTag({ content: '.act,#menu,.menu{visibility:hidden!important}' }); await p.waitForTimeout(150); await pic('limpio'); }
  await c.close();
}
const jobs = ['warrior', 'mage', 'hunter'].flatMap(c => Object.keys(SIZES).map(s => [c, s])); await Promise.all([0, 1, 2].map(async k => { for (let i = k; i < jobs.length; i += 3) await shoot(...jobs[i]); }));
await b.close(); console.log('errores', errors); process.exit(errors.length ? 1 : 0);
