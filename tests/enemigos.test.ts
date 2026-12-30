import { describe, expect, it } from 'vitest';
import { ENEMIES, TIPS, type EnemyKind } from '../src/core/data';
import { newProfile, readProfile } from '../src/core/profile';
import { Room, type Enemy } from '../src/core/room';
import { NEWS, RULES, danger, startRun, type RoomType, type RunState } from '../src/core/run';
import { fresh, playRun } from './bot';

const open = (o: Partial<RunState> = {}, seed = 9) => { const p = newProfile(), run = { ...startRun(p, seed, 100), depth: 3, type: 'combat' as RoomType, ...o }; return { p, run, r: new Room(p, run, run.type) }; };
/** Sala vacía con los enemigos pedidos, ya de pie. */
const arena = (kinds: [EnemyKind, number, number][], o: Partial<RunState> = {}) => {
  const { p, run, r } = open(o); r.enemies = []; r.obstacles = []; r.zones = []; r.events = []; r.hero.x = 0; r.hero.z = 6; r.hero.inv = 0; r.hero.atkCd = 999;
  const foes = kinds.map(([k, x, z]) => { const e = r.spawn(k, x, z); e.state = 'move'; e.t = 0; e.cd = 0; return e; }); return { p, run, r, foes };
};
const hit = (r: Room, e: Enemy, n: number) => { const b = e.hp; (r as any).damage(e, n, false); return b - e.hp; };
const until = (r: Room, ok: () => boolean, s = 12) => { for (let k = 0; k < s * 60 && !ok(); k++) { r.hero.atkCd = 999; r.step(1 / 60, { x: 0, z: 0 }); } return ok(); };

describe('enemigos nuevos', () => {
  it('se presentan de uno en uno, y nunca más de dos tipos nuevos por sala', () => {
    const p = fresh(); const got: number[] = []; for (let n = 0; n < 6; n++) { p.runs++; got.push(startRun(p, n, 100).foes!); } expect(got).toEqual([0, 1, 2, 3, 4, 4]);
    for (let s = 0; s < 200; s++) { const { r } = open({ foes: 4, type: s % 2 ? 'combat' : 'elite', danger: 8 }, s), kinds = new Set((r as any).waves.flat().map((x: [EnemyKind]) => x[0]).filter((k: EnemyKind) => NEWS.includes(k))); expect(kinds.size).toBeLessThanOrEqual(2); }
  });
  it('el Arquero dispara en línea; tras una columna no puede', () => {
    const { r } = arena([['archer', 0, 0]]); expect(until(r, () => r.zones.length > 0)).toBe(true); expect(r.zones[0]).toMatchObject({ shape: 'line' }); const hp = r.hero.hp; until(r, () => r.hero.hp < hp, 3); expect(r.hero.hp).toBeLessThan(hp);
    const b = arena([['archer', 0, 0]]); b.r.obstacles = [{ x: 0, z: 3, r: 0.9 }]; b.r.step(1 / 60, { x: 0, z: 0 }); expect(b.r.zones).toHaveLength(0);
  });
  it('el Campanero protege a los cercanos hasta que cae', () => {
    const { r, foes: [g, m, far] } = arena([['ringer', 0, 0], ['minion', 2, 0], ['minion', 5.5, -8]]); expect(r.guarded(m)).toBe(true); expect(r.guarded(far)).toBe(false); expect(r.guarded(g)).toBe(false);
    const soft = hit(r, m, 10); expect(soft).toBeLessThan(6); hit(r, g, 9999); expect(hit(r, m, 10)).toBeGreaterThan(soft);
  });
  it('el Enterrador levanta a un caído, y un golpe lo interrumpe', () => {
    const play = (stop: boolean) => { const { r, foes: [d, m] } = arena([['digger', 0, -4], ['minion', 2, -4]]); hit(r, m, 9999); expect(until(r, () => d.move === 'raise' && d.state === 'wind')).toBe(true); if (stop) hit(r, d, 1); until(r, () => false, 1.8); return r.enemies.filter(e => e.echo).length; };
    expect(play(false)).toBe(1); expect(play(true)).toBe(0);
  });
  it('lo levantado no da monedas ni cuenta en el bestiario', () => { const { p, r, foes: [m] } = arena([['minion', 0, 0]]); m.echo = true; const n = r.picks.length; hit(r, m, 9999); expect(r.picks.length).toBe(n); expect(p.slain.minion).toBeUndefined(); });
  it('el Mímico sale del cofre, cierra la sala y suelta un objeto', () => {
    const { r } = open({ type: 'treasure', foes: 0 }); const u = r.uses.find(u => u.kind === 'chest')!; u.ref = 'mimic'; expect(r.cleared).toBe(true); (r as any).activate(u); expect(r.cleared).toBe(false);
    const m = r.enemies.find(e => e.kind === 'mimic')!; expect((r as any).blocked(m.x, m.z, 0.3)).toBe(false); hit(r, m, 9999); expect(r.picks.some(p => p.kind === 'item')).toBe(true); r.step(1 / 60, { x: 0, z: 0 }); expect(r.cleared).toBe(true);
  });
  it('el Coloso queda expuesto tras su golpe', () => { const { r, foes: [c] } = arena([['colossus', 0, 4]]); const blow = () => { const b = c.hp; (r as any).land(c, 1, false, true, 0); return b - c.hp; }, mean = () => { let n = 0; for (let k = 0; k < 40; k++) { c.hp = c.max; n += blow(); } return n / 40; }, calm = mean(); expect(until(r, () => c.state === 'rest')).toBe(true); expect(mean()).toBeGreaterThan(calm * 1.2); });
  it('Gélido frena y Gemelo se parte en dos, una sola vez', () => {
    const { r } = arena([]); const f = r.spawn('guard', 0, 4.5, 'frost'); (r as any).hurt(5, f); expect(r.hero.chill).toBeGreaterThan(0);
    const t = r.spawn('guard', 0, 0, 'twin'); hit(r, t, 99999); const c = r.enemies.filter(e => e.echo); expect(c).toHaveLength(2); c.forEach(e => hit(r, e, 99999)); expect(r.enemies.filter(e => e.echo && e.state !== 'dead')).toHaveLength(0);
  });
});
describe('jefes', () => {
  it('el Tesorero siempre es el primero y después se alternan desde el peligro 1', () => {
    const p = fresh(); p.runs = 1; expect(startRun(p, 1, 100).boss).toBe('boss'); p.flags.bossKills = 1; expect(startRun(p, 1, 100).boss).toBe('bell'); expect(startRun(p, 1, 100, 0).boss).toBe('boss'); p.flags.bossKills = 2; expect(startRun(p, 1, 100).boss).toBe('boss');
  });
  for (const boss of ['boss', 'bell'] as const) it(`${ENEMIES[boss].name[0]} pasa por tres fases y se le puede vencer`, () => {
    const { r } = open({ type: 'boss', depth: 5, boss }), b = r.boss!; expect(b.kind).toBe(boss); b.state = 'move'; b.gold = 0; const seen: number[] = [];
    for (let k = 0; k < 400 && b.hp > 0; k++) { hit(r, b, b.max / 100); for (const e of r.events.splice(0)) if (e.t === 'phase') seen.push(e.n); if (boss === 'boss' && b.phase === 2 && b.gold > 0 && k % 5 === 0) b.gold = 0; }
    expect(seen).toEqual([1, 2]); expect(r.boss).toBeUndefined();
  });
  it('un anillo no hiere dentro de su hueco', () => {
    for (const [z, hurt] of [[3, false], [0, true]] as const) { const { r } = arena([]); r.enemies = []; r.hero.x = 0; r.hero.z = z; r.zones.push({ id: 900, shape: 'ring', x: 0, z: 4, r: 5, inr: 2.5, len: 0, ang: 0, t: 0, dur: 0.05, dmg: 10, from: -1 }); const hp = r.hero.hp; (r as any).stepZones(0.1); expect(r.hero.hp < hp).toBe(hurt); }
  });
});
describe('peligro con reglas', () => {
  it('añade enemigos desde el 4 y una élite en cada combate desde el 8', () => {
    const size = (d: number) => (open({ danger: d }).r as any).waves.map((w: unknown[]) => w.length), a = size(0), b = size(4); expect(b).toEqual(a.map((n: number) => n + 1)); expect((open({ danger: 7 }).r as any).waves.flat().some((x: unknown[]) => x[1])).toBe(false); expect((open({ danger: 8 }).r as any).waves.flat().some((x: unknown[]) => x[1])).toBe(true);
  });
  it('desde el 6 los caídos dejan un aviso que estalla', () => { for (const [d, n] of [[5, 0], [6, 1]]) { const { r, foes: [m] } = arena([['minion', 0, 0]], { danger: d }); hit(r, m, 9999); expect(r.zones.filter(z => z.dmg > 0)).toHaveLength(n); } });
  it('cada regla tiene texto en los dos idiomas y los consejos cubren el bestiario', () => { for (const x of RULES) expect(x.name.every(Boolean) && x.text.every(Boolean)).toBe(true); for (const k of [...NEWS, 'mimic', 'boss', 'bell'] as EnemyKind[]) expect(TIPS[k]!.every(Boolean)).toBe(true); });
});
describe('partidas de la 0.4.0', () => {
  it('se abren sin perder nada y conservan su peligro', () => {
    const p = fresh() as any; p.level = 12; p.bank = 340; p.flags = { bossKills: 5, danger: 3, bossSeen: 1 }; p.runs = 14; p.names = ['marta']; delete p.slain; const q = readProfile(JSON.stringify(p)); expect(q.slain).toEqual({}); const { slain, ...rest } = q as any; expect(rest).toEqual({ ...p, flags: { ...p.flags, world: 1 } }); expect(danger(q)).toBe(3);
  });
  it('una expedición a medias de la 0.4.0 termina con el Tesorero y sin enemigos nuevos', () => { const { p, run } = open(); delete run.foes; delete run.boss; run.type = 'boss'; expect(new Room(p, run, 'boss').boss!.kind).toBe('boss'); run.type = 'combat'; const w = (new Room(p, run, 'combat') as any).waves.flat(); expect(w.some((x: [EnemyKind]) => NEWS.includes(x[0]))).toBe(false); });
  it('el jugador artificial nunca se queda atascado con todo lo nuevo', () => { for (const c of ['warrior', 'mage', 'hunter'] as const) for (let s = 0; s < 6; s++) { const p = fresh(c); p.level = 10; p.runs = 9; p.flags.news = 4; p.flags.danger = 8; p.flags.bossKills = 1; p.attrs.str = 8; p.attrs.end = 8; expect(playRun(p, s, 0.95).path.at(-1)).not.toBe('ATASCO'); } });
});
