import { describe, expect, it } from 'vitest';
import { newProfile } from '../src/core/profile';
import { FLOOR, REGIONS, WAYS, along, cacheOf, edge, known, newTrip, pack, regionRules, span, type Pt, type WayId } from '../src/core/region';
import { Room } from '../src/core/room';
import { ORDER, ZONES, startRun, type ZoneId } from '../src/core/run';

const ready = () => { const p = newProfile(); p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; Object.assign(p.flags, { intro: 1, learn: 2, bossKills: 1, forestKills: 1, ruinKills: 1 }); return p; };
const open = (z: ZoneId, p = ready(), from: 'home' | 'gate' = 'home') => { const r = new Room(p, null, 'village'), t = newTrip(z); regionRules(r, p, z, t, from); return { r, t, p }; };
/** Anda como lo haría un dedo: hacia el siguiente punto, sin teletransportes. Devuelve los segundos. */
function walk(r: Room, pts: Pt[], dodge = false) {
  let s = 0; for (const [x, z] of pts) { let left = 20; while (Math.hypot(r.hero.x - x, r.hero.z - z) > 1.3) { const dx = x - r.hero.x, dz = z - r.hero.z, l = Math.hypot(dx, dz); r.step(1 / 60, { x: dx / l, z: dz / l, dodge: dodge && !!r.threat, skill: false, use: false } as Parameters<Room['step']>[1]); s += 1 / 60; if ((left -= 1 / 60) < 0) return Infinity; } } return s;
}
describe('exteriores', () => {
  it('dos caminos llevan de la aldea a cada mazmorra, y el atajo solo una vez abierto', () => {
    for (const z of ORDER) { const g = REGIONS[z], secs = {} as Record<WayId, number>;
      for (const w of ['safe', 'risk'] as const) { const { r } = open(z); secs[w] = walk(r, g.ways[w].pts); expect(secs[w], `${z} ${w}`).toBeLessThan(25); expect(r.uses.find(u => u.kind === 'crypt' && u.ref === z)).toBeTruthy(); }
      const shut = open(z); expect(walk(shut.r, g.ways.cut.pts), `${z}: el atajo cerrado`).toBe(Infinity);
      const p = ready(); p.flags[`cut_${z}`] = 1; secs.cut = walk(open(z, p).r, g.ways.cut.pts); expect(secs.cut, `${z} cut`).toBeLessThan(Math.min(secs.safe, secs.risk) * 0.87);
      const back = open(z, p, 'gate'); expect(walk(back.r, [...g.ways.safe.pts].reverse()), `${z} de vuelta`).toBeLessThan(25);
    }
  });
  it('el camino peligroso muerde, el tranquilo no, y ninguno tumba', () => {
    for (const z of ORDER) { const g = REGIONS[z], a = open(z), b = open(z); walk(a.r, g.ways.safe.pts); expect(a.t.hp, z).toBe(1); for (let k = 0; k < 12; k++) walk(b.r, k % 2 ? [...g.ways.risk.pts].reverse() : g.ways.risk.pts); expect(b.t.hp, z).toBeLessThan(1); expect(b.r.hero.hp).toBeGreaterThanOrEqual(Math.floor(b.r.st.maxHp * FLOOR)); expect(b.r.hero.state).not.toBe('dead'); }
  });
  it('los caminos no se pisan entre sí: hay monte en medio', () => {
    for (const z of ORDER) { const g = REGIONS[z]; for (const w of WAYS) for (const o of WAYS) if (o !== w) for (let k = 0; k <= 60; k++) { const at = span(g.ways[w].pts) * (0.16 + 0.68 * k / 60); let left = at, pt: Pt = g.start; for (let i = 1; i < g.ways[w].pts.length; i++) { const [a, b] = [g.ways[w].pts[i - 1], g.ways[w].pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (left <= l) { pt = [a[0] + (b[0] - a[0]) * left / l, a[1] + (b[1] - a[1]) * left / l]; break; } left -= l; } const gap = along(g.ways[o].pts, ...pt)[0] - g.ways[w].w - g.ways[o].w; expect(gap, `${z}: ${w} con ${o} al ${k}`).toBeGreaterThan(0.5); } }
  });
  it('nada a más de 20 segundos, todo al alcance y dentro del sitio', () => {
    for (const z of ORDER) { const g = REGIONS[z], { r } = open(z); for (const s of [...Object.values(g.spots).map(s => s.at), g.start, g.gate]) { expect(edge(g, ...s), `${z} ${s}`).toBeLessThan(0); expect(Math.abs(s[0])).toBeLessThan(g.hw - 1); expect(Math.abs(s[1])).toBeLessThan(g.hd - 1); }
      for (const u of r.uses.filter(u => u.kind === 'spot')) { const w = (['safe', 'risk', 'cut'] as const).map(w => along(g.ways[w].pts, u.x, u.z)[0]); expect(Math.min(...w), `${z} ${u.ref}`).toBeLessThan(u.r + 0.3); }
      for (const w of ['safe', 'risk'] as const) { const on = Object.values(g.spots).filter(s => along(g.ways[w].pts, ...s.at)[0] < 3).map(s => along(g.ways[w].pts, ...s.at)[1]), all = [0, ...on.sort((a, b) => a - b), 1]; expect(on.length, `${z} ${w} tiene sitios`).toBeGreaterThan(0); all.slice(1).forEach((d, k) => expect((d - all[k]) * span(g.ways[w].pts) / 5.3).toBeLessThan(20)); } }
  });
  it('los exteriores no se solapan en el mapa', () => {
    for (const a of ORDER) for (const b of ORDER) if (a < b) { const A = REGIONS[a], B = REGIONS[b]; expect(Math.abs(A.at[0] - B.at[0]) >= A.hw + B.hw - 1 || Math.abs(A.at[1] - B.at[1]) >= A.hd + B.hd - 1, `${a} y ${b}`).toBe(true); }
  });
  it('lo ganado baja contigo; lo ya conocido se visita directo', () => {
    const p = ready(), t = newTrip('forest'), c = cacheOf(p, 'forest'); Object.assign(t, { hp: 0.5, coins: c.coins, mats: c.mats }); const run = pack(startRun(p, 7, 100, 0, 'forest'), t);
    expect([run.hp, run.coins, run.cloth]).toEqual([50, c.coins, 2]); expect(known(p, 'crypt')).toBe(true); expect(known(p, 'forest')).toBe(false); p.zones.forest = { ...p.zones.forest, runs: 1 } as never; expect(known(p, 'forest')).toBe(true); expect(ZONES.forest.open(p)).toBe(true);
  });
});
