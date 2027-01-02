import { describe, expect, it } from 'vitest';
import { decode, encode, EVENTS, GEN, plan, reach, exits, route, SEED_MAX, sound, start, sub } from '../src/core/dungeon';
import { newProfile } from '../src/core/profile';
import { Room } from '../src/core/room';
import { advance, bossOf, newSeed, ORDER, shareOf, startRun, type RoomType, type ZoneId } from '../src/core/run';
import { Pool } from '../src/core/water';
import { fresh, playRun } from './bot';

const TYPES: RoomType[] = ['combat', 'elite', 'dark', 'flood', 'sleeper', 'hoard', 'treasure', 'shrine', 'merchant'];
const run = (zone: ZoneId, type: RoomType, seed: number, depth = 2) => { const p = newProfile(); p.runs = 5; Object.assign(p.flags, { news: 3, grove: 3, deep: 2, stone: 3, court: 2 }); const s = startRun(p, seed, 100, 0, zone); s.depth = depth; s.type = type; return { p, s, r: new Room(p, s, type) }; };
const wait = (r: Room, t: number, i: object = {}) => { for (let k = 0; k < t * 60; k++) r.step(1 / 60, { x: 0, z: 0, ...i }); };
const slay = (r: Room) => { for (let k = 0; k < 60 && !r.cleared; k++) { r.hero.hp = 1e4; wait(r, 0.9); for (const e of [...r.enemies]) if (e.state !== 'dead' && e.kind !== 'debt') r.damage(e, 1e6, false); } };

describe('generador de salas', () => {
  it('fija el azar: si esto cambia, los códigos ya compartidos dejan de valer y hay que subir GEN', () => {
    expect(GEN).toBe(1); const r = sub(42, 'sala'); expect([r.next(), r.next(), r.next()].map(n => +n.toFixed(8))).toMatchInlineSnapshot(`
      [
        0.27982715,
        0.93081676,
        0.09137069,
      ]
    `); expect(encode({ zone: 'ruins', danger: 3, foes: 4, seed: 123456789 })).toMatchInlineSnapshot(`"EW7-BF6-HAC"`);
  });
  it.each(ORDER)('%s: 300 semillas por tipo de sala, todas transitables, y casi ninguna vacía', zone => {
    let bare = 0, tries = 0, n = 0; const seen = new Set<string>(), shapes = new Set<string>();
    for (const type of TYPES) for (let seed = 0; seed < 300; seed++) {
      const doors = seed % 7 ? 2 : 1, crack = [0, 1, -1][seed % 3], p = plan(seed * 7919 + 13, zone, type, doors, crack), ok = reach(p); n++; if (!p.tries) bare++; tries += p.tries; shapes.add(p.shape); seen.add(type + JSON.stringify(p));
      expect(sound(p, type, doors, crack), `${zone} ${type} ${seed}`).toBe(true); for (const [x, z] of [...exits(p, doors), ...p.lamps]) expect(ok(x, z)).toBe(true);
      const [sx, sz] = start(p); for (const [x, z] of p.spots) { expect(Math.hypot(x - sx, z - sz)).toBeGreaterThan(4.5); expect(ok(x, z)).toBe(true); } for (const s of p.spikes) expect(Math.hypot(s.x - sx, s.z - sz)).toBeGreaterThan(2);
    }
    console.log(zone, 'salas', n, 'distintas', seen.size, 'vacías', bare, 'intentos de media', (tries / n).toFixed(2)); expect(bare / n).toBeLessThan(0.01); expect(seen.size / n).toBeGreaterThan(0.99); expect(shapes.size).toBe(6);
  }, 60000);
  it('en las Ruinas siempre hay columnas donde taparse del rayo, y en las Minas y la sala inundada, tarimas', () => { for (let s = 0; s < 300; s++) { const a = plan(s, 'ruins', 'combat', 2); if (a.tries) expect(a.posts.filter(o => o.x || o.z).length, `${s}`).toBeGreaterThan(1); for (const z of ORDER) expect(plan(s, z, 'flood', 2).decks.length).toBeGreaterThan(0); } });
});

describe('semilla compartible', () => {
  it('va y vuelve, perdona cómo se escribe y rechaza lo que no es', () => {
    for (let k = 0; k < 400; k++) { const s = { zone: ORDER[k % 5], danger: k % 11, foes: k % 5, seed: sub(k, 'x').int(SEED_MAX) }; expect(decode(encode(s))).toEqual(s); }
    const c = encode({ zone: 'mines', danger: 2, foes: 3, seed: 987654 }); expect(decode(` ${c.toLowerCase().replaceAll('-', ' ')} `)).toEqual(decode(c)); for (const bad of ['', 'hola', 'AAA-AAA-AA', 'UUU-UUU-UUU', c + 'A']) expect(decode(bad)).toBeUndefined();
    let slip = 0; for (let k = 0; k < 9; k++) for (const x of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') { const t = c.replaceAll('-', ''), y = t.slice(0, k) + x + t.slice(k + 1); if (y !== t && decode(y)) slip++; } expect(slip).toBeLessThan(15);
  });
  it('la misma semilla da las mismas salas, oleadas y puertas a otra persona, pelee como pelee', () => {
    for (const zone of ORDER) for (let k = 0; k < 12; k++) {
      const a = newProfile(), b = newProfile(); a.runs = 4; b.runs = 30; b.level = 9; Object.assign(a.flags, { news: 1, metFerran: 1, metIria: 1, metLope: 1, metTeo: 1, metClerk: 1 }); Object.assign(b.flags, { news: 4, bossKills: 9, metFerran: 1, metIria: 1, metLope: 1, metTeo: 1, metClerk: 1 });
      const code = decode(encode(shareOf(startRun(a, newSeed(a, k, 0, zone), 100, 0, zone))!))!, x = startRun(a, 1, 100, 0, 'crypt', false, code), y = startRun(b, 2, 300, 5, 'palace', false, code); expect(y.boss).toBe(x.boss);
      const face = (r: Room) => JSON.stringify([r.hw, r.hd, r.obstacles, r.uses.map(u => [u.kind, u.x, u.z, u.ref, u.to]), (r as any).waves, r.enemies.map(e => [e.kind, e.elite, e.x, e.z]), r.tide?.decks, r.spikes?.cells, r.tax?.slabs, r.lamps]);
      for (let d = 0; d < 5; d++) { const r = new Room(a, x, x.type), q = new Room(b, y, y.type); r.uses = r.uses.filter(u => u.kind !== 'note'); q.uses = q.uses.filter(u => u.kind !== 'note'); expect(face(r), `${zone} ${k} ${d}`).toBe(face(q)); expect(y.next).toEqual(x.next); wait(q, k % 3); const to = x.next[k % x.next.length]; advance(a, x, to); advance(b, y, to); }
    }
  });
  it('cada bajada ofrece mercader y altar, reparte sucesos sin repetir y siempre acaba en el jefe', () => {
    const count: Record<string, number> = {}; for (let s = 0; s < 500; s++) { const all = [1, 2, 3, 4, 5].map(d => route(s, d, true)), flat = all.flat(); expect(flat).toContain('merchant'); expect(flat).toContain('shrine'); expect(all[4]).toEqual(['boss']); for (const d of all.slice(0, 4)) { expect(d.length).toBe(2); expect(d[0]).not.toBe(d[1]); } for (const e of EVENTS) { const n = flat.filter(x => x === e).length; expect(n).toBeLessThan(2); count[e] = (count[e] ?? 0) + n; } } console.log('sucesos por cada 500 bajadas', count); for (const e of EVENTS) expect(count[e]).toBeGreaterThan(120);
  });
  it('en la Cripta los dos jefes se siguen turnando', () => { const p = newProfile(); for (let k = 0; k < 20; k++) { p.flags.bossKills = k; expect(bossOf(newSeed(p, k * 31, 3, 'crypt'), 3)).toBe(k % 2 ? 'bell' : 'boss'); } });
  it('una expedición empezada antes de la 0.12.0 sigue con sus salas de entonces', () => { const { p, s } = run('crypt', 'combat', 5); delete s.gen; const r = new Room(p, s, 'combat'); expect(r.walls.size).toBe(0); expect(r.obstacles.length).toBeGreaterThan(0); s.type = 'treasure'; expect(new Room(p, s, 'treasure').uses.find(u => u.kind === 'chest')).toMatchObject({ x: -2.2, z: -2 }); });
});

describe('sucesos', () => {
  it('sala oscura: a oscuras pegan más; quedarse junto a las antorchas devuelve la luz, aturde y abre el cofre', () => {
    const { r } = run('crypt', 'dark', 11); expect(r.lamps.length).toBe(3); expect(r.dark).toBe(true); wait(r, 1); const e = r.enemies[0], hard = r.blow(e);
    for (const l of r.lamps) { r.hero.hp = 1e4; r.hero.x = l.x; r.hero.z = l.z + 0.8; expect(l.lit).toBe(false); wait(r, 0.6); expect(l.lit).toBe(true); } expect(r.dark).toBe(false); expect(hard / r.blow(e)).toBeCloseTo(1.25); slay(r); expect(r.cleared).toBe(true);
    const c = r.uses.find(u => u.kind === 'chest')!; (r as any).activate(c); expect(c.used).toBe(true);
    const q = run('crypt', 'dark', 11).r; slay(q); const c2 = q.uses.find(u => u.kind === 'chest')!; q.events.length = 0; (q as any).activate(c2); expect(c2.used).toBe(false); expect(q.events.some(e => e.t === 'shut')).toBe(true);
  });
  it('sala inundada: el agua está desde el principio, frena, y se va al vencer', () => { for (const z of ORDER) { const { r } = run(z, 'flood', 21); expect(r.tide).toBeInstanceOf(Pool); expect(r.tide!.level).toBe(1); r.hero.hp = 1e7; wait(r, 14); expect(r.tide!.level).toBe(1); slay(r); wait(r, 3); expect(r.tide!.level).toBe(0); } });
  it('élite dormido: ligero y despacio se le puede robar; cargado, o al golpearlo, despierta y cierra la sala', () => {
    const { r } = run('crypt', 'sleeper', 31), e = r.enemies.find(e => e.asleep)!, gold = r.uses.find(u => u.kind === 'gold')!; expect(r.cleared).toBe(true); expect(e.elite).toBeTruthy(); r.hero.x = gold.x; r.hero.z = gold.z + 1.2; wait(r, 1); expect(e.asleep).toBe(true); expect(r.hero.state).toBe('free'); (r as any).activate(gold); expect(gold.used).toBe(true); expect(e.asleep).toBe(true);
    const a = run('crypt', 'sleeper', 31); a.s.coins = 999; a.r.hero.x = gold.x; a.r.hero.z = gold.z + 1.2; wait(a.r, 0.2); expect(a.r.enemies.some(e => e.asleep)).toBe(false); expect(a.r.cleared).toBe(false);
    const b = run('crypt', 'sleeper', 31).r, f = b.enemies.find(e => e.asleep)!, hp = f.hp; (b as any).activate(b.uses.find(u => u.kind === 'stab')); expect(f.asleep).toBe(false); expect(hp - f.hp).toBeGreaterThan(hp * 0.15); slay(b); expect(b.cleared).toBe(true); expect(b.uses.some(u => u.kind === 'door')).toBe(true);
  });
  it('tesoro pesado: un puñado no pasa nada; todo cierra la sala y deja al héroe cargado', () => {
    const a = run('crypt', 'hoard', 41); a.r.haul(false); a.r.hero.x = a.r.uses[0].x; a.r.hero.z = a.r.uses[0].z + 1.5; wait(a.r, 4); expect(a.r.cleared).toBe(true); expect(a.r.burden).toBeLessThan(2); expect(a.s.coins).toBeGreaterThan(5);
    const b = run('crypt', 'hoard', 41); b.r.haul(true); expect(b.r.cleared).toBe(false); expect(b.r.alive).toBeGreaterThan(1); slay(b.r); expect(b.r.cleared).toBe(true); wait(b.r, 3); expect(b.r.burden).toBe(2);
  });
  it('ninguna bajada entera se atasca, en las cinco zonas', () => { for (const z of ORDER) for (let k = 0; k < 8; k++) { const p = fresh('warrior'); p.runs = 6; p.level = 14; p.attrs.str = 20; p.attrs.end = 24; p.attrs.agi = 6; Object.assign(p.flags, { news: 4, grove: 4, deep: 3, stone: 4, court: 3, metFerran: 1, metIria: 1, metLope: 1, metTeo: 1, metClerk: 1 }); expect(playRun(p, k * 101 + 7, 0.9, undefined, z).path, `${z} ${k}`).not.toContain('ATASCO'); } }, 90000);
});
