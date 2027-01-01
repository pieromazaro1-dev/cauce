import { abre } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
/** Partida preparada: `flags` se suma a los avisos ya vistos y `more` a la partida. */
async function partida(page: Page, flags: object = {}, more: object = {}) {
  await page.goto('/'); await page.waitForSelector('[data-e=play]');
  await page.evaluate(([flags, more]) => { const p = (window as any).__vh.p; p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, bossKills: 2, bossSeen: 1, metFerran: 1, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1 }, flags); Object.assign(p, { level: 12, runs: 9 }, more); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }, [flags, more]);
  await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible();
}
const sala = (zone: string, o: object = {}) => ({ seed: 5, depth: 3, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 4, zone, boss: { forest: 'matron', ruins: 'archivist', palace: 'king' }[zone], ...o });
const ir = async (page: Page, zone: string, o: object = {}) => { await page.evaluate(o => void (window as any).__vh.go(o), sala(zone, o)); await expect.poll(() => val(page, 'g.room.place')).toBe(zone); };
const junto = async (page: Page, f: string) => { await page.evaluate(f => { const r = (window as any).__vh.room, u = r.uses.find(new Function('u', 'return ' + f)); r.hero.x = u.x; r.hero.z = u.z + 0.5; }, f); await page.locator('.use').tap(); };
const callar = async (page: Page) => { for (let k = 0; k < 6 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 1000 }).catch(() => {}); await page.waitForTimeout(200); } };

test('el Bosque se abre una vez tras la Cripta y se entra por su puerta', async ({ page }) => {
  await partida(page, { gateForest: 0 }); await expect(page.locator('.say')).toContainText('zarzas'); await callar(page); await expect.poll(() => val(page, 'g.busy')).toBe(false);
  await junto(page, 'u.kind === "crypt" && u.ref === "forest"'); await expect(page.locator('.card')).toContainText('Bosque de la Umbría'); await page.click('#modal .pick'); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('forest');
  expect(await val(page, '[g.p.run.boss, !!g.room.thorns, !!g.room.sun, g.room.enemies.every(e => !["minion", "archer", "guard", "mage"].includes(e.kind))]')).toEqual(['matron', true, false, true]); await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('forest');
});
test('sin vencer a su jefe, Bosque, Ruinas y Palacio dicen qué falta', async ({ page }) => {
  await partida(page, { bossKills: 0, gateForest: 0, gateRuins: 0, gate: 0, gate2: 0 }); await abre(page, 'map');
  for (const [z, falta] of [['forest', 'jefe de la Cripta'], ['ruins', 'Madre Zarza'], ['palace', 'Archivista']]) { await page.click(`[data-z=${z}]`); await expect(page.locator('[data-go]')).toBeDisabled(); await expect(page.locator('.det')).toContainText(falta); }
  await page.click('#modal [data-x]'); await junto(page, 'u.kind === "closed" && u.ref === "forest"'); await expect(page.locator('#toasts')).toContainText(/zarza/i);
});
test('una partida con el Palacio ya abierto lo conserva', async ({ page }) => {
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(() => { const p = JSON.parse(JSON.stringify((window as any).__vh.p)); p.hero = { cls: 'warrior', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.flags = { intro: 1, bossKills: 3, bossSeen: 1, mineKills: 1, metFerran: 1, gate: 1, gate2: 1, danger: 3 }; p.level = 14; p.bank = 77; p.runs = 12; delete p.zones; delete p.remedy; delete p.track; p.build = { forge: 1, tavern: 1, church: 0 }; localStorage.setItem('valdehondo.partida', JSON.stringify(p)); });
  await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible(); await page.waitForTimeout(500); await callar(page); await abre(page, 'map'); await page.click('[data-z=palace]'); await expect(page.locator('[data-go]')).toBeEnabled();
  expect(await val(page, '[g.p.level, g.p.bank, g.p.flags.danger, g.p.build.forge, g.p.build.tower ?? 0]')).toEqual([14, 77, 3, 1, 0]);
});
test('Bosque: la zarza avisa, crece, pincha y se corta de un golpe', async ({ page }) => {
  await partida(page); await ir(page, 'forest'); await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.evaluate(() => { const r = (window as any).__vh.room; r.enemies = []; const e = r.spawn('stag', 0, -8); e.state = 'rest'; e.t = -1e9; r.hero.atkCd = 1e9; r.hero.x = 0; r.hero.z = 6; r.thorns.list = []; r.thorns.grow(0, 6, 1.2, 60); });
  const hp = await val<number>(page, 'g.room.hero.hp'); await expect.poll(() => val<number>(page, 'g.room.hero.hp'), { timeout: 9000 }).toBeLessThan(hp); await page.evaluate(() => { (window as any).__vh.room.hero.atkCd = 0; }); await expect.poll(() => val(page, 'g.p.flags.cuts ?? 0'), { timeout: 9000 }).toBeGreaterThan(0);
});
test('Ruinas: el obelisco avisa, gira y quema', async ({ page }) => {
  await partida(page); await ir(page, 'ruins'); await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.evaluate(() => { const r = (window as any).__vh.room; r.enemies = []; const e = r.spawn('statue', 4, -8); e.state = 'rest'; e.t = -1e9; r.hero.atkCd = 1e9; r.hero.x = 0; r.hero.z = 3; r.sun.t = 99; });
  const hp = await val<number>(page, 'g.room.hero.hp'); await expect.poll(() => val(page, 'g.room.sun.phase')).toBe('warn'); await expect(page.locator('#toasts')).toContainText('columnas'); expect(await val(page, 'g.room.hero.hp')).toBe(hp); await expect.poll(() => val<number>(page, 'g.room.hero.hp'), { timeout: 12000 }).toBeLessThan(hp);
});
for (const [zone, kind, nombre, fin, flag] of [['forest', 'matron', 'La Madre Zarza', 'huerto', 'forestKills'], ['ruins', 'archivist', 'El Archivista', 'Préstamo', 'ruinKills']] as const) test(`${nombre}: se presenta, cambia de fase, cae y abre la zona siguiente`, async ({ page }) => {
  test.setTimeout(60000); await partida(page, zone === 'forest' ? { gateRuins: 0 } : { forestKills: 1, gate2: 0 }); await ir(page, zone, { depth: 5, type: 'boss', next: [], coins: 9 }); await expect(page.locator('.say')).toBeVisible(); await callar(page); await expect(page.locator('.goal')).toContainText(nombre.replace(/^(El|La) /, ''));
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 1e6; r.boss.state = 'move'; r.boss.hp = r.boss.max * 0.5; r.damage(r.boss, 1, false); }); await expect.poll(() => val<number>(page, 'g.room.boss.phase')).toBeGreaterThan(0); await page.waitForTimeout(2500); expect(await val(page, 'g.room.boss.kind')).toBe(kind);
  await page.evaluate(() => { const r = (window as any).__vh.room; r.hero.inv = 1e6; r.boss.state = 'move'; r.damage(r.boss, 1e6, false); }); await expect(page.locator('.say')).toContainText(fin, { timeout: 12000 }); await callar(page); await expect.poll(() => val(page, 'g.busy')).toBe(false); await junto(page, 'u.kind === "exit"'); await expect(page.locator('.card')).toContainText('Has vencido', { timeout: 9000 }); await page.click('#modal [data-x]');
  await expect(page.locator('.menu.home')).toBeVisible(); expect(await val(page, `[g.p.flags.${flag}, g.p.zones.${zone}.wins, g.p.zones.${zone}.best]`)).toEqual([1, 1, 6]); await expect(page.locator('.say')).toBeVisible({ timeout: 9000 }); await callar(page); await abre(page, 'map'); await page.click(`[data-z=${zone === 'forest' ? 'ruins' : 'palace'}]`); await expect(page.locator('[data-go]')).toBeEnabled();
});
test('piedra de camino: vuelve a casa con todo, y con la torre se empieza desde ella', async ({ page }) => {
  test.setTimeout(60000); await partida(page, { metIria: 1 }, { build: { forge: 1, tavern: 0, church: 0, tower: 0, market: 0, chapel: 0 }, bank: 200, iron: 20 }); await page.evaluate(() => void (window as any).__vh.go({ seed: 5, depth: 3, type: 'story', hp: 100, coins: 12, iron: 3, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['combat', 'elite'], danger: 0, foes: 4, zone: 'forest', boss: 'matron' }));
  await expect.poll(() => val(page, '!g.busy && g.room.place')).toBe('forest'); await junto(page, 'u.ref === "way"'); await expect(page.locator('.card')).toContainText('Piedra de camino'); await page.click('#modal .pick'); await page.waitForTimeout(600); if (await page.locator('#modal [data-x]').count()) await page.click('#modal [data-x]'); await expect(page.locator('.menu.home')).toBeVisible();
  expect(await val(page, '[g.p.zones.forest.best >= 4, g.p.run]')).toEqual([true, null]); await expect.poll(() => val(page, 'g.p.flags.q_iria')).toBe(1); const bank = await val<number>(page, 'g.p.bank'); expect(bank).toBe(232); await callar(page);
  await junto(page, 'u.kind === "site" && u.ref === "tower"'); await page.click('#modal .pick'); await expect.poll(() => val(page, '[g.p.build.tower, g.p.flags.q_tower, g.p.bank]')).toEqual([1, 1, bank - 60]); await expect.poll(() => val(page, 'g.busy')).toBe(false);
  await page.evaluate(() => { (window as any).__vh.p.zones.forest.way = 1; }); await abre(page, 'map'); await page.click('[data-z=forest]'); await expect(page.locator('.det')).toContainText('atajo'); await page.click('[data-go]'); await page.locator('#modal .pick').first().click(); await expect(page.locator('.card')).toContainText(/piedra/i); await page.locator('#modal .pick', { hasText: /piedra/i }).first().click(); await expect.poll(() => val<number>(page, 'g.room.run?.depth ?? 0'), { timeout: 9000 }).toBe(3);
});
test('reconstruir da cosas jugables: mercado, capilla y botica', async ({ page }) => {
  await partida(page, { metTeo: 1 }, { build: { forge: 1, tavern: 1, church: 0, tower: 0, market: 0, chapel: 0 }, bank: 900, cloth: 30, essence: 20, iron: 30 });
  const goods = await page.evaluate(() => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'shop'); r.hero.x = u.x; r.hero.z = u.z + 0.6; }); void goods; await page.locator('.use').tap(); await expect(page.locator('[data-again]')).toHaveCount(0); await page.click('#modal [data-x]');
  for (const id of ['market', 'chapel', 'church']) { await expect.poll(() => val(page, 'g.busy')).toBe(false); await junto(page, `u.kind === "site" && u.ref === "${id}"`); await page.click('#modal .pick'); await expect.poll(() => val(page, `g.p.build.${id}`)).toBe(1); }
  await expect.poll(() => val(page, 'g.busy')).toBe(false); await page.waitForTimeout(400); await junto(page, 'u.kind === "shop"'); const before = await val(page, 'g.p.bank'); await page.click('[data-again]'); await expect.poll(() => val<number>(page, 'g.p.bank')).toBeLessThan(before as number); await page.click('#modal [data-x]');
});
test('Ágata cura: pociones gratis y un remedio por expedición', async ({ page }) => {
  await partida(page, {}, { bank: 200, cloth: 10, essence: 6, potions: 0, build: { forge: 1, tavern: 1, church: 1, tower: 0, market: 0, chapel: 0 } });
  for (let k = 0; k < 9 && !(await page.locator('.care').count()); k++) { await junto(page, 'u.ref === "agata"'); await page.waitForTimeout(400); await callar(page); await page.waitForTimeout(300); } await expect(page.locator('.care')).toBeVisible();
  for (const [width, height] of [[320, 568], [844, 390], [390, 844]]) { await page.setViewportSize({ width, height }); const wide = await page.evaluate(() => [...document.querySelectorAll('.care button')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth || r.left < 0 || r.height < 44; }).length); expect(wide, `${width}`).toBe(0); }
  await page.click('[data-fill]'); expect(await val<number>(page, 'g.p.potions')).toBeGreaterThan(1); await expect(page.locator('[data-fill]')).toBeDisabled(); await page.locator('[data-b]:enabled').first().click(); expect(await val(page, '!!g.p.remedy')).toBe(true); await expect(page.locator('.care')).toContainText('listo'); await page.click('#modal [data-x]');
  await page.reload(); expect(await val(page, '!!g.p.remedy')).toBe(true);
});
test('misiones: principal y secundarias, seguir una mueve el marcador de la aldea', async ({ page }) => {
  await partida(page, { q_boss: 1, q_ferran: 1 }); await page.waitForTimeout(400); await expect(page.locator('.goal')).toHaveText('Entra en el Bosque'); await expect(page.locator('.mark.aim')).toHaveCount(1);
  for (const [width, height] of [[320, 568], [844, 390], [390, 844]]) { await page.setViewportSize({ width, height }); await page.click('[data-p=quests]'); await expect(page.locator('.card')).toContainText('Lo que sé'); await page.click('[data-t=q]'); await expect(page.locator('.card')).toContainText('Secundarias'); const bad = await page.evaluate(() => [...document.querySelectorAll('#modal button')].filter(b => { const r = b.getBoundingClientRect(); return r.right > innerWidth || r.left < 0 || r.height < 44; }).length); expect(bad, `${width}`).toBe(0); await page.click('#modal [data-x]'); }
  await page.click('[data-p=quests]'); await page.click('[data-t=q]'); await page.click('[data-f=iron]'); expect(await val(page, 'g.p.track')).toBe('iron'); await page.click('#modal [data-x]'); await expect(page.locator('.goal')).toHaveText('Entra en la Cripta'); await expect(page.locator('.mark.aim')).toHaveCount(1); await page.reload(); expect(await val(page, 'g.p.track')).toBe('iron');
});
test('quien se encuentra en Bosque y Ruinas vive luego en la aldea', async ({ page }) => {
  await partida(page, { metIria: 1, metTeo: 1 }); for (const [who, name] of [['iria', 'Iria'], ['teo', 'Teo']]) { await expect.poll(() => val(page, 'g.busy')).toBe(false); await junto(page, `u.ref === "${who}"`); await expect(page.locator('.say')).toContainText(name); await callar(page); await page.waitForTimeout(300); if (await page.locator('#modal [data-x]').count()) await page.click('#modal [data-x]'); }
});

// Las seis capas visuales: cada zona pinta sin avisos, con su color, y los escalones de calidad no rompen nada.
test('capas visuales: color propio por zona, reflejos y todos los escalones de calidad sin errores', async ({ page }) => {
  const noise: string[] = []; page.on('console', m => { if (m.type() === 'warning') noise.push(m.text()); }); await partida(page); const seen = new Set<string>(), tone = () => val<string>(page, 'JSON.stringify([g.stage.lens.final.uniforms.low.value, g.stage.lens.final.uniforms.high.value])'); seen.add(await tone());
  for (const z of ['crypt', 'mines', 'palace', 'forest', 'ruins']) { await ir(page, z); await page.waitForTimeout(300); seen.add(await tone()); }
  expect(seen.size).toBe(6); await ir(page, 'palace');
  for (const q of [1, 2, 3, 4, 5, 0]) { await page.evaluate(q => (window as any).__vh.stage.quality(q), q); await page.waitForTimeout(150); expect(await val(page, 'g.stage.calls')).toBeGreaterThan(10); }
  expect(noise.filter(n => /THREE|WebGL|shader/i.test(n))).toEqual([]);
});
// Un material compartido entre una malla suelta y otra repetida obliga a recalcularlo en cada fotograma: así se perdió fluidez una vez.
test('ningún material se recalcula en cada fotograma', async ({ page }) => {
  await partida(page); for (const z of ['palace', 'forest']) { await ir(page, z); await page.waitForTimeout(900);
    expect(await page.evaluate(async () => { const st = (window as any).__vh.stage; let n = 0; const seen = new Set<any>(); st.scene.traverse((o: any) => { for (const m of [].concat(o.material ?? []) as any[]) if (!seen.has(m)) { seen.add(m); const f = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => { n++; return f(); }; } }); await new Promise<void>(r => { let k = 0; const f = () => ++k < 40 ? requestAnimationFrame(f) : r(); f(); }); return n; })).toBeLessThan(30); }
});
test('los rótulos del mapa caen sobre su sitio en vertical y en apaisado', async ({ page }) => {
  await page.goto('/'); await page.waitForSelector('[data-e=play]'); await page.evaluate(() => { const p = (window as any).__vh.p; p.hero = { cls: 'mage', sex: 'f', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.runs = 3; Object.assign(p.flags, { intro: 1, seen_forest: 1, seen_mines: 1, seen_ruins: 1, seen_palace: 1, world: 1, bossKills: 2, news: 4, gate: 1 }); localStorage.setItem('valdehondo.partida', JSON.stringify(p)); }); await page.reload(); await page.locator('[data-e=play]').tap(); await expect(page.locator('.menu.home')).toBeVisible(); await page.waitForTimeout(500); for (let k = 0; k < 8 && await page.locator('[data-skip]').count(); k++) { await page.locator('[data-skip]').first().click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(200); }
  await abre(page, 'map'); for (const [width, height] of [[360, 640], [844, 390], [960, 540], [1280, 720]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(150); const [land, svg] = await Promise.all([page.locator('.map .land').boundingBox(), page.locator('.map .land svg').boundingBox()]); expect(Math.abs(land!.height - svg!.height), `${width}x${height}`).toBeLessThan(4); }
});
