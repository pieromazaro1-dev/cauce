import { describe, expect, it } from 'vitest';
import { focus } from '../src/core/focus';
import { newProfile } from '../src/core/profile';
import { Room, type Input, type Usable } from '../src/core/room';
import { villageRules } from '../src/core/village';

const npc = (id: number, x: number, z = 0, r = 2): Usable => ({ id, kind: 'npc', x, z, r, used: false, ref: 'tomo' });
describe('a quién se nombra en la aldea', () => {
  it('a nadie si todos quedan lejos', () => { expect(focus([npc(1, 9)], 0, 0, null)).toBeNull(); });
  it('entre dos vecinos a la par, temblar en el sitio no cambia el rótulo', () => {
    const all = [npc(1, -1.5), npc(2, 1.5)]; let now = focus(all, -0.1, 0, null), turns = 0; expect(now!.id).toBe(1);
    for (let k = 0; k < 200; k++) { const next = focus(all, Math.sin(k) * 0.2, 0, now); if (next !== now) turns++; now = next; } expect(turns).toBe(0);
    expect(focus(all, 0.6, 0, now)!.id).toBe(2);
  });
  it('en el borde del alcance tampoco parpadea', () => { const all = [npc(1, 0), npc(2, 5.4)]; let now = focus(all, 2, 0, null), turns = 0; for (let k = 0; k < 200; k++) { const next = focus(all, 2.45 + Math.sin(k) * 0.12, 0, now); if (next !== now) turns++; now = next; } expect(turns).toBeLessThanOrEqual(1); });
  it('lo que ya se puede usar va por delante de lo que solo se ve', () => { const all = [npc(1, 2.3, 0, 2), npc(2, -2.1, 0, 1.6)]; expect(focus(all, 0, 0, all[1])!.id).toBe(1); });
  it('quien desaparece suelta el rótulo', () => { const a = npc(1, 1); expect(focus([], 0, 0, a)).toBeNull(); a.used = true; expect(focus([a], 0, 0, a)).toBeNull(); });
  it('en toda la aldea se nombra lo mismo que se usa, y a todo se llega', () => {
    const p = newProfile(); Object.assign(p.flags, { intro: 1, bossKills: 1, forestKills: 1, ruinKills: 1, metLope: 1, metIria: 1, metTeo: 1, ending: 1 }); p.deaths = 1; p.names = ['a', 'b', 'c', 'd', 'e'];
    for (const hour of ['morning', 'day', 'evening', 'night'] as const) {
      const room = new Room(p, null, 'village'); villageRules(room, p, hour); room.folk = undefined; const got = new Set<number>(), h = room.hero;
      for (let x = -18; x <= 18; x += 0.5) for (let z = -14; z <= 14; z += 0.5) { if (room.blocked(x, z, 0.45)) continue; h.x = x; h.z = z; for (let k = 0; k < 2; k++) room.step(1 / 60, { x: 0, z: 0 } as Input); room.events.length = 0; if (room.near) { expect(room.near).toBe(room.facing); got.add(room.near.id); } }
      expect(room.uses.filter(u => !got.has(u.id)).map(u => `${hour} ${u.kind} ${u.ref ?? ''}`)).toEqual([]);
    }
  });
});
