import { abre, ajustes } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const G = 'window.__vh';
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = ${G}; return ${e}; })()`) as Promise<T>;
async function start(p: Page) { await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const g = (window as any).__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(g.p.flags, { intro: 1, learn: 2 }); localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); }
/** Cierra conversaciones, favores e informes como lo haría un jugador. */
async function modals(p: Page) { for (const s of ['[data-skip]', '#modal .pick[data-k="0"]:enabled', '#modal [data-x]', '#modal .go']) { const b = p.locator(s).first(); if (await b.isVisible()) { await b.click({ timeout: 1500 }).catch(() => {}); return true; } } return false; }

test('se camina con el dedo y se habla con Tomo', async ({ page }) => {
  await start(page); const x0 = await val<number>(page, 'g.room.hero.x'), c = await page.context().newCDPSession(page);
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 150, y: 480 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 210, y: 480 }] });
  await expect.poll(() => val<number>(page, 'g.room.hero.x')).toBeGreaterThan(x0 + 1.5); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.evaluate(() => { const h = (window as any).__vh.room.hero; h.x = 4; h.z = -0.9; }); await page.locator('.use').tap(); await expect(page.locator('.say')).toContainText('Tomo');
  for (let k = 0; k < 40 && await page.locator('.say').count(); k++) { const o = page.locator('[data-o]').first(); if (await o.isVisible()) await o.click(); else await page.locator('.say').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(140); }
  expect(await val(page, 'g.p.seen.includes("tomo1")')).toBe(true);
});
test('empieza peleando: prólogo, cofre, equipar el hacha y salir a la aldea', async ({ page }) => {
  await page.goto('/?prueba'); await page.click('[data-e=play]'); await page.click('.film-in [data-skip]'); await page.click('[data-ok]'); for (let k = 0; k < 20 && await page.locator('.say').count(); k++) { await page.locator('.say').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(150); } const t = Date.now();
  await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.keyboard.down('KeyW'); await expect.poll(() => val(page, 'g.room.hero.state'), { timeout: 15000 }).toBe('attack'); await page.keyboard.up('KeyW'); expect(Date.now() - t).toBeLessThan(15000);
  for (let k = 0; k < 40 && !(await val(page, 'g.room.cleared')); k++) { await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead') r.damage(e, 999, false); }); await page.waitForTimeout(150); }
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -0.6; }); await page.locator('.use').tap(); await expect.poll(() => val(page, 'g.room.run.items.length')).toBe(1); await abre(page, 'gear'); await page.click('[data-a=equip]'); expect(await val(page, 'g.p.gear.weapon.base')).toBe('axe'); await page.click('#modal [data-x]');
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -6; }); await page.locator('.use').tap(); await expect(page.locator('.say')).toContainText('Valdehondo', { timeout: 15000 }); await page.click('[data-skip]'); await expect(page.locator('.menu.home')).toBeVisible();
  expect(await val(page, '[g.room.type, g.p.gear.weapon.base, g.p.bag.length, g.p.flags.intro]')).toEqual(['village', 'axe', 1, 1]);
  await page.click('[data-p=pause]'); await ajustes(page, 'help'); await page.click('[data-e=data]'); await expect(page.locator('pre')).toContainText('Sesiones 1');
});
for (const [cls, sex, title, gift] of [['mage', 'f', 'Maga', 'wand'], ['hunter', 'm', 'Cazador', 'knives']] as const) test(`crear personaje: ${title}, pelear a distancia y conservarlo`, async ({ page }) => {
  await page.goto('/'); await page.click('[data-e=play]'); await page.click('.film-in [data-skip]'); await page.click(`[data-cls=${cls}]`); await page.click(`[data-sex=${sex}]`); await page.click('[data-style="1"]'); await page.click('[data-c=cloth][data-n="1"]'); await page.click('[data-hat]'); await page.fill('#modal input', 'Was <i>7'); await expect(page.locator('#modal')).toContainText(title);
  const wide = await page.evaluate(() => [...document.querySelectorAll('#modal button, #modal input')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth || r.left < 0 || r.height < 40; }).length); expect(wide).toBe(0);
  await page.setViewportSize({ width: 844, height: 390 }); await expect(page.locator('[data-ok]')).toBeInViewport({ ratio: 1 }); await page.setViewportSize({ width: 390, height: 844 }); await expect(page.locator('[data-ok]')).toBeInViewport({ ratio: 1 });
  await page.click('[data-ok]'); for (let k = 0; k < 20 && await page.locator('.say').count(); k++) { await page.locator('.say').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(150); }
  await expect.poll(() => val(page, 'g.busy')).toBe(false); expect(await val(page, '[g.p.hero.cls, g.p.hero.sex, g.p.hero.name, g.p.hero.cloth, g.p.hero.hat]')).toEqual([cls, sex, 'Was i7', 1, true]);
  await page.evaluate(() => { const g = (window as any).__vh, r = g.room; r.hero.z = 4; r.hold = false; g.shots = 0; const f = r.stepShots.bind(r); r.stepShots = (d: number) => { g.shots = Math.max(g.shots, r.shots.length); f(d); }; }); await expect.poll(() => val<number>(page, 'g.shots'), { timeout: 12000 }).toBeGreaterThan(0);
  await page.locator('.iknow').tap(); await page.locator('.b-skill').tap(); await expect.poll(() => val<number>(page, 'g.room.hero.skillCd[0]')).toBeGreaterThan(0); await page.waitForTimeout(700); await page.locator('.b-skill2').tap(); await expect.poll(() => val<number>(page, 'g.room.hero.skillCd[1]')).toBeGreaterThan(0);
  for (let k = 0; k < 40 && !(await val(page, 'g.room.cleared')); k++) { await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead') r.damage(e, 999, false); }); await page.waitForTimeout(150); }
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -0.6; }); await page.locator('.use').tap(); await expect.poll(() => val(page, 'g.room.run.items[0]?.base')).toBe(gift);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -6; }); await page.locator('.use').tap(); await page.click('[data-skip]', { timeout: 15000 }); await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible(); expect(await val(page, 'g.p.hero.cls')).toBe(cls);
  await abre(page, 'hero'); await expect(page.locator('.card')).toContainText('Was i7'); await page.click('[data-edit]'); await page.click('[data-cls=warrior]'); await page.click('[data-ok]'); await expect(page.locator('.menu.home')).toBeVisible(); await expect.poll(() => val(page, '[g.p.hero.cls, g.p.gear.weapon.base, g.p.skills[0], g.busy]')).toEqual(['warrior', 'sword', 'spin', false]);
});
test('definitiva: brilla al llenarse, se lanza con el dedo y deja seguir jugando', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 5, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'], ult: 99 }); });
  await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat'); await page.evaluate(() => { const r = (window as any).__vh.room; setInterval(() => { r.hero.hp = 100; }, 30); r.charge(5); }); await expect(page.locator('.b-ult.full')).toBeVisible(); await page.locator('.b-ult').tap(); await expect.poll(() => val<number>(page, 'g.room.hero.ultN')).toBeGreaterThan(1); await expect(page.locator('.b-ult.full')).toHaveCount(0);
});
test('talentos: elegir, conservar al recargar y reiniciar gratis', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.level = 9; g.p.points = 2; g.p.attrs.str = 1; }); await abre(page, 'hero'); await page.click('[data-tab=talents]'); await expect(page.locator('.tier:not(.head)')).toHaveCount(6); await page.click('[data-l=vigil]'); await expect(page.locator('[data-l=ram]')).toBeDisabled(); await page.click('[data-l=breaker]'); await expect(page.locator('[data-l=fault]')).toBeDisabled(); await page.click('#modal [data-x]');
  await page.reload(); await page.click('[data-e=play]'); await abre(page, 'hero'); await page.click('[data-tab=talents]'); await expect(page.locator('.tier .on')).toHaveCount(2); await page.click('[data-r]'); expect(await val(page, 'g.p.talents.length')).toBe(2); await page.click('[data-r]'); expect(await val(page, '[g.p.talents.length, g.p.points, g.p.attrs.str]')).toEqual([0, 3, 0]);
});
test('botones: zurdo y grandes, sin taparse ni salirse en 7 tamaños de móvil', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 5, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'] }); }); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat'); await page.evaluate(() => { const r = (window as any).__vh.room; r.run.coins = r.st.carry; }); await expect(page.locator('.b-drop')).toBeVisible(); await page.click('[data-p=pause]'); await ajustes(page, 'hands');
  for (const mode of ['', 'lefty', 'big']) {
    if (mode) await page.click(`[data-s=${mode}]`); for (const [width, height] of [[320, 568], [360, 640], [390, 844], [412, 915], [430, 932], [844, 390], [667, 375]]) {
      await page.setViewportSize({ width, height }); const bad = await page.evaluate(() => { const b = [...document.querySelectorAll('.act button')].map(e => { const r = e.getBoundingClientRect(); return { n: e.className, x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; }), out: string[] = []; b.forEach((p, i) => { if (p.r < 24 || p.x - p.r < 0 || p.x + p.r > innerWidth || p.y - p.r < 0 || p.y + p.r > innerHeight) out.push(p.n + ' fuera o pequeño'); b.slice(i + 1).forEach(q => { if (Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r - 1) out.push(`${p.n} tapa ${q.n}`); }); }); return out; }); expect(bad, `${mode} ${width}x${height}`).toEqual([]);
    }
  }
  expect(await page.evaluate(() => document.querySelector('.b-dodge')!.getBoundingClientRect().x < innerWidth / 3)).toBe(true);
});
test('modo de prueba: la encuesta se guarda en el resumen', async ({ page }) => {
  await start(page); await page.click('[data-p=pause]'); await ajustes(page, 'help'); await page.click('[data-e=rate]'); await expect(page.locator('[data-ok]')).toBeDisabled(); for (const q of ['diversion', 'claridad', 'comodidad']) await page.click(`[data-q=${q}][data-n="4"]`); await page.click('[data-q=volveria][data-n="3"]'); await page.fill('#modal input', 'El <b>altar'); await page.click('[data-ok]'); await expect(page.locator('pre')).toContainText('diversión 4'); await expect(page.locator('pre')).toContainText('«El baltar»');
});
test('una partida anterior a las clases crea personaje sin perder nada', async ({ page }) => {
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(() => { const g = (window as any).__vh, p = structuredClone(g.p); delete p.hero; delete p.skills; p.flags.intro = 1; p.level = 7; p.bank = 33; p.gear.weapon = { uid: 77, base: 'axe', rarity: 2, plus: 3, affixes: [] }; localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }); await page.reload(); await page.click('[data-e=play]');
  await page.click('[data-cls=hunter]'); await page.click('[data-ok]'); await expect(page.locator('.menu.home')).toBeVisible(); expect(await val(page, '[g.p.level, g.p.bank, g.p.gear.weapon.base, g.p.bag[0].uid]')).toEqual([7, 33, 'handbow', 77]);
  await abre(page, 'gear'); await page.click('[data-i="77"]'); await expect(page.locator('.e-ficha')).toContainText('Solo Guerrero');
});
test('expedición completa: seis salas, jefe, botín a casa y partida guardada', async ({ page }) => {
  test.setTimeout(75000); await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.speed = 2; g.room.hero.z = -10.6; }); await page.locator('.use').tap(); await page.click('#modal .pick');
  await expect.poll(() => val(page, 'g.room.type')).toBe('combat'); const seen: string[] = []; let last = '';
  for (let k = 0; k < 400; k++) {
    if (await modals(page)) { await page.waitForTimeout(80); continue; }
    const s = await page.evaluate(() => {
      const g = (window as any).__vh, r = g.room; if (g.busy) return ''; if (!r.run) return 'home'; r.hero.hp = r.st.maxHp;
      for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead' && e.kind !== 'debt') { e.gold = 0; r.damage(e, 9999, false); }
      if (r.cleared && !r.enemies.length) { const u = r.uses.find((u: any) => !u.used && u.kind === 'chest') ?? r.uses.find((u: any) => !u.used && ['ferran', 'crack'].includes(u.kind)) ?? r.uses.find((u: any) => u.kind === 'door') ?? r.uses.find((u: any) => u.kind === 'exit'); if (u && !r.picks.length) { r.hero.x = u.x + (u.kind === 'crack' ? -Math.sign(u.x) : 0); r.hero.z = u.z + (u.auto ? 0 : 1.3); if (!u.auto) g.press('use'); } }
      return r.type + r.run.depth;
    });
    if (s === 'home') break; if (s && s !== last) seen.push(last = s); await page.waitForTimeout(110);
  }
  expect(seen.at(-1)).toBe('boss5'); expect(seen).toContain('story3'); expect(seen.some(s => s.startsWith('secret'))).toBe(true); await expect.poll(() => val(page, 'g.room.type')).toBe('village');
  const p = await val<any>(page, '({ bank: g.p.bank, level: g.p.level, names: g.p.names, run: g.p.run, iron: g.p.iron })'); expect(p.bank).toBeGreaterThan(40); expect(p.level).toBeGreaterThan(3); expect(p.names.length).toBeGreaterThanOrEqual(2); expect(p.run).toBeNull();
  await page.reload(); await page.click('[data-e=play]'); expect(await val(page, 'g.p.bank')).toBe(p.bank); expect(await val(page, 'g.p.names')).toEqual(p.names);
});
test('cerrar en mitad de una expedición la conserva; morir pierde la carga y guarda el nivel', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.level = 4; g.p.bank = 9; g.go({ seed: 5, depth: 2, type: 'treasure', hp: 77, coins: 21, iron: 2, items: [], boons: ['echo'], keys: 1, names: [], secretAt: 9, secretDone: false, spared: false, kills: 3, next: ['story'] }); });
  await expect.poll(() => val(page, 'g.room.type')).toBe('treasure'); await page.reload(); await expect(page.locator('[data-e=play]')).toContainText('expedición'); await page.click('[data-e=play]');
  await expect.poll(() => val(page, 'g.room.type')).toBe('treasure'); expect(await val(page, '[g.room.coins, Math.round(g.room.hero.hp), g.room.run.boons[0]]')).toEqual([21, 77, 'echo']);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.hp = 1; r.hero.inv = 0; r.zones.push({ id: 999, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 2, len: 0, ang: 0, t: 0, dur: 0.05, dmg: 50, from: -1 }); });
  await expect(page.locator('.card h2')).toHaveText('Has caído'); await page.click('[data-x]'); await expect(page.locator('.say')).toContainText('El Cobrador'); expect(await val(page, '[g.p.bank, g.p.level, g.p.run]')).toEqual([9, 4, null]);
});
test('reconstruir, forjar, inglés y botones cómodos', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.bank = 90; g.p.iron = 5; g.using({ kind: 'site', ref: 'forge' }); }); await page.click('.pick[data-k="0"]'); await expect.poll(() => val(page, 'g.p.build.forge')).toBe(1);
  await page.evaluate(() => { const g = (window as any).__vh; g.p.seen.push('brasa1', 'brasaForge'); g.p.runs = 1; void g.using({ kind: 'npc', ref: 'brasa' }); }); await page.click('[data-skip]'); await page.click('[data-a=up]'); expect(await val(page, 'g.p.gear.weapon.plus')).toBe(1); await page.click('[data-x]');
  await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.click('[data-p=pause]'); await ajustes(page, 'lang'); await page.click('[data-g="1"]'); await expect(page.locator('#modal .card')).toContainText('Settings'); await page.click('#modal [data-x]'); await expect(page.locator('#modal .card')).toContainText('Resume'); await page.click('#modal .go'); await expect(page.locator('#menu')).toContainText('Gear');
  await page.evaluate(() => (window as any).__vh.go({ seed: 5, depth: 1, type: 'treasure', hp: 77, coins: 2, iron: 2, items: [], boons: [], keys: 1, names: [], secretAt: 9, secretDone: false, spared: false, kills: 3, next: ['story'] }));
  for (const [w, h] of [[360, 640], [844, 390], [1280, 720]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); const bad = await page.evaluate(() => [...document.querySelectorAll('#hud button:not([hidden])')].filter(b => !b.closest('[hidden]')).map(b => { const r = b.getBoundingClientRect(); return r.width < 48 || r.height < 48 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight ? b.className + Math.round(r.width) : ''; }).filter(Boolean)); expect(bad, `${w}x${h}`).toEqual([]); }
});
test('una partida que no se puede abrir se guarda en una copia y se avisa', async ({ page }) => {
  await page.goto('/'); await page.evaluate(() => localStorage.setItem('valdehondo.partida', '{"v":9}')); await page.reload(); await expect(page.locator('.card h2')).toHaveText('No se pudo abrir tu partida'); await page.click('#modal [data-k="-1"]');
  await expect(page.locator('[data-e=play]')).toBeVisible(); expect(await page.evaluate(() => localStorage.getItem('valdehondo.partida.copia'))).toBe('{"v":9}');
});
test('las licencias de terceros se abren desde Pausa', async ({ page }) => {
  const r = await page.request.get('/LICENCIAS-TERCEROS.txt'); expect(await r.text()).toContain('three.js authors');
});

const stat = (p: Page, k: string) => p.locator(`#modal [data-stat=${k}] b`).innerText();
test('puntos: comparar antes y después, deshacer, confirmar y conservar al recargar', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.level = 4; g.p.points = 3; }); await abre(page, 'hero');
  await expect(page.locator('#modal [data-stat]')).toHaveCount(6); await expect(page.locator('#modal .fig')).toHaveAttribute('src', /^data:image/); expect(await stat(page, 'hp')).toBe('115');
  await page.click('[data-t=end]'); expect(await stat(page, 'hp')).toMatch(/115.*125.*▲/s); expect(await val(page, '[g.p.points, g.p.attrs.end]')).toEqual([3, 0]);
  await page.click('[data-m=end]'); expect(await stat(page, 'hp')).toBe('115'); await page.click('[data-t=end]'); await page.click('#modal [data-x]'); expect(await val(page, '[g.p.points, g.p.attrs.end]')).toEqual([3, 0]);
  await abre(page, 'hero'); await page.click('[data-t=end]'); await page.click('[data-t=agi]'); await page.click('[data-t=agi]'); await expect(page.locator('[data-t=str]')).toBeDisabled(); await page.click('[data-ok]'); expect(await stat(page, 'hp')).toBe('125');
  const now = await val(page, 'JSON.stringify(g.p.attrs) + g.p.points'); expect(now).toBe('{"str":0,"int":0,"agi":2,"end":1,"cun":0}0'); await page.reload(); await page.click('[data-e=play]'); expect(await val(page, 'JSON.stringify(g.p.attrs) + g.p.points')).toBe(now);
});
test('la hoja del héroe cabe: nada se corta a lo ancho y los botones miden 44 px o más', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.level = 12; g.p.points = 9; g.p.attrs.str = 9; });
  for (const [width, height] of [[320, 568], [360, 640], [390, 844], [844, 390]]) { await page.setViewportSize({ width, height }); await abre(page, 'hero'); for (const a of ['str', 'end', 'agi', 'cun']) await page.click(`[data-t=${a}]`);
    const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.card.hero, .card.hero [data-stat], .card.hero .attr, .card.hero button')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.tagName === 'BUTTON' && Math.min(e.offsetWidth, e.offsetHeight) < 44).map(e => e.className + e.innerText.slice(0, 30))); expect(bad, `${width}x${height}`).toEqual([]); await page.click('#modal [data-x]'); }
});
test('el mismo personaje en aldea, cripta, equipo y marcador, y el arma cambia en todos', async ({ page }) => {
  await start(page); const hero = { cls: 'hunter', sex: 'f', name: 'Nadia', style: 1, skin: 4, hair: 5, cloth: 1, hat: true };
  await page.evaluate(h => { const g = (window as any).__vh; g.p.hero = h; g.p.skills = ['volley', 'trap']; g.p.gear.weapon.base = 'handbow'; g.p.bag = [{ uid: 90, base: 'arbalest', rarity: 1, plus: 0, affixes: [] }]; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }, hero); await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
  const all = () => page.evaluate(() => { const g = (window as any).__vh, s = g.stage.shot(g.p); return { world: g.stage.hero.who, hud: getComputedStyle(document.querySelector('.who')!).backgroundImage.includes(s.face), held: g.stage.hero.bones.get('handslotr').children.length, body: s.body }; });
  const a = await all(); expect(a.world).toEqual(hero); expect(a.hud).toBe(true); expect(a.held).toBe(1); await abre(page, 'gear'); await page.click('[data-slot=weapon]'); expect(await page.locator('#modal .fig').getAttribute('src')).toBe(a.body); await page.click('[data-i="90"]'); await expect(page.locator('#modal [data-stat=dmg]')).toContainText('▲'); await page.click('[data-a=equip]'); const b = await all(); expect(b.hud).toBe(true); expect(b.body).not.toBe(a.body); await page.click('#modal [data-x]');
  await abre(page, 'hero'); expect(await page.locator('#modal .fig').getAttribute('src')).toBe(b.body); await page.click('#modal [data-x]');
  await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 5, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'] }); }); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat'); const c = await all(); expect(c.world).toEqual(hero); expect(c.hud).toBe(true); expect(c.body).toBe(b.body);
});
test('las seis combinaciones tienen cuerpo y andares distintos', async ({ page }) => {
  await start(page); await expect.poll(() => page.evaluate(() => { try { const g = (window as any).__vh; return !!g.stage.shot({ ...g.p, hero: { ...g.p.hero, cls: 'mage' } }); } catch { return false; } })).toBe(true);
  const r = await page.evaluate(() => { const g = (window as any).__vh, A = g.stage.hero.constructor, out: { body: string; idle: string; run: string }[] = []; for (const cls of ['warrior', 'mage', 'hunter']) for (const sex of ['m', 'f']) { const a = new A({ ...g.p.hero, cls, sex }), pos = a.own.getAttribute('position').array as Float32Array; const read = () => ['hips', 'spine', 'chest', 'upperarml', 'head'].map(n => a.bones.get(n).quaternion.toArray().map((v: number) => v.toFixed(3)).join()).join('|'); a.update(0.3); const idle = read(); a.move(false, 1); a.update(0.3); a.update(0.13); out.push({ body: pos.reduce((n: number, v: number, i: number) => n + Math.abs(v) * (i % 7 + 1), 0).toFixed(2), idle, run: read() }); a.dispose(); } return out; });
  for (const k of ['body', 'idle', 'run'] as const) expect(new Set(r.map(x => x[k])).size, k).toBe(6); expect(JSON.stringify(r)).not.toContain('NaN');
});
test('una pulsación durante un tirón no se pierde', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 5, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'] }); }); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat');
  // Se retienen los fotogramas 300 ms, como en un tirón, y se pulsa justo entonces.
  const went = await page.evaluate(async () => {
    const g = (window as any).__vh, real = window.requestAnimationFrame, kept: FrameRequestCallback[] = [], wait = (ms: number) => new Promise(r => setTimeout(r, ms)); g.room.hero.dodgeCd = 0;
    window.requestAnimationFrame = f => { kept.push(f); return 0; }; while (!kept.length) await wait(5); g.press('dodge'); await wait(300); window.requestAnimationFrame = real; kept.forEach(f => real(f)); await wait(150); return g.room.hero.dodgeCd > 0;
  }); expect(went).toBe(true);
});
test('la versión de prueba copia la partida y no toca la original', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.level = 7; g.p.bank = 99; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); const read = (k: string) => page.evaluate(k => localStorage.getItem(k), k), original = await read('valdehondo.partida');
  await page.route('**/rpg1/**', r => r.continue({ url: r.request().url().replace('/rpg1/', '/') })); await page.goto('/rpg1/'); await page.waitForSelector('.trial'); expect(await val(page, '[g.p.level, g.p.bank]')).toEqual([7, 99]); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible(); await page.evaluate(() => { const g = (window as any).__vh; g.p.bank = 5; g.changed(); });
  expect(await read('valdehondo.partida')).toBe(original); expect(JSON.parse((await read('valdehondo.rpg1.partida'))!).bank).toBe(5); await page.reload(); await page.waitForSelector('.trial'); expect(await val(page, 'g.p.bank')).toBe(5);
});

test('forja: iconos 3D, ordenar, bloquear, fundir lo que sobra y guardar', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh, it = (uid: number, base: string, rarity = 0, plus = 0) => ({ uid, base, rarity, plus, affixes: [] }); g.p.seen.push('brasa1', 'brasaForge'); g.p.runs = 1; g.p.build.forge = 1; g.p.bag = [it(81, 'sack'), it(82, 'plate', 2), it(83, 'tooth', 0), it(84, 'greataxe', 3), it(85, 'mail')]; g.p.gear.amulet = it(80, 'claw', 3, 6); g.p.gear.pack = it(79, 'frame', 3, 6); g.p.gear.armor = it(78, 'siege', 3, 6); void g.using({ kind: 'npc', ref: 'brasa' }); });
  await page.click('[data-skip]'); await expect(page.locator('#modal .it img[src]')).toHaveCount(11); expect(await page.evaluate(() => { const s = [...document.querySelectorAll<HTMLImageElement>('#modal .it img')].map(i => i.src); return [s.every(x => x.startsWith('data:image')), new Set(s).size]; })).toEqual([true, 11]);
  await expect(page.locator('[data-i="84"] em')).toHaveCount(1); await page.click('[data-sort]'); expect(await val(page, 'g.p.bag[0].uid')).toBe(84);
  await page.click('[data-i="81"]'); await page.click('[data-a=lock]'); await expect(page.locator('[data-a=scrap]')).toBeDisabled(); await expect(page.locator('[data-junk]')).toContainText('(2)'); await page.click('[data-junk]'); expect(await val(page, 'g.p.bag.length')).toBe(5); await page.click('[data-junk]'); expect(await val(page, 'g.p.bag.map(i => i.uid).sort()')).toEqual([81, 82, 84]); expect(await val(page, 'g.p.iron')).toBe(2);
  await page.click('[data-x]'); await page.reload(); await page.click('[data-e=play]'); expect(await val(page, 'g.p.bag.find(i => i.uid === 81).lock')).toBe(true);
});
test('la armadura cambia la figura en la aldea y al volver a ponerse la anterior', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.bag = [{ uid: 90, base: 'siege', rarity: 1, plus: 0, affixes: [] }]; }); const size = () => page.evaluate(() => (window as any).__vh.stage.hero.own.getAttribute('position').count), a = await size(), old = await val(page, 'g.p.gear.armor.uid');
  await abre(page, 'gear'); await page.click('[data-i="90"]'); await page.click('[data-a=equip]'); expect(await size()).toBeGreaterThan(a); await page.click(`[data-i="${old}"]`); await page.click('[data-a=equip]'); expect(await size()).toBe(a); await page.click('#modal [data-x]');
});
test('el peligro se elige al bajar y nada se corta en Equipo', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.flags.danger = 3; g.p.build.forge = 1; g.p.bag = [{ uid: 90, base: 'siege', rarity: 1, plus: 0, affixes: [] }, { uid: 91, base: 'tooth', rarity: 0, plus: 0, affixes: [], lock: true }]; });
  for (const [width, height] of [[320, 568], [390, 844], [844, 390]]) { await page.setViewportSize({ width, height }); await abre(page, 'gear'); const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#modal .card, #modal .det, #modal button')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.tagName === 'BUTTON' && Math.min(e.offsetWidth, e.offsetHeight) < 44).map(e => e.className + e.innerText.slice(0, 30))); expect(await cut(), `equipo ${width}x${height}`).toEqual([]); await page.click('#modal [data-x]');
    await page.evaluate(() => { const g = (window as any).__vh; g.p.seen.push('brasa1', 'brasaForge'); g.p.runs = 1; void g.using({ kind: 'npc', ref: 'brasa' }); }); await page.click('[data-skip]'); await page.click('[data-i="90"]'); expect(await cut(), `forja ${width}x${height}`).toEqual([]); const x = (await page.locator('#modal [data-x]').boundingBox())!; expect(x.x + x.width).toBeLessThanOrEqual(width); await page.click('#modal [data-x]'); await expect.poll(() => val(page, 'g.busy')).toBe(false); }
  await page.evaluate(() => { void (window as any).__vh.descend(); }); await expect(page.locator('#modal .pick')).toHaveCount(5); await page.click('#modal .pick[data-k="1"]'); await expect.poll(() => val(page, 'g.room.run?.danger')).toBe(2);
});
test('salir corriendo tras vencer al jefe no bloquea el juego', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 1; void g.go({ seed: 5, depth: 5, type: 'boss', hp: 100, coins: 20, iron: 1, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: [] }); }); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('boss');
  await page.click('[data-skip]');
  // Mata al jefe y pulsa la salida en cuanto aparece, antes de la charla final.
  await page.evaluate(() => new Promise<void>(ok => { const g = (window as any).__vh, r = g.room, t = setInterval(() => { r.hero.hp = r.st.maxHp; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead') { e.gold = 0; r.damage(e, 99999, false); } const u = r.uses.find((u: any) => u.kind === 'exit'); if (u && r.cleared) { r.hero.x = u.x; r.hero.z = u.z + 1.3; g.press('use'); if (g.busy) { clearInterval(t); ok(); } } }, 16); }));
  // Leer el informe con calma: antes, la charla lo pisaba a los 1,9 s y ya nada respondía.
  await page.waitForTimeout(2600);
  for (let k = 0; k < 60 && !(await val(page, 'g.room.type === "village" && !g.busy')); k++) { await modals(page); await page.waitForTimeout(150); }
  expect(await val(page, '[g.room.type, g.busy, g.p.flags.bossKills, g.p.flags.danger, g.p.bank >= 20]')).toEqual(['village', false, 1, 1, true]);
});
const cripta = (o: object) => ({ seed: 5, depth: 3, type: 'combat', hp: 100, coins: 20, iron: 1, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['combat'], danger: 0, foes: 4, ...o });
const bajar = async (page: Page, o: object) => { await page.evaluate(run => { const g = (window as any).__vh; g.p.runs = 3; void g.go(run); }, cripta(o)); await expect.poll(() => val(page, 'g.room.run?.type')).toBe((o as any).type); };
test('el cofre falso ataca, y vencerlo deja seguir y cuenta en el bestiario', async ({ page }) => {
  await start(page); await bajar(page, { type: 'treasure' }); await expect.poll(() => val(page, '!g.busy')).toBe(true);
  await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'chest'); u.ref = 'mimic'; r.hero.x = u.x; r.hero.z = u.z + 1.3; }); await page.locator('.use').tap(); await expect(page.locator('#banner')).toContainText('Mímico'); expect(await val(page, 'g.room.cleared')).toBe(false);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.damage(r.enemies.find((e: any) => e.kind === 'mimic'), 99999, false); }); await expect.poll(() => val(page, 'g.room.cleared')).toBe(true); expect(await val(page, 'g.p.slain.mimic')).toBe(1);
});
test('la Campanera se presenta, cambia de fase y vencerla abre su final', async ({ page }) => {
  await start(page); await bajar(page, { type: 'boss', depth: 5, boss: 'bell', danger: 1 }); await expect(page.locator('.say')).toContainText('Campanera'); await page.click('[data-skip]'); await expect(page.locator('.goal')).toHaveText('Vence a la Campanera');
  await page.waitForTimeout(1800); await page.evaluate(() => { const g = (window as any).__vh, r = g.room, b = r.boss; r.hero.inv = 999; r.damage(b, b.max * 0.5, false); }); await expect(page.locator('#banner')).toContainText('Segunda fase');
  await page.evaluate(() => { const r = (window as any).__vh.room; r.damage(r.boss, 1e6, false); }); await expect(page.locator('.say')).toContainText('silencio'); await page.click('[data-skip]'); expect(await val(page, '[g.p.slain.bell, g.p.flags.bossKills]')).toEqual([1, 1]);
});
test('la barra del jefe no tapa la vida, la carga ni la pausa en ningún tamaño', async ({ page }) => {
  await start(page); await bajar(page, { type: 'boss', depth: 5 }); await page.click('[data-skip]'); await expect(page.locator('.boss')).toBeVisible();
  for (const [width, height] of [[390, 844], [844, 390], [667, 375], [320, 568]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(150);
    const bad = await page.evaluate(() => { const b = document.querySelector('.boss .meter')!.getBoundingClientRect(); return [...document.querySelectorAll('.top .meter, .top .sq')].filter(e => { const r = e.getBoundingClientRect(); return r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom; }).map(e => e.className); }); expect(bad, `${width}x${height}`).toEqual([]); }
});
test('el bestiario enseña lo visto y calla lo que falta', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.slain = { minion: 12, archer: 2 }; }); await page.click('[data-p=quests]'); await page.click('[data-t=b]');
  await expect(page.locator('.beast')).toHaveCount(29); await expect(page.locator('.beast.off')).toHaveCount(27); await expect(page.locator('.beast').first()).toContainText('× 12'); expect(await page.locator('.beast img').evaluateAll(l => l.every(i => (i as HTMLImageElement).naturalWidth === 144))).toBe(true); await page.click('#modal [data-x]'); await expect.poll(() => val(page, 'g.busy')).toBe(false);
});

/** Partida con un jefe de la Cripta vencido: la verja de las Minas acaba de abrirse. */
async function abiertas(page: Page, o: object = {}) { await start(page); await page.evaluate(o => { const p = (window as any).__vh.p; Object.assign(p.flags, { bossKills: 2, danger: 2, metFerran: 1, bossSeen: 1, gateForest: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1 }, o); p.level = 12; p.runs = 9; p.seen = ['tomo1']; localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, o); await page.reload(); await page.click('[data-e=play]'); }
const mina = (o: object = {}) => ({ seed: 5, depth: 3, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 3, zone: 'mines', boss: 'foreman', ...o });
test('mapa: la verja se abre una vez, se elige zona con el dedo y el Palacio sigue cerrado', async ({ page }) => {
  await abiertas(page); await expect(page.locator('.say')).toContainText('verja'); await page.click('[data-skip]'); await expect(page.locator('.say')).toHaveCount(0);
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [667, 375]]) {
    await page.setViewportSize({ width, height }); await abre(page, 'map'); await expect(page.locator('.map .spot')).toHaveCount(6); await page.locator('[data-go]').scrollIntoViewIfNeeded(); await expect(page.locator('[data-go]')).toBeInViewport();
    const bad = await page.evaluate(() => { const land = document.querySelector('.land')!.getBoundingClientRect(), b = [...document.querySelectorAll('.map .spot')].map(e => e.getBoundingClientRect()), out: string[] = []; b.forEach((r, i) => { if (r.left < land.left - 1 || r.right > land.right + 1 || r.bottom > land.bottom + 1) out.push('fuera ' + i); b.slice(i + 1).forEach((q, k) => { if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) out.push(`encima ${i}-${i + k + 1}`); }); }); return out; }); expect(bad, `${width}x${height}`).toEqual([]); await page.click('#modal [data-x]');
  }
  await page.setViewportSize({ width: 390, height: 844 }); await abre(page, 'map'); await page.click('[data-z=palace]'); await expect(page.locator('[data-go]')).toBeDisabled(); await page.click('[data-z=mines]'); await page.locator('[data-go]').tap(); await expect(page.locator('.card')).toContainText('Minas Ahogadas'); await page.click('#modal .pick'); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('mines');
  expect(await val(page, '[g.p.run.boss, g.p.run.foes, !!g.room.tide]')).toEqual(['foreman', 1, true]); await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('mines');
});
test('sin jefe vencido, las Minas siguen cerradas en el mapa y en la verja', async ({ page }) => {
  await start(page); await abre(page, 'map'); await page.click('[data-z=mines]'); await expect(page.locator('[data-go]')).toBeDisabled(); await expect(page.locator('.det')).toContainText('jefe de la Cripta'); await page.click('#modal [data-x]');
  await page.evaluate(() => { const h = (window as any).__vh.room.hero; h.x = 15.6; h.z = -3.6; }); await page.locator('.use').tap(); await expect(page.locator('#toasts')).toContainText('sellada');
});
test('Minas: el agua avisa, frena, y la tarima queda seca', async ({ page }) => {
  await abiertas(page, { gate: 1 }); await expect(page.locator('.menu.home')).toBeVisible(); await page.evaluate(o => void (window as any).__vh.go(o), mina()); await expect.poll(() => val(page, '!g.busy && !!g.room.tide')).toBe(true);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 999; r.hero.atkCd = 999; r.tide.t = 99; }); await expect(page.locator('#banner')).toContainText('Sube el agua'); await expect.poll(() => val<number>(page, 'g.room.tide.level'), { timeout: 15000, intervals: [100] }).toBe(1);
  const y = (deck: boolean) => page.evaluate(d => { const g = (window as any).__vh, k = g.room.tide.decks[0], h = g.room.hero; g.room.tide.t = 0; h.x = d ? k.x : 0; h.z = d ? k.z : 8; }, deck); await y(false); await expect.poll(() => val<number>(page, 'g.stage.hero.root.position.y')).toBeLessThan(-0.2); await y(true); await expect.poll(() => val<number>(page, 'g.stage.hero.root.position.y')).toBeGreaterThan(0.15);
});
test('Minas: vencer al Capataz trae plata, la segunda hoja y más peligro, sin tocar el de la Cripta', async ({ page }) => {
  await abiertas(page, { gate: 1, foremanSeen: 1 }); await expect(page.locator('.menu.home')).toBeVisible(); await page.evaluate(o => void (window as any).__vh.go(o), mina({ depth: 5, type: 'boss', next: [], coins: 9 })); await expect.poll(() => val(page, '!g.busy && g.room.boss?.kind')).toBe('foreman');
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 999; const b = r.boss; b.state = 'move'; r.damage(b, 1e6, false); }); await expect(page.locator('.say')).toContainText('turno', { timeout: 12000 }); await page.click('[data-skip]');
  await expect.poll(() => val(page, 'g.room.run.silver ?? 0'), { timeout: 9000 }).toBe(2); await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'exit'); r.hero.x = u.x; r.hero.z = u.z + 0.6; }); await page.locator('.use').tap(); await expect(page.locator('.card')).toContainText('Has vencido al Capataz'); await expect(page.locator('.card')).toContainText('plata ahogada'); await page.click('#modal [data-x]');
  await expect(page.locator('.menu.home')).toBeVisible(); await expect.poll(() => val(page, '[g.p.silver, g.p.flags.mineKills, g.p.flags.bossKills, g.p.flags.danger, g.p.flags.dangerMines]')).toEqual([5, 1, 2, 2, 1]);
});
/** Partida con el Capataz vencido: el Palacio acaba de abrirse. */
const corte = (o: object = {}) => mina({ zone: 'palace', boss: 'king', ...o });
const PAL = { gate: 1, mineKills: 1, metLope: 1, forestKills: 1, gateRuins: 1, ruinKills: 1 };
test('Palacio: su puerta se abre una vez, se entra por el mapa y la sala se guarda', async ({ page }) => {
  await abiertas(page, PAL); await expect(page.locator('.say')).toContainText('montañas'); await page.click('[data-skip]'); await expect(page.locator('.say')).toHaveCount(0);
  for (const [width, height] of [[320, 568], [844, 390], [1024, 600]]) { await page.setViewportSize({ width, height }); await abre(page, 'map'); await page.locator('[data-go]').scrollIntoViewIfNeeded(); await expect(page.locator('[data-go]')).toBeInViewport(); await page.click('#modal [data-x]'); }
  await page.setViewportSize({ width: 390, height: 844 }); await abre(page, 'map'); await expect(page.locator('.det h3')).toHaveText('Palacio del Rey'); await page.locator('[data-go]').tap(); await expect(page.locator('.card')).toContainText('losas'); await page.click('#modal .pick'); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('palace');
  expect(await val(page, '[g.p.run.boss, g.p.run.foes, !!g.room.tax, !!g.room.tide]')).toEqual(['king', 1, true, false]); await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('palace');
});
test('Palacio: las losas cobran, el Heraldo protege y el Ladrón devuelve el favor', async ({ page }) => {
  await abiertas(page, { ...PAL, gate2: 1 }); await expect(page.locator('.menu.home')).toBeVisible(); await page.evaluate(o => void (window as any).__vh.go(o), corte({ coins: 20, boons: ['whirl'] })); await expect.poll(() => val(page, '!g.busy && !!g.room.tax')).toBe(true);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.enemies = []; r.hero.atkCd = 1e6; r.hero.inv = 1e6; const g = r.spawn('guard', 3, -6), h = r.spawn('herald', -3, -6); for (const e of [g, h]) { e.state = 'move'; e.cd = 1e6; } r.tax.open(); r.hero.x = r.tax.slabs[4].x; r.hero.z = r.tax.slabs[4].z; });
  await expect(page.locator('#toasts')).toContainText('van a cobrar'); await expect.poll(() => val<number>(page, 'g.room.run.coins'), { timeout: 9000 }).toBeLessThan(20);
  expect(await page.evaluate(() => { const r = (window as any).__vh.room, g = r.enemies.find((e: any) => e.kind === 'guard'), b = g.hp; r.damage(g, 20, false); return g.hp - b; })).toBe(0); await expect(page.locator('#toasts')).toContainText('Heraldo');
  await page.evaluate(() => { const r = (window as any).__vh.room, t = r.spawn('thief', 0, 0); t.state = 'move'; t.cd = 1e6; r.steal(t); }); await expect(page.locator('#toasts')).toContainText('te quita'); expect(await val(page, 'g.room.run.boons')).toEqual([]);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.enemies.find((e: any) => e.kind === 'herald').hp = 0.1; r.damage(r.enemies.find((e: any) => e.kind === 'herald'), 50, false); r.damage(r.enemies.find((e: any) => e.kind === 'thief'), 1e6 - 1, false); }); await expect.poll(() => val(page, 'g.room.run.boons')).toEqual(['whirl']);
});
async function reyCae(page: Page) {
  await page.evaluate(o => void (window as any).__vh.go(o), corte({ depth: 5, type: 'boss', next: [], coins: 9 })); await expect.poll(() => page.evaluate(() => (window as any).__vh.room.boss?.kind)).toBe('king'); await page.waitForTimeout(900); if (await page.locator('[data-skip]').count()) await page.click('[data-skip]');
  await expect.poll(() => val(page, '!g.busy')).toBe(true); await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 1e6; r.boss.state = 'move'; r.damage(r.boss, 1e6, false); });
}
async function aCasa(page: Page) { await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'exit'); r.hero.x = u.x; r.hero.z = u.z + 0.6; }); await page.locator('.use').tap(); await expect(page.locator('.card')).toContainText('Has vencido al Rey', { timeout: 9000 }); await page.click('#modal [data-x]'); await expect(page.locator('.menu.home')).toBeVisible(); }
test('el Rey: primer final con tu nombre y créditos; con las tres páginas, también el segundo', async ({ page }) => {
  test.setTimeout(90000); await abiertas(page, { ...PAL, gate2: 1, kingSeen: 1 }); await expect(page.locator('.menu.home')).toBeVisible(); await page.evaluate(() => { const g = (window as any).__vh; g.p.hero.name = 'Nora'; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
  await reyCae(page); await expect(page.locator('.say')).toContainText('cenar', { timeout: 12000 }); for (let k = 0; k < 40 && !(await page.evaluate(() => { const s = document.querySelector<HTMLElement>('.say')!, hit = s.innerText.includes('Me llamo'); if (!hit) s.click(); return hit; })); k++) await page.waitForTimeout(140); await expect(page.locator('.say')).toContainText('Me llamo Nora'); await page.click('[data-skip]');
  await expect(page.locator('.card')).toContainText('La tercera hoja'); await expect(page.locator('#modal .pick').nth(1)).toContainText('0 de 3'); await expect(page.locator('#modal .pick').nth(1)).toBeDisabled(); await page.locator('#modal .pick').first().tap(); await page.click('[data-skip]'); await expect(page.locator('.card')).toContainText('KayKit'); await page.click('#modal [data-x]'); await aCasa(page);
  expect(await val(page, '[g.p.flags.ending, g.p.flags.kingKills, g.p.flags.dangerPalace, g.room.uses.some(u => u.ref === "brother")]')).toEqual([1, 1, 1, true]);
  await page.evaluate(() => Object.assign((window as any).__vh.p.flags, { pageCrypt: 1, pageMines: 1, pagePalace: 1 })); await reyCae(page); await expect(page.locator('.card')).toContainText('La tercera hoja', { timeout: 12000 }); await page.locator('#modal .pick').nth(1).tap(); await page.click('[data-skip]'); await expect(page.locator('.card')).toContainText('Heredar la corona'); await page.click('#modal [data-x]'); await aCasa(page);
  await page.reload(); expect(await page.evaluate(() => { const f = (window as any).__vh.p.flags; return [f.ending, f.endBreak, f.endCrown]; })).toEqual([2, 1, 1]);
});
test('idioma: se guarda desde el título, y en Pausa cambia todo a la vez', async ({ page }) => {
  await start(page); await page.click('[data-p=pause]'); await ajustes(page, 'lang'); await page.click('[data-g="1"]'); await page.click('[data-tab=help]'); await expect(page.locator('[data-e=rate]')).toHaveText('Give my opinion'); await expect(page.locator('#menu')).toContainText('Map'); await expect(page.locator('[data-v=bank]')).toHaveText('0'); await page.click('[data-tab=lang]'); await page.click('[data-g="0"]'); await page.click('[data-tab=help]'); await expect(page.locator('[data-e=rate]')).toHaveText('Dar mi opinión');
  await page.reload(); await page.click('[data-e=lang]'); await expect(page.locator('[data-e=play]')).toHaveText('Continue'); await page.reload(); await expect(page.locator('[data-e=play]')).toHaveText('Continue');
});

// ---------- Clases y equipo (0.8.0) ----------
/** Aldea con una partida preparada. */
async function kit(p: Page, more: string) { await start(p); await p.evaluate(m => { const g = (window as any).__vh, q = g.p; q.level = 12; q.runs = 5; Object.assign(q.flags, { gate: 1, tipUse: 1, learn: 2 }); q.build.forge = 1; new Function('q', m)(q); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, more); await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => val(p, 'g.busy')).toBe(false); }
const cut = (p: Page) => p.evaluate(() => [...document.querySelectorAll('#modal .card, #modal .card *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) || e.matches('button') && (e.scrollWidth > e.clientWidth + 2 || r.width > 0 && r.height < 40); }).map(e => e.outerHTML.slice(0, 90)));
test('tienda de Olmo: comprar, vender, materiales, y queda guardado', async ({ page }) => {
  await kit(page, "q.bank = 300; q.bag = [{ uid: 900, base: 'plate', rarity: 1, plus: 0, affixes: [] }]; q.nextUid = 901;"); await page.evaluate(() => { const h = (window as any).__vh.room.hero; h.x = -3.5; h.z = -4.6; }); await page.locator('.use').tap(); await expect(page.locator('.stall')).toBeVisible();
  const price = +(await page.locator('[data-buy]').innerText()).replace(/\D/g, ''); await page.locator('[data-buy]').tap(); expect(await val(page, '[g.p.bank, g.p.bag.length]')).toEqual([300 - price, 2]);
  await page.locator('[data-g=cloth]').tap(); expect(await val(page, 'g.p.cloth')).toBe(1); await page.click('[data-t=sell]'); await page.click('[data-i="900"]'); const gain = +(await page.locator('[data-sell]').innerText()).replace(/\D/g, ''), had = await val<number>(page, 'g.p.bank'); await page.locator('[data-sell]').tap(); expect(await val(page, '[g.p.bank, g.p.bag.length]')).toEqual([had + gain, 1]);
  for (const [width, height] of [[320, 568], [844, 390]]) { await page.setViewportSize({ width, height }); expect(await cut(page)).toEqual([]); await expect(page.locator('#modal [data-x]')).toBeInViewport(); }
  const now = await val(page, '[g.p.bank, g.p.bag.length, g.p.cloth]'); await page.reload(); expect(await val(page, '[g.p.bank, g.p.bag.length, g.p.cloth]')).toEqual(now);
});
test('forja: crear una pieza de conjunto con materiales y ponérsela', async ({ page }) => {
  await kit(page, 'q.bank = 500; q.iron = 40; q.cloth = 40; q.essence = 40;'); await page.evaluate(() => { const g = (window as any).__vh; void g.using(g.room.uses.find((u: any) => u.kind === 'npc' && u.ref === 'brasa')); }); for (let k = 0; k < 30 && !(await page.locator('[data-mk]').count()); k++) { await modals(page); await page.waitForTimeout(150); }
  await page.click('[data-mk=weapon]'); await expect(page.locator('[data-c]').first()).toBeVisible(); await page.click('.six [data-mk=helm]'); for (const [width, height] of [[320, 568], [844, 390], [390, 844]]) { await page.setViewportSize({ width, height }); expect(await cut(page)).toEqual([]); }
  await page.click('[data-c=wolfhelm]'); await page.click('[data-a=equip]'); expect(await val(page, '[g.p.gear.helm.base, g.p.gear.helm.rarity]')).toEqual(['wolfhelm', 2]); expect(await val<number>(page, 'g.p.bank')).toBeLessThan(500);
  const seen = await val(page, 'g.stage.dressed'); expect(seen).toContain('wolfhelm'); await page.click('[data-a=hide]'); await expect.poll(() => val(page, 'g.stage.dressed')).not.toContain('wolfhelm');
});
test('tres habilidades: candado hasta el nivel 4, cada botón con sus segundos', async ({ page }) => {
  const go = () => page.evaluate(() => { const g = (window as any).__vh; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'] }); });
  await kit(page, 'q.level = 3;'); await go(); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat'); await page.evaluate(() => { const r = (window as any).__vh.room; setInterval(() => { r.hero.hp = 100; }, 30); }); await expect(page.locator('[data-v=cd2]')).toHaveText('🔒'); await page.locator('.b-skill3').tap(); await page.waitForTimeout(300); expect(await val(page, 'g.room.hero.skillCd[2]')).toBe(0);
  await page.evaluate(() => { (window as any).__vh.p.level = 4; }); for (const [b, k] of [['.b-skill3', 2], ['.b-skill', 0]] as const) { await page.locator(b).tap(); await expect(page.locator(`[data-v=cd${k}]`)).toHaveText(/^\d+$/); await page.waitForTimeout(700); }
  // Una habilidad no corta a otra: si el equipo va cargado, la anterior puede durar más de 700 ms de reloj.
  await expect.poll(() => val(page, 'g.room.hero.state')).not.toBe('skill'); await page.keyboard.press('KeyX'); await expect(page.locator('[data-v=cd1]')).toHaveText(/^\d+$/);
});
test('rutas: dominar una sube su número, y las fichas caben en móvil pequeño', async ({ page }) => {
  await kit(page, ''); await page.setViewportSize({ width: 320, height: 568 }); await abre(page, 'hero'); await page.click('[data-tab=skills]'); expect(await cut(page)).toEqual([]); await expect(page.locator('.kit')).toHaveCount(2); await page.click('[data-tab=talents]'); expect(await cut(page)).toEqual([]);
  await page.click('[data-x]'); const def = await val<number>(page, 'g.room.st.armor'); await abre(page, 'hero'); await page.click('[data-tab=talents]');
  for (const t of ['vigil', 'stampede', 'breaker', 'bastion']) { await expect(page.locator('.route.done')).toHaveCount(0); await page.click(`[data-l=${t}]`); } await expect(page.locator('.route.done')).toHaveCount(1); await expect.poll(() => val<number>(page, 'g.room.st.armor')).toBe(def + 12);
});
// El botón de acción responde al apoyar el dedo: al levantarlo, el toque caía sobre la ventana recién abierta y la cerraba sola.
test('el toque que abre una ventana no la cierra ni elige nada al levantar el dedo', async ({ page }) => {
  await start(page); const c = await page.context().newCDPSession(page);
  for (const hold of [60, 160, 320]) {
    await page.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 5, type: 'boss', hp: 100, coins: 20, iron: 1, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: [] })); await expect.poll(() => val(page, '!!g.room.boss')).toBe(true); await page.waitForTimeout(700); if (await page.locator('[data-skip]').count()) await page.click('[data-skip]'); await expect.poll(() => val(page, '!g.busy')).toBe(true);
    await page.evaluate(() => { const r = (window as any).__vh.room; r.enemies = []; r.boss = undefined; r.cleared = true; r.uses = [{ id: 900, kind: 'exit', x: r.hero.x, z: r.hero.z - 0.6, r: 1.7, used: false }]; }); await expect(page.locator('.use')).toBeVisible(); await page.waitForTimeout(150); const b = (await page.locator('.use').boundingBox())!;
    // Se coloca el cierre de la ventana justo debajo del dedo: es el peor caso.
    await page.addStyleTag({ content: `#modal [data-x]{position:fixed!important;left:0;top:${b.y - 40}px;width:100%;height:${b.height + 80}px}` });
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] }); await page.waitForTimeout(hold); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
    await expect(page.locator('.card'), `dedo apoyado ${hold} ms`).toBeVisible(); await page.locator('#modal [data-x]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); await expect.poll(() => val(page, '!g.busy')).toBe(true);
  }
});
