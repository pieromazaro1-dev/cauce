import { expect, it } from 'vitest';
import type { EnemyKind } from '../src/core/data';
import { newProfile } from '../src/core/profile';
import { Room, type Input } from '../src/core/room';
import { startRun, type RoomType } from '../src/core/run';

const dt = 1 / 60, still: Input = { x: 0, z: 0 };
/** Segundos que tarda un enemigo en llegar al héroe con una columna redonda en medio, algo descentrada. */
const arrive = (kind: EnemyKind, off: number, column = true) => {
  const p = newProfile(), run = { ...startRun(p, 9, 100, 0, 'crypt'), depth: 3, type: 'combat' as RoomType, foes: 4 }, r = new Room(p, run, run.type);
  Object.assign(r, { enemies: [], zones: [], events: [], spikes: undefined, obstacles: column ? [{ x: off, z: 0, r: 0.8 }] : [] });
  Object.assign(r.hero, { x: 0, z: 3, inv: 1e9, atkCd: 1e9 }); const e = r.spawn(kind, 0, -3); e.state = 'move'; e.t = 0; e.cd = 1e9;
  for (let k = 0; k < 600; k++) { r.hero.atkCd = 1e9; r.step(dt, still); if (Math.hypot(e.x - r.hero.x, e.z - r.hero.z) < 1.7) return k * dt; }
  return Infinity;
};
it('ningún enemigo se queda empujando una columna redonda: la rodea y llega', () => {
  const slow: string[] = [];
  for (const kind of ['minion', 'guard', 'stalker', 'thief', 'drowned', 'halberdier'] as const) { const clear = arrive(kind, 0, false); for (const off of [0, 0.01, -0.01, 0.1, -0.1, 0.4, -0.4, 0.8]) { const t = arrive(kind, off); if (t > clear * 1.35 + 0.4) slow.push(`${kind} ${off}: ${t.toFixed(1)} s, sin columna ${clear.toFixed(1)} s`); } }
  expect(slow).toEqual([]);
});
