import { ajustes } from './ayuda';
import { expect, test, type Page } from '@playwright/test';
/** Fase 1B.1: las puertas se explican con su señal y solo se nombra lo que se tiene delante. */
const ZONES = ['crypt', 'forest', 'mines', 'ruins', 'palace'] as const, SIZES = [[360, 640, true], [390, 844, true], [844, 390, true], [1280, 720, false]] as const;
const run = (o: object) => ({ seed: 5, depth: 1, type: 'treasure', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt', ...o });
async function start(p: Page, flags: object = { tipSigns: 1 }) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(flags => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1 }, flags); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, flags);
  await p.reload(); await p.click('[data-e=play]'); await p.waitForFunction(() => !(window as any).__vh.busy && document.querySelector('.menu.home'));
}
async function go(p: Page, o: object) { await p.evaluate(s => { const g = (window as any).__vh; g.__old = g.room; void g.go(s); }, run(o)); await p.waitForFunction(() => { const g = (window as any).__vh; return !g.busy && g.room !== g.__old; }); }
for (const [w, h, touch] of SIZES) test(`de lejos nada escrito; de cerca un solo rótulo, y nunca sobre el héroe, ${w}×${h}`, async ({ browser, baseURL }) => {
  test.setTimeout(150000); const c = await browser.newContext({ baseURL, locale: 'es-ES', viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); await start(p);
  for (const zone of ZONES) for (const next of [['elite', 'shrine'], ['boss']]) {
    await go(p, { zone, next, depth: next.length > 1 ? 1 : 4 });
    const r = await p.evaluate(async () => {
      const g = (window as any).__vh, r = g.room, h = r.hero, bad: string[] = [], frame = () => new Promise(f => requestAnimationFrame(f)), P = { x: 0, y: 0 }; let named = 0, far = 0;
      const seen = () => [...document.querySelectorAll('#labels > *')].filter(e => getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.01 && e.getBoundingClientRect().width), until = async (ms: number) => { const t = performance.now(); for (let k = 0; k < 16 || performance.now() - t < ms; k++) { await frame(); if (seen().length > 1) bad.push('dos a la vez'); } };
      const spots: [number, number][] = []; for (let x = -r.hw + 1.2; x < r.hw - 1; x += 2.6) for (let z = -r.hd + 2.6; z < r.hd - 1; z += 2.7) if (!r.blocked(x, z, 0.5)) spots.push([x, z]);
      for (const [x, z] of spots) { h.x = x; h.z = z; h.inv = 9; g.stage.focus.set(x, 0, z); await until(400); const l = seen(), d = Math.min(...r.uses.filter((u: any) => !u.used).map((u: any) => Math.hypot(u.x - h.x, u.z - h.z) - u.r - (u.auto ? 3.9 : 2.1))); if (d > 0) { far++; if (l.length) bad.push(`lejos: ${l[0].textContent}`); }
        for (const e of l) { named++; const b = e.getBoundingClientRect(); g.stage.project(h.x, 2.1, h.z, P); const top = P.y; g.stage.project(h.x, 0, h.z, P); const half = (P.y - top) * 0.3; if (b.left < P.x + half + 20 && b.right > P.x - half - 20 && b.top < P.y + 20 && b.bottom > top - 20) bad.push(`sobre el héroe: ${e.textContent} ${x.toFixed(1)},${z.toFixed(1)}`); if (b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight) bad.push(`fuera: ${e.textContent}`); } }
      return { bad, named, far, signs: r.uses.filter((u: any) => u.kind === 'door' || u.kind === 'exit').length };
    });
    expect(r.bad, `${zone} ${next}`).toEqual([]); expect(r.named, zone).toBeGreaterThan(2); expect(r.far, zone).toBeGreaterThan(0); expect(r.signs).toBe(next.length + 1);
  }
  await c.close();
});
test('todas las salidas tienen nombre: piedra de camino, a casa y más hondo (E9)', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); await start(page); await go(page, { depth: 3 });
  for (const [kind, ref, text] of [['exit', 'way', 'Piedra de camino'], ['exit', undefined, 'A casa'], ['door', 'deep', 'Más hondo']] as const) { await page.evaluate(([kind, ref]) => { const r = (window as any).__vh.room, u = r.uses.find((u: any) => u.kind === 'exit' || u.ref === 'deep'); u.kind = kind; u.ref = ref; u.auto = false; u.id = 9000 + Math.round(performance.now()); r.hero.x = u.x * 0.8; r.hero.z = u.z * 0.85; }, [kind, ref] as const); await expect(page.locator('#labels .lbl:not(.off)')).toContainText(text); }
  expect(errors).toEqual([]);
});
test('si un pilar tapa al héroe se ve su silueta, y al descubierto no', async ({ page }) => {
  await start(page); const seen: string[] = [];
  for (const zone of ZONES) { await go(page, { zone, type: 'combat', seed: 11 });
    const r = await page.evaluate(async () => { const g = (window as any).__vh, r = g.room, h = r.hero, s = g.stage, gl = s.renderer.getContext(), frame = () => new Promise(f => requestAnimationFrame(f)), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, a = new Uint8Array(W * H * 4), b = new Uint8Array(W * H * 4);
      const look = async (x: number, z: number) => { h.x = x; h.z = z; h.inv = 0; s.focus.set(x, 0, z); for (let k = 0; k < 12; k++) await frame(); s.hero.root.visible = true; s.cam.layers.enable(3); s.render(0); s.render(0); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a); s.cam.layers.disable(3); s.render(0); s.render(0); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); s.cam.layers.enable(3); let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 60) n++; return n; };
      const posts = [...r.solid].filter((o: any) => 'r' in o && !r.blocked(o.x, o.z - o.r - 0.75, 0.3)) as any[]; let most = 0; for (const o of posts.slice(0, 4)) most = Math.max(most, await look(o.x, o.z - o.r - 0.75)); let free = [0, 0]; for (const [x, z] of [[0, 3], [0, 1], [2, 3], [-2, 3], [0, 5]]) if (!r.blocked(x, z + 1.5, 1.5) && !r.blocked(x, z, 1)) { free = [x, z]; break; } return { posts: posts.length, most, open: await look(free[0], free[1]) }; });
    if (r.posts) { seen.push(zone); expect(r.most, zone).toBeGreaterThan(120); } expect(r.open, zone).toBeLessThan(40); }
  expect(seen.length).toBeGreaterThan(1);
});
test('la primera vez se enseña qué es la señal, y después no', async ({ page }) => {
  await start(page, {}); await go(page, {}); await page.evaluate(() => { const h = (window as any).__vh.room.hero; h.x = 0; h.z = 2.4; }); const tip = page.locator('.signtip p'); await expect(tip).toBeVisible(); await expect(tip).toContainText('Las llamas, cuánto peligro'); await expect.poll(() => page.evaluate(() => (window as any).__vh.p.flags.tipSigns), { timeout: 12000 }).toBe(1); await expect(tip).toHaveCount(0); await go(page, { seed: 6 }); await page.waitForTimeout(500); await expect(tip).toHaveCount(0);
});
test('en Ayuda está la lista completa, y Escape la cierra', async ({ page }) => {
  await start(page); await page.evaluate(() => void (window as any).__vh.press('pause')); await ajustes(page, 'help'); await page.click('[data-e=signs]'); await expect(page.locator('.signs li')).toHaveCount(13); await expect(page.locator('.signs li', { hasText: 'Élite dormido' })).toContainText('Peligro medio'); expect(await page.locator('.signs').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true); await page.keyboard.press('Escape'); await expect(page.locator('.signs')).toHaveCount(0);
});
for (const [w, h, touch] of SIZES) test(`ni los avisos ni los títulos tapan al héroe, ${w}×${h}`, async ({ browser, baseURL }) => {
  const c = await browser.newContext({ baseURL, locale: 'es-ES', viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); await start(p); await go(p, { type: 'combat' });
  const bad = await p.evaluate(async () => { const g = (window as any).__vh, r = g.room, me = r.hero, out: string[] = [], frame = () => new Promise(f => requestAnimationFrame(f)), P = { x: 0, y: 0 }, t = document.createElement('div'); t.className = 'toast'; t.style.animation = 'none'; t.textContent = 'Tu carga atrae a una élite: más peligro, mejor botín.'; for (const e of r.enemies) e.state = 'spawn', e.t = -1e9;
    const b = document.createElement('div'); b.style.animation = 'none'; b.innerHTML = '<h2>⚔️ Combate</h2><p>Cripta del Borde · 2/6</p>';
    for (let z = -r.hd + 2; z < r.hd - 1; z += 2.5) for (const x of [-r.hw + 1.5, 0, r.hw - 1.5]) { me.x = x; me.z = z; me.hp = 99; document.querySelector('#toasts')!.replaceChildren(t); document.querySelector('#banner')!.replaceChildren(b); g.stage.focus.set(x, 0, z); for (let k = 0; k < 12; k++) await frame(); g.stage.project(me.x, 2.1, me.z, P); const top = P.y; g.stage.project(me.x, 0, me.z, P); const half = (P.y - top) * 0.3;
      for (const e of [t, b]) { const q = e.getBoundingClientRect(); if (q.left < P.x + half + 20 && q.right > P.x - half - 20 && q.top < P.y + 20 && q.bottom > top - 20) out.push(`${e === t ? 'aviso' : 'título'} ${x.toFixed(1)},${z.toFixed(1)}`); } } return out; });
  expect(bad).toEqual([]); await c.close();
});
