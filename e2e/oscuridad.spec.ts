import { expect, test, type Page } from '@playwright/test';
/** Fase 1B.2: sin antorchas todo es negro, con cualquier calidad y con cada capa apagada. Se mide la imagen del mundo, sin marcador. */
const ZONES = ['crypt', 'forest', 'mines', 'ruins', 'palace'] as const;
const errors: string[] = []; test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); }); test.afterEach(() => expect(errors).toEqual([]));
async function start(p: Page) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(() => { const q = (window as any).__vh.p; q.hero = { cls: 'warrior', sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, tipSigns: 1, news: 3, deep: 2, stone: 3, court: 2, grove: 3 }); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); });
  await p.reload(); await p.click('[data-e=play]'); await p.waitForFunction(() => !(window as any).__vh.busy && document.querySelector('.menu.home'));
}
async function dark(p: Page, zone: string, o: object = {}) {
  await p.evaluate(s => { const g = (window as any).__vh; g.__old = g.room; void g.go(s); }, { seed: 11, gen: 1, depth: 2, type: 'dark', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 3, zone, ...o });
  await p.waitForFunction(() => { const g = (window as any).__vh; return !g.busy && g.room !== g.__old && g.room.type === 'dark'; }); await p.evaluate(() => { const g = (window as any).__vh; clearInterval(g.__safe); g.__safe = setInterval(() => { g.room.hero.hp = 1e4; g.room.hero.inv = 9; }, 50); }); /* El círculo se cierra en 0,6 s de juego: con el equipo cargado, 900 ms de reloj pueden no bastar. */ await p.waitForTimeout(900); await p.waitForFunction(() => (window as any).__vh.room.time > 0.9);
}
/** Parte de la imagen por debajo del 3 % de luz, y lo más claro que hay fuera de los círculos de `keep` (x, z, radio). */
const gloom = (p: Page, keep: [number, number, number][] = []) => p.evaluate(keep => {
  const g = (window as any).__vh, s = g.stage, r = g.room, gl = s.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, a = new Uint8Array(W * H * 4), P = { x: 0, y: 0 }, k = W / innerWidth, no: number[][] = [];
  const spot = (x: number, z: number, rad: number, tall: number) => { s.project(x - rad, 0, z, P); const l = P.x; s.project(x + rad, 0, z, P); const q = P.x; s.project(x, tall, z - rad, P); const t = P.y; s.project(x, 0, z + rad, P); no.push([l * k, H - P.y * k, q * k, H - t * k]); };
  spot(r.hero.x, r.hero.z, 1.75, 2.8); for (const [x, z, q] of keep) spot(x, z, q, 1.6); for (const l of r.lamps) if (!l.lit) spot(l.x, l.z, 0.3, 2.1);
  s.night.group.children[1].visible = false; s.bits.points.visible = false; s.arcs.group.visible = false; for (const z of s.zones.values()) z.mesh.visible = false; for (const o of s.flying.values()) o.visible = false;
  // El marco rojo de los pinchos es un aviso, como los demás: se aparta solo mientras avisa. En reposo tiene que ser invisible.
  const rim = s.scene.getObjectByName('aviso'), warns = rim && r.spikes?.phase !== 'rest'; if (warns) rim.visible = false;
  s.render(0); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, a);
  if (warns) rim.visible = true; s.night.group.children[1].visible = s.bits.points.visible = s.arcs.group.visible = true; for (const z of s.zones.values()) z.mesh.visible = true; for (const o of s.flying.values()) o.visible = true;
  let low = 0, n = 0, top = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { if (no.some(b => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3])) continue; const i = (y * W + x) * 4, v = (a[i] * 0.2126 + a[i + 1] * 0.7152 + a[i + 2] * 0.0722) / 255; n++; if (v < 0.03) low++; if (v > top) top = v; } return { black: low / n, top, n };
}, keep);

test('sin antorchas, negro en las cinco zonas: cofre, puertas, trampas y cuerpos no se adivinan ni aclarando la imagen', async ({ page }) => {
  test.setTimeout(120000); await start(page); for (const z of ZONES) { await dark(page, z); const g = await gloom(page); expect(g.n, z).toBeGreaterThan(5000); expect(g.black, z).toBeGreaterThanOrEqual(0.98); expect(g.top, z).toBeLessThan(0.012); expect(await page.evaluate(() => [...document.querySelectorAll('#labels > *')].filter(e => e.getBoundingClientRect().width && +getComputedStyle(e).opacity > 0.01).length), z).toBe(0); }
});
test('sigue negro con el paso del tiempo: la trampa solo se ve cuando avisa', async ({ page }) => {
  await start(page); await dark(page, 'crypt'); const phases = new Set<string>(); for (let k = 0; k < 30; k++) { const g = await gloom(page); phases.add(await page.evaluate(() => (window as any).__vh.room.spikes.phase)); expect(g.black, String(k)).toBeGreaterThanOrEqual(0.98); expect(g.top, String(k)).toBeLessThan(0.012); await page.waitForTimeout(110); } expect(phases.has('rest') && phases.size > 1).toBe(true);
});
test('igual de oscuro con cada calidad, cada capa apagada y modo rendimiento', async ({ page }) => {
  test.setTimeout(150000); await start(page); await dark(page, 'mines');
  for (const t of [0, 1, 2, 3, 4, 5, 6]) { await page.evaluate(t => { const s = (window as any).__vh.stage; s.tier = t; s.quality(t); }, t); await page.waitForTimeout(120); const g = await gloom(page); expect(g.black, `calidad ${t}`).toBeGreaterThanOrEqual(0.98); expect(g.top, `calidad ${t}`).toBeLessThan(0.012); }
  const open = async () => { await page.click('[data-p=pause]'); await page.click('[data-gfx]'); }, close = async () => { await page.click('[data-back]'); await page.keyboard.press('Escape'); await expect(page.locator('#modal')).toBeHidden(); };
  await open(); const all = await page.locator('[data-layer]').evaluateAll(l => l.map(e => (e as HTMLElement).dataset.layer!));
  for (const k of [...all.map(k => `[data-layer=${k}]`), '[data-lite]']) { await page.click(k); await page.waitForTimeout(60); const g = await gloom(page); expect(g.black, k).toBeGreaterThanOrEqual(0.98); expect(g.top, k).toBeLessThan(0.012); await page.click(k); } await close();
});
test('cada antorcha alumbra lo suyo y sigue encendida desde la otra punta; con las tres vuelve la luz', async ({ page }) => {
  test.setTimeout(120000); await start(page); await dark(page, 'crypt'); const at: [number, number, number][] = [];
  for (let k = 0; k < 3; k++) {
    const l = await page.evaluate(async k => { const r = (window as any).__vh.room, l = r.lamps[k], t = performance.now(); while (!l.lit && performance.now() - t < 5000) { r.hero.x = l.x; r.hero.z = l.z + 0.9; await new Promise(f => requestAnimationFrame(f)); } return { x: l.x, z: l.z, lit: l.lit, left: r.lamps.filter((o: any) => !o.lit).length }; }, k); expect(l.lit).toBe(true); at.push([l.x, l.z, 5.1]);
    if (k === 2) break; await expect(page.locator('#hud .goal')).toContainText(`Enciende las antorchas · ${k + 1} de 3`);
    await page.evaluate(() => { const r = (window as any).__vh.room, h = r.hero, l = r.lamps.find((o: any) => o.lit); h.x = l.x > 0 ? -r.hw + 1.5 : r.hw - 1.5; h.z = l.z > 0 ? -r.hd + 2 : r.hd - 2; }); await page.waitForTimeout(700);
    const g = await gloom(page, at), all = await gloom(page); expect(g.black, `${k + 1} encendidas`).toBeGreaterThanOrEqual(0.97); expect(all.black, `${k + 1} encendidas`).toBeLessThan(g.black);
  }
  await expect.poll(() => page.evaluate(() => (window as any).__vh.stage.night.active), { timeout: 5000 }).toBe(false); expect((await gloom(page)).black).toBeLessThan(0.6);
});
test('el Farolero apaga la sala con la misma negrura, y al caer vuelve la luz', async ({ page }) => {
  await start(page); await dark(page, 'mines', { type: 'dark' }); await page.evaluate(() => { const r = (window as any).__vh.room; for (const l of r.lamps) l.lit = true; }); await expect.poll(() => page.evaluate(() => (window as any).__vh.stage.night.active), { timeout: 5000 }).toBe(false);
  await page.evaluate(() => { const r = (window as any).__vh.room, e = r.spawn('snuffer', 0, -5); e.calls = 1; e.state = 'move'; }); await page.waitForTimeout(900); const g = await gloom(page); expect(g.black).toBeGreaterThanOrEqual(0.98);
  await page.evaluate(() => { const r = (window as any).__vh.room; for (const e of r.enemies) if (e.kind === 'snuffer') r.damage(e, 1e6, false); }); await expect.poll(() => page.evaluate(() => (window as any).__vh.stage.night.active), { timeout: 5000 }).toBe(false);
});
test('el aviso de golpe se ve a oscuras, normal y con rayas, y no alumbra lo de alrededor', async ({ page }) => {
  test.setTimeout(90000); await page.goto('/');
  for (const marks of [false, true]) {
    await page.evaluate(marks => localStorage.setItem('valdehondo.ajustes', JSON.stringify({ marks })), marks); await start(page); await dark(page, 'crypt');
    const seen = await page.evaluate(async () => { const g = (window as any).__vh, s = g.stage, r = g.room, h = r.hero, [x, z] = [[3.5, -1], [-3.5, -1], [3.5, 1], [-3.5, 1], [0, -4], [3.5, -3], [-3.5, -3]].map(([a, b]) => [h.x + a, h.z + b]).find(([a, b]) => Math.abs(a) < r.hw - 1 && !r.blocked(a, b, 1.7))!; r.zone(x, z, 1.6, 3, 1, 1); await new Promise(f => setTimeout(f, 700)); const gl = s.renderer.getContext(), k = gl.drawingBufferWidth / innerWidth, P = { x: 0, y: 0 }; s.project(x, 0, z, P); const w = Math.round(44 * k), a = new Uint8Array(w * w * 4); s.render(0); gl.readPixels(Math.round(P.x * k - w / 2), Math.round(gl.drawingBufferHeight - P.y * k - w / 2), w, w, gl.RGBA, gl.UNSIGNED_BYTE, a); let lit = 0, low = 0; for (let i = 0; i < a.length; i += 4) { const v = (a[i] * 0.2126 + a[i + 1] * 0.7152 + a[i + 2] * 0.0722) / 255; if (a[i] > 76) lit++; if (v < 0.15) low++; } return { lit: lit / (w * w), low: low / (w * w) }; });
    if (marks) { expect(seen.lit, 'franjas claras').toBeGreaterThan(0.2); expect(seen.low, 'franjas oscuras').toBeGreaterThan(0.1); } else expect(seen.lit, 'aviso en rojo').toBeGreaterThan(0.9);
    expect((await gloom(page)).black).toBeGreaterThanOrEqual(0.98);
  }
});
test('los consejos retenidos salen de uno en uno, y ninguno se pierde', async ({ page }) => {
  await start(page); await dark(page, 'forest'); const r = await page.evaluate(async () => { const g = (window as any).__vh, r = g.room; for (const l of r.lamps) l.lit = true; r.enemies.length = 0; for (const k of ['archer', 'stalker']) { const e = r.spawn(k, 0, -3); e.state = 'move'; e.hp = e.max = 1e6; r.events.push({ t: 'met', kind: k }); } const seen = new Set<string>(); let most = 0; /* Hasta cuatro en cola: dos de la sala y estos dos, a 2,9 s. */ const end = performance.now() + 16000; await new Promise<void>(ok => { const w = () => { const l = [...document.querySelectorAll('.toast')].filter(t => t.textContent!.startsWith('Nuevo')); most = Math.max(most, l.length); l.forEach(t => seen.add(t.textContent!)); performance.now() > end ? ok() : requestAnimationFrame(w); }; w(); }); return { most, seen: [...seen].join(' | ') }; });
  expect(r.most).toBe(1); expect(r.seen).toContain('Nuevo: Arquero'); expect(r.seen).toContain('Nuevo: Acechador');
});
