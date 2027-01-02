import { expect, test, type Page } from '@playwright/test';
/** Fase 1B.3: el paso suena cuando el pie toca el suelo, y la esquiva tiene impulso y apoyo. */
const run = (o: object) => ({ seed: 5, depth: 1, type: 'treasure', hp: 100, coins: 12, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['elite', 'shrine'], danger: 0, foes: 0, zone: 'crypt', ...o });
async function start(p: Page, cls: string, o: object = {}) {
  await p.goto('/'); await p.waitForSelector('[data-e=play]'); await p.evaluate(cls => { const q = (window as any).__vh.p; q.hero = { cls, sex: 'm', name: 'Fran', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; q.run = null; q.level = 6; q.runs = 3; Object.assign(q.flags, { intro: 1, chapter: 9, gate: 1, world: 1, tipUse: 1, tipSigns: 1 }); localStorage.setItem('valdehondo.partida', JSON.stringify(q)); }, cls);
  await p.reload(); await p.click('[data-e=play]'); await p.waitForFunction(() => !(window as any).__vh.busy && document.querySelector('.menu.home'));
  await p.evaluate(s => { const g = (window as any).__vh; g.__old = g.room; void g.go(s); }, run(o)); await p.waitForFunction(() => { const g = (window as any).__vh; return !g.busy && g.room !== g.__old; });
}
for (const cls of ['warrior', 'mage', 'hunter']) test(`cada paso suena con el pie en el suelo, alternando pies, con los tres pesos: ${cls}`, async ({ page }) => {
  await start(page, cls);
  for (const load of [0, 1, 2]) {
    const out = await page.evaluate(async load => {
      const g = (window as any).__vh, s = g.stage, r = g.room, H = s.hero, old = s.onstep, steps: { foot: number; y: number; other: number; t: number }[] = []; Object.defineProperty(r, 'burden', { get: () => load, configurable: true });
      s.onstep = (on: string, l: number, foot: number) => { H.root.updateMatrixWorld(true); const y = (k: string) => Math.min(H.bones.get('foot' + k).matrixWorld.elements[13] - 0.13, H.bones.get('toes' + k).matrixWorld.elements[13]) - H.root.position.y; steps.push({ foot, y: y(foot > 0 ? 'l' : 'r'), other: y(foot > 0 ? 'r' : 'l'), t: s.time }); old(on, l, foot); };
      r.hero.x = 0; r.hero.z = 6; const end = s.time + 4; await new Promise<void>(ok => { const turn = () => { /* Sin soltar la tecla: si se para, vuelve a arrancar con el izquierdo. */ window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w' })); if (r.hero.z < 0) r.hero.z = 6; if (s.time > end) ok(); else requestAnimationFrame(turn); }; turn(); });
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w' })); s.onstep = old; return steps;
    }, load);
    expect(out.length, `peso ${load}`).toBeGreaterThan(5); let same = 0; for (let k = 1; k < out.length; k++) { if (out[k].foot === out[k - 1].foot) same++; expect(out[k].t - out[k - 1].t).toBeGreaterThan(0.2); } expect(same, 'cambia de pie').toBeLessThanOrEqual(1);
    // El pie que suena va a ras de suelo; en la mezcla entre andar y parar se admite uno más alto.
    expect(out.filter(o => o.y > 0.1).length, JSON.stringify(out.map(o => [o.foot, +o.y.toFixed(2), +o.other.toFixed(2)]))).toBeLessThanOrEqual(1);
  }
});
test('la esquiva suena al salir y al apoyar, una vez cada una', async ({ page }) => {
  await start(page, 'warrior'); const r = await page.evaluate(async () => { const g = (window as any).__vh, s = g.stage, old = s.onland, log: [string, number][] = []; s.onland = (on: string) => { log.push(['land ' + on, s.time]); old(on); }; g.room.hero.x = 0; g.room.hero.z = 5; const t0 = s.time; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ' })); await new Promise<void>(ok => { const w = () => s.time > t0 + 1.2 ? ok() : requestAnimationFrame(w); w(); }); s.onland = old; return log.map(([n, t]) => [n, t - t0]); });
  expect(r.length).toBe(1); expect(r[0][0]).toBe('land slab'); expect(r[0][1]).toBeGreaterThan(0.2); expect(r[0][1]).toBeLessThan(0.5);
});
test('pasos y esquiva: arrancan al momento, duran lo justo y quedan por debajo de los golpes', async ({ page }) => {
  await page.goto('/'); await page.waitForFunction(() => (window as any).__vhSound && (window as any).__vh);
  const hear = (name: string, v: number) => page.evaluate(async ([name, v]) => { const A = (window as any).__vhSound; A.how.hall = false; let hit = false; const d: Float32Array = await A.record(1.2, (q: any) => { if (hit) return; hit = true; Object.defineProperty(q.synth, 'now', { get: () => 0.3, configurable: true }); q.play(name, v); delete q.synth.now; }); const a = d.slice(13230), W = 220, e: number[] = []; for (let i = 0; i + W < a.length; i += W) { let s = 0; for (let k = i; k < i + W; k++) s += a[k] * a[k]; e.push(Math.sqrt(s / W)); } const m = Math.max(...e), on = e.findIndex(x => x > m * 0.1), off = e.length - 1 - [...e].reverse().findIndex(x => x > m * 0.1); let all = 0; for (let i = 0; i < 13230; i++) all += a[i] * a[i]; return { at: on * 5, len: (off - on + 1) * 5, loud: Math.sqrt(all / 13230) }; }, [name, v] as const);
  const blow = (await hear('bone', 1)).loud;
  for (const f of ['slab', 'marble', 'earth', 'grass', 'sand', 'plank']) { const a = await hear(f, 0), b = await hear(f, 1); for (const s of [a, b]) { expect(s.loud, f).toBeGreaterThan(0.004); expect(s.loud, f).toBeLessThan(blow * 0.6); expect(s.at, f).toBeLessThan(40); } expect(b.loud, f).toBeGreaterThan(a.loud); }
  for (const v of [0, 1]) { const go = await hear('dodge', v), end = await hear('land', v); expect(go.at).toBeLessThan(50); expect(go.loud).toBeLessThan(blow * 0.6); expect(end.at).toBeLessThan(50); expect(300 + end.len - (v ? 150 : 0), 'termina a tiempo').toBeLessThanOrEqual(450); }
});
test('solo pisan con ruido los grandes: un esqueleto normal no, el mismo de élite sí', async ({ page }) => {
  await start(page, 'warrior', { type: 'combat', foes: 2 });
  const n = await page.evaluate(async () => { const g = (window as any).__vh, s = g.stage, r = g.room, old = s.onstomp; let count = 0; s.onstomp = () => { count++; }; const go = async (elite: boolean) => { count = 0; const end = s.time + 5; await new Promise<void>(ok => { const w = () => { r.hero.inv = 99; r.hero.atkCd = 99; for (const e of r.enemies) { e.elite = elite; } if (r.enemies.length) { r.hero.x = Math.sin(s.time * 0.7) * 5; r.hero.z = Math.cos(s.time * 0.7) * 5; } if (s.time > end) ok(); else requestAnimationFrame(w); }; w(); }); return count; }; const out = { kinds: '', plain: await go(false), elite: await go(true) }; out.kinds = r.enemies.map((e: any) => e.kind).join(); s.onstomp = old; return out; });
  expect(n.kinds).not.toBe(''); expect(n.plain, n.kinds).toBe(0); expect(n.elite, n.kinds).toBeGreaterThan(2);
});
