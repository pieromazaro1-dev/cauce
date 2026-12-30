import * as T from 'three';
import { Actor, prop } from './assets';
import { foeActor } from './foes';
import { Particles, beam, glow } from './fx';
import type { Figure } from './beast';

const ease = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
/** Cinemática de entrada con las mismas figuras del juego: cinco planos cortos en un solo escenario por plano. */
export class Film {
  readonly scene = new T.Scene(); readonly cam = new T.PerspectiveCamera(38, 1, 0.1, 60); private bits = new Particles(); private sets: T.Group[] = []; private cast: Figure[][] = [[], [], [], [], []];
  private people: Actor[] = []; private drops: { m: T.Object3D; y: number; v: number }[] = []; private big: T.Object3D; private gone = [false, false, false]; private shot = 0; private t = 0;
  constructor() {
    const s = this.scene; s.background = new T.Color(0x120d1e); s.fog = new T.Fog(0x120d1e, 9, 26); const key = new T.DirectionalLight(0xffe2b8, 2.1); key.position.set(4, 7, 6); s.add(new T.HemisphereLight(0xb8c4ff, 0x3a2a4c, 1.15), key, this.bits.points);
    const room = (wall: number, door = false) => { const g = new T.Group(); for (const x of [-8, -4, 0, 4, 8]) { for (const z of [-4, 0, 4]) { const f = prop('mazmorra', 'floor_tile_large'); f.position.set(x, 0, z); g.add(f); } const w = prop('mazmorra', !x && door ? 'wall_doorway' : x % 8 ? 'wall_pillar' : 'wall'); w.position.set(x, 0, wall); g.add(w); } s.add(g); this.sets.push(g); return g; };
    const put = (g: T.Group, kit: 'mazmorra' | 'armas', n: string, x: number, y: number, z: number, k = 1, rot = 0) => { const m = prop(kit, n, k); m.position.set(x, y, z); m.rotation.y = rot; g.add(m); return m; }, coin = (g: T.Group, x: number, y: number, z: number, k: number) => { const o = new T.Group(), m = prop('mazmorra', 'coin', k); m.rotation.x = Math.PI / 2; o.add(m); o.position.set(x, y, z); g.add(o); return o; }, act = (k: number, a: Figure, x: number, z: number, rot = 0) => { a.root.position.set(x, 0, z); a.root.rotation.y = rot; this.sets[k].add(a.root); this.cast[k].push(a); return a; };
    // 1. El Rey, solo, con su corona y su luz morada.
    const a = room(-5); for (const x of [-3.2, 3.2]) { put(a, 'mazmorra', 'banner_patternA_red', x, 0.4, -4.4, 1.1); put(a, 'mazmorra', 'candle_triple', x * 0.7, 0, -2.2, 1.2); const l = glow(0xffa050, 2.4, 0.7); l.position.set(x * 0.7, 1.2, -2.1); a.add(l); }
    for (const [x, z, k] of [[-1.9, -0.9, 'coin_stack_large'], [2, -1.1, 'coin_stack_large'], [-1.3, 0, 'coin_stack_medium'], [1.5, 0.1, 'coin_stack_small']] as const) put(a, 'mazmorra', k, x, 0, z, 1.2, x);
    act(0, foeActor('king'), 0, -1.9); const halo = glow(0x9a5cff, 9, 0.55); halo.position.set(0, 3, -3.6); a.add(halo, beam(0xb080ff, 5, 8, 0.35).translateZ(-3.2));
    // 2. Tres vecinos que se vuelven moneda, uno detrás de otro.
    const b = room(-5); this.people = [new Actor('Mage', { tint: 0xffd8d0 }), new Actor('Barbarian', { tint: 0xe8f0d0 }), new Actor('Rogue', { tint: 0xd8e4ff })]; this.people.forEach((p, k) => { act(1, p, (k - 1) * 1.7, -1 + (k === 1 ? 0.5 : 0), (1 - k) * 0.25); });
    this.people.forEach((_, k) => { const m = coin(b, (k - 1) * 1.7, -9, -1 + (k === 1 ? 0.5 : 0), 1.7); this.drops.push({ m, y: 1.3, v: 0 }); }); const warm = glow(0xffb040, 8, 0.4); warm.position.set(0, 2, -4); b.add(warm);
    // 3. Una moneda enorme y, detrás, los que cargan con las demás.
    const c = room(-6); this.big = coin(c, 0, 1.35, 2.2, 3); const shine = glow(0xffc84a, 3.6, 0.5); shine.position.set(0, 1.2, 2.2); c.add(shine);
    for (let k = 0; k < 4; k++) { const m = act(2, foeActor('minion'), -5 + k * 2.6, -1.6 - (k % 2) * 1.3, 1.571) as Actor; m.hold('r'); const sack = prop('mazmorra', 'coin_stack_medium', 0.9); sack.position.set(0, 0.35, -0.5); m.bones.get('chest')!.add(sack); m.play('Walking_A', { speed: 0.55 }); }
    // 4. Los ojos de quien despierta: el techo, la luz y las monedas alrededor.
    const d = room(-6, true); for (let k = 0; k < 26; k++) { const g = k * 2.4, r = 1.1 + (k % 7) * 0.42; const m = put(d, 'mazmorra', 'coin', Math.sin(g) * r, 0.05, 0.2 + Math.cos(g) * r * 0.9, 1.2, g); m.rotation.x = (k % 3) * 0.12; } put(d, 'mazmorra', 'coin_stack_small', -1.9, 0, -1.4, 1.3); put(d, 'mazmorra', 'coin_stack_medium', 2.1, 0, -2, 1.3); put(d, 'armas', 'sword_1handed', 0.8, 0.12, 0.9, 1.2, 1.1).rotation.x = 1.5; const ray = beam(0x8fd8ff, 3.4, 8, 0.8); ray.position.z = -7; const cold = glow(0x8fd8ff, 7, 0.7); cold.position.set(0, 1.7, -7.4); d.add(ray, cold);
    // 5. La salida: la misma luz, más cerca.
    this.sets.push(d); this.show(0);
  }
  show(k: number) { this.shot = k; this.t = 0; this.sets.forEach(g => { g.visible = false; }); this.sets[k].visible = true; }
  update(dt: number, s: number, w: number, h: number) {
    this.t += dt; const t = this.t, k = Math.min(1, t / s), c = this.cam, tall = h > w ? 1 + Math.min(0.75, (h / w - 1) * 0.65) : 1; c.aspect = w / h; c.fov = 38; c.up.set(0, 1, 0);
    for (const a of this.cast[Math.min(this.shot, 3)]) a.update(dt);
    if (this.shot === 0) { c.position.set(Math.sin(k * 0.5) * 0.8, 1.1 + k * 0.7, (8.6 - k * 2.2) * tall); c.lookAt(0, 2.5, -1.9); }
    if (this.shot === 1) {
      c.position.set((k - 0.5) * (h > w ? 0.5 : 1.8), 1.9, h > w ? 10.4 : 5.4); const gap = h > w ? 1.12 : 1.7; c.lookAt(0, h > w ? 0.7 : 1.15, -1);
      this.people.forEach((p, n) => { p.root.position.x = this.drops[n].m.position.x = (n - 1) * gap; const at = 0.9 + n * 1.15, q = (t - at) / 0.4, x = p.root.position.x, z = p.root.position.z, d = this.drops[n]; if (q > 0) p.root.scale.setScalar(Math.max(0.001, 0.92 * (1 - ease(q)))); if (q > 0 && !this.gone[n]) { this.gone[n] = true; this.bits.burst(x, 1.2, z, 0xffc848, 60, 2.6, { up: 5, life: 1 }); }
        if (q < 0.6) return; d.v -= 9 * dt; d.y += d.v * dt; if (d.y < 0.4) { d.y = 0.4; d.v *= -0.35; } d.m.position.y = d.y; d.m.rotation.y += dt * (2 + Math.abs(d.v) * 3); });
    }
    if (this.shot === 2) { this.big.rotation.y = 0.5 + t * 0.9; this.big.position.y = 1.35 + Math.sin(t * 1.3) * 0.05; for (const a of this.cast[2]) a.root.position.x += dt * 0.5; c.position.set(0.5 - k, 1.5, 6.6 * tall); c.lookAt(0, 1.25, 0); }
    if (this.shot === 3) { const up = ease((t - 0.7) / 2.6); c.position.set(0, 0.35 + up * 1.15, 6.4 - up * 0.3); c.fov = 46; c.lookAt(Math.sin(t * 0.9) * 0.25 * (1 - up), 4.6 - up * (h > w ? 4.6 : 3.7), -1); }
    if (this.shot === 4) { c.fov = 46; c.position.set(Math.sin(t * 5) * 0.03, 1.5 + Math.abs(Math.sin(t * 5)) * 0.05, 6.1 - ease(k) * 4.6); c.lookAt(0, h > w ? 0.9 : 1.4, -4); }
    this.bits.update(dt); c.updateProjectionMatrix();
  }
  dispose() { for (const l of this.cast) for (const a of l) a.dispose(); this.scene.clear(); }
}
