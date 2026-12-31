import { describe, expect, it } from 'vitest';
import { Noise } from '../src/core/noise';
import { bed, hill, river, source } from '../src/core/village';
import { newProfile } from '../src/core/profile';
import { Room } from '../src/core/room';
import { startRun, type RoomType, type ZoneId } from '../src/core/run';

describe('ruido con semilla', () => {
  it('la misma semilla repite el terreno y otra lo cambia', () => { const a = new Noise(5), b = new Noise(5), c = new Noise(6); let same = 0; for (let k = 0; k < 500; k++) { const x = k * 0.73 - 90, z = k * 1.31 - 200, v = a.sum(x, z); expect(b.sum(x, z)).toBe(v); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); if (c.sum(x, z) === v) same++; } expect(same).toBeLessThan(3); });
  it('los primeros valores quedan fijados: una semilla compartida no cambia de mapa', () => { const n = new Noise(77); expect([n.one(1.5, 2.25), n.sum(3.3, -4.4)].map(v => v.toFixed(6))).toMatchInlineSnapshot(`
    [
      "0.595894",
      "0.558331",
    ]
  `); });
  it('no hay saltos entre casillas vecinas', () => { const n = new Noise(9); for (let k = 0; k < 400; k++) expect(Math.abs(n.sum(k * 0.05, 2) - n.sum(k * 0.05 + 0.01, 2))).toBeLessThan(0.06); });
});
describe('el valle', () => {
  it('el río nace en alto y baja siempre hasta el mar', () => { for (let z = -40; z < 30; z += 0.1) expect(source(z)).toBeGreaterThanOrEqual(source(z + 0.1)); expect(source(-28)).toBeGreaterThan(2); expect(source(-14)).toBe(0); expect(source(20)).toBe(0); });
  it('las colinas nunca entran en lo que se pisa', () => { for (let x = -19; x <= 19; x += 0.5) for (let z = -14.5; z <= 14.5; z += 0.5) expect(hill(x, z)).toBe(0); expect(Math.max(...[-24, -28, -32].map(x => hill(x, 0)))).toBeGreaterThan(0.5); expect(bed(0)).toBeLessThan(bed(3)); expect(Number.isFinite(river(-40))).toBe(true); });
});
/** Rejilla de medio metro: por dónde cabe el héroe. */
function walk(r: Room, from: [number, number]) {
  const S = 0.5, key = (i: number, k: number) => i * 1000 + k, free = (x: number, z: number) => Math.abs(x) <= r.hw && z >= -r.hd && z <= r.hd && ![...r.obstacles].some(o => 'r' in o ? Math.hypot(x - o.x, z - o.z) < o.r + 0.35 : Math.abs(x - o.x) < o.hw + 0.35 && Math.abs(z - o.z) < o.hd + 0.35);
  const seen = new Set<number>(), q: [number, number][] = [[Math.round(from[0] / S), Math.round(from[1] / S)]]; seen.add(key(...q[0])); while (q.length) { const [i, k] = q.pop()!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n: [number, number] = [i + a, k + b]; if (!seen.has(key(...n)) && free(n[0] * S, n[1] * S)) { seen.add(key(...n)); q.push(n); } } }
  return (x: number, z: number, m: number) => { for (let i = Math.floor((x - m) / S); i <= (x + m) / S; i++) for (let k = Math.floor((z - m) / S); k <= (z + m) / S; k++) if (seen.has(key(i, k)) && Math.hypot(i * S - x, k * S - z) <= m) return true; return false; };
}
it('en 300 salas de las cinco zonas se llega de la entrada a cada salida', () => {
  const bad: string[] = []; for (let s = 0; s < 300; s++) { const zone = (['crypt', 'mines', 'palace', 'forest', 'ruins'] as ZoneId[])[s % 5], type = (['combat', 'elite', 'treasure', 'merchant', 'shrine'] as RoomType[])[Math.floor(s / 5) % 5], p = newProfile(), run = { ...startRun(p, s * 7919 + 3, 100, 0, zone), depth: 1 + s % 5, type, next: (s % 3 ? ['combat', 'elite'] : ['boss']) as RoomType[] }, r = new Room(p, run, type), go = walk(r, [r.hero.x, r.hero.z]); for (const d of run.next.length === 1 ? [0] : [-3.5, 3.5]) if (!go(d, -r.hd + 1, 1.2)) bad.push(`${zone} ${type} semilla ${s} puerta ${d}`); } expect(bad).toEqual([]);
});
