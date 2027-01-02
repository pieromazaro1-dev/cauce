import { ajustes } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
/** Fase 2: sistema visual de ventanas, probado con la ventana Sonido y la página interna de piezas. */
const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => expect(errors).toEqual([]));
async function aldea(p: Page, set = {}, query = '') {
  await p.goto('/' + query); await p.waitForSelector('[data-e=play]');
  await p.evaluate(set => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99 }); q.runs = 3; q.seen.push('tomo1'); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); localStorage.setItem('valdehondo.ajustes', JSON.stringify(set)); }, set);
  await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false);
}
const abre = async (p: Page) => { await p.click('[data-p=pause]'); await p.click('[data-e=sound]'); await expect(p.locator('#modal .two')).toBeVisible(); };
const foco = (p: Page) => p.evaluate(() => { const a = document.activeElement as HTMLElement; return a.dataset.vol ?? (a.matches('[data-mute]') ? 'mute' : a.matches('[data-x]') ? 'x' : a.dataset.e ?? a.dataset.p ?? a.tagName); });
const TAMANOS = [[360, 640], [390, 844], [844, 390], [667, 375], [767, 288], [1024, 600], [1280, 720], [1920, 1080], [1180, 820]] as const;
for (const [name, set] of Object.entries({ normal: {}, inglés: { lang: 1 }, zurdo: { lefty: true }, 'botones grandes': { big: true }, 'texto grande': { text: true } })) test(`Sonido cabe entera en todos los tamaños, ${name}`, async ({ page }) => {
  await aldea(page, set); await abre(page); await page.waitForTimeout(260);
  for (const [width, height] of TAMANOS) { await page.setViewportSize({ width, height }); await page.waitForTimeout(120); expect(await page.evaluate(() => {
    const out: string[] = [], w = document.querySelector('#modal .two')!, W = w.getBoundingClientRect(), body = w.querySelector('.v-body')!; if (W.left < 0 || W.top < 0 || W.right > innerWidth + 1 || W.bottom > innerHeight + 1) out.push('ventana fuera');
    if (body.scrollHeight > body.clientHeight + 1 && (innerHeight > 360 || !document.body.classList.contains('text'))) out.push('se desplaza'); if (body.scrollWidth > body.clientWidth + 1) out.push('desborda a lo ancho');
    for (const e of w.querySelectorAll<HTMLElement>('button, input')) { const r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) < 47.9) out.push(`pequeño ${e.className || e.dataset.vol}`); } for (const e of w.querySelectorAll<HTMLElement>('h2, span, b, em, small')) { if (e.getBoundingClientRect().width && parseFloat(getComputedStyle(e).fontSize) < 16) out.push('letra pequeña ' + e.textContent); if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth) out.push('cortado ' + e.textContent); } return out;
  }), `${width}x${height}`).toEqual([]); }
});
test('el fondo se desenfoca una sola vez, el 3D descansa y al cerrar sigue', async ({ page }) => {
  await aldea(page); await page.evaluate(() => { const s = (window as any).__vh.stage, r = s.render.bind(s); (window as any).n = 0; s.render = (d: number) => { (window as any).n++; r(d); }; }); await abre(page); await expect(page.locator('#fondo')).toHaveClass('on');
  // La foto no está vacía: tiene claros y oscuros.
  expect(await page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('#fondo')!, d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let a = 255, b = 0; for (let k = 0; k < d.length; k += 4) { const v = d[k] + d[k + 1] + d[k + 2]; a = Math.min(a, v); b = Math.max(b, v); } return b - a; })).toBeGreaterThan(60);
  const n = () => page.evaluate(() => (window as any).n as number); await page.waitForTimeout(150); const a = await n(); await page.waitForTimeout(500); expect(await n()).toBe(a);
  // Al girar el teléfono se hace otra foto y la ventana sigue abierta.
  await page.setViewportSize({ width: 844, height: 390 }); await expect.poll(n).toBeGreaterThan(a); await expect(page.locator('#modal .two')).toBeVisible(); await expect.poll(() => page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('#fondo')!; return c.width > c.height; })).toBe(true); await page.waitForTimeout(200); const b = await n(); await page.waitForTimeout(400); expect(await n()).toBe(b);
  // De Sonido a Pausa el fondo sigue desenfocado, sin un solo fotograma nítido entre medias. Al cerrar Pausa, el juego vuelve.
  const gaps = await page.evaluate(() => new Promise<number>(ok => { let n = 0, out = 0; const f = () => { if (!document.querySelector('#fondo')!.classList.contains('on')) out++; if (++n < 20) requestAnimationFrame(() => setTimeout(f)); else ok(out); }; document.querySelector<HTMLElement>('#modal [data-x]')!.click(); requestAnimationFrame(() => setTimeout(f)); })); expect(gaps).toBe(0); await expect(page.locator('#modal .pausa')).toBeVisible();
  await page.click('#modal [data-x]'); await expect(page.locator('#fondo')).not.toHaveClass('on'); await expect.poll(n).toBeGreaterThan(b); await expect(page.locator('.adios')).toHaveCount(0);
});
test('en modo rendimiento, velo sin desenfoque', async ({ page }) => { await aldea(page, { lite: true }); await abre(page); await page.waitForTimeout(300); await expect(page.locator('#fondo')).not.toHaveClass('on'); expect(await page.evaluate(() => getComputedStyle(document.querySelector('#modal')!).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)'); });
test('cerrar siempre igual: X, tocar fuera y Esc retroceden un solo nivel', async ({ page }) => {
  await aldea(page); await abre(page); for (const shut of [() => page.click('#modal [data-x]'), () => page.mouse.click(195, 20), () => page.keyboard.press('Escape')]) { if (!await page.locator('#modal .two').count()) await page.click('[data-e=sound]'); await expect(page.locator('#modal .two')).toBeVisible(); await shut(); await expect(page.locator('#modal .two')).toHaveCount(0); await expect(page.locator('#modal [data-gfx]')).toBeVisible(); await expect(page.locator('#modal > *')).toHaveCount(1); }
  await page.keyboard.press('Escape'); await expect(page.locator('#modal > *')).toHaveCount(0); expect(await page.evaluate(() => (window as any).__vh.busy)).toBe(false);
});
test('teclado: el foco entra, no se escapa, cambia valores y vuelve a su sitio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 }); await aldea(page); await page.keyboard.press('Escape'); await page.locator('[data-e=sound]').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#modal .two')).toBeVisible(); expect(await foco(page)).toBe('music');
  await page.keyboard.press('ArrowLeft'); await expect(page.locator('#modal [data-vol=music]')).toHaveValue('6'); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.ajustes')!).vol.music)).toBe(6);
  const seen: string[] = []; for (let k = 0; k < 6; k++) { await page.keyboard.press('Tab'); seen.push(await foco(page)); } expect(seen).toEqual(['fx', 'amb', 'mute', 'x', 'music', 'fx']);
  await page.keyboard.press('ArrowDown'); expect(await foco(page)).toBe('amb'); await page.keyboard.press('ArrowDown'); expect(await foco(page)).toBe('mute'); await page.keyboard.press('Enter'); await expect(page.locator('#modal [data-mute]')).toHaveAttribute('aria-checked', 'true'); await page.keyboard.press('Space'); await expect(page.locator('#modal [data-mute]')).toHaveAttribute('aria-checked', 'false'); await page.keyboard.press('ArrowUp'); expect(await foco(page)).toBe('amb');
  await expect(page.locator('#modal .v-key')).toBeVisible(); await page.keyboard.press('Escape'); expect(await foco(page)).toBe('sound');
});
test('la música baja sin cortarse, y al moverla se oye a su volumen', async ({ page }) => {
  await aldea(page); await page.touchscreen.tap(200, 300); const low = () => page.evaluate(() => (window as any).__vhSound.softened()); await expect.poll(() => page.evaluate(() => (window as any).__vhSound.nowPlaying().state)).toBe('running'); expect(await low()).toBe(false); await abre(page); expect(await low()).toBe(true); expect(await page.evaluate(() => (window as any).__vhSound.nowPlaying().track)).toBe('village');
  await page.locator('#modal [data-vol=music]').fill('9'); expect(await low()).toBe(false); await expect.poll(low, { timeout: 4000 }).toBe(true); await page.click('#modal .two [data-x]'); await expect(page.locator('#modal .pausa')).toBeVisible(); expect(await low()).toBe(true); await page.click('#modal .pausa [data-x]'); await expect.poll(low).toBe(false);
});
test('responde en menos de 100 ms y la animación no frena una pulsación', async ({ page }) => {
  await aldea(page); await page.click('[data-p=pause]'); const t = await page.evaluate(() => new Promise<number>(ok => { const t0 = performance.now(); new MutationObserver((_, o) => { if (document.querySelector('#modal .two')) { o.disconnect(); requestAnimationFrame(() => ok(performance.now() - t0)); } }).observe(document.querySelector('#modal')!, { childList: true }); document.querySelector<HTMLElement>('[data-e=sound]')!.click(); })); expect(t).toBeLessThan(100);
  // Recién abierta, en plena animación, ya obedece.
  await page.evaluate(() => document.querySelector<HTMLElement>('#modal [data-mute]')!.click()); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valdehondo.ajustes')!).mute)).toBe(true); await page.evaluate(() => document.querySelector<HTMLElement>('#modal [data-x]')!.click()); await expect(page.locator('#modal [data-gfx]')).toBeVisible();
});
test('con movimiento reducido aparece y se va sin animación', async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); await aldea(page); await abre(page); expect(await page.evaluate(() => document.querySelector('#modal .two')!.getAnimations().length)).toBe(0); await page.click('#modal [data-x]'); expect(await page.locator('.adios').count()).toBe(0); });
test('«Datos de prueba» solo con ?prueba en la dirección, aunque antes se haya abierto así', async ({ page }) => {
  await aldea(page); await page.click('[data-p=pause]'); await ajustes(page, 'help'); await expect(page.locator('#modal [data-e=rate]')).toBeVisible(); await expect(page.locator('#modal [data-e=data]')).toHaveCount(0);
  for (const [query, n] of [['?prueba', 1], ['', 0]] as const) { await page.goto('/' + query); await page.click('[data-e=play]'); await expect(page.locator('.menu.home')).toBeVisible(); await page.click('[data-p=pause]'); await ajustes(page, 'eyes'); await page.click('[data-s=marks]'); await page.click('[data-tab=help]'); await expect(page.locator('#modal [data-e=data]')).toHaveCount(n); }
});
test.describe('página de piezas', () => {
  let stop = async () => {}, url = ''; test.beforeAll(async () => { const { createServer } = await import('vite'), s = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }); await s.listen(); url = s.resolvedUrls!.local[0]; stop = () => s.close(); }); test.afterAll(() => stop());
  test('están las 15 piezas, lo apagado dice por qué, y una confirmación no se cierra tocando fuera', async ({ page }) => {
    await page.goto(url + 'piezas.html'); await expect(page.locator('[data-pieza]')).toHaveCount(16); expect(await page.evaluate(async () => { await document.fonts.load('600 36px Alegreya', 'Añ'); return document.fonts.check('600 36px Alegreya', 'áéíóúüñ¿¡'); })).toBe(true); for (const p of ['Botón principal', 'Fila de menú', 'Botón secundario', 'Botón de peligro']) await expect(page.locator(`[data-pieza="${p}"] [aria-disabled=true] small`)).toHaveText('Te faltan 20 monedas');
    for (const width of [360, 1280]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); }
    await page.click('[data-ask]'); await expect(page.locator('#modal [role=alertdialog]')).toBeVisible(); await page.waitForTimeout(100); await page.mouse.click(640, 8); await expect(page.locator('#modal [role=alertdialog]')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#modal > *')).toHaveCount(0);
  });
});
