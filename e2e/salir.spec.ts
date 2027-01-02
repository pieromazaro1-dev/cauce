import { expect, test, type Browser, type Page } from '@playwright/test';
/** Salir a la pantalla principal (1.9): una prueba por lugar, con dedo, ratón y teclado, volviendo con «Continuar» y también recargando. */
const errors: string[] = []; test.beforeEach(() => { errors.length = 0; }); test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>, free = (p: Page) => expect.poll(() => val(p, '!g.busy && !!g.room'), { timeout: 20000 }).toBe(true);
type Hand = 'dedo' | 'ratón' | 'teclado'; const HANDS: Hand[] = ['dedo', 'ratón', 'teclado'];
async function open(browser: Browser, baseURL: string | undefined, hand: Hand, intro = 1) {
  const touch = hand === 'dedo', x = await browser.newContext({ baseURL, locale: 'es-ES', ...(touch ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 }, hasTouch: false, isMobile: false, deviceScaleFactor: 1 }) }), p = await x.newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); await p.goto('/'); await p.waitForSelector('[data-e=play]');
  await p.evaluate(intro => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Prueba', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; if (intro) { q.level = 6; q.runs = 4; q.bank = 200; q.seen = ['tomo1']; Object.assign(q.flags, { intro: 1, learn: 2, gate: 1, gateForest: 1, gateRuins: 1, gate2: 1, chapter: 9, news: 99 }); } localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, intro); await p.reload(); await p.waitForSelector('[data-e=play]');
  /** Pulsa algo de la ventana con la mano que toca. El teclado llega con Tab y pulsa con Intro. */
  const hit = async (s: string) => { const b = p.locator(s).first(); await expect(b).toBeVisible(); if (touch) return b.tap(); if (hand === 'ratón') return b.click(); for (let k = 0; k < 40 && !await b.evaluate(e => e === document.activeElement); k++) await p.keyboard.press('Tab'); await expect(b).toBeFocused(); await p.keyboard.press('Enter'); };
  const pause = async () => { if (hand === 'teclado') await p.keyboard.press('Escape'); else await hit('[data-p=pause]'); await expect(p.locator('#modal [data-e=quit]')).toBeVisible(); }, play = async () => { await hit('#modal [data-e=play]'); await free(p); };
  /** Sale. `warn`: lo que se avisa antes. De paso comprueba que «Quedarme» no sale y que el foco cae ahí. */
  const leave = async (warn: RegExp) => { await pause(); await hit('#modal [data-e=quit]'); await expect(p.locator('#modal .card')).toContainText(warn); await expect(p.locator('#modal [data-k="-1"]')).toBeFocused(); await hit('#modal [data-k="-1"]'); await expect(p.locator('#modal [data-e=quit]')).toBeVisible(); await hit('#modal [data-e=quit]'); await hit('#modal [data-k="0"]'); await expect(p.locator('.title-in')).toBeVisible(); await expect(p.locator('#hud')).toBeHidden(); };
  await play(); return { p, hit, pause, play, leave, end: () => x.close() };
}
const RUN = { seed: 5, depth: 1, type: 'combat', hp: 100, coins: 20, iron: 1, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: false, spared: false, kills: 0, next: ['combat', 'rest'] };
for (const hand of HANDS) {
  test(`aldea, con ${hand}: dice que se guarda, sale y vuelve con todo igual`, async ({ browser, baseURL }) => {
    const { p, play, leave, end } = await open(browser, baseURL, hand); await p.evaluate(() => { const g = (window as any).__vh; g.p.bank = 77; g.p.iron = 9; });
    for (const again of [false, true]) { await leave(/se guarda antes de salir/); expect(await p.evaluate(() => { const q = JSON.parse(localStorage.getItem('valdehondo.partida')!); return [q.bank, q.iron]; })).toEqual([77, 9]); if (again) { await p.reload(); await p.waitForSelector('[data-e=play]'); } await play(); expect(await val(p, '[g.room.type, !!g.room.region, g.p.bank, g.p.iron]')).toEqual(['village', false, 77, 9]); await expect(p.locator('.menu.home')).toBeVisible(); } await end();
  });
  test(`camino, con ${hand}: avisa, sale y se vuelve a la aldea`, async ({ browser, baseURL }) => {
    test.setTimeout(70000); const { p, play, leave, end } = await open(browser, baseURL, hand);
    for (const again of [false, true]) { await p.evaluate(() => void (window as any).__vh.walk('forest')); await expect.poll(() => val(p, '!g.busy && g.room.region')).toBe('forest'); await p.evaluate(() => { const g = (window as any).__vh; g.trip.coins = 12; g.p.bank = 81; }); await leave(/apareces en la aldea.*puede perderse/); if (again) { await p.reload(); await p.waitForSelector('[data-e=play]'); } await play(); expect(await val(p, '[g.room.type, !!g.room.region, g.p.bank, !!g.trip]')).toEqual(['village', false, 81, false]); } await end();
  });
  test(`sala, con ${hand}: avisa, sale y se repite la misma sala`, async ({ browser, baseURL }) => {
    test.setTimeout(70000); const { p, play, leave, end } = await open(browser, baseURL, hand); await p.evaluate(r => void (window as any).__vh.go(r), RUN); await expect.poll(() => val(p, '!g.busy && !!g.room.run')).toBe(true);
    for (const again of [false, true]) { await p.evaluate(() => { const g = (window as any).__vh; g.room.run.coins = 99; g.p.level = 9; }); await leave(/repites esta sala/); await expect(p.locator('#modal [data-e=play]')).toHaveText('Continuar la expedición'); if (again) { await p.reload(); await p.waitForSelector('[data-e=play]'); } await play(); expect(await val(p, '[g.room.run.depth, g.room.type, g.room.run.seed, g.room.run.coins, g.p.level]')).toEqual([1, 'combat', 5, 20, 6]); } await end();
  });
  test(`prólogo, con ${hand}: avisa, sale y empieza desde el principio`, async ({ browser, baseURL }) => {
    test.setTimeout(70000); const { p, play, leave, end } = await open(browser, baseURL, hand, 0); expect(await val(p, 'g.room.hold')).toBe(true);
    for (const again of [false, true]) { const from = await val<number[]>(p, '[g.room.hero.x, g.room.hero.z]'); await p.keyboard.down('KeyW'); await expect.poll(() => val(p, 'g.lesson.step'), { timeout: 20000 }).not.toBe('move'); await p.keyboard.up('KeyW'); await leave(/se empieza de nuevo/); await expect(p.locator('.coach')).toHaveCount(0); if (again) { await p.reload(); await p.waitForSelector('[data-e=play]'); } await play(); expect(await val(p, '[g.room.run.prologue, g.lesson.step, g.room.hold]')).toEqual([true, 'move', true]); const now = await val<number[]>(p, '[g.room.hero.x, g.room.hero.z]'); expect(Math.hypot(now[0] - from[0], now[1] - from[1])).toBeLessThan(0.3); } await end();
  });
}
test('Pesadilla: se vuelve al mismo piso', async ({ browser, baseURL }) => {
  const { p, play, leave, end } = await open(browser, baseURL, 'dedo'); await p.evaluate(r => void (window as any).__vh.go({ ...r, night: 3, mods: [], zone: 'forest' }), RUN); await expect.poll(() => val(p, '!g.busy && !!g.room.run')).toBe(true); await leave(/repites esta sala/); await play(); expect(await val(p, '[g.room.run.night, g.room.run.depth]')).toEqual([3, 1]); await end();
});
test('salir y continuar cinco veces no duplica sonidos, rótulos ni cosas en la escena', async ({ browser, baseURL }) => {
  test.setTimeout(150000); const { p, play, leave, end } = await open(browser, baseURL, 'dedo'); await p.evaluate(() => { const w = window as any, P = AudioBufferSourceNode.prototype, go = P.start, no = P.stop; w.__on = 0; /* Solo los que se quedan: un tambor también usa un bucle, pero nace con la hora de parar puesta. */ const on = new Set<AudioBufferSourceNode>(); P.start = function (...a: any[]) { if (this.loop) { on.add(this); w.__on = on.size; } return go.apply(this, a as any); }; P.stop = function (...a: any[]) { on.delete(this); w.__on = on.size; return no.apply(this, a as any); }; });
  for (const where of ['aldea', 'sala'] as const) {
    if (where === 'sala') { await p.evaluate(r => void (window as any).__vh.go(r), RUN); await expect.poll(() => val(p, '!g.busy && !!g.room.run')).toBe(true); }
    const look = async () => { await p.waitForTimeout(700); return p.evaluate(() => { const g = (window as any).__vh; return { escena: g.stage.scene.children.length - g.room.picks.length, rotulos: document.querySelectorAll('#labels > *').length, marcador: document.querySelectorAll('#hud .menu').length, ventanas: document.querySelectorAll('#modal > *').length, sonidos: (window as any).__on }; }); }; await leave(where === 'sala' ? /repites/ : /se guarda/); await play(); const one = await look();
    for (let k = 0; k < 5; k++) { await leave(where === 'sala' ? /repites/ : /se guarda/); await play(); } const six = await look(); expect(six.escena, where).toBeLessThanOrEqual(one.escena + 2); expect([six.rotulos, six.marcador, six.ventanas], where).toEqual([one.rotulos, 1, 0]); expect(six.sonidos, where).toBeLessThanOrEqual(one.sonidos);
  } await end();
});
test('sin sitio para guardar lo dice, deja elegir y no pierde la sala al continuar', async ({ browser, baseURL }) => {
  const { p, hit, pause, play, end } = await open(browser, baseURL, 'dedo'); await p.evaluate(() => { const old = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'valdehondo.partida') throw new Error('lleno'); old.call(this, k, v); }; (window as any).__vh.p.bank = 55; });
  await pause(); await hit('#modal [data-e=quit]'); await hit('#modal [data-k="0"]'); await expect(p.locator('#modal .card')).toContainText('No se ha podido guardar'); await hit('#modal [data-k="-1"]'); await hit('#modal [data-e=""]'); expect(await val(p, 'g.room.type')).toBe('village');
  await p.evaluate(r => void (window as any).__vh.go(r), RUN); await expect.poll(() => val(p, '!g.busy && !!g.room.run')).toBe(true); await pause(); await hit('#modal [data-e=quit]'); await hit('#modal [data-k="0"]'); await expect(p.locator('#modal .card')).toContainText('No se ha podido guardar'); await hit('#modal [data-k="0"]'); await expect(p.locator('#modal [data-e=play]')).toHaveText('Continuar la expedición'); await play(); expect(await val(p, '[g.room.run.depth, g.room.run.coins, g.p.bank]')).toEqual([1, 20, 55]); await end();
});
test('con otra pestaña por delante no la pisa: avisa y abre lo último', async ({ browser, baseURL }) => {
  const { p, hit, pause, end } = await open(browser, baseURL, 'dedo'); await p.evaluate(() => { const q = JSON.parse(localStorage.getItem('valdehondo.partida')!); q.bank = 4321; localStorage.setItem('valdehondo.partida', JSON.stringify(q)); });
  await pause(); await hit('#modal [data-e=quit]'); await hit('#modal [data-k="0"]'); await expect(p.locator('#modal .card')).toContainText('otra pestaña'); await hit('#modal [data-k="-1"]'); await p.waitForSelector('[data-e=play]'); await expect.poll(() => val(p, 'g.p.bank')).toBe(4321); await end();
});
