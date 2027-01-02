import { describe, expect, it } from 'vitest';
import { newProfile } from '../src/core/profile';
import { stats } from '../src/core/profile';
import { EMBLEMS, SIGNS, signOf } from '../src/core/emblems';
import { BEHIND } from '../src/core/goal';
import { Room } from '../src/core/room';
import { ORDER, startRun, type RoomType } from '../src/core/run';

const BEHIND_DOORS = (Object.keys(BEHIND) as RoomType[]).filter(t => t !== 'village' && t !== 'secret');
describe('señales de las puertas', () => {
  it('son trece, con nombre en los dos idiomas y dibujo distinto', () => { expect(SIGNS.length).toBe(13); expect(new Set(SIGNS.map(s => JSON.stringify(EMBLEMS[s].art))).size).toBe(13); for (const s of SIGNS) { expect(EMBLEMS[s].name.every(Boolean)).toBe(true); for (const q of EMBLEMS[s].art) for (const [x, y] of q.at) expect(Math.hypot(x, y), s).toBeLessThan(1.45); } });
  it('cada destino posible tiene la suya', () => { for (const to of BEHIND_DOORS) expect(signOf({ kind: 'door', to }), to).toBe(to); expect(signOf({ kind: 'door', to: 'combat', ref: 'deep' })).toBe('deep'); expect(signOf({ kind: 'exit' })).toBe('home'); expect(signOf({ kind: 'chest' })).toBeUndefined(); });
  it('corriendo de frente, el nombre se lee al menos 0,6 s antes de cruzar, en las cinco zonas', () => {
    for (const zone of ORDER) for (const next of [['elite', 'shrine'], ['treasure']] as RoomType[][]) {
      const p = newProfile(), r = new Room(p, { ...startRun(p, 5, stats(p).maxHp), zone, type: 'treasure', next, depth: 1 }, 'treasure'), u = r.uses.find(u => u.kind === 'door')!, h = r.hero; expect(u, zone).toBeTruthy(); r.obstacles.length = 0; r.uses.splice(0, r.uses.length, ...r.uses.filter(u => u.kind === 'door')); h.x = u.x; h.z = u.z + 8;
      const dt = 1 / 60; let named = 0, crossed = false; for (let k = 0; k < 400 && !crossed; k++) { r.step(dt, { x: 0, z: -1 }); if (r.facing === u) named += dt; crossed = r.events.splice(0).some(e => e.t === 'use' && e.u === u); } expect(crossed, zone).toBe(true); expect(named, `${zone} ${next}`).toBeGreaterThan(0.6);
    }
  });
});
