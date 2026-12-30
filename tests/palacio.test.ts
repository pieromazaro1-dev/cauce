import { describe, expect, it } from 'vitest';
import { ENEMIES, LEGENDS, BASES, TIPS, type EnemyKind } from '../src/core/data';
import { learn, makeItem, newProfile, readProfile, stats, type Item, type Profile } from '../src/core/profile';
import { QUESTS, bounty, claim, claimBounty } from '../src/core/quests';
import { Room, type Enemy } from '../src/core/room';
import { Rng } from '../src/core/rng';
import { COURT, PAGES, ZONES, advance, danger, doors, pages, raise, startRun, type RoomType, type RunState, type ZoneId } from '../src/core/run';
import { ENDINGS, pending } from '../src/core/story';
import { BOSS_SLABS, FEE, SLABS, TICK, Toll } from '../src/core/toll';
import { talentsOf } from '../src/core/talents';
import { villageRules } from '../src/core/village';
import { fresh, playRun } from './bot';

const open = (o: Partial<RunState> = {}, seed = 9, p = newProfile()) => { const run = { ...startRun(p, seed, 100, 0, 'palace'), depth: 3, type: 'combat' as RoomType, foes: 3, ...o }; return { p, run, r: new Room(p, run, run.type) }; };
const arena = (kinds: [EnemyKind, number, number][], o: Partial<RunState> = {}, p?: Profile) => {
  const a = open(o, 9, p), { r } = a; r.enemies = []; r.obstacles = []; r.zones = []; r.events = []; Object.assign(r.hero, { x: 0, z: 6, inv: 0, atkCd: 999 });
  const foes = kinds.map(([k, x, z]) => { const e = r.spawn(k, x, z); e.state = 'move'; e.t = 0; e.cd = 0; return e; }); return { ...a, foes };
};
const hit = (r: Room, e: Enemy, n: number) => { const b = e.hp; (r as any).damage(e, n, false); return b - e.hp; };
const until = (r: Room, ok: () => boolean, s = 12) => { for (let k = 0; k < s * 60 && !ok(); k++) { r.hero.atkCd = 999; r.step(1 / 60, { x: 0, z: 0 }); } return ok(); };
const lit = (r: Room) => { const t = r.tax!; t.phase = 'on'; t.t = 0; t.lit = [t.slabs[4]]; Object.assign(r.hero, { x: t.slabs[4].x, z: t.slabs[4].z }); return t; };
const item = (base: string): Item => ({ uid: 900, base, rarity: 3, plus: 0, affixes: [] });

describe('Palacio', () => {
  it('se abre al vencer al Archivista, y quien ya lo tenía abierto por las Minas lo encuentra abierto', () => {
    const p = fresh(); p.flags.bossKills = 3; expect(ZONES.palace.open(p)).toBe(false); p.flags.mineKills = 1; expect(ZONES.palace.open(p)).toBe(false); p.flags.ruinKills = 1; expect(ZONES.palace.open(p)).toBe(true); delete p.flags.ruinKills; delete p.flags.world;
    const old = readProfile(JSON.stringify({ ...p, flags: { ...p.flags, dangerMines: 4 }, level: 14, bank: 77 })); expect([ZONES.palace.open(old), old.level, old.bank, danger(old, 'palace'), pages(old)]).toEqual([true, 14, 77, 2, 0]);
  });
  it('lleva su propio peligro', () => { const p = fresh(); raise(p, startRun(p, 1, 100, undefined, 'palace')); expect([danger(p), danger(p, 'mines'), danger(p, 'palace')]).toEqual([0, 0, 1]); });
  it('sus enemigos se presentan de uno en uno y manda el Rey', () => {
    const p = fresh(), got = [0, 1, 2, 3].map(n => startRun(p, n, 100, 0, 'palace')); expect(got.map(s => s.foes)).toEqual([1, 2, 3, 3]); expect(got.every(s => s.boss === 'king')).toBe(true);
    for (let s = 0; s < 80; s++) for (const [k] of (open({}, s).r as any).waves.flat()) expect(['minion', 'guard', 'stalker', 'mage', ...COURT]).toContain(k);
    for (const k of [...COURT, 'king'] as const) { expect(ENEMIES[k].name).toHaveLength(2); expect(TIPS[k]).toHaveLength(2); }
  });
  it('la sala tranquila guarda al Cobrador hasta que se habla con él', () => { const p = fresh(), s = startRun(p, 1, 100, 0, 'palace'); s.depth = 2; expect(doors(p, s)).toEqual(['story']); advance(p, s, 'story'); expect(new Room(p, s, 'story').uses.find(u => u.kind === 'ferran')?.ref).toBe('debt'); s.depth = 2; p.flags.metClerk = 1; expect(doors(p, s)).not.toEqual(['story']); });
  it('las otras zonas no tienen losas', () => { for (const z of ['crypt', 'mines'] as ZoneId[]) { const p = fresh(), run = { ...startRun(p, 3, 100, 0, z), depth: 2 }; expect(new Room(p, run, 'combat').tax).toBeUndefined(); } });
});
describe('losas del tributo', () => {
  it('avisan bastante antes de cobrar y siempre dejan sitio libre', () => { for (const [slabs, n] of [[SLABS, 4], [BOSS_SLABS, 6]] as const) for (let s = 0; s < 20; s++) { const t = new Toll(slabs, true), g = new Rng(s); let warned = 0, on = false; for (let k = 0; k < 60 * 12 && !on; k++) { t.step(1 / 60, true, { x: 0, z: 0 }, n, g); if (t.phase === 'warn') { warned++; expect(t.under(t.lit[0].x, t.lit[0].z)).toBe(false); } on = t.phase === 'on'; } expect(on).toBe(true); expect(warned / 60).toBeGreaterThan(1.5); expect(t.lit.length).toBeLessThanOrEqual(slabs.length / 2); } });
  it('quitan monedas y curan al enemigo más herido', () => { const { r, run, foes: [e] } = arena([['guard', 0, -9]], { coins: 9 }); e.cd = 99; e.hp = 5; lit(r); until(r, () => false, TICK * 1.2); expect(run.coins).toBe(9 - FEE); expect(e.hp).toBeGreaterThan(5); });
  it('sin monedas cuestan vida, pero nunca matan', () => { const { r } = arena([['guard', 0, -9]], { coins: 0 }); r.enemies[0].cd = 99; r.hero.hp = 4; const t = lit(r); for (let k = 0; k < 600; k++) { t.t = 0; r.step(1 / 60, { x: 0, z: 0 }); r.enemies[0].cd = 99; r.enemies[0].x = 0; r.enemies[0].z = -9; } expect(r.hero.hp).toBe(1); });
  it('se apagan al acabar la pelea', () => { const { r } = arena([['guard', 0, -9]], { coins: 5 }); lit(r); r.enemies = []; (r as any).nextWave = 99; until(r, () => r.cleared, 1); r.step(1 / 60, { x: 0, z: 0 }); expect(r.tax!.phase).toBe('rest'); });
});
describe('enemigos', () => {
  it('el Alabardero pega lejos y no pegado a él ni a su espalda', () => {
    const at = (x: number, z: number) => { const { r, foes: [e] } = arena([['halberdier', 0, 0]]); Object.assign(r.hero, { x: 0, z: 3 }); until(r, () => r.zones.length > 0, 2); Object.assign(r.hero, { x, z }); Object.assign(e, { x: 0, z: 0 }); const hp = r.hero.hp; until(r, () => !r.zones.length, 3); return r.hero.hp < hp; };
    expect(at(0, 3)).toBe(true); expect(at(0, 0.9)).toBe(false); expect(at(0, -3)).toBe(false);
  });
  it('a quien nombra el Heraldo no se le hiere hasta callarlo', () => { const { r, foes: [g, h] } = arena([['minion', 3, 0], ['herald', -5, -5]]); g.cd = h.cd = 99; r.step(1 / 60, { x: 0, z: 0 }); expect(h.ward).toBe(g.id); expect(hit(r, g, 10)).toBe(0); expect(r.events.some(e => e.t === 'immune')).toBe(true); hit(r, h, 9999); expect(hit(r, g, 10)).toBeGreaterThan(0); });
  it('dos Heraldos solos no se protegen entre sí', () => { const { r, foes } = arena([['herald', 3, 0], ['herald', -5, -5]]); r.step(1 / 60, { x: 0, z: 0 }); expect(foes.every(e => !r.warded(e))).toBe(true); });
  it('el Ladrón se lleva un favor y lo devuelve al caer', () => { const { r, run, foes: [e] } = arena([['thief', 0, 5]], { boons: ['whirl'] }); expect(until(r, () => !!e.loot)).toBe(true); expect(run.boons).toEqual([]); hit(r, e, 9999); expect(run.boons).toEqual(['whirl']); });
  it('sin favores se lleva monedas, y también las suelta', () => { const { r, run, foes: [e] } = arena([['thief', 0, 5]], { coins: 20 }); until(r, () => e.loot === 'coins'); const kept = run.coins; expect(kept).toBeLessThan(20); hit(r, e, 9999); expect(r.picks.filter(k => k.kind === 'coin').length).toBeGreaterThanOrEqual(4); });
});
describe('el Rey', () => {
  const fight = (o: Partial<RunState> = {}) => { const { r } = open({ depth: 5, type: 'boss', ...o }), b = r.boss!; b.state = 'move'; return { r, b }; };
  it('tiene tres fases y llama a sus Heraldos', () => { const { r, b } = fight(); expect(b.kind).toBe('king'); hit(r, b, b.max * 0.4); expect(b.phase).toBe(1); until(r, () => r.enemies.some(e => e.kind === 'herald'), 14); expect(r.enemies.some(e => e.kind === 'herald')).toBe(true); for (const e of r.enemies) if (e !== b) hit(r, e, 1e6); hit(r, b, b.max * 0.35); expect(b.phase).toBe(2); expect(r.tax!.auto).toBe(true); });
  it('enciende las losas', () => { const { r } = fight(); r.hero.inv = 999; expect(until(r, () => r.tax!.phase === 'warn', 30)).toBe(true); });
  it('cuanto más cargas, más llueve', () => { const rain = (coins: number) => { const { r, b } = fight({ coins }); r.zones = []; for (let s = 0; s < 400; s++) { (r as any).tideCd = 99; (r as any).decree(b, 0, 4, 1, 1); if (b.move === 'rain') return r.zones.length; r.zones = []; } return 0; }; expect(rain(60)).toBeGreaterThan(rain(0)); });
  it('el jugador artificial termina el Palacio sin atascos', () => { let won = 0; for (let s = 0; s < 12; s++) { const p = fresh(); p.level = 16; p.points = 24; p.potions = 3; p.meal = true; Object.assign(p.build, { forge: 1, tavern: 1, church: 1 }); for (const t of talentsOf('warrior')) learn(p, t); for (const g of Object.values(p.gear)) g.plus = 5; const o = playRun(p, s * 7 + 1, 0.92, r => { for (const e of r.enemies) if (!Number.isFinite(e.hp + e.x + e.z)) throw Error(e.kind); }, 'palace'); expect(o.path).not.toContain('ATASCO'); won += +o.won; } expect(won).toBeGreaterThan(0); });
});
describe('páginas y finales', () => {
  it('hay una página por zona en su sala secreta y no se repite', () => { for (const z of ['crypt', 'mines', 'palace'] as ZoneId[]) { const p = fresh(), run = { ...startRun(p, 4, 100, 0, z), depth: 2, type: 'secret' as RoomType }, r = new Room(p, run, 'secret'), k = r.picks.find(q => q.kind === 'page')!; expect(k).toBeDefined(); Object.assign(r.hero, { x: k.x, z: k.z }); until(r, () => pages(p) === 1, 3); expect(p.flags[PAGES[z]]).toBe(1); expect(new Room(p, { ...run }, 'secret').picks.some(q => q.kind === 'page')).toBe(false); } });
  it('cada final deja su charla con los vecinos, y se puede ver el otro', () => { for (const n of [1, 2] as const) { const p = fresh(); Object.assign(p.flags, { bossKills: 1, mineKills: 1, kingKills: 1, ending: n }); for (const who of ['agata', 'brasa', 'debt', 'tomo', 'brother'] as const) { const ids: string[] = []; for (let k = 0; k < 20 && pending(p, who); k++) { const t = pending(p, who)!; ids.push(t.id); p.seen.push(t.id); } expect(ids.length, who + n).toBeGreaterThan(0); } expect(p.seen).toContain(n === 1 ? 'agataBreak' : 'agataCrown'); expect(p.seen).not.toContain(n === 1 ? 'agataCrown' : 'agataBreak'); } expect(ENDINGS[1].seen).not.toBe(ENDINGS[2].seen); });
  it('Ferrán vuelve a la aldea solo tras el final', () => { const p = fresh(), who = () => { const r = new Room(p, null, 'village'); villageRules(r, p); return r.uses.some(u => u.ref === 'brother'); }; expect(who()).toBe(false); p.flags.ending = 1; expect(who()).toBe(true); });
});
describe('encargos y botín', () => {
  it('los del Palacio se cobran una vez', () => { const p = fresh(); Object.assign(p.flags, { ruinKills: 1, metClerk: 1, kingKills: 1, pageCrypt: 1, pageMines: 1, pagePalace: 1 }); p.slain.halberdier = 5; const ids = claim(p).map(c => c.q.id); for (const id of ['guards', 'clerk', 'king', 'pages']) expect(ids).toContain(id); expect(claim(p)).toEqual([]); expect(QUESTS.length).toBe(18); });
  it('el tablón se renueva, cuenta desde que se acepta y no cambia de encargo a medias', () => {
    const p = fresh(); expect(bounty(p)).toBeNull(); p.flags.bossKills = 1; p.slain = { minion: 500, guard: 500, stalker: 500, mage: 500 }; const a = bounty(p)!; expect(a.have).toBe(0); p.flags.mineKills = 1; p.slain.herald = 9; p.slain.miner = 9; expect(bounty(p)!.text).toEqual(a.text);
    for (let n = 0; n < 30; n++) { for (const k of Object.keys(p.slain) as EnemyKind[]) p.slain[k]! += 20; const bank = p.bank; expect(claimBounty(p)).not.toBeNull(); expect(p.bank).toBeGreaterThan(bank); expect(claimBounty(p)).toBeNull(); } expect(bounty(readProfile(JSON.stringify(p)))!.text).toEqual(bounty(p)!.text);
  });
  it('sus armas y legendarias solo salen allí, una por clase y tres para todos', () => {
    expect(BASES.filter(b => b.zone === 'palace').map(b => b.cls).sort()).toEqual(['hunter', 'mage', 'warrior']); expect(LEGENDS.filter(l => l.zone === 'palace')).toHaveLength(3); const own = new Set([...BASES, ...LEGENDS].filter(b => b.zone === 'palace').map(b => b.id)), found = new Set<string>(), g = new Rng(5);
    for (const c of ['warrior', 'mage', 'hunter'] as const) { const p = fresh(c); p.level = 15; for (let k = 0; k < 2500; k++) { const i = makeItem(p, g, 0.3, 0, 'palace').base; if (own.has(i)) found.add(i); expect(own.has(makeItem(p, g, 0.3, 0, 'mines').base)).toBe(false); expect(own.has(makeItem(p, g, 0.3).base)).toBe(false); } } expect(found.size).toBe(6);
  });
  it('las legendarias hacen lo que dicen', () => {
    const dmg = (base: string, slot: 'pack' | 'amulet', kind: EnemyKind, coins: number) => { const p = fresh(); p.gear[slot] = item(base); const { r, foes: [e] } = arena([[kind, 0, 0]], { coins }, p); (r as any).rng = new Rng(1); const b = e.hp; r.st.crit = 0; (r as any).land(e, 1, false, true, 0); return b - e.hp; };
    /* Con la misma carga: el peso ya pega por su cuenta. */ expect(dmg('paidoff', 'pack', 'king', 50) / dmg('satchel', 'pack', 'king', 50)).toBeGreaterThan(1.1); expect(dmg('paidoff', 'pack', 'king', 50)).toBeGreaterThan(dmg('paidoff', 'pack', 'king', 0)); expect(dmg('kingsbane', 'amulet', 'king', 0) / dmg('claw', 'amulet', 'king', 0)).toBeGreaterThan(1.1);
    const p = fresh(); p.gear.amulet = item('ownname'); expect(startRun(p, 2, stats(p).maxHp).boons).toHaveLength(1); expect(startRun(fresh(), 2, 100).boons).toHaveLength(0);
  });
});
