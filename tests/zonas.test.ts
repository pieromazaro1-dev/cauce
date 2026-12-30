import { describe, expect, it } from 'vitest';
import { BASES, ENEMIES, LEGENDS, TIPS, type EnemyKind } from '../src/core/data';
import { BUILD, REMEDIES, brew, buy, construct, makeItem, newProfile, readProfile, refill, restock, stock, type Profile } from '../src/core/profile';
import { QUESTS, claim, openQuests, tracked } from '../src/core/quests';
import { Rng } from '../src/core/rng';
import { Room, type Input } from '../src/core/room';
import { GROVE, ORDER, PAGES, STONE, WAY, ZONES, advance, danger, doors, logRun, pages, raise, startRun, wayOpen, type RoomType, type RunState, type ZoneId } from '../src/core/run';
import { COLUMNS, GROVES, Spikes, Sun, Thorns, VAULTS } from '../src/core/wilds';
import { GATES, villageRules } from '../src/core/village';
import { fresh, playRun } from './bot';

const dt = 1 / 60, still: Input = { x: 0, z: 0 };
const open = (zone: ZoneId, o: Partial<RunState> = {}, seed = 9, p = newProfile()) => { const run = { ...startRun(p, seed, 100, 0, zone), depth: 3, type: 'combat' as RoomType, foes: 4, ...o }; return { p, run, r: new Room(p, run, run.type) }; };
const arena = (zone: ZoneId, list: [EnemyKind, number, number][], p = newProfile(), o: Partial<RunState> = {}) => {
  const a = open(zone, o, 9, p), { r } = a; r.enemies = []; r.obstacles = []; r.zones = []; r.events = []; Object.assign(r.hero, { x: 0, z: 6, inv: 0, atkCd: 1e9 });
  const foes = list.map(([k, x, z]) => { const e = r.spawn(k, x, z); e.state = 'move'; e.t = 0; e.cd = 0; return e; }); return { ...a, foes };
};
const until = (r: Room, ok: () => boolean, max = 20, i: Input = still) => { for (let k = 0; k < max * 60; k++) { r.step(dt, i); if (ok()) return true; } return false; };
const gear = (p: Profile, slot: keyof Profile['gear'], base: string) => { p.gear[slot] = { uid: 900, base, rarity: 3, plus: 0, affixes: [] }; };

describe('orden de las zonas', () => {
  it('cada jefe abre la siguiente, y las Minas son un desvío', () => {
    const p = fresh(), list = () => ORDER.filter(z => ZONES[z].open(p)); expect(list()).toEqual(['crypt']);
    p.flags.bossKills = 1; expect(list()).toEqual(['crypt', 'forest', 'mines']); p.flags.mineKills = 1; expect(list()).toEqual(['crypt', 'forest', 'mines']);
    p.flags.forestKills = 1; expect(list()).toEqual(['crypt', 'forest', 'mines', 'ruins']); p.flags.ruinKills = 1; expect(list()).toEqual(ORDER);
  });
  // Las Minas son un desvío: sus enemigos y sus tarimas son más fáciles, y por eso piden más base que las Ruinas para costar lo mismo.
  it('la dificultad de partida sube por el camino, y las Minas quedan entre el Bosque y el Palacio', () => { const b = ORDER.filter(z => z !== 'mines').map(z => ZONES[z].base); expect(b).toEqual([...b].sort((x, y) => x - y)); expect(ZONES.mines.base).toBeGreaterThan(ZONES.forest.base); expect(ZONES.mines.base).toBeLessThan(ZONES.palace.base); });
  it('cada zona lleva su propio peligro y su propia cuenta', () => {
    const p = fresh(); for (const z of ORDER) raise(p, startRun(p, 1, 100, undefined, z)); expect(ORDER.map(z => p.flags[ZONES[z].flag])).toEqual([1, 1, 1, 1, 1]);
    const s = startRun(p, 1, 100, 0, 'forest'); s.depth = 4; logRun(p, s, false); logRun(p, { ...s, depth: 5 }, true); expect(p.zones.forest).toMatchObject({ runs: 2, best: 6, wins: 1 }); expect(p.zones.ruins).toBeUndefined();
  });
  it('en Bosque y Ruinas no sale ni un esqueleto, y sí todos sus enemigos', () => {
    for (const [z, own, chief] of [['forest', GROVE, 'matron'], ['ruins', STONE, 'archivist']] as const) { const seen = new Set<string>();
      for (let s = 0; s < 60; s++) for (const type of ['combat', 'elite', 'boss'] as RoomType[]) { const { r } = open(z, { depth: type === 'boss' ? 5 : s % 5, type, danger: s % 10 }, s); for (const w of (r as any).waves) for (const [k] of w) seen.add(k); }
      expect([...seen].sort()).toEqual([...own, chief].sort()); }
  });
  it('todo enemigo y jefe nuevo tiene nombre y consejo', () => { for (const k of [...GROVE, ...STONE, 'matron', 'archivist'] as EnemyKind[]) { expect(ENEMIES[k].name).toHaveLength(2); expect(TIPS[k]).toHaveLength(2); } });
});

describe('Bosque', () => {
  it('las zarzas avisan, frenan y pinchan, y no matan', () => {
    const { r } = arena('forest', [['stag', 0, -8]]); r.enemies[0].cd = 1e9; r.enemies[0].state = 'rest'; r.enemies[0].t = -1e9; r.thorns!.grow(0, 6, 1.2, 60); expect(r.thorns!.at(0, 6)).toBeUndefined(); const hp = r.hero.hp;
    until(r, () => !!r.thorns!.at(0, 6), 2); expect(r.hero.hp).toBe(hp); until(r, () => false, 2); expect(r.hero.hp).toBeLessThan(hp); r.hero.hp = 1; until(r, () => false, 2); expect(r.hero.hp).toBe(1);
  });
  it('sin enemigos cerca, el arma corta la zarza que pisas', () => { for (const c of ['warrior', 'mage', 'hunter'] as const) { const { r, p } = arena('forest', [['stag', 0, -8]], fresh(c)); Object.assign(r.enemies[0], { state: 'rest', t: -1e9 }); r.thorns!.grow(0, 6, 1.2, 60, 0); r.hero.atkCd = 0; expect(until(r, () => !r.thorns!.at(0, 6), 2)).toBe(true); expect(p.flags.cuts).toBe(1); } });
  it('nunca hay más de doce matas y al limpiar desaparecen', () => { const t = new Thorns(false); for (let k = 0; k < 30; k++) t.grow(k, 0, 1); expect(t.list).toHaveLength(12); t.step(dt, false, { x: 0, z: 0 }, 2, new Rng(1), () => true); expect(t.list).toHaveLength(0); });
  it('los lobos se turnan: nunca saltan dos a la vez', () => { const { r } = arena('forest', [['wolf', 3, 2], ['wolf', -3, 2], ['wolf', 0, 1]]); r.hero.hp = 1e6; let most = 0, leaps = 0; until(r, () => { r.hero.inv = 1; const n = r.enemies.filter(e => e.state === 'wind').length; most = Math.max(most, n); leaps += n; return false; }, 15); expect(most).toBe(1); expect(leaps).toBeGreaterThan(60); });
  it('el Ciervo se aturde contra un tronco y queda expuesto; contra el muro no', () => {
    const { r, foes: [e], p } = arena('forest', [['stag', 0, -4]]); r.obstacles = [{ x: 0, z: 2, r: 0.8 }]; Object.assign(e, { state: 'wind', move: 'gore', t: 0, face: 0 }); expect(until(r, () => e.state === 'stagger', 4)).toBe(true); expect(e.weak).toBeGreaterThan(1); expect(p.flags.crash).toBe(1);
    const b = arena('forest', [['stag', 4, 2]]); Object.assign(b.foes[0], { state: 'wind', move: 'gore', t: 0, face: 0 }); expect(until(b.r, () => b.foes[0].state !== 'wind', 4)).toBe(true); expect(b.foes[0].state).toBe('rest');
  });
  it('el Esporón se entierra si te acercas y sale lejos', () => { const { r, foes: [e] } = arena('forest', [['spitter', 0, 4]]); expect(until(r, () => !!e.hide, 2)).toBe(true); r.damage(e, 5, false); expect((r as any).targets()).toHaveLength(0); until(r, () => !e.hide, 3); expect(Math.hypot(e.x - r.hero.x, e.z - r.hero.z)).toBeGreaterThan(3.5); });
  it('donde cae un Brote crece una mata', () => { const { r, foes: [e] } = arena('forest', [['sprout', 0, -2], ['stag', 5, -8]]); r.thorns!.list.length = 0; r.damage(e, 999, false); expect(r.thorns!.list).toHaveLength(1); });
});

describe('Ruinas', () => {
  it('el rayo hiere, las columnas lo tapan y rodar lo atraviesa', () => {
    const go = (wall: boolean, roll = false) => { const { r } = arena('ruins', [['statue', 5, -8]]); Object.assign(r.enemies[0], { state: 'rest', t: -1e9 }); r.obstacles = [{ x: 0, z: 0, r: 0.75 }, ...(wall ? [{ x: 0, z: 3, r: 0.8 }] : [])]; Object.assign(r.sun!, { phase: 'sweep', t: 0, ang: -0.6, dir: 1 }); const hp = r.hero.hp; until(r, () => { if (roll) r.hero.state = 'dodge', r.hero.t = 0, r.hero.dx = r.hero.dz = 0; return false; }, 1.5); return hp - r.hero.hp; };
    expect(go(false)).toBeGreaterThan(0); expect(go(true)).toBe(0); expect(go(false, true)).toBe(0);
  });
  it('el rayo también quema a sus propias piedras', () => { const { r, foes: [e] } = arena('ruins', [['statue', 0, 4]]); Object.assign(e, { state: 'rest', t: -1e9 }); r.hero.x = -6; Object.assign(r.sun!, { phase: 'sweep', t: 0, ang: -0.6, dir: 1 }); until(r, () => false, 1.5); expect(e.hp).toBeLessThan(e.max); });
  it('avisa antes de girar y empieza a la espalda del héroe', () => { const s = new Sun(true), g = new Rng(3); let p; for (let t = 0; t < 10 && p !== 'warn'; t += dt) p = s.step(dt, true, { x: 0, z: 5 }, g); expect(p).toBe('warn'); expect(Math.cos(s.ang)).toBeLessThan(-0.99); });
  it('la Centinela solo anda cuando no la miras, y pierde la paciencia', () => {
    const { r, foes: [e] } = arena('ruins', [['statue', 0, -2]]); r.hero.face = Math.PI; until(r, () => false, 1); expect(e.z).toBeCloseTo(-2, 1); expect(e.stone).toBe(true); expect(until(r, () => e.z > -1, 6)).toBe(true);
    const b = arena('ruins', [['statue', 0, -2]]); b.r.hero.face = 0; until(b.r, () => false, 1); expect(b.foes[0].z).toBeGreaterThan(1);
  });
  it('hecha piedra recibe la mitad', () => { const { r, foes: [e] } = arena('ruins', [['statue', 0, -2]]); e.stone = true; const hp = e.hp; r.damage(e, 20, false); expect(hp - e.hp).toBe(10); });
  it('el Escarabajo rodando para los golpes, rebota dentro de la sala y acaba panza arriba', () => {
    const { r, foes: [e] } = arena('ruins', [['scarab', 0, 0]]); r.hero.x = -6; Object.assign(e, { state: 'wind', move: 'roll', t: 0.85, face: 0.7 }); const hp = e.hp; r.step(dt, still); expect((r as any).land(e, 3, false, false, 0)).toBe(false); expect(hp - e.hp).toBe(1); let hops = 0;
    expect(until(r, () => { hops += r.events.splice(0).filter(x => x.t === 'bounce').length; expect(Math.abs(e.x)).toBeLessThanOrEqual(r.hw); return e.state === 'stagger'; }, 5)).toBe(true); expect(hops).toBeGreaterThan(0); expect(hops).toBeLessThan(12); expect(e.weak).toBeGreaterThan(1);
  });
  it('la Vidente se desvanece al golpearla y deja un estallido, una vez cada cuatro segundos', () => { const { r, foes: [e] } = arena('ruins', [['seer', 0, 3]]); r.damage(e, 5, false); expect(r.zones).toHaveLength(1); expect(Math.hypot(e.x - r.hero.x, e.z - r.hero.z)).toBeGreaterThan(3.5); r.damage(e, 5, false); expect(r.zones).toHaveLength(1); });
  it('el disco va y vuelve: dos avisos por la misma línea', () => { const { r } = arena('ruins', [['discus', 0, 0]]); until(r, () => r.zones.length > 0, 3); expect(r.zones.map(z => [z.ang, z.disc])).toEqual([[r.zones[0].ang, true], [r.zones[0].ang, true]]); expect(r.zones[1].dur - r.zones[0].dur).toBeCloseTo(0.8); });
});

describe('jefes nuevos', () => {
  it.each([['forest', 'matron', 'evergreen'], ['ruins', 'archivist', 'sundisc']] as const)('%s: tres fases, legendaria de la zona la primera vez y se puede vencer', (zone, kind, _own) => {
    const { r, p } = open(zone, { type: 'boss', depth: 5, boss: kind }), e = r.enemies[0]; expect(e.kind).toBe(kind); e.state = 'move'; const cols = r.obstacles.length;
    r.damage(e, e.max * 0.4, false); expect(e.phase).toBe(1); r.damage(e, e.max * 0.3, false); expect(e.phase).toBe(2); if (kind === 'archivist') expect(r.obstacles.length).toBe(cols - 2); else expect(r.thorns!.list.length).toBeGreaterThan(5);
    r.damage(e, 1e6, false); const got = r.picks.filter(k => k.item).map(k => k.item!); expect(got.some(i => LEGENDS.find(l => l.id === i.base)?.zone === zone)).toBe(true); expect(p.slain[kind]).toBe(1); expect(r.picks.filter(k => k.kind === ZONES[zone].find).length).toBeGreaterThanOrEqual(2);
  });
  it('la Madre Zarza no se mueve hasta la última fase', () => { const { r } = open('forest', { type: 'boss', depth: 5, boss: 'matron' }), e = r.enemies[0]; r.hero.hp = 1e9; const at = [e.x, e.z]; until(r, () => { r.hero.inv = 1; return false; }, 8); expect([e.x, e.z]).toEqual(at); e.phase = 2; until(r, () => { r.hero.inv = 1; return false; }, 6); expect([e.x, e.z]).not.toEqual(at); });
  it('el jugador artificial termina las dos zonas sin atascos', () => { for (const z of ['forest', 'ruins'] as const) { let won = 0; for (const c of ['warrior', 'mage', 'hunter'] as const) for (let s = 0; s < 6; s++) { const p = fresh(c); p.level = 14; p.points = 18; p.potions = 3; p.runs = 9; p.gear.weapon.plus = p.gear.armor.plus = 6; const o = playRun(p, s * 31 + 2, 0.9, undefined, z); expect(o.path).not.toContain('ATASCO'); won += +o.won; } expect(won).toBeGreaterThan(4); } }, 60000);
});

describe('Cripta mejorada', () => {
  it('la primera expedición no cambia; después salen salas con pinchos y sarcófagos', () => {
    const kinds = new Set<string>(); for (let s = 0; s < 80; s++) { const { r } = open('crypt', { foes: 2, depth: 1 + s % 4, gen: undefined }, s); if (r.spikes) kinds.add(`${r.hw}x${r.hd}`); expect(open('crypt', { foes: 0, depth: 2 }, s).r.spikes).toBeUndefined(); } expect(kinds.size).toBe(VAULTS.length);
  });
  it('los pinchos avisan, hieren a todos y se turnan', () => { const { r, foes: [e] } = arena('crypt', [['guard', 2, 2], ['guard', 5, -7]], newProfile()); r.spikes = new Spikes([{ x: 0, z: 6, g: 0 }, { x: 2, z: 2, g: 0 }, { x: -4, z: 0, g: 1 }]); for (const g of r.enemies) Object.assign(g, { state: 'rest', t: -1e9 }); const hp = r.hero.hp; until(r, () => r.spikes!.phase === 'warn', 4); expect(r.hero.hp).toBe(hp); until(r, () => r.spikes!.phase === 'up', 2); r.step(dt, still); expect(r.hero.hp).toBeLessThan(hp); expect(e.hp).toBeLessThan(e.max); until(r, () => r.spikes!.turn === 1, 2); expect(r.spikes!.on(0, 6)).toBe(false); });
  it('en ninguna sala nueva queda algo tapado: de la entrada se llega a las puertas', () => {
    const rooms: Room[] = []; for (let s = 0; s < 60; s++) for (const z of ['crypt', 'forest', 'ruins'] as ZoneId[]) rooms.push(open(z, { depth: 1 + s % 4 }, s).r);
    for (const r of rooms) { const seen = new Set<string>(), todo: [number, number][] = [[Math.round(r.hero.x * 2) / 2, Math.round(r.hero.z * 2) / 2]]; while (todo.length) { const [x, z] = todo.pop()!, k = x + ',' + z; if (seen.has(k) || Math.abs(x) > r.hw - 0.45 || Math.abs(z) > r.hd - 0.45 || r.blocked(x, z, 0.45)) continue; seen.add(k); todo.push([x + 0.5, z], [x - 0.5, z], [x, z + 0.5], [x, z - 0.5]); }
      for (const x of [-3.5, 3.5]) expect([...seen].some(k => { const [a, b] = k.split(',').map(Number); return Math.hypot(a - x, b - (-r.hd + 0.7)) < 1.1; })).toBe(true); }
    for (const l of [...GROVES, ...COLUMNS]) expect(l.length).toBeGreaterThan(0);
  });
});

describe('piedras de camino', () => {
  it('se enciende al llegar a la mitad y permite empezar allí con otra partida guardada', () => {
    const p = fresh(); expect(wayOpen(p, 'forest')).toBe(false); expect(startRun(p, 1, 100, 0, 'forest', true).depth).toBe(0); const s = startRun(p, 1, 100, 0, 'forest'); advance(p, s, 'combat'); advance(p, s, 'elite'); expect(wayOpen(p, 'forest')).toBe(false); expect(doors(p, s)).toEqual(['story']); advance(p, s, 'story');
    const q = readProfile(JSON.stringify(p)); expect(wayOpen(q, 'forest')).toBe(true); expect(wayOpen(q, 'crypt')).toBe(false); expect(startRun(q, 1, 100, 0, 'forest', true)).toMatchObject({ depth: WAY, type: 'shrine', zone: 'forest' });
  });
  it('quien ya venció al jefe tiene la piedra encendida', () => { const p = fresh(); p.flags.bossKills = 2; expect(wayOpen(p, 'crypt')).toBe(true); });
  it('la salida de la sala tranquila es la piedra en las cinco zonas', () => { for (const z of ORDER) { const { r } = open(z, { depth: WAY, type: 'shrine' }); expect(r.uses.find(u => u.kind === 'exit')?.ref).toBe('way'); expect(open(z, { depth: 2, type: 'treasure' }).r.uses.find(u => u.kind === 'exit')?.ref).toBeUndefined(); } });
});

describe('aldea que sirve para algo', () => {
  it('cada obra pide lo suyo y las dos nuevas esperan a quien sabe hacerlas', () => { const p = fresh(); Object.assign(p, { bank: 999, iron: 99, cloth: 99, essence: 99 }); expect(construct(p, 'tower')).toBe(false); expect(construct(p, 'chapel')).toBe(false); p.flags.metIria = p.flags.metTeo = 1; expect(construct(p, 'tower')).toBe(true); expect([p.bank, p.iron]).toEqual([939, 93]); p.essence = 1; expect(construct(p, 'chapel')).toBe(false); expect(p.bank).toBe(939); });
  it('todas las obras cambian algo que se juega', () => expect(Object.values(BUILD).every(b => b.gain[0].length > 10 && b.gain[1].length > 10)).toBe(true));
  it('con el mercado, Olmo trae una épica y cambia el género una sola vez', () => { const p = fresh(); p.level = 6; p.bank = 500; expect(restock(p)).toBe(false); const n = stock(p).items.length; p.build.market = 1; p.runs++; expect(stock(p).items).toHaveLength(n + 1); expect(stock(p).items.some(i => i.rarity === 2)).toBe(true); const was = stock(p).items.map(i => i.uid); expect(restock(p)).toBe(true); expect(stock(p).items.map(i => i.uid)).not.toEqual(was); expect(restock(p)).toBe(false); expect(buy(p, stock(p).items[0].uid)).toBe(true); });
  it('Ágata cura gratis y prepara un remedio por expedición', () => {
    const p = fresh(); p.potions = 0; expect(refill(p)).toBe(2); expect(refill(p)).toBe(0); Object.assign(p, { bank: 20, cloth: 6, essence: 1 }); expect(brew(p, 'balm')).toBe(false); expect(brew(p, 'salve')).toBe(true); expect([p.bank, p.cloth]).toEqual([14, 4]); p.build.church = 1; expect(brew(p, 'balm')).toBe(true); expect([p.bank, p.cloth]).toEqual([12, 3]);
    const s = startRun(p, 1, 100); expect(s.remedy).toBe('balm'); expect(p.remedy).toBeUndefined(); expect(Object.keys(REMEDIES)).toHaveLength(3);
  });
  it('los remedios hacen lo que dicen', () => {
    const a = arena('crypt', [['minion', 0, -3]], newProfile(), { remedy: 'salve' }); (a.r as any).waves = []; a.r.hero.hp = 40; a.r.damage(a.foes[0], 999, false); a.r.step(dt, still); expect(a.r.cleared).toBe(true); expect(a.r.hero.hp).toBe(40 + a.r.st.maxHp * 0.08);
    const heal = (remedy?: 'tonic') => { const p = newProfile(); p.potions = 2; const { r } = arena('crypt', [['minion', 0, -6]], p, { remedy }); r.hero.hp = 10; r.step(dt, { ...still, potion: true }); return r.hero.hp - 10; }; expect(heal('tonic')).toBeGreaterThan(heal());
    const prick = (remedy?: 'balm') => { const { r } = arena('forest', [['stag', 0, -8]], newProfile(), { remedy }); Object.assign(r.enemies[0], { state: 'rest', t: -1e9 }); r.thorns!.grow(0, 6, 1.2, 60, 0); const hp = r.hero.hp; until(r, () => false, 2); return hp - r.hero.hp; }; expect(prick('balm')).toBeLessThan(prick());
  });
  it('cada puerta y cada persona tiene sitio propio', () => { const p = fresh(); Object.assign(p.flags, { bossKills: 1, forestKills: 1, ruinKills: 1, metIria: 1, metTeo: 1 }); const r = new Room(p, null, 'village'); villageRules(r, p); expect(r.uses.filter(u => u.kind === 'crypt').map(u => u.ref)).toEqual(ORDER); const g = Object.values(GATES); for (const a of g) for (const b of g) if (a !== b) expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(5); });
});

describe('misiones', () => {
  it('todas dicen de quién son, adónde llevan y qué dan', () => { for (const q of QUESTS) { expect(q.at).toBeTruthy(); expect(q.reward[0]).toBeTruthy(); expect(q.reward[1]).toBeTruthy(); } expect(new Set(QUESTS.map(q => q.id)).size).toBe(QUESTS.length); });
  it('las principales siguen el orden de las zonas', () => expect(QUESTS.filter(q => q.main).map(q => 'zone' in q.at && q.at.zone)).toEqual(['crypt', 'forest', 'ruins', 'palace']));
  it('la flecha señala la principal, o la que se elija', () => { const p = fresh(); expect(tracked(p)?.id).toBe('boss'); p.track = 'names'; expect(tracked(p)?.id).toBe('names'); p.names = ['marta', 'elias']; claim(p); expect(tracked(p)?.id).toBe('boss'); p.flags.bossKills = 1; claim(p); expect(tracked(p)?.id).toBe('matron'); });
  it('no se ofrece ninguna de una zona cerrada', () => { const p = fresh(); for (const q of openQuests(p)) if ('zone' in q.at) expect(ZONES[q.at.zone].open(p)).toBe(true); });
});

describe('botín de las zonas', () => {
  it('hay un arma por clase y dos legendarias en cada una, y no salen fuera', () => {
    for (const z of ['forest', 'ruins'] as const) { expect(BASES.filter(b => b.zone === z).map(b => b.cls).sort()).toEqual(['hunter', 'mage', 'warrior']); expect(LEGENDS.filter(l => l.zone === z)).toHaveLength(2); const own = new Set([...BASES, ...LEGENDS].filter(b => b.zone === z).map(b => b.id)), g = new Rng(5); let n = 0; for (let k = 0; k < 1500; k++) { const p = fresh('mage'); p.level = 12; if (own.has(makeItem(p, g, 0.3, 0, z).base)) n++; expect(own.has(makeItem(p, g, 0.3, 0, 'crypt').base)).toBe(false); } expect(n).toBeGreaterThan(200); }
  });
  it('Corazón de zarza anula las zarzas y Hoja perenne cura al limpiar', () => {
    const p = newProfile(); gear(p, 'armor', 'briarheart'); const { r } = arena('forest', [['stag', 0, -8]], p); Object.assign(r.enemies[0], { state: 'rest', t: -1e9 }); r.thorns!.grow(0, 6, 1.2, 60, 0); const hp = r.hero.hp; until(r, () => false, 2); expect(r.hero.hp).toBe(hp);
    const q = newProfile(); gear(q, 'amulet', 'evergreen'); const a = arena('forest', [['sprout', 0, -3]], q); (a.r as any).waves = []; a.r.hero.hp = 40; a.r.damage(a.foes[0], 999, false); a.r.step(dt, still); expect(a.r.hero.hp).toBeCloseTo(40 + a.r.st.maxHp * 0.12);
  });
  it('Cara de piedra protege solo si estás quieto', () => { const hit = (move: boolean) => { const p = newProfile(); gear(p, 'helm', 'stoneface'); const { r } = arena('ruins', [['statue', 5, -8]], p); Object.assign(r.enemies[0], { state: 'rest', t: -1e9 }); r.sun = undefined; until(r, () => false, 1.2, move ? { x: 0.3, z: 0 } : still); const hp = r.hero.hp; (r as any).hurt(50); return hp - r.hero.hp; }; expect(hit(false)).toBeLessThan(hit(true)); });
});

describe('partidas anteriores a la 0.9.0', () => {
  const old = (f: Record<string, number>) => { const p: any = fresh('mage'); Object.assign(p, { level: 12, bank: 77, names: ['marta'] }); p.flags = { intro: 1, ...f }; delete p.zones; p.build = { forge: 1, tavern: 1, church: 0 }; return p; };
  it('quien tenía el Palacio abierto lo conserva; quien no, sigue el camino nuevo', () => {
    const a = readProfile(JSON.stringify(old({ bossKills: 4, mineKills: 1, danger: 3 }))); expect(ZONES.palace.open(a)).toBe(true); expect(ZONES.forest.open(a)).toBe(true); expect(ZONES.palace.open(readProfile(JSON.stringify(a)))).toBe(true);
    const b = readProfile(JSON.stringify(old({ bossKills: 1 }))); expect(ZONES.palace.open(b)).toBe(false); b.flags.mineKills = 1; expect(ZONES.palace.open(readProfile(JSON.stringify(b)))).toBe(false);
  });
  it('conserva nivel, obras y peligro, y rellena lo nuevo', () => { const q = readProfile(JSON.stringify(old({ bossKills: 4, mineKills: 2, danger: 5, dangerMines: 4 }))); expect(q).toMatchObject({ level: 12, bank: 77, names: ['marta'], zones: {}, build: { forge: 1, tavern: 1, church: 0, tower: 0, market: 0, chapel: 0 } }); expect([danger(q), danger(q, 'mines'), danger(q, 'forest'), danger(q, 'palace')]).toEqual([5, 4, 3, 2]); });
  it('una expedición a medias sigue igual, sin remedio ni zona nueva', () => { const p = old({ bossKills: 1 }), s: any = startRun({ ...p, zones: {} }, 5, 120); delete s.remedy; s.depth = 2; s.type = 'elite'; p.run = s; const q = readProfile(JSON.stringify(p)); expect(q.run).toMatchObject({ depth: 2, type: 'elite' }); expect(() => new Room(q, q.run, 'elite')).not.toThrow(); expect(() => advance(q, q.run!, 'story')).not.toThrow(); expect(q.zones.crypt?.way).toBe(true); });
  it('las tres páginas de antes siguen bastando, y ahora hay cinco donde buscar', () => { const p = fresh(); Object.assign(p.flags, { pageCrypt: 1, pageMines: 1, pagePalace: 1 }); expect(pages(p)).toBe(3); p.flags.pageForest = 1; expect(pages(p)).toBe(3); expect(Object.keys(PAGES)).toHaveLength(5); });
});

it('al caer un jefe caen todos sus ayudantes, también los que aparecen, se esconden o se desdoblan, y se abre la salida', () => {
  for (const [zone, boss] of [['crypt', 'boss'], ['forest', 'matron'], ['ruins', 'archivist'], ['mines', 'foreman']] as const) {
    const { r, foes } = arena(zone, [[boss, 0, -4], ['stag', 3, 0], ['stag', -3, 0]], newProfile(), { depth: 5, type: 'boss', boss, next: [] }); foes[1].state = 'spawn'; foes[2].hide = true; r.spawn('stag', 5, 0, 'twin'); r.hero.inv = 1e6;
    r.damage(foes[0], 1e6, false); expect(r.alive, boss).toBe(0); expect(until(r, () => r.uses.some(u => u.kind === 'exit'), 3), boss).toBe(true);
  }
});
