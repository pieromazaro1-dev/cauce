import { describe, expect, it } from 'vitest';
import { newProfile } from '../src/core/profile';
import { Room } from '../src/core/room';
import { bed, BRIDGE, river, villageRules } from '../src/core/village';

/** Recorre todo lo que el héroe puede pisar, en pasos de 0,25, saliendo de donde aparece. */
const walk = (full: boolean, end = 0) => {
  const p = newProfile(); p.flags.intro = 1; if (full) { p.names = ['marta', 'elias', 'ines', 'bruno', 'noa']; p.build = { forge: 1, tavern: 1, church: 1, tower: 1, market: 1, chapel: 1 }; Object.assign(p.flags, { bossKills: 1, metLope: 1, metIria: 1, metTeo: 1, forestKills: 1 }); p.deaths = 1; } if (!full && end) Object.assign(p.flags, { metIria: 1, metTeo: 1, metLope: 1 }); if (end) Object.assign(p.flags, { mineKills: 1, kingKills: 1, ending: end });
  const room = new Room(p, null, 'village'); villageRules(room, p); const S = 0.25, R = 0.4, blocked = (x: number, z: number) => Math.abs(x) > room.hw || Math.abs(z) > room.hd || (room as unknown as { blocked(x: number, z: number, r: number): boolean }).blocked(x, z, R);
  const seen = new Map<string, [number, number]>(), todo: [number, number][] = [[room.hero.x, room.hero.z]];
  while (todo.length) { const [x, z] = todo.pop()!, k = x.toFixed(2) + ',' + z.toFixed(2); if (seen.has(k) || blocked(x, z)) continue; seen.set(k, [x, z]); todo.push([x + S, z], [x - S, z], [x, z + S], [x, z - S]); }
  return { room, spots: [...seen.values()] };
};
describe.each([['recién llegado', false, 0], ['aldea completa', true, 0], ['tras el final', true, 1], ['con gente y sin obras', false, 2]] as const)('aldea, %s', (_, full, end) => {
  const { room, spots } = walk(full, end);
  it('en la orilla se hace pie, y el cauce hondo no se puede pisar fuera del puente', () => { expect(spots.length).toBeGreaterThan(1000); expect(spots.filter(([x, z]) => Math.abs(z - BRIDGE) > 1.5 && Math.abs(x - river(z)) < 1.1)).toEqual([]); expect(spots.some(([x, z]) => bed(Math.abs(x - river(z))) < -0.55 && Math.abs(z - BRIDGE) > 1.5)).toBe(true); });
  it('el puente se cruza y todo lo que se usa queda al alcance', () => { expect(spots.some(([x]) => x > 15)).toBe(true); expect(room.uses.filter(u => !spots.some(([x, z]) => Math.hypot(x - u.x, z - u.z) < u.r)).map(u => u.kind + u.ref)).toEqual([]); });
});
