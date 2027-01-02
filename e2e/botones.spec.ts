import { ajustes, seguir } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
/** Fase 3: los mandos de pelea. */
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); }); test.afterEach(() => expect(errors).toEqual([]));
const RUN = { seed: 5, depth: 1, type: 'combat', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt' };
/** Una sala sin enemigos cerca: la vida no baja y las esperas las pone la prueba en `fija`. */
async function sala(p: Page, set = {}, more = {}) {
  await p.addInitScript(s => localStorage.setItem('valdehondo.ajustes', JSON.stringify(s)), set); await p.goto('/'); await p.waitForSelector('[data-e=play]');
  await p.evaluate(more => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; q.potions = 2; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, newHero: 99, tipUlt: 1 }); q.seen.push('tomo1'); Object.assign(q, more); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, more);
  await p.reload(); await p.click('[data-e=play]'); await expect(p.locator('.menu.home')).toBeVisible(); await expect.poll(() => p.evaluate(() => (window as any).__vh.busy)).toBe(false);
  await p.evaluate(r => void (window as any).__vh.go(r), RUN); await expect.poll(() => p.evaluate(() => { const g = (window as any).__vh; return !g.busy && !!g.room.run; })).toBe(true);
  await p.evaluate(() => { const w = window as any, r = w.__vh.room; w.fija = { ult: 0 }; w.cds = null; setInterval(() => { r.hero.hp = r.st.maxHp - 20; Object.assign(r.hero, w.fija); if (w.cds) w.cds.forEach((v: number, k: number) => { r.hero.skillCd[k] = v; }); for (const e of r.enemies) { e.x = 0; e.z = -9; e.cd = 9; } }, 10); r.run.coins = r.st.carry; });
}
const pon = (p: Page, fija: object, cds: number[] | null = null) => p.evaluate(([f, c]) => { (window as any).fija = f; (window as any).cds = c; }, [fija, cds] as const);
const estado = (p: Page) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll<HTMLElement>('.act button')].map(b => [b.dataset.p, b.dataset.s ?? ''])));
const SIZES = [[320, 568], [360, 640], [390, 844], [844, 390], [667, 375], [767, 288], [1180, 820]];

for (const [name, set] of Object.entries({ normal: {}, zurdo: { lefty: true }, grandes: { big: true } })) test(`la zona táctil pasa del dibujo y nunca pisa la de otro, ${name}`, async ({ page }) => {
  await sala(page, set); await expect(page.locator('.b-drop')).toBeVisible();
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(120); expect(await page.evaluate(() => { const r = document.querySelector('.b-dodge')!.getBoundingClientRect(); return Math.round(document.body.classList.contains('lefty') ? r.left : innerWidth - r.right); }), 'la esquiva, en la esquina').toBe(14); expect(await page.evaluate(() => {
      const k = new DOMMatrix(getComputedStyle(document.querySelector('.act')!).transform).a, out: string[] = [], l = [...document.querySelectorAll<HTMLElement>('.act button')].map(b => { const r = b.getBoundingClientRect(); return { b, n: b.className, x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2, t: r.width / 2 - parseFloat(getComputedStyle(b, '::after').left) * k }; });
      l.forEach((a, i) => { if (a.t <= a.r + 3) out.push('sin margen ' + a.n); for (const c of l.slice(i + 1)) { const d = Math.hypot(a.x - c.x, a.y - c.y); if (d < a.r + c.r + 7.5 * k) out.push(`${a.n} y ${c.n}: ${(d - a.r - c.r).toFixed(1)} px`); if (d < a.t + c.t - 0.6) out.push(`zonas ${a.n} y ${c.n}`); } for (const g of [0, 1, 2, 3, 4, 5]) { const x = a.x + Math.cos(g * 1.05) * (a.t - 1), y = a.y + Math.sin(g * 1.05) * (a.t - 1), e = document.elementFromPoint(x, y); if (x > 0 && y > 0 && x < innerWidth && y < innerHeight && e?.closest('button') !== a.b) out.push(`toque perdido en ${a.n}`); } }); return out;
    }), `${width}x${height}`).toEqual([]);
  }
});
test('los huecos no se mueven al descubrir habilidades', async ({ page }) => {
  await sala(page); await expect(page.locator('.b-drop')).toBeVisible(); const at = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll<HTMLElement>('.act button')].map(b => [b.dataset.p, b.getBoundingClientRect()] as const).filter(([, r]) => r.width).map(([k, r]) => [k, `${Math.round(r.x)},${Math.round(r.y)}`])));
  const all = await at(); expect(Object.keys(all)).toHaveLength(7); await page.evaluate(() => { for (const s of ['.b-skill2', '.b-ult', '.b-pot']) document.querySelector<HTMLElement>(s)!.style.display = 'none'; }); const some = await at(); expect(Object.keys(some)).toHaveLength(4); expect(all).toMatchObject(some);
});
test('cada estado se distingue: lista, en espera, cargando, llena, sin uso y cerrada', async ({ page }) => {
  await sala(page, {}, { level: 3 }); await pon(page, { ult: 45, dodgeCd: 0.5 }, [5.4, 0, 0]); await page.evaluate(() => { (window as any).__vh.p.potions = 0; });
  await expect.poll(() => estado(page)).toEqual({ dodge: 'wait', skill: 'wait', skill2: '', skill3: 'shut', ult: 'low', potion: 'none', drop: '' }); await expect(page.locator('[data-v=cd0]')).toHaveText('6'); await expect(page.locator('.b-pot small')).toHaveText('0'); await expect(page.locator('[data-v=cd2]')).toHaveText('🔒');
  const v = (s: string, k: string) => page.locator(s).evaluate((e, k) => +getComputedStyle(e).getPropertyValue(k), k); expect(await v('.b-ult', '--q')).toBeCloseTo(0.45, 1); const luz = (s: string) => page.locator(s + ' .ico').evaluate(e => +getComputedStyle(e).opacity); await expect.poll(() => luz('.b-skill')).toBeCloseTo(0.5, 2); await expect.poll(() => luz('.b-skill2')).toBe(1);
  // La sombra gira: baja de toda la vuelta a media cuando falta la mitad.
  await pon(page, { ult: 100 }, [2.7, 0, 0]); await expect.poll(() => v('.b-skill', '--p')).toBeCloseTo(0.5, 1); await expect(page.locator('.b-ult')).toHaveClass(/full/); expect((await estado(page)).ult).toBe('full');
});
test('al volver a estar lista destella y suena una sola vez', async ({ page }) => {
  await sala(page); await pon(page, { ult: 0 }, [3, 0, 0]); await expect.poll(async () => (await estado(page)).skill).toBe('wait'); await page.evaluate(() => { const w = window as any; w.n = {}; const go = Element.prototype.animate; Element.prototype.animate = function (...a: any[]) { const k = (this.closest('button') as HTMLElement | null)?.dataset.p; if (k && this.matches('.fl')) w.n[k] = (w.n[k] ?? 0) + 1; return go.apply(this, a as any); }; });
  await pon(page, { ult: 0 }, [0, 0, 0]); await page.waitForTimeout(700); expect(await page.evaluate(() => (window as any).n)).toEqual({ skill: 1 }); await pon(page, { ult: 100 }, [0, 0, 0]); await page.waitForTimeout(400); expect(await page.evaluate(() => (window as any).n)).toEqual({ skill: 1, ult: 1 });
});
test('la tecla y el dedo hunden el mismo botón en menos de 100 ms; en espera se sacude', async ({ page }) => {
  await sala(page); await pon(page, { ult: 0, dodgeCd: 0 }, [0, 4, 0]); await expect.poll(async () => (await estado(page)).skill2).toBe('wait');
  await page.evaluate(() => { const w = window as any; w.log = []; const go = Element.prototype.animate; Element.prototype.animate = function (f: any, o: any) { if (this.matches('.act button')) w.log.push([(this as HTMLElement).dataset.p, 'scale' in f[0] ? 'hunde' : 'translate' in f[0] ? 'sacude' : '?', Math.round(performance.now() - w.t0)]); return go.call(this, f, o); }; for (const k of ['keydown', 'pointerdown']) addEventListener(k, e => { w.t0 = e.timeStamp; }, true); });
  await page.keyboard.press('KeyQ'); await page.keyboard.press('KeyX'); await page.waitForTimeout(320); await page.keyboard.press('Digit2'); /* El primer toque tras el teclado recoloca toda la barra: se mide el siguiente, ya con el dedo. */ await page.touchscreen.tap(60, 300); await expect(page.locator('html')).not.toHaveClass(/pc/); await page.waitForTimeout(200); await page.locator('.b-dodge').tap(); await page.locator('.b-skill3').tap(); const log = await page.evaluate(() => (window as any).log) as [string, string, number][]; console.log(JSON.stringify(log)); expect(log.map(l => l.slice(0, 2))).toEqual([['skill', 'hunde'], ['skill2', 'sacude'], ['skill2', 'sacude'], ['dodge', 'hunde'], ['skill3', 'hunde']]); for (const l of log) expect(l[2]).toBeLessThan(100);
});
test('solo la definitiva llena late; nada anima sombras y el movimiento reducido lo para', async ({ page }) => {
  await sala(page); const loops = () => page.evaluate(() => document.getAnimations().filter(a => (a.effect as KeyframeEffect).target?.closest('.act') && a.effect!.getTiming().iterations === Infinity).map(a => [(a.effect as KeyframeEffect).target!.className, [...new Set((a.effect as KeyframeEffect).getKeyframes().flatMap(k => Object.keys(k)))].filter(k => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)).sort().join()]));
  await pon(page, { ult: 45 }, [0, 0, 0]); await page.waitForTimeout(300); expect(await loops()).toEqual([]); await pon(page, { ult: 100 }, [0, 0, 0]); await expect.poll(loops).toEqual([['halo', 'opacity,transform']]); await page.emulateMedia({ reducedMotion: 'reduce' }); await expect.poll(loops).toEqual([]);
});
test('mantener pulsado explica el mando, solo sin enemigos', async ({ page }) => {
  await sala(page); const press = async (s: string) => { const b = (await page.locator(s).boundingBox())!; const c = await page.context().newCDPSession(page), t = [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: t }); return () => c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  let up = await press('.b-skill3'); await page.waitForTimeout(700); await expect(page.locator('.explain')).toHaveCount(0); await up(); await page.evaluate(() => { const r = (window as any).__vh.room; r.enemies.length = 0; r.cleared = true; });
  await page.waitForTimeout(200); for (const [width, height] of [[390, 844], [844, 390], [320, 568]]) { await page.setViewportSize({ width, height }); up = await press('.b-skill3'); await expect(page.locator('.explain')).toContainText('Muro'); expect(await page.evaluate(() => { const a = document.querySelector('.explain')!.getBoundingClientRect(), b = document.querySelector('.b-skill3')!.getBoundingClientRect(); return a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight && !(a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top); }), `${width}x${height}`).toBe(true); await up(); await expect(page.locator('.explain')).toHaveCount(0); }
});
test('50 toques alternando esquivar y habilidad: ninguno se pierde y no se abre ningún menú', async ({ page }) => {
  await sala(page); await pon(page, { ult: 0, dodgeCd: 0 }, [0, 0, 0]); await page.evaluate(() => { const g = (window as any).__vh, go = g.press; (window as any).n = {}; g.press = function (k: string, ...a: unknown[]) { (window as any).n[k] = ((window as any).n[k] ?? 0) + 1; return go.call(g, k, ...a); }; });
  const box = async (s: string) => { const b = (await page.locator(s).boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 }; }, d = await box('.b-dodge'), k = await box('.b-skill');
  // El pulgar no acierta en el centro: cada toque cae en otro punto, hasta el borde del dibujo.
  for (let n = 0; n < 50; n++) { const b = n % 2 ? k : d, a = n * 2.4, r = b.r * (0.2 + (n % 5) * 0.18); await page.touchscreen.tap(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); }
  expect(await page.evaluate(() => (window as any).n)).toEqual({ dodge: 25, skill: 25 }); await expect(page.locator('#modal > *')).toHaveCount(0); await expect(page.locator('#menu')).toBeHidden();
});
test('vibración y botones tenues se eligen en Ajustes y se recuerdan', async ({ page }) => {
  await page.addInitScript(() => { (window as any).v = []; navigator.vibrate = (n: any) => { (window as any).v.push(n); return true; }; }); await sala(page); const full = async () => { await pon(page, { ult: 0 }); await expect.poll(async () => (await estado(page)).ult).toBe('low'); await pon(page, { ult: 100 }); await expect.poll(async () => (await estado(page)).ult).toBe('full'); return page.evaluate(() => (window as any).v.length); };
  const a = await full(); expect(a).toBeGreaterThan(0); await page.click('[data-p=pause]'); await ajustes(page, 'hands'); await page.click('[data-s=buzz]'); await expect(page.locator('[data-s=buzz]')).toHaveAttribute('aria-checked', 'false'); await page.click('[data-s=soft]'); await seguir(page); expect(await full()).toBe(a); await expect.poll(() => page.locator('.act').evaluate(e => +getComputedStyle(e).opacity)).toBeCloseTo(0.62, 2); expect(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('valdehondo.ajustes')!); return [s.buzz, s.soft]; })).toEqual([false, true]);
});
