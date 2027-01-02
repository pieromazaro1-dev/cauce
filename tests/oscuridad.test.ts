import { describe, expect, it } from 'vitest';
import { newProfile } from '../src/core/profile';
import { HALO, KINDLE, Room, TORCH } from '../src/core/room';
import { ORDER, startRun, ZONES, type RoomType, type ZoneId } from '../src/core/run';
import { trips } from './penumbra';

/** Fase 1B.2: a oscuras no se ve nada que no esté junto a una luz, y el premio lo merece. */
const open = (zone: ZoneId, seed: number, type: RoomType = 'dark', depth = 2) => { const p = newProfile(); p.runs = 5; Object.assign(p.flags, { news: 3, grove: 3, deep: 2, stone: 3, court: 2 }); const s = startRun(p, seed, 100, 0, zone); s.depth = depth; s.type = type; return { p, s, r: new Room(p, s, type) }; };
const wait = (r: Room, t: number) => { for (let k = 0; k < t * 60; k++) r.step(1 / 60, { x: 0, z: 0 }); };
const light = (r: Room, n = 3) => { for (const l of r.lamps.slice(0, n)) { for (let k = 0; k < 60 && !l.lit; k++) { r.hero.inv = 9; r.hero.x = l.x; r.hero.z = l.z + 0.8; r.step(1 / 60, { x: 0, z: 0 }); } } };
const slay = (r: Room) => { for (let k = 0; k < 60 && !r.cleared; k++) { r.hero.hp = 1e4; r.hero.inv = 99; wait(r, 0.9); for (const e of [...r.enemies]) if (e.state !== 'dead' && e.kind !== 'debt') (r as any).damage(e, 1e6, false); } };
const chest = (r: Room) => r.uses.find(u => u.ref === 'lamp')!;

describe('sala oscura', () => {
  it('se ve el halo y lo que alumbra cada antorcha, y una encendida lo sigue estando desde la otra punta', () => {
    const { r } = open('crypt', 11), [a, b] = r.lamps; expect(r.seen(r.hero.x, r.hero.z + HALO - 0.1)).toBe(true); expect(r.seen(r.hero.x, r.hero.z - HALO - 0.1)).toBe(false); expect(r.seen(a.x, a.z)).toBe(false);
    light(r, 1); r.hero.x = a.x > 0 ? -r.hw + 1 : r.hw - 1; r.hero.z = a.z > 0 ? -r.hd + 1 : r.hd - 1; wait(r, 2); expect(a.lit).toBe(true); expect(r.seen(a.x, a.z + TORCH - 0.1)).toBe(true); expect(r.dark).toBe(true); expect(b.lit).toBe(false);
  });
  it('prende a medio segundo, no antes, y un golpe lo interrumpe', () => {
    const { r } = open('crypt', 11), l = r.lamps[0], h = r.hero, stay = (t: number) => { for (let k = 0; k < t * 60; k++) { h.x = l.x; h.z = l.z + 0.8; r.step(1 / 60, { x: 0, z: 0 }); } };
    h.inv = 99; stay(KINDLE - 0.1); expect(l.lit).toBe(false); expect(l.t).toBeGreaterThan(0.3); h.inv = 0; (r as any).hurt(1, undefined); expect(l.t).toBe(0); h.inv = 99; stay(KINDLE - 0.1); expect(l.lit).toBe(false); stay(0.2); expect(l.lit).toBe(true);
  });
  it('nadie despierta a menos de cinco unidades de la entrada, en las cinco zonas', () => { for (const z of ORDER) for (let seed = 1; seed < 60; seed++) { const { r } = open(z, seed), h = r.hero; for (const e of r.enemies) expect(Math.hypot(e.x - h.x, e.z - h.z), `${z} ${seed}`).toBeGreaterThanOrEqual(5); } });
  it('no se nombra nada que no se vea', () => { const { r } = open('crypt', 11); slay(r); const c = chest(r); r.hero.x = c.x; r.hero.z = c.z + 3; wait(r, 0.2); expect(r.dark).toBe(true); expect(r.facing).toBeNull(); });
  it('el cofre solo se abre con las tres encendidas y todos vencidos, también al recargar', () => {
    const { p, s, r } = open('crypt', 11); light(r); (r as any).activate(chest(r)); expect(chest(r).used).toBe(false); slay(r); (r as any).activate(chest(r)); expect(chest(r).used).toBe(true);
    const again = new Room(p, JSON.parse(JSON.stringify(s)), 'dark'); expect(again.dark).toBe(true); slay(again); (again as any).activate(chest(again)); expect(chest(again).used).toBe(false);
  });
  it('Cofre de la Penumbra: épico como mínimo, dos de esencia, el material de la zona y quince monedas', () => {
    for (const z of ORDER) for (let seed = 1; seed < 25; seed++) { const { r } = open(z, seed); light(r); slay(r); r.picks.length = 0; (r as any).activate(chest(r)); const n = (k: string) => r.picks.filter(o => o.kind === k).length, find = ZONES[z].find, where = `${z} ${seed}`;
      expect(n('coin'), where).toBe(15); expect(n('item'), where).toBe(1); expect(r.picks.find(o => o.kind === 'item')!.item!.rarity, where).toBeGreaterThanOrEqual(2); expect(n('essence'), where).toBe(find === 'essence' ? 3 : 2); if (find) expect(n(find), where).toBeGreaterThan(0); }
  });
  it('el novato la supera al menos siete de cada diez veces', () => {
    let won = 0, all = 0; for (const z of ORDER) { const [w, n] = trips(z, 0.45, 3).dark!; won += w; all += n; expect(n, z).toBeGreaterThan(0); } expect(all).toBeGreaterThanOrEqual(15); expect(won / all).toBeGreaterThanOrEqual(0.7);
  });
});
