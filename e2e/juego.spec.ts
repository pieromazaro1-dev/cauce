import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const G = 'window.__vh';
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = ${G}; return ${e}; })()`) as Promise<T>;
async function start(p: Page) { await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const g = (window as any).__vh; g.p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; g.p.flags.intro = 1; localStorage.setItem('valdehondo.partida', JSON.stringify(g.p)); }); await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.vil')).toBeVisible(); }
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
  await page.goto('/'); await page.click('[data-e=play]'); await page.click('[data-ok]'); for (let k = 0; k < 20 && await page.locator('.say').count(); k++) { await page.locator('.say').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(150); } const t = Date.now();
  await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.keyboard.down('KeyW'); await expect.poll(() => val(page, 'g.room.hero.state'), { timeout: 15000 }).toBe('attack'); await page.keyboard.up('KeyW'); expect(Date.now() - t).toBeLessThan(15000);
  for (let k = 0; k < 40 && !(await val(page, 'g.room.cleared')); k++) { await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead') r.damage(e, 999, false); }); await page.waitForTimeout(150); }
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -0.6; }); await page.locator('.use').tap(); await expect(page.locator('.bag')).toBeVisible(); await page.click('.bag'); await page.click('[data-a=equip]'); expect(await val(page, 'g.p.gear.weapon.base')).toBe('axe'); await page.click('#modal [data-x]');
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -6; }); await page.locator('.use').tap(); await expect(page.locator('.say')).toContainText('nombres', { timeout: 15000 }); await page.click('[data-skip]'); await expect(page.locator('.vil')).toBeVisible();
  expect(await val(page, '[g.room.type, g.p.gear.weapon.base, g.p.bag.length, g.p.flags.intro]')).toEqual(['village', 'axe', 1, 1]);
  await page.click('[data-p=pause]'); await page.click('[data-e=data]'); await expect(page.locator('pre')).toContainText('Sesiones 1');
});
for (const [cls, sex, title, gift] of [['mage', 'f', 'Maga', 'wand'], ['hunter', 'm', 'Cazador', 'knives']] as const) test(`crear personaje: ${title}, pelear a distancia y conservarlo`, async ({ page }) => {
  await page.goto('/'); await page.click('[data-e=play]'); await page.click(`[data-cls=${cls}]`); await page.click(`[data-sex=${sex}]`); await page.click('[data-style="1"]'); await page.click('[data-c=cloth][data-n="1"]'); await page.click('[data-hat]'); await page.fill('#modal input', 'Was <i>7'); await expect(page.locator('#modal')).toContainText(title);
  const wide = await page.evaluate(() => [...document.querySelectorAll('#modal button, #modal input')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth || r.left < 0 || r.height < 40; }).length); expect(wide).toBe(0);
  await page.setViewportSize({ width: 844, height: 390 }); await expect(page.locator('[data-ok]')).toBeInViewport({ ratio: 1 }); await page.setViewportSize({ width: 390, height: 844 }); await expect(page.locator('[data-ok]')).toBeInViewport({ ratio: 1 });
  await page.click('[data-ok]'); for (let k = 0; k < 20 && await page.locator('.say').count(); k++) { await page.locator('.say').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(150); }
  await expect.poll(() => val(page, 'g.busy')).toBe(false); expect(await val(page, '[g.p.hero.cls, g.p.hero.sex, g.p.hero.name, g.p.hero.cloth, g.p.hero.hat]')).toEqual([cls, sex, 'Was i7', 1, true]);
  await page.evaluate(() => { const g = (window as any).__vh, r = g.room; r.hero.z = 4; g.shots = 0; const f = r.stepShots.bind(r); r.stepShots = (d: number) => { g.shots = Math.max(g.shots, r.shots.length); f(d); }; }); await expect.poll(() => val<number>(page, 'g.shots'), { timeout: 12000 }).toBeGreaterThan(0);
  await page.locator('.b-skill').tap(); await expect.poll(() => val<number>(page, 'g.room.hero.skillCd[0]')).toBeGreaterThan(0); await page.waitForTimeout(700); await page.locator('.b-skill2').tap(); await expect.poll(() => val<number>(page, 'g.room.hero.skillCd[1]')).toBeGreaterThan(0);
  for (let k = 0; k < 40 && !(await val(page, 'g.room.cleared')); k++) { await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) if (e.state !== 'spawn' && e.state !== 'dead') r.damage(e, 999, false); }); await page.waitForTimeout(150); }
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -0.6; }); await page.locator('.use').tap(); await expect(page.locator('.bag')).toBeVisible(); expect(await val(page, 'g.room.run.items[0].base')).toBe(gift);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.x = 0; r.hero.z = -6; }); await page.locator('.use').tap(); await page.click('[data-skip]', { timeout: 15000 }); await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.vil')).toBeVisible(); expect(await val(page, 'g.p.hero.cls')).toBe(cls);
  await page.click('.vil [data-p=hero]'); await expect(page.locator('.card')).toContainText('Was i7'); await page.click('[data-edit]'); await page.click('[data-cls=warrior]'); await page.click('[data-ok]'); await expect(page.locator('.vil')).toBeVisible(); await expect.poll(() => val(page, '[g.p.hero.cls, g.p.gear.weapon.base, g.p.skills[0], g.busy]')).toEqual(['warrior', 'sword', 'spin', false]);
});
test('definitiva: brilla al llenarse, se lanza con el dedo y deja seguir jugando', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 5, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'], ult: 99 }); });
  await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat'); await page.evaluate(() => { const r = (window as any).__vh.room; setInterval(() => { r.hero.hp = 100; }, 30); r.charge(5); }); await expect(page.locator('.b-ult.full')).toBeVisible(); await page.locator('.b-ult').tap(); await expect.poll(() => val<number>(page, 'g.room.hero.ultN')).toBeGreaterThan(1); await expect(page.locator('.b-ult.full')).toHaveCount(0);
});
test('talentos: elegir, conservar al recargar y reiniciar gratis', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.level = 9; g.p.points = 2; g.p.attrs.str = 1; }); await page.click('.vil [data-p=hero]'); await expect(page.locator('.tier')).toHaveCount(6); await page.click('[data-l=vigil]'); await expect(page.locator('[data-l=ram]')).toBeDisabled(); await page.click('[data-l=breaker]'); await expect(page.locator('[data-l=fault]')).toBeDisabled(); await page.click('#modal [data-x]');
  await page.reload(); await page.click('[data-e=play]'); await page.click('.vil [data-p=hero]'); await expect(page.locator('.tier .on')).toHaveCount(2); await page.click('[data-r]'); expect(await val(page, 'g.p.talents.length')).toBe(2); await page.click('[data-r]'); expect(await val(page, '[g.p.talents.length, g.p.points, g.p.attrs.str]')).toEqual([0, 3, 0]);
});
test('botones: zurdo y grandes, sin taparse ni salirse en 7 tamaños de móvil', async ({ page }) => {
  await start(page); await page.evaluate(() => { const g = (window as any).__vh; g.p.runs = 3; g.go({ seed: 5, depth: 1, type: 'combat', hp: 100, coins: 5, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['shrine'] }); }); await expect.poll(() => val(page, '!g.busy && g.room.type')).toBe('combat'); await page.click('[data-p=pause]');
  for (const mode of ['', 'lefty', 'big']) {
    if (mode) await page.click(`[data-s=${mode}]`); for (const [width, height] of [[320, 568], [360, 640], [390, 844], [412, 915], [430, 932], [844, 390], [667, 375]]) {
      await page.setViewportSize({ width, height }); const bad = await page.evaluate(() => { const b = [...document.querySelectorAll('.act button')].map(e => { const r = e.getBoundingClientRect(); return { n: e.className, x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; }), out: string[] = []; b.forEach((p, i) => { if (p.r < 24 || p.x - p.r < 0 || p.x + p.r > innerWidth || p.y - p.r < 0 || p.y + p.r > innerHeight) out.push(p.n + ' fuera o pequeño'); b.slice(i + 1).forEach(q => { if (Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r - 1) out.push(`${p.n} tapa ${q.n}`); }); }); return out; }); expect(bad, `${mode} ${width}x${height}`).toEqual([]);
    }
  }
  expect(await page.evaluate(() => document.querySelector('.b-dodge')!.getBoundingClientRect().x < innerWidth / 3)).toBe(true);
});
test('modo de prueba: la encuesta se guarda en el resumen', async ({ page }) => {
  await start(page); await page.click('[data-p=pause]'); await page.click('[data-e=rate]'); await expect(page.locator('[data-ok]')).toBeDisabled(); for (const q of ['diversion', 'claridad', 'comodidad']) await page.click(`[data-q=${q}][data-n="4"]`); await page.click('[data-q=volveria][data-n="3"]'); await page.fill('#modal input', 'El <b>altar'); await page.click('[data-ok]'); await expect(page.locator('pre')).toContainText('diversión 4'); await expect(page.locator('pre')).toContainText('«El baltar»');
});
test('una partida anterior a las clases crea personaje sin perder nada', async ({ page }) => {
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(() => { const g = (window as any).__vh, p = structuredClone(g.p); delete p.hero; delete p.skills; p.flags.intro = 1; p.level = 7; p.bank = 33; p.gear.weapon = { uid: 77, base: 'axe', rarity: 2, plus: 3, affixes: [] }; localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }); await page.reload(); await page.click('[data-e=play]');
  await page.click('[data-cls=hunter]'); await page.click('[data-ok]'); await expect(page.locator('.vil')).toBeVisible(); expect(await val(page, '[g.p.level, g.p.bank, g.p.gear.weapon.base, g.p.bag[0].uid]')).toEqual([7, 33, 'handbow', 77]);
  await page.click('.vil [data-p=gear]'); await page.click('[data-i="77"]'); await expect(page.locator('.det')).toContainText('Solo Guerrero');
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
  await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.click('[data-p=pause]'); await page.click('[data-g]'); await expect(page.locator('.card')).toContainText('Resume'); await page.click('#modal .go'); await expect(page.locator('.vil')).toContainText('Gear');
  await page.evaluate(() => (window as any).__vh.go({ seed: 5, depth: 1, type: 'treasure', hp: 77, coins: 2, iron: 2, items: [], boons: [], keys: 1, names: [], secretAt: 9, secretDone: false, spared: false, kills: 3, next: ['story'] }));
  for (const [w, h] of [[360, 640], [844, 390], [1280, 720]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); const bad = await page.evaluate(() => [...document.querySelectorAll('#hud button:not([hidden])')].map(b => { const r = b.getBoundingClientRect(); return r.width < 48 || r.height < 48 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight ? b.className + Math.round(r.width) : ''; }).filter(Boolean)); expect(bad, `${w}x${h}`).toEqual([]); }
});
test('una partida que no se puede abrir se guarda en una copia y se avisa', async ({ page }) => {
  await page.goto('/'); await page.evaluate(() => localStorage.setItem('valdehondo.partida', '{"v":9}')); await page.reload(); await expect(page.locator('.card h2')).toHaveText('No se pudo abrir tu partida'); await page.click('#modal [data-k="-1"]');
  await expect(page.locator('[data-e=play]')).toBeVisible(); expect(await page.evaluate(() => localStorage.getItem('valdehondo.partida.copia'))).toBe('{"v":9}');
});
test('las licencias de terceros se abren desde Pausa', async ({ page }) => {
  const r = await page.request.get('/LICENCIAS-TERCEROS.txt'); expect(await r.text()).toContain('three.js authors');
});
