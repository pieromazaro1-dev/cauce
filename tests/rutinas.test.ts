import { expect, test } from 'vitest';
import { newProfile } from '../src/core/profile';
import { Room } from '../src/core/room';
import { FOLK, WALKS, villageRules } from '../src/core/village';

const village = () => { const p = newProfile(); p.names = ['marta', 'elias', 'rosaura', 'bruno', 'ines']; p.build = { forge: 1, tavern: 1, church: 1, tower: 1, market: 1, chapel: 1 }; Object.assign(p.flags, { metIria: 1, metTeo: 1, metLope: 1, ending: 1 }); const r = new Room(p, null, 'village'); villageRules(r, p); return r; };
test('los paseos de los vecinos no cruzan casas, río ni gente', () => {
  const r = village();
  FOLK.forEach((home, k) => { const path = [home, ...WALKS[k]]; for (let i = 1; i < path.length; i++) for (let q = 0; q <= 1; q += 0.05) { const x = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * q, z = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * q;
    for (const o of r.obstacles) { const d = 'r' in o ? Math.hypot(o.x - x, o.z - z) - o.r : Math.hypot(Math.max(0, Math.abs(o.x - x) - o.hw), Math.max(0, Math.abs(o.z - z) - o.hd)); expect(d, `vecino ${k}, tramo ${i}, (${x.toFixed(1)}, ${z.toFixed(1)}) y obstáculo en (${o.x}, ${o.z})`).toBeGreaterThan(0.25); } } });
});
test('andan solos y se paran cuando te acercas', () => {
  const r = village(), folk = r.uses.filter(u => u.ref?.startsWith('lost:')), from = folk.map(u => [u.x, u.z]); r.hero.x = 14; r.hero.z = -9;
  const far = folk.map(() => 0); for (let k = 0; k < 60 * 25; k++) { r.step(1 / 60, { x: 0, z: 0 }); folk.forEach((u, i) => far[i] = Math.max(far[i], Math.hypot(u.x - from[i][0], u.z - from[i][1]))); }
  for (const d of far) expect(d).toBeGreaterThan(1);
  const u = folk[0]; r.hero.x = u.x + 1; r.hero.z = u.z; const at = [u.x, u.z]; for (let k = 0; k < 120; k++) r.step(1 / 60, { x: 0, z: 0 }); expect([u.x, u.z]).toEqual(at);
});
