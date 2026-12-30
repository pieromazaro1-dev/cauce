import { describe, expect, it } from 'vitest';
import { ENEMIES, LEGENDS, TIPS, type EnemyKind } from '../src/core/data';
import { maxPlus, newProfile, readProfile, stats, upgrade, upgradeCost, type Item, type Profile } from '../src/core/profile';
import { QUESTS, claim } from '../src/core/quests';
import { Room, type Enemy } from '../src/core/room';
import { DEEP, ZONES, advance, danger, doors, raise, startRun, type RoomType, type RunState } from '../src/core/run';
import { MINE_ROOMS, Tide } from '../src/core/water';
import { fresh, playRun } from './bot';

const open = (o: Partial<RunState> = {}, seed = 9, p = newProfile()) => { const run = { ...startRun(p, seed, 100, 0, 'mines'), depth: 3, type: 'combat' as RoomType, foes: 3, ...o }; return { p, run, r: new Room(p, run, run.type) }; };
const arena = (kinds: [EnemyKind, number, number][], o: Partial<RunState> = {}, p?: Profile) => {
  const a = open(o, 9, p), { r } = a; r.enemies = []; r.obstacles = []; r.zones = []; r.events = []; Object.assign(r.hero, { x: 0, z: 6, inv: 0, atkCd: 999 });
  const foes = kinds.map(([k, x, z]) => { const e = r.spawn(k, x, z); e.state = 'move'; e.t = 0; e.cd = 0; return e; }); return { ...a, foes };
};
const hit = (r: Room, e: Enemy, n: number) => { const b = e.hp; (r as any).damage(e, n, false); return b - e.hp; };
const until = (r: Room, ok: () => boolean, s = 12) => { for (let k = 0; k < s * 60 && !ok(); k++) { r.hero.atkCd = 999; r.step(1 / 60, { x: 0, z: 0 }); } return ok(); };
const full = (r: Room) => { const t = r.tide!; t.phase = 'high'; t.t = 0; t.level = 1; return t; };
const item = (base: string, plus = 0): Item => ({ uid: 900, base, rarity: 3, plus, affixes: [] });

describe('zonas', () => {
  it('las Minas se abren al vencer a un jefe de la Cripta', () => { const p = fresh(); expect(ZONES.mines.open(p)).toBe(false); p.flags.bossKills = 1; expect(ZONES.mines.open(p)).toBe(true); expect(ZONES.crypt.open(fresh())).toBe(true); });
  it('cada zona lleva su peligro, y ganar en una no toca el de la otra', () => {
    const p = fresh(); p.flags.danger = 3; p.flags.bossKills = 4; expect([danger(p), danger(p, 'mines')]).toEqual([3, 1]);
    raise(p, startRun(p, 1, 100, undefined, 'mines')); expect([danger(p), danger(p, 'mines')]).toEqual([3, 2]); raise(p, startRun(p, 1, 100)); expect([danger(p), danger(p, 'mines')]).toEqual([4, 2]);
  });
  it('sus tres enemigos se presentan de uno en uno y el jefe es el Capataz', () => {
    const p = fresh(); p.runs = 5; p.flags.news = 2; const got = [0, 1, 2, 3].map(n => startRun(p, n, 100, 0, 'mines')); expect(got.map(s => s.foes)).toEqual([1, 2, 3, 3]); expect(got.every(s => s.boss === 'foreman')).toBe(true); expect(p.flags.news).toBe(2);
    for (let s = 0; s < 120; s++) for (const [k] of (open({ type: s % 2 ? 'combat' : 'elite' }, s).r as any).waves.flat()) expect(['minion', 'guard', 'stalker', 'mage', ...DEEP]).toContain(k);
  });
  it('la sala tranquila guarda a Lope hasta que se le encuentra', () => { const p = fresh(), s = startRun(p, 1, 100, 0, 'mines'); p.flags.metFerran = 1; s.depth = 2; expect(doors(p, s)).toEqual(['story']); advance(p, s, 'story'); expect(new Room(p, s, 'story').uses.find(u => u.kind === 'ferran')?.ref).toBe('lope'); s.depth = 2; p.flags.metLope = 1; expect(doors(p, s).sort()).toEqual(['merchant', 'shrine']); });
  it('todo enemigo nuevo tiene ficha y consejo en dos idiomas', () => { for (const k of [...DEEP, 'foreman'] as const) { expect(ENEMIES[k].name).toHaveLength(2); expect(TIPS[k]).toHaveLength(2); } });
});

describe('agua', () => {
  it('avisa, sube, se queda y baja; en calma se retira', () => { const t = new Tide([], 1, true), seen: string[] = []; for (let k = 0; k < 60 * 26; k++) { const n = t.step(1 / 60, true); if (n) seen.push(n); } expect(seen.slice(0, 5)).toEqual(['warn', 'rise', 'high', 'fall', 'dry']); t.open(); for (let k = 0; k < 240; k++) t.step(1 / 60, true); expect(t.level).toBe(1); for (let k = 0; k < 120; k++) t.step(1 / 60, false); expect(t.level).toBe(0); });
  it('frena al héroe en el suelo, no en la tarima ni en la Cripta', () => {
    const run = (x: number, z: number, flood: boolean) => { const { r } = arena([['guard', 0, -8]]); r.enemies[0].cd = 99; if (flood) full(r); r.tide!.decks.splice(0, 9, { x: 0, z: 0, hw: 2, hd: 9 }); r.hero.x = x; r.hero.z = z; for (let k = 0; k < 20; k++) r.step(1 / 60, { x: 0, z: -1 }); return z - r.hero.z; };
    const dry = run(4, 6, false); expect(run(4, 6, true)).toBeCloseTo(dry * 0.72, 1); expect(run(0, 6, true)).toBeCloseTo(dry, 2);
    const p = fresh(); expect(new Room(p, { ...startRun(p, 1, 100), depth: 2 }, 'combat').tide).toBeUndefined();
  });
  it('arrastra las monedas al desagüe, y las de la tarima no se mueven', () => {
    const { r } = arena([['guard', 0, -8]]); r.enemies[0].cd = 99; const t = full(r); t.decks.splice(0, 9, { x: 0, z: -4, hw: 1, hd: 1 }); r.hero.z = 8;
    for (const x of [4 * t.side, 0]) { r.drop('coin', x, x ? -1 : -4); const c = r.picks.at(-1)!; c.vx = c.vz = 0; } const [far, safe] = r.picks; until(r, () => false, 1); expect(far.x * t.side).toBeGreaterThan(4.8); expect(safe.x).toBe(0); until(r, () => false, 2); expect(r.picks).not.toContain(far); expect(r.picks).toContain(safe);
  });
  it('en cada sala hay tarima, y se llega a ella sin chocar con puntales', () => { for (const m of MINE_ROOMS) { expect(m.decks.length).toBeGreaterThan(0); for (const [x, z, hw, hd] of m.decks) { expect(Math.abs(x) + hw).toBeLessThan(6); for (const [px, pz] of m.posts) expect(Math.max(Math.abs(px - x) - hw, Math.abs(pz - z) - hd)).toBeGreaterThan(0.55); } } });
});

describe('enemigos de las Minas', () => {
  it('la carga del Minero avisa, estalla y también hiere a los suyos', () => { const { r, foes: [, g] } = arena([['miner', 0, 3], ['guard', 0.6, 5.4]]); g.cd = 99; r.tide!.t = -99; expect(until(r, () => r.zones.some(z => z.charge))).toBe(true); expect(r.zones[0].dur).toBeGreaterThan(1.2); const hp = r.hero.hp, b = g.hp; until(r, () => r.events.some(e => e.t === 'boom'), 4); expect(r.hero.hp).toBeLessThan(hp); expect(g.hp).toBeLessThan(b); });
  it('el agua apaga la mecha', () => { const { r } = arena([['miner', 0, 3]]); until(r, () => r.zones.some(z => z.charge)); full(r).decks.length = 0; const hp = r.hero.hp; r.step(1 / 60, { x: 0, z: 0 }); expect(r.zones.some(z => z.charge)).toBe(false); expect(r.events.some(e => e.t === 'douse')).toBe(true); expect(r.hero.hp).toBe(hp); });
  it('el Ahogado corre más en el agua y sale de ella lejos del héroe', () => {
    const speed = (wet: boolean) => { const { r, foes: [d] } = arena([['drowned', 0, -6]]); if (wet) full(r); r.tide!.decks.length = 0; d.cd = 99; const z = d.z; until(r, () => false, 0.4); return d.z - z; }; expect(speed(true)).toBeGreaterThan(speed(false) * 1.4);
    const { r } = arena([['guard', 0, -8]]); r.enemies[0].cd = 99; r.tide!.phase = 'rise'; r.tide!.t = 0; expect(until(r, () => r.enemies.some(e => e.kind === 'drowned'), 2)).toBe(true); const d = r.enemies.find(e => e.kind === 'drowned')!; expect(Math.hypot(d.x - r.hero.x, d.z - r.hero.z)).toBeGreaterThan(2.5); expect(d.state).toBe('spawn');
  });
  it('el Farolero apaga la luz, un golpe lo impide y vencerlo la devuelve', () => {
    const a = arena([['snuffer', 0, 0]]); expect(until(a.r, () => a.r.dark, 4)).toBe(true); hit(a.r, a.foes[0], 9999); expect(a.r.dark).toBe(false); expect(a.r.events.some(e => e.t === 'dark' && !e.on)).toBe(true); expect(a.r.picks.some(p => p.kind === 'heart')).toBe(true);
    const b = arena([['snuffer', 0, 0]]); until(b.r, () => b.foes[0].move === 'snuff'); (b.r as any).damage(b.foes[0], 1, true); until(b.r, () => false, 0.6); expect(b.r.dark).toBe(false);
  });
});

describe('el Capataz', () => {
  const lair = () => arena([['foreman', 0, -4]], { type: 'boss', depth: 5 });
  it('en cada fase rompe una tarima, y siempre quedan dos', () => { const { r, foes: [b] } = lair(); expect(r.tide!.decks).toHaveLength(4); r.hero.inv = 999; hit(r, b, b.max * 0.4); expect(b.phase).toBe(1); until(r, () => r.tide!.decks.length < 4, 3); expect(r.tide!.decks).toHaveLength(3); hit(r, b, b.max * 0.3); until(r, () => r.tide!.decks.length < 3, 3); expect(r.tide!.decks).toHaveLength(2); (r as any).smash(); until(r, () => false, 2); expect(r.tide!.decks).toHaveLength(2); });
  it('la ola avisa más de dos segundos y no alcanza a quien está en alto', () => {
    for (const high of [true, false]) { const { r, foes: [b] } = lair(); b.phase = 1; b.calls = 2; const t = r.tide!; t.phase = 'rise'; t.t = 0; expect(until(r, () => r.zones.some(z => z.shape === 'flood'), 3)).toBe(true); expect(r.zones.find(z => z.shape === 'flood')!.dur).toBeGreaterThan(2); r.zones = r.zones.filter(z => z.shape === 'flood'); const d = t.decks[0]; r.hero.x = high ? d.x : 0; r.hero.z = high ? d.z : 8; r.hero.inv = 0; b.x = 0; b.z = -8; const hp = r.hero.hp; until(r, () => r.events.some(e => e.t === 'surge'), 4); expect(r.hero.hp < hp).toBe(!high); }
  });
  it('las vagonetas dejan hueco para apartarse', () => { const { r, foes: [b] } = lair(); r.hero.inv = 999; b.phase = 2; b.calls = 2; (r as any).tideCd = 99; expect(until(r, () => { b.hp = b.max * 0.2; return r.zones.filter(z => z.cart).length > 2; }, 40)).toBe(true); const z = r.zones.filter(z => z.cart).map(z => z.z).sort((a, c) => a - c); for (let k = 1; k < z.length; k++) expect(z[k] - z[k - 1]).toBeGreaterThan(1.2); });
  it('suelta plata, y se le puede vencer', () => { const { r, foes: [b] } = lair(); hit(r, b, 1e6); expect(r.picks.filter(p => p.kind === 'silver')).toHaveLength(2); let won = 0; for (let s = 0; s < 40; s++) { const p = fresh(); p.level = 12; p.attrs = { int: 0, str: 6, end: 5, agi: 0, cun: 0 }; p.gear.weapon.plus = p.gear.armor.plus = 6; p.flags.deep = 2; if (playRun(p, s, 0.92, undefined, 'mines').won) won++; } expect(won).toBeGreaterThan(14); }, 60000);
});

describe('botín de las Minas', () => {
  it('desde +6 la forja pide plata y llega a +8', () => { const p = fresh(); p.bank = 999; p.iron = 99; p.build.forge = 1; p.gear.weapon.plus = 5; expect(maxPlus(p)).toBe(8); expect(upgradeCost(p.gear.weapon).silver).toBe(0); expect(upgrade(p, p.gear.weapon)).toBe(true); expect(upgrade(p, p.gear.weapon)).toBe(false); p.silver = 3; expect(upgrade(p, p.gear.weapon) && upgrade(p, p.gear.weapon)).toBe(true); expect([p.gear.weapon.plus, p.silver, upgrade(p, p.gear.weapon)]).toEqual([8, 0, false]); });
  it('el Pico pasa por encima del escudo', () => { const blow = (base: string) => { const p = fresh(); p.gear.weapon = item(base); const { r, foes: [g] } = arena([['guard', 0, 4.6]], {}, p); r.hero.face = Math.PI; g.face = 0; g.cd = 99; r.hero.atkCd = 0; const hp = g.hp; for (let k = 0; k < 40 && g.hp === hp; k++) r.step(1 / 60, { x: 0, z: 0 }); return hp - g.hp; }; expect(blow('sword')).toBeLessThan(2); expect(blow('pick')).toBeGreaterThan(8); });
  it('Resaca: el agua no frena y dentro se pega más', () => { const p = fresh(); p.gear.amulet = item('undertow'); const { r, foes: [g] } = arena([['colossus', 0, 0]], {}, p), blow = () => { let n = 0; for (let k = 0; k < 60; k++) { g.hp = g.max; const b = g.hp; (r as any).land(g, 1, false, true, 0); n += b - g.hp; } return n / 60; }, dry = blow(); full(r).decks.length = 0; expect(blow()).toBeGreaterThan(dry * 1.1); const z = r.hero.z; g.cd = 99; for (let k = 0; k < 20; k++) r.step(1 / 60, { x: 0, z: 1 }); expect(r.hero.z - z).toBeCloseTo(r.st.speed / 3, 1); });
  it('Mecha corta deja una carga al esquivar que solo hiere al enemigo', () => { const p = fresh(); p.gear.pack = item('shortfuse'); const { r, foes: [g] } = arena([['guard', 0, 5]], {}, p); g.cd = 99; g.weak = 0; r.step(1 / 60, { x: 1, z: 0, dodge: true }); expect(r.zones.some(z => z.charge && z.friendly)).toBe(true); const hp = r.hero.hp, b = g.hp; until(r, () => r.events.some(e => e.t === 'boom'), 2); expect(g.hp).toBeLessThan(b); expect(r.hero.hp).toBe(hp); });
  it('Última luz aturde a los cercanos cada diez golpes', () => { const p = fresh(); p.gear.armor = item('lastlight'); const { r, foes: [g] } = arena([['guard', 0, 4.4]], {}, p); for (let k = 0; k < 9; k++) (r as any).land(g, 0.01, false, true, 0); expect(g.state).toBe('move'); (r as any).land(g, 0.01, false, true, 0); expect(g.state).toBe('stagger'); });
  it('hay tres legendarias de la zona', () => expect(LEGENDS.filter(l => l.zone === 'mines').map(l => l.id)).toEqual(['undertow', 'shortfuse', 'lastlight']));
});

describe('partidas de la 0.5.0', () => {
  const old = () => { const p = fresh('mage') as any; Object.assign(p, { level: 14, bank: 412, iron: 9, runs: 22, deaths: 4, names: ['marta', 'elias'], slain: { minion: 90, boss: 2, bell: 1 }, flags: { bossKills: 3, danger: 3, news: 4, intro: 1, metFerran: 1, bossSeen: 1, bellSeen: 1 } }); delete p.silver; return p; };
  it('se abren sin perder nada, con la plata a cero y las Minas abiertas', () => { const p = old(), q = readProfile(JSON.stringify(p)); expect(q).toMatchObject(p); expect(q.silver).toBe(0); expect(ZONES.mines.open(q)).toBe(true); expect(danger(q)).toBe(3); expect(stats(q)).toEqual(stats(p)); });
  it('una expedición a medias sigue en la Cripta, sin agua y sin enemigos de las Minas', () => { const p = old(), s: any = startRun(p, 5, 120); delete s.zone; delete s.silver; s.depth = 2; s.type = 'combat'; const q = readProfile(JSON.stringify({ ...p, run: s })), r = new Room(q, q.run, 'combat'); expect([r.place, r.tide]).toEqual(['crypt', undefined]); expect((r as any).waves.flat().some(([k]: [EnemyKind]) => DEEP.includes(k))).toBe(false); });
  it('los encargos nuevos se cobran una vez', () => { const p = readProfile(JSON.stringify(old())); claim(p); p.flags.mineKills = 1; expect(claim(p).map(c => c.q.id)).toEqual(['foreman']); expect(p.silver).toBe(3); expect(claim(p)).toEqual([]); expect(QUESTS.map(q => q.id)).toContain('lope'); });
  it('el jugador artificial nunca se atasca en las Minas', () => { for (const c of ['warrior', 'mage', 'hunter'] as const) for (let s = 0; s < 8; s++) { const p = fresh(c); p.flags.deep = 2; p.level = 10; p.attrs = { int: 0, str: 5, end: 5, agi: 0, cun: 0 }; expect(playRun(p, s * 31 + 2, 0.7, r => { for (const o of [r.hero, ...r.enemies]) if (!Number.isFinite(o.x + o.z)) throw new Error('posición rota'); }, 'mines').path).not.toContain('ATASCO'); } }, 60000);
});
