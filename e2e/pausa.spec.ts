import { ajustes } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
/** Fase 4: la Pausa y Ajustes. */
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
const val = <T>(p: Page, e: string) => p.evaluate(`(() => { const g = window.__vh; return ${e}; })()`) as Promise<T>;
async function aldea(p: Page, set = {}, more: { name?: string; bank?: number; learn?: number } = {}) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]');
  await p.evaluate(([set, m]: any[]) => { const q = (window as any).__vh.p; q.hero = { cls: 'hunter', sex: 'f', name: m.name ?? 'Nerea', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.level = 12; q.xp = 99; q.bank = m.bank ?? 1247; Object.assign(q.flags, { intro: 1, learn: m.learn ?? 2, chapter: 9, gate: 1, world: 1, tipUse: 1, news: 99 }); q.runs = 3; q.seen.push('tomo1'); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); localStorage.setItem('valdehondo.ajustes', JSON.stringify(set)); }, [set, more]);
  await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => val(p, 'g.busy')).toBe(false);
}
const RUN = { gen: 1, seed: 5, depth: 1, type: 'combat', hp: 100, coins: 7, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt' };
const sala = async (p: Page, o = {}) => { await p.evaluate(r => void (window as any).__vh.go(r), { ...RUN, ...o }); await expect.poll(() => val(p, '!g.busy && !!g.room.run')).toBe(true); };
const pausa = async (p: Page) => { await p.evaluate(() => void (window as any).__vh.press('pause')); await expect(p.locator('#modal .pausa')).toBeVisible(); };
const guardado = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.ajustes')!));
const TAMANOS = [[320, 568], [360, 640], [390, 844], [412, 915], [667, 375], [767, 288], [844, 390], [1024, 600], [1280, 720], [1920, 1080], [820, 1180]] as const;
/** Nada fuera, nada que se desplace, nada pequeño ni cortado, y 8 px entre lo que se toca. */
const mal = (p: Page) => p.evaluate(() => {
  const out: string[] = [], w = document.querySelector<HTMLElement>('#modal .win')!, W = w.getBoundingClientRect(), body = w.querySelector('.v-body')!, name = (e: Element) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 24) || (e as HTMLElement).dataset.vol;
  if (W.left < 0 || W.top < 0 || W.right > innerWidth + 1 || W.bottom > innerHeight + 1) out.push('ventana fuera'); if (body.scrollHeight > body.clientHeight + 1) out.push(`se desplaza ${body.scrollHeight - body.clientHeight}`); if (body.scrollWidth > body.clientWidth + 1) out.push('desborda a lo ancho');
  const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }, hot = [...w.querySelectorAll<HTMLElement>('button, input, a')].filter(seen);
  for (const e of hot) { const r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) < 47.5) out.push(`pequeño ${name(e)} ${Math.round(r.width)}×${Math.round(r.height)}`); if (r.bottom > W.bottom || r.right > W.right || r.left < W.left) out.push('se sale ' + name(e)); }
  hot.forEach((a, i) => hot.slice(i + 1).forEach(b => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); if (A.left < B.right - 1 && A.right > B.left + 1 && A.top < B.bottom - 1 && A.bottom > B.top + 1) out.push(`${name(a)} pisa ${name(b)}`); }));
  for (const e of w.querySelectorAll<HTMLElement>('h2, h3, p, span, b, em, small')) { if (!seen(e) || !e.textContent!.trim()) continue; if (parseFloat(getComputedStyle(e).fontSize) < 16) out.push('letra pequeña ' + name(e)); if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth) out.push('cortado ' + name(e)); } return out;
});
for (const [name, set, learn] of [['normal', {}, 2], ['inglés', { lang: 1 }, 2], ['aprendiendo', {}, 1], ['texto grande', { text: true }, 2]] as const) test(`Pausa y Ajustes caben enteros, sin desplazarse, ${name}: 14 letras anchas y 999.999 monedas`, async ({ page }) => {
  test.setTimeout(90000); await aldea(page, set, { name: 'WWWWWWWWWWWWWW', bank: 999999, learn }); const bad: string[] = [];
  const sweep = async (n: string) => { for (const [width, height] of TAMANOS) { await page.setViewportSize({ width, height }); await page.waitForTimeout(60); /* Con letra grande y un teléfono tumbado de menos de 300 px, es lo único que puede desplazarse. */ if ('text' in set && height < 300) continue; for (const m of await mal(page)) bad.push(`${n} ${width}×${height}: ${m}`); } };
  await pausa(page); await page.waitForTimeout(260); await sweep('pausa'); await page.click('[data-name]'); await sweep('nombre'); await page.click('[data-cancel]'); await page.click('[data-e=options]'); await page.waitForTimeout(260); for (const t of ['hands', 'eyes', 'lang', 'game', 'help']) { await page.click(`[data-tab=${t}]`); await sweep(t); } expect(bad).toEqual([]);
});
for (const text of [false, true]) test(`en PC con teclado, con «Esc» a la vista, también cabe${text ? ', texto grande' : ''}`, async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, viewport: { width: 1280, height: 720 }, hasTouch: false, isMobile: false, deviceScaleFactor: 1, locale: 'es-ES' }), page = await c.newPage(), bad: string[] = []; await aldea(page, { text }, { name: 'WWWWWWWWWWWWWW', bank: 999999, learn: 1 }); await page.keyboard.press('Escape'); await expect(page.locator('#modal .pausa footer')).toBeVisible(); await page.waitForTimeout(260);
  const sweep = async (n: string) => { for (const [width, height] of [[1024, 600], [1280, 720], [1366, 768], [1920, 1080], [2560, 1080]] as const) { await page.setViewportSize({ width, height }); await page.waitForTimeout(60); for (const m of await mal(page)) bad.push(`${n} ${width}×${height}: ${m}`); } };
  await sweep('pausa'); await page.click('[data-name]'); await sweep('nombre'); await page.click('[data-cancel]'); await page.click('[data-e=options]'); await page.waitForTimeout(260); for (const t of ['hands', 'eyes', 'lang', 'game', 'help']) { await page.click(`[data-tab=${t}]`); await sweep(t); } expect(bad).toEqual([]); await c.close();
});
test('jerarquía: un solo botón dorado, y Salir lejos de Seguir jugando', async ({ page }) => {
  await aldea(page); await pausa(page); for (const [width, height] of TAMANOS) { await page.setViewportSize({ width, height }); await expect(page.locator('#modal .v-main')).toHaveCount(1); const r = await page.evaluate(() => { const A = document.querySelector('#modal [data-e=""]')!.getBoundingClientRect(), B = document.querySelector('#modal [data-e=quit]')!.getBoundingClientRect(); return Math.hypot(Math.max(0, B.left - A.right, A.left - B.right), Math.max(0, B.top - A.bottom, A.top - B.bottom)); }); expect(r, `${width}×${height}`).toBeGreaterThanOrEqual(48); }
});
test('todo lo que había en la Pausa antigua sigue estando, en su sitio nuevo', async ({ page }) => {
  await aldea(page, {}, { learn: 2 }); await sala(page, { foes: 4 }); await pausa(page); for (const s of ['[data-e=""]', '[data-e=diary]', '[data-gfx]', '[data-e=sound]', '[data-e=options]', '[data-e=quit]', '[data-vol=music]', '[data-vol=fx]', '[data-mute]']) await expect(page.locator('#modal ' + s), s).toBeVisible();
  await expect(page.locator('#modal [data-e=know]')).toHaveCount(0); await page.click('[data-e=options]'); const at = { hands: ['[data-s=shake]', '[data-s=lefty]', '[data-s=big]', '[data-s=soft]'], eyes: ['[data-s=text]', '[data-s=marks]'], lang: ['[data-g="0"]', '[data-g="1"]'], game: ['[data-e=saves]', '[data-e=seed]'], help: ['[data-e=signs]', '[data-e=again]', '[data-e=rate]', 'a.lic'] };
  for (const [t, list] of Object.entries(at)) { await page.click(`[data-tab=${t}]`); await expect(page.locator(`#modal [data-tab=${t}]`)).toHaveAttribute('aria-selected', 'true'); for (const s of list) await expect(page.locator('#modal ' + s), s).toBeVisible(); }
  // En plena expedición, Mis partidas está, apagada y diciendo por qué.
  await page.click('[data-tab=game]'); await expect(page.locator('[data-e=saves]')).toHaveAttribute('aria-disabled', 'true'); await expect(page.locator('[data-e=saves] small')).toContainText('aldea'); await page.locator('[data-e=saves]').click({ force: true }); await expect(page.locator('#modal .ajustes')).toBeVisible();
  await page.click('#modal [data-x]'); await page.click('#modal [data-e=""]'); await page.evaluate(() => { const g = (window as any).__vh; g.p.flags.learn = 1; }); await pausa(page); await expect(page.locator('#modal [data-e=know]')).toBeVisible();
});
test('el nombre se cambia desde la Pausa: Intro guarda, Esc cancela sin cerrar, y escribir no mueve al héroe', async ({ page }) => {
  await aldea(page); await sala(page); await pausa(page); await page.click('[data-name]'); const i = page.locator('.naming input'); await expect(i).toBeFocused(); const at = await val(page, '[g.room.hero.x, g.room.hero.z, g.p.potions, g.room.run.coins]');
  await page.keyboard.press('Control+A'); await page.keyboard.type('wasdqxzvrfijcm'); await expect(i).toHaveValue('wasdqxzvrfijcm'); await page.keyboard.type('OTRA'); expect((await i.inputValue()).length).toBe(14); await page.waitForTimeout(200); expect(await val(page, '[g.room.hero.x, g.room.hero.z, g.p.potions, g.room.run.coins]')).toEqual(at); await expect(page.locator('#modal > *')).toHaveCount(1);
  await page.keyboard.press('Escape'); await expect(page.locator('#modal .pausa')).toBeVisible(); await expect(page.locator('.p-name h3')).toHaveText('Nerea'); await expect(page.locator('[data-name]')).toBeFocused();
  await page.click('[data-name]'); await i.fill('Lúa Ñ'); await page.keyboard.press('Enter'); await expect(page.locator('.p-name h3')).toHaveText('Lúa Ñ'); await page.reload(); await page.click('[data-e=play]'); await expect.poll(() => val(page, '!g.busy && !!g.room.run')).toBe(true); expect(await val(page, '[g.p.hero.name, g.room.run.depth, g.room.run.seed]')).toEqual(['Lúa Ñ', 1, 5]);
  await pausa(page); await page.click('[data-name]'); await i.fill(''); await page.keyboard.press('Enter'); await expect(page.locator('.p-name h3')).toHaveText('Sin nombre');
});
test('el volumen es el mismo en Pausa y en Sonido, de 0 a 100, y se guarda como siempre', async ({ page }) => {
  await aldea(page); await pausa(page); const m = page.locator('#modal [data-vol=music]'), n = page.locator('#modal .v-slide:has([data-vol=music]) b'); await expect(n).toHaveText('70'); await m.fill('4'); await expect(n).toHaveText('40'); expect((await guardado(page)).vol.music).toBe(4);
  await page.click('[data-e=sound]'); await expect(page.locator('#modal .two')).toBeVisible(); await expect(m).toHaveValue('4'); await expect(n).toHaveText('40'); await m.fill('9'); await page.click('#modal [data-x]'); await expect(page.locator('#modal .pausa')).toBeVisible(); await expect(m).toHaveValue('9'); await expect(n).toHaveText('90');
  // Silenciar apaga el dorado y conserva el número; mover un volumen lo quita.
  const gold = () => m.evaluate(e => getComputedStyle(e).getPropertyValue('--v-bar').trim()), lit = await gold(); await page.click('[data-mute]'); await expect(page.locator('#modal [data-mute]')).toHaveAttribute('aria-checked', 'true'); expect(await gold()).not.toBe(lit); await expect(n).toHaveText('90'); expect((await guardado(page)).mute).toBe(true); await m.fill('5'); await expect(page.locator('#modal [data-mute]')).toHaveAttribute('aria-checked', 'false'); expect(await gold()).toBe(lit); expect((await guardado(page)).mute).toBe(false);
  await page.reload(); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible(); await pausa(page); await expect(n).toHaveText('50');
});
test('el foco empieza en Seguir jugando, y de cada ventana se vuelve a la Pausa donde se estaba', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 }); await aldea(page); await page.keyboard.press('Escape'); await expect(page.locator('#modal [data-e=""]')).toBeFocused();
  for (const e of ['diary', 'gfx', 'sound', 'options']) { await page.locator(`#modal [data-e=${e}]`).focus(); await page.keyboard.press('Enter'); await expect(page.locator('#modal .pausa')).toHaveCount(0); await expect(page.locator('#modal > *')).toHaveCount(1); await page.keyboard.press('Escape'); await expect(page.locator('#modal .pausa')).toBeVisible(); await expect(page.locator(`#modal [data-e=${e}]`)).toBeFocused(); }
  for (const [t, e] of [['help', 'signs'], ['help', 'rate'], ['game', 'saves']] as const) { await ajustes(page, t); await page.click(`#modal [data-e=${e}]`); await expect(page.locator('#modal .ajustes')).toHaveCount(0); await page.keyboard.press('Escape'); await expect(page.locator('#modal .ajustes')).toBeVisible(); await expect(page.locator(`#modal [data-tab=${t}]`)).toHaveAttribute('aria-selected', 'true'); await page.keyboard.press('Escape'); await expect(page.locator('#modal .pausa')).toBeVisible(); }
  await page.keyboard.press('Escape'); await expect(page.locator('#modal > *')).toHaveCount(0);
});
test('flechas: se recorre entera sin ratón', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 }); await aldea(page); await page.keyboard.press('Escape'); const at = () => page.evaluate(() => { const d = (document.activeElement as HTMLElement).dataset; return d.e ?? d.vol ?? (d.mute === undefined ? d.name === undefined ? 'x' : 'name' : 'mute'); }), seen: string[] = []; for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowDown'); seen.push(await at()); } expect(seen.slice(0, 5)).toEqual(['diary', 'gfx', 'sound', 'options', 'quit']); expect(['music', 'fx']).toContain(seen[5]);
});
test('el mundo se detiene de verdad, también con jefe', async ({ page }) => {
  await aldea(page); await sala(page, { type: 'boss', boss: 'boss', depth: 5, next: [] }); for (let k = 0; k < 12; k++) { await page.waitForTimeout(250); const b = page.locator('#modal [data-skip], #modal .say').first(); if (await b.count()) await b.click({ timeout: 800 }).catch(() => {}); } await pausa(page); await page.waitForTimeout(300);
  const foto = () => val(page, 'JSON.stringify([g.room.hero.x, g.room.hero.z, g.room.hero.hp, g.room.hero.skillCd, g.room.enemies.map(e => [e.kind, e.x, e.z, e.hp, e.state]), g.room.run.coins])'), a = await foto(), n = await val(page, 'g.stage.renderer.info.render.frame'); expect(await val<number>(page, 'g.room.enemies.length')).toBeGreaterThan(0); await page.waitForTimeout(1500); expect(await foto()).toBe(a); expect(await val(page, 'g.stage.renderer.info.render.frame')).toBe(n);
  await page.click('#modal [data-e=""]'); await expect.poll(foto).not.toBe(a);
});
test('girar el teléfono no cierra Ajustes ni pierde la pestaña', async ({ page }) => {
  await aldea(page); await pausa(page); await ajustes(page, 'help'); await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(200); await expect(page.locator('#modal [data-tab=help]')).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('#modal [data-e=rate]')).toBeVisible();
});
test('ver la historia desde el Diario no deja la Pausa encima', async ({ page }) => {
  await aldea(page); await pausa(page); await page.click('[data-e=diary]'); await page.click('#modal [data-film]'); await expect.poll(() => val(page, 'g.stage.inFilm || g.busy')).toBe(true); await page.waitForTimeout(500); await expect(page.locator('#modal .pausa')).toHaveCount(0);
});
