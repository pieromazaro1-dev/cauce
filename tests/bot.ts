import type { AttrId } from '../src/core/data';
import { Room, type Input, type Zone } from '../src/core/room';
import { advance, startRun, type RunState, type ZoneId, type RoomType } from '../src/core/run';
import { MAIN } from '../src/core/growth';
import { classOf, newProfile, setHero, stats, store, type Profile } from '../src/core/profile';
import { baseOf } from '../src/core/data';
import { defaultHero, type ClassId, type SkillId } from '../src/core/hero';
import { Rng } from '../src/core/rng';
import { kit } from '../src/core/memorias';

/** Jugador artificial: esquiva avisos con cierto acierto, se acerca o guarda distancia según su arma, y elige puertas. */
/** Quien juega con soltura va antes a por quien protege o levanta a los demás. */
const first = (k: string) => +(k === 'ringer' || k === 'digger' || k === 'snuffer' || k === 'herald' || k === 'thief' || k === 'spitter');
const onLine = (z: Zone, h: { x: number; z: number }) => { const dx = h.x - z.x, dz = h.z - z.z, f = dx * Math.sin(z.ang) + dz * Math.cos(z.ang); return f > -0.5 && f < z.len + 0.5 && Math.abs(dx * Math.cos(z.ang) - dz * Math.sin(z.ang)) < z.r + 0.6; };
/** Reparto de puntos del jugador artificial; sin plan, Fuerza y Aguante. */
export const plan: { attrs?: AttrId[] } = {};
export function playRun(p: Profile, seed: number, skill: number, check?: (r: Room) => void, zone: ZoneId = 'crypt', make?: (p: Profile) => RunState) {
  const rng = new Rng(seed ^ 0x55), run = make?.(p) ?? startRun(p, seed, stats(p).maxHp, undefined, zone), dt = 1 / 30;
  let time = 0; const path: string[] = [];
  for (;;) {
    const r = new Room(p, run, run.type); path.push(run.type);
    const walk: { x: number; z: number; side?: number } = r.hero && { x: r.hero.x, z: r.hero.z }; const reacted = new Map<number, boolean>(); let left = false, idle = 0, was = 9e9;
    for (let k = 0; k < 30 * 200 && !left; k++) {
      const h = r.hero, i: Input = { x: 0, z: 0 };
      // Quien juega con cabeza pelea cuando está sano, porque cada pelea da un favor, y descansa cuando va herido.
      const calm = (t: RoomType) => ['combat', 'elite', 'dark', 'flood', 'story', 'boss'].includes(t) === h.hp > r.st.maxHp * 0.5 ? 0 : 1;
      const threat = r.zones.find(z => (z.dmg > 0 || z.ram) && z.shape !== 'flood' && !z.friendly && z.dur - z.t < 0.42 && (z.shape === 'ring' ? Math.hypot(z.x - h.x, z.z - h.z) > z.inr! - 0.5 && Math.hypot(z.x - h.x, z.z - h.z) < z.r + 0.4 : z.shape === 'line' && z.r < 0.9 ? onLine(z, h) : z.shape === 'line' ? Math.hypot(z.x - h.x, z.z - h.z) < 9 : Math.hypot(z.x - h.x, z.z - h.z) < z.r + 0.6));
      // La ola del Capataz: a la tarima más cercana en cuanto se ve venir.
      const wave = r.zones.find(z => z.shape === 'flood'), deck = wave && !r.tide!.onDeck(h.x, h.z) ? [...r.tide!.decks].filter(d => !d.breaking).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0] : undefined; if (wave && !reacted.has(wave.id)) reacted.set(wave.id, rng.next() < skill);
      if (threat && !reacted.has(threat.id)) reacted.set(threat.id, rng.next() < skill);
      // Losas del Palacio: quien las ve encenderse sale por el lado más corto.
      const slab = r.tax && r.tax.phase !== 'rest' ? r.tax.lit.find(s => Math.abs(h.x - s.x) < s.hw + 0.3 && Math.abs(h.z - s.z) < s.hd + 0.3) : undefined, sid = -1 - Math.floor(r.time / 12); if (slab && !reacted.has(sid)) reacted.set(sid, rng.next() < skill);
      // Cuerpos que embisten, el rayo del obelisco y las placas de pinchos.
      const bull = r.enemies.find(e => e.state === 'wind' && (e.move === 'gore' || e.move === 'roll') && e.t > 0.8 && Math.hypot(e.x - h.x, e.z - h.z) < 3 && Math.cos(Math.atan2(h.x - e.x, h.z - e.z) - e.face) > 0.6), bid = bull ? -1e6 - bull.id * 100 - Math.floor(r.time / 1.5) % 100 : 0; if (bull && !reacted.has(bid)) reacted.set(bid, rng.next() < skill);
      const sun = r.sun, ray = sun?.phase === 'sweep' ? sun.beams.find(a => { const d = Math.atan2(Math.sin(Math.atan2(h.x - sun.x, h.z - sun.z) - a), Math.cos(Math.atan2(h.x - sun.x, h.z - sun.z) - a)) * sun.dir, l = Math.hypot(h.x - sun.x, h.z - sun.z); return d > -0.1 && d * l < 1.6 && r.ray(a) > l - 0.5; }) : undefined, rid = -2e6 - Math.floor(r.time / 2); if (ray !== undefined && !reacted.has(rid)) reacted.set(rid, rng.next() < skill);
      const plate = r.spikes && r.spikes.phase !== 'rest' && r.spikes.on(h.x, h.z), pid = -3e6 - Math.floor(r.time / 3); if (plate && !reacted.has(pid)) reacted.set(pid, rng.next() < skill);
      const foe = r.enemies.filter(e => e.state !== 'dead' && e.kind !== 'debt' && !e.asleep).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z)).sort((a, b) => skill >= 0.7 ? first(b.kind) - first(a.kind) : 0)[0];
      let tx = h.x, tz = h.z;
      if (wave && reacted.get(wave.id)) { if (deck) { tx = deck.x; tz = deck.z; } }
      else if (threat && reacted.get(threat.id)) { const mid = threat.shape === 'ring' && Math.hypot(threat.x - h.x, threat.z - h.z) < (threat.inr! + threat.r) / 2, side = Math.cos(threat.ang) * (h.x - threat.x) - Math.sin(threat.ang) * (h.z - threat.z) < 0 ? -1 : 1, s = threat.shape === 'line' ? threat.ang + Math.PI / 2 * (threat.r < 0.9 ? side : 1) : mid ? Math.atan2(threat.x - h.x, threat.z - h.z) : Math.atan2(h.x - threat.x, h.z - threat.z); tx += Math.sin(s) * 3; tz += Math.cos(s) * 3; i.dodge = true; }
      else if (bull && reacted.get(bid)) { const s = bull.face + (Math.cos(bull.face) * (h.x - bull.x) - Math.sin(bull.face) * (h.z - bull.z) < 0 ? -1 : 1) * Math.PI / 2; tx += Math.sin(s) * 3; tz += Math.cos(s) * 3; i.dodge = true; }
      else if (ray !== undefined && reacted.get(rid)) { const s = ray - Math.PI / 2 * sun!.dir; tx += Math.sin(s) * 3; tz += Math.cos(s) * 3; i.dodge = true; }
      else if (plate && reacted.get(pid)) { const a = Math.atan2(-h.x || 0.1, 0.3); tx += Math.sin(a) * 3; tz += Math.cos(a) * 3; }
      else if (slab && reacted.get(sid)) { const px = slab.hw - Math.abs(h.x - slab.x), pz = slab.hd - Math.abs(h.z - slab.z); if (px < pz) tx += (h.x < slab.x ? -1 : 1) * 2; else tz += (h.z < slab.z ? -1 : 1) * 2; }
      else if (foe) {
        const d = Math.hypot(foe.x - h.x, foe.z - h.z), w = baseOf(p.gear.weapon.base).weapon!, live = r.enemies.filter(e => e.state !== 'dead' && e.kind !== 'debt'), near = (n: number) => live.filter(e => Math.hypot(e.x - h.x, e.z - h.z) < n).length;
        if (!w.shot) { if (d > 1.8) { tx = foe.x; tz = foe.z; } }
        else if (d > w.range * 0.8 || h.atkCd < -0.35) { tx = foe.x; tz = foe.z; }
        else if (d < 3.2) { const a = Math.atan2(h.x - foe.x, h.z - foe.z) + (Math.abs(h.x) > r.hw - 1.5 || Math.abs(h.z) > r.hd - 1.5 ? 1.2 : 0); tx = h.x + Math.sin(a) * 2; tz = h.z + Math.cos(a) * 2; }
        const good = (s: SkillId) => (({ spin: () => near(3) > 1, charge: () => d > 2 && d < 5, ward: () => near(2.5) > 1, meteor: () => d < 8, nova: () => near(3.4) > 0, blink: () => near(2) > 1, volley: () => d < 5, trap: () => d < 4, leap: () => d < 2, rift: () => d < 5.5, hook: () => near(6.5) > 1 || d > 3 && d < 6.5, howl: () => near(3) > 2 || near(3) > 0 && h.hp < r.st.maxHp * 0.5, chime: () => near(7) > 2 || !!r.boss && d < 6, wisp: () => near(4) > 0, roots: () => d < 7, embers: () => near(3.5) > 0, stillhour: () => near(4) > 1 || !!threat && !!reacted.get(threat.id), tether: () => d > 2.5 && d < 7.5, disc: () => d < 5.5, fade: () => near(3) > 0 && h.hp < r.st.maxHp * 0.5, flock: () => near(5) > 1 || near(3) > 0 }) as Record<SkillId, () => boolean>)[s]();
        const own = kit(p); i.skill = good(own[0]); i.skill2 = good(own[1]); i.skill3 = good(own[2]); i.ult = near(6) > 2 || !!r.boss && d < 6 || h.hp < r.st.maxHp * 0.3; if (h.hp < r.st.maxHp * 0.35) i.potion = true;
      }
      else if (r.cleared) {
        const loot = r.picks[0], u = r.uses.find(u => !u.used && (u.kind === 'chest' && (u.ref !== 'lamp' || !r.dark) || run.gen && (u.kind === 'hoard' || u.kind === 'altar' || u.kind === 'merchant') || u.kind === 'gold' && (run.keys > 0 || r.type === 'secret' || u.ref === 'free'))) ?? r.uses.filter(u => u.kind === 'door' && u.ref !== 'deep').sort((a, b) => run.gen ? calm(a.to!) - calm(b.to!) : 0)[0] ?? r.uses.find(u => u.kind === 'exit');
        // Las antorchas: en cuanto queda tranquilo, o de paso en plena pelea si juega bien.
        const lamp = r.lamps.find(l => !l.lit); if (lamp) { tx = lamp.x; tz = lamp.z; } else if (loot && k % 600 < 300) { tx = loot.x; tz = loot.z; } else if (u) { tx = u.x; tz = u.z; i.use = true; }
      }
      const d = Math.hypot(tx - h.x, tz - h.z); if (d > 0.05) { i.x = (tx - h.x) / d; i.z = (tz - h.z) / d; }
      [i.x, i.z] = r.steer(walk, i.x, i.z); walk.x = h.x; walk.z = h.z;
      // Como cualquiera: si lleva un rato sin avanzar, da un paso de lado.
      if (!foe && k % 60 === 0) { idle = d > was - 0.5 && d > 0.05 ? idle + 1 : Math.max(0, idle - 1); was = d; } if (!foe && idle > 2 && d > 0.05) { const s = Math.floor(k / (idle > 6 ? 600 : 240)) % 2 ? 1 : -1; [i.x, i.z] = [i.z * s, -i.x * s]; }
      if (foe && k % 90 > 75) [i.x, i.z] = [i.z, -i.x];
      r.step(dt, i); time += dt; check?.(r);
      for (const e of r.events.splice(0)) {
        if (e.t === 'clear' && r.type !== 'boss') { const b = r.offerBoons()[0]; if (b) run.boons.push(b); r.refresh(); }
        const gift = () => { const b = r.offerBoons()[0]; if (b) run.boons.push(b); r.refresh(); }, max = r.st.maxHp;
        if (e.t === 'use' && e.u.kind === 'altar') { e.u.used = true; if (h.hp < max * 0.6) h.hp = Math.min(max, h.hp + max / 2); else { h.hp -= Math.round(max * 0.2); gift(); } }
        if (e.t === 'use' && e.u.kind === 'merchant') { e.u.used = true; if (h.hp < max * 0.6 && run.coins >= 12) { run.coins -= 12; h.hp = Math.min(max, h.hp + max / 2); } if (run.coins >= 26) { run.coins -= 26; gift(); } if (run.coins >= 8) { run.coins -= 8; p.potions++; } }
        if (e.t === 'use' && e.u.kind === 'hoard') r.haul(skill > 0.8);
        if (e.t === 'dead') return { won: false, time, run, path };
        if (e.t === 'use' && e.u.kind === 'door' && e.u.ref !== 'deep') { run.hp = r.hero.hp; advance(p, run, e.u.to!); left = true; }
        if (e.t === 'use' && e.u.kind === 'exit' && r.type === 'boss') { p.bank += run.coins; p.iron += run.iron; p.silver += run.silver ?? 0; p.cloth += run.cloth ?? 0; p.essence += run.essence ?? 0; store(p, run.items); return { won: true, time, run, path }; }
      }
      while (p.points) { p.points--; const n = Object.values(p.attrs).reduce((x, y) => x + y, 0); p.attrs[plan.attrs ? plan.attrs[n % plan.attrs.length] : p.points % 2 ? MAIN[classOf(p)] : 'end']++; r.refresh(); }
    }
    if (!left) return { won: false, time, run, path: [...path, 'ATASCO'] };
  }
}
export const fresh = (cls: ClassId = 'warrior') => { const p = newProfile(); setHero(p, defaultHero(cls)); return p; };
