import { describe, expect, it } from 'vitest';
import { newProfile } from '../src/core/profile';
import { HERO_R, Room, type Input } from '../src/core/room';
import type { RunState, ZoneId } from '../src/core/run';
import { villageRules } from '../src/core/village';

/** Cara visible de cada entrada, medida en los modelos que pintan `places.ts` y `wild.ts`: un punto de la cara, hacia dónde mira y medio ancho. */
const FACE: Record<ZoneId, { at: [number, number]; out: [number, number]; half: number }> = {
  crypt: { at: [0, -12.9], out: [0, 1], half: 3.8 }, palace: { at: [-15.6, -11.3], out: [0, 1], half: 3 }, ruins: { at: [15.8, -10.35], out: [0, 1], half: 2 },
  forest: { at: [-17.5, 3.6], out: [1, 0], half: 2.1 }, mines: { at: [17.31, -4.15], out: [-0.932, 0.362], half: 1.9 },
};
const KEYS = Object.keys(FACE) as ZoneId[], DT = 1 / 60;
const village = (open: boolean) => { const p = newProfile(); p.flags.intro = 1; if (open) Object.assign(p.flags, { bossKills: 1, forestKills: 1, ruinKills: 1 }); const room = new Room(p, null, 'village'); villageRules(room, p); return room; };
const turn = ([x, z]: [number, number], a: number): [number, number] => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
const push = (room: Room, [x, z]: [number, number], s: number, dodge: boolean, each: () => void = () => {}) => { for (let t = 0; t < s; t += DT) { room.step(DT, { x, z, dodge } as Input); room.events.length = 0; each(); } };

describe.each([['cerradas', false], ['abiertas', true]] as const)('puertas de la aldea, %s', (_, open) => {
  for (const zone of KEYS) for (const [how, dodge] of [['andando', false], ['esquivando', true]] as const) it.each([-40, 0, 40])(`${zone}, ${how}, a %i grados: no se cruza, no atasca y se puede entrar`, deg => {
    const f = FACE[zone], room = village(open), h = room.hero, dir = turn([-f.out[0], -f.out[1]], deg * Math.PI / 180), gap = () => (h.x - f.at[0]) * f.out[0] + (h.z - f.at[1]) * f.out[1];
    let back = 3; for (; back > 0.8; back -= 0.1) { h.x = f.at[0] - dir[0] * back; h.z = f.at[1] - dir[1] * back; if (!room.blocked(h.x, h.z, HERO_R) && Math.abs(h.x) < room.hw - HERO_R && Math.abs(h.z) < room.hd - HERO_R) break; } expect(back).toBeGreaterThan(0.8);
    let least = 9; push(room, dir, 2.5, dodge, () => { const side = Math.abs((h.x - f.at[0]) * f.out[1] - (h.z - f.at[1]) * f.out[0]); if (side < f.half) least = Math.min(least, gap()); });
    expect(least, 'distancia a la cara de la puerta').toBeGreaterThan(HERO_R - 0.12);
    // De frente se llega a la acción de entrar sin soltar la tecla.
    if (!deg) { const u = room.uses.find(u => u.ref === zone && (u.kind === 'crypt' || u.kind === 'closed'))!; expect(Math.hypot(h.x - u.x, h.z - u.z), 'alcance de entrar').toBeLessThan(u.r); }
    // Y al darse la vuelta se sale.
    const x = h.x, z = h.z; push(room, [-dir[0], -dir[1]], 0.8, false); expect(Math.hypot(h.x - x, h.z - z), 'no se queda atascado').toBeGreaterThan(1);
  });
  it('no se puede rodear ninguna puerta: nada de lo que se pisa queda detrás', () => {
    const room = village(open), S = 0.25, seen = new Set<string>(), todo: [number, number][] = [[0, 4.25]], behind: string[] = [];
    while (todo.length) { const [x, z] = todo.pop()!, k = x + ',' + z; if (seen.has(k) || Math.abs(x) > room.hw - HERO_R || Math.abs(z) > room.hd - HERO_R || room.blocked(x, z, HERO_R)) continue; seen.add(k); for (const g of KEYS) { const f = FACE[g], dx = x - f.at[0], dz = z - f.at[1], n = dx * f.out[0] + dz * f.out[1], side = Math.abs(dx * f.out[1] - dz * f.out[0]); if (n < 0.2 && n > -3 && side < f.half) behind.push(`${g} ${k}`); } todo.push([x + S, z], [x - S, z], [x, z + S], [x, z - S]); }
    expect(seen.size).toBeGreaterThan(1000); expect(behind).toEqual([]);
  });
});
describe('salidas de las salas', () => {
  const ZONES: ZoneId[] = ['crypt', 'forest', 'mines', 'ruins', 'palace'];
  it.each(ZONES)('%s: nadie atraviesa el muro ni las puertas, y al despejar se abren al tocarlas', zone => {
    for (const x of [-3.5, 0, 3.5]) for (const a of [-40, 0, 40]) for (const dodge of [false, true]) {
      const p = newProfile(); p.flags.intro = 1; const room = new Room(p, { seed: 5, depth: 1, type: 'shrine', hp: 100, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 9, secretDone: true, spared: false, kills: 0, next: ['combat', 'elite'], danger: 0, zone } as unknown as RunState, 'shrine'), h = room.hero;
      h.x = x; h.z = -room.hd + 3; const dir = turn([0, -1], a * Math.PI / 180); let far = 9, met = false; push(room, dir, 1.5, dodge, () => { far = Math.min(far, h.z + room.hd); met ||= room.uses.some(u => u.kind === 'door' && u.auto && Math.hypot(u.x - h.x, u.z - h.z) < u.r); });
      expect(far).toBeGreaterThanOrEqual(HERO_R - 1e-6); expect(Math.abs(h.x)).toBeLessThanOrEqual(room.hw - HERO_R + 1e-6); if (x && !a) expect(met, `${zone} ${x}`).toBe(true);
    }
  });
});
