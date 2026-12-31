import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { Cloth, Doll, type Ground } from '../src/view/fisica';
import { levels, simplifier } from '../src/view/detalle';
import { ALL_ON, LAYERS, layer, setLayers } from '../src/view/capas';
import { newProfile } from '../src/core/profile';
import { Room } from '../src/core/room';
import { startRun } from '../src/core/run';

/** Esqueleto con las medidas del juego. */
function body(x: number, z: number, face: number) {
  const root = new T.Object3D(), bones = new Map<string, T.Bone>(), add = (n: string, up: string, a: number, b: number, c = 0) => { const o = new T.Bone(); o.name = n; o.position.set(a, b, c); (bones.get(up) ?? root).add(o); bones.set(n, o); };
  add('root', '', 0, 0); add('hips', 'root', 0, 0.41); add('spine', 'hips', 0, 0.12); add('chest', 'spine', 0, 0.3); add('head', 'chest', 0, 0.27);
  for (const [s, k] of [['l', 1], ['r', -1]] as const) { add('upperarm' + s, 'chest', 0.21 * k, 0.13); add('lowerarm' + s, 'upperarm' + s, 0.24 * k, 0); add('wrist' + s, 'lowerarm' + s, 0.2 * k, 0); add('hand' + s, 'wrist' + s, 0.06 * k, 0); add('upperleg' + s, 'hips', 0.17 * k, 0); add('lowerleg' + s, 'upperleg' + s, 0, -0.2, 0.02); add('foot' + s, 'lowerleg' + s, 0, -0.14, 0); }
  root.position.set(x, 0, z); root.rotation.y = face; return { root, bones };
}
const slope: Ground = { y: (x, z) => 0.2 * Math.sin(x) + 0.1 * Math.cos(z), hw: 6, hd: 5, solid: () => [{ x: 0, z: 0, r: 0.8 }, { x: 3, z: 2, hw: 1, hd: 0.5 }] };

describe('caídas con peso', () => {
  it('nadie atraviesa el suelo, los muros ni una columna, a 20, 60 y 144 fotogramas', () => {
    for (let k = 0; k < 90; k++) { const a = k * 2.4, b = body(Math.sin(a) * 5, Math.cos(a) * 4, a), d = new Doll(b.bones, b.root, k, 2 + k % 5, slope), dt = [1 / 20, 1 / 60, 1 / 144][k % 3]; let deep = 0, out = -9, inside = 0; for (let t = 0; t < 2.6; t += dt) { d.step(dt); const p = d.probe(); deep = Math.max(deep, p.deep); out = Math.max(out, p.out); inside = Math.max(inside, p.inside); } expect([deep < 0.02, out <= 0, inside < 0.02, d.still]).toEqual([true, true, true, true]); }
  });
  it('un tirón del reloj no lo lanza y el cuerpo sigue de una pieza', () => { const b = body(-3, 0, 1), d = new Doll(b.bones, b.root, 1, 5, slope); for (const dt of [0.016, 1.5, 0.4, 0.016, 0.9, 0.016]) d.step(dt); b.root.updateWorldMatrix(true, true); const at = (n: string) => new T.Vector3().setFromMatrixPosition(b.bones.get(n)!.matrixWorld); expect(at('hips').distanceTo(at('head'))).toBeLessThan(1); expect(at('hips').length()).toBeLessThan(8); expect(Number.isFinite(at('footl').x)).toBe(true); });
});

describe('telas', () => {
  const cape = () => new Cloth(new T.PlaneGeometry(0.8, 1, 4, 6).translate(0, 0.6, -0.3), new T.MeshBasicMaterial(), { kind: 'sheet', nu: 6, nv: 8, memory: 0.012 });
  it('corre, gira y salta de sala sin romperse, hundirse ni estirarse', () => {
    const c = cape(), at = new T.Object3D(), ball: [T.Vector3, number][] = [[new T.Vector3(), 0.3]]; let low = 9, far = 0;
    for (let k = 0; k < 600; k++) { at.position.set(k === 300 ? 40 : at.position.x + 0.07, 0, Math.sin(k / 20)); at.rotation.y = Math.sin(k / 9) * 3; at.updateMatrixWorld(true); ball[0][0].set(0, 0.6, 0).applyMatrix4(at.matrixWorld); c.step(k % 50 ? 1 / 60 : 0.2, at.matrixWorld, at.matrixWorld, ball, 0); if (k % 5 === 0) { const p = c.probe(); low = Math.min(low, p.low); far = Math.max(far, p.stretch); } }
    expect(low).toBeGreaterThan(0); expect(far).toBeLessThan(2.2); expect([...c.mesh.geometry.getAttribute('position').array].every(Number.isFinite)).toBe(true);
  });
});

describe('niveles de detalle', () => {
  it('de lejos se dibuja menos y de cerca lo mismo', async () => { await simplifier; const g = levels(new T.TorusKnotGeometry(1, 0.3, 120, 16)), l = g.userData.levels; expect(l).toHaveLength(3); expect(l[1].count).toBeLessThan(l[0].count * 0.6); expect(l[2].count).toBeLessThan(l[0].count * 0.5); expect(g.drawRange).toMatchObject({ start: 0, count: l[0].count }); });
});

describe('empuje según la Fuerza', () => {
  const push = (str: number, strong: boolean) => { const p = newProfile(); p.attrs.str = str; const r = new Room(p, { ...startRun(p, 9, 100), depth: 3 }, 'combat'); r.enemies = []; r.obstacles = []; Object.assign(r.hero, { x: 0, z: 0 }); const e = r.spawn('minion', 0, 2); e.hp = e.max = 1e6; const h = { ...r.hero }; (r as any).damage(e, 1, strong); return { far: e.z - 2, still: r.hero.x === h.x && r.hero.z === h.z }; };
  it('más Fuerza empuja más, con tope, y el héroe no se mueve', () => { const a = push(0, true), b = push(10, true), c = push(500, true); expect(b.far).toBeGreaterThan(a.far * 1.2); expect(c.far).toBeLessThan(a.far * 1.61); expect(push(20, false).far).toBeCloseTo(push(0, false).far); expect([a, b, c].every(o => o.still)).toBe(true); });
  it('con la capa apagada todos empujan igual', () => { Room.physics = false; try { expect(push(20, true).far).toBeCloseTo(push(0, true).far); } finally { Room.physics = true; } });
});

it('cada capa se apaga sola y todas llevan nombre en los dos idiomas', () => { for (const [k, n, d] of LAYERS) { setLayers({ [k]: false }, false); expect(LAYERS.filter(([o]) => !layer(o)).map(([o]) => o)).toEqual([k]); expect([...n, ...d].every(Boolean)).toBe(true); } setLayers(ALL_ON, false); });
