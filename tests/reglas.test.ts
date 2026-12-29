import { describe, expect, it } from 'vitest';
import { Room } from '../src/core/room';
import { doors, startRun, type RoomType } from '../src/core/run';
import { canRead, construct, equip, gainXp, makeItem, newProfile, readProfile, spend, stats, talentOpen, upgrade, xpNeed } from '../src/core/profile';
import { Rng } from '../src/core/rng';
import { pending, talk } from '../src/core/story';
import { playRun } from './bot';

function room(type: RoomType = 'combat', depth = 0) { const p = newProfile(), run = startRun(p, 9, 100); run.depth = depth; run.type = type; run.next = doors(p, run); const r = new Room(p, run, type); return { p, run, r }; }
const wait = (r: Room, s: number, i = { x: 0, z: 0 }) => { for (let k = 0; k < s * 60; k++) r.step(1 / 60, i); };

describe('progresión', () => {
  it('subir de nivel da puntos y mejora al héroe', () => {
    const p = newProfile(), a = stats(p); expect(gainXp(p, xpNeed(1) + xpNeed(2))).toBe(2);
    spend(p, 'str'); spend(p, 'end'); const b = stats(p);
    expect(p.points).toBe(0); expect(b.dmg).toBeGreaterThan(a.dmg); expect(b.maxHp).toBe(a.maxHp + 10); expect(b.carry).toBe(a.carry + 3);
  });
  it('elegir un talento cierra el otro de su escalón', () => { const p = newProfile(); p.level = 3; expect(talentOpen(p, 'ram')).toBe(true); p.talents.push('ram'); expect(talentOpen(p, 'vigil')).toBe(false); expect(talentOpen(p, 'grudge')).toBe(false); });
  it('la forja cobra, mejora y respeta el tope', () => { const p = newProfile(); expect(upgrade(p, p.gear.weapon)).toBe(false); p.bank = 999; p.iron = 99; for (let k = 0; k < 9; k++) upgrade(p, p.gear.weapon); expect(p.gear.weapon.plus).toBe(3); construct(p, 'forge'); for (let k = 0; k < 9; k++) upgrade(p, p.gear.weapon); expect(p.gear.weapon.plus).toBe(6); });
  it('equipar intercambia sin perder objetos', () => { const p = newProfile(), i = makeItem(p, new Rng(1), 0); p.bag.push(i); const ids = [...Object.values(p.gear), ...p.bag].map(x => x.uid).sort(); equip(p, i.uid); expect([...Object.values(p.gear), ...p.bag].map(x => x.uid).sort()).toEqual(ids); expect(Object.values(p.gear)).toContain(i); });
  it('distingue una partida que puede abrir de una ajena o dañada', () => { const p = newProfile(); expect(canRead(JSON.stringify(p))).toBe(true); for (const raw of [null, '', '{', '{"v":2}']) expect(canRead(raw)).toBe(false); p.gear.weapon.base = 'arma-de-otra-version'; expect(canRead(JSON.stringify(p))).toBe(false); });
  it('una partida dañada no rompe el juego', () => { for (const raw of [null, '', '{', '{"v":1}', '{"v":1,"gear":{"weapon":{"base":"x"}}}']) expect(readProfile(raw).level).toBe(1); const p = newProfile(); p.bank = 7; expect(readProfile(JSON.stringify(p))).toEqual(p); });
});
describe('combate', () => {
  it('el héroe ataca solo y puede vencer', () => { const { r } = room(); r.enemies = []; const e = r.spawn('minion', r.hero.x, r.hero.z - 1.5); wait(r, 5); expect(e.state).toBe('dead'); });
  it('el guardia bloquea de frente y no por la espalda', () => {
    for (const [face, blocks] of [[0, true], [Math.PI, false]] as const) { const { r } = room(); r.enemies = []; const e = r.spawn('guard', r.hero.x, r.hero.z - 1.6); e.state = 'move'; e.cd = 99; for (let k = 0; k < 22; k++) { e.face = face; r.step(1 / 60, { x: 0, z: 0 }); } expect(r.events.some(v => v.t === 'block')).toBe(blocks); }
  });
  it('todo golpe avisa antes y la esquiva lo evita', () => {
    const { r } = room(); r.enemies = []; r.zones.push({ id: 99, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 1, len: 0, ang: 0, t: 0, dur: 0.1, dmg: 30, from: -1 }); r.hero.inv = 0;
    r.step(1 / 60, { x: 0, z: -1, dodge: true }); wait(r, 0.2); expect(r.hero.hp).toBe(r.run!.hp);
  });
  it('sin vida se pierde una sola vez', () => { const { r } = room(); r.enemies = []; r.hero.hp = 1; r.hero.inv = 0; for (let k = 0; k < 3; k++) r.zones.push({ id: 90 + k, shape: 'circle', x: r.hero.x, z: r.hero.z, r: 1, len: 0, ang: 0, t: 0, dur: 0.01, dmg: 30, from: -1 }); wait(r, 1); expect(r.events.filter(e => e.t === 'dead')).toHaveLength(1); });
});
describe('botín', () => {
  it('el peso frena', () => { const dist = (coins: number) => { const { r, run } = room('shrine'); run.coins = coins; const z = r.hero.z; wait(r, 0.5, { x: 0, z: -1 }); return z - r.hero.z; }; expect(dist(100)).toBeLessThan(dist(0) * 0.85); });
  it('soltar monedas conserva la cuenta', () => { const { r, run } = room('shrine'); run.coins = 20; r.step(1 / 60, { x: 0, z: 0, drop: true }); expect(run.coins + r.picks.length).toBe(20); wait(r, 6); expect(run.coins).toBe(20); });
  it('el cofre dorado exige llave', () => { const { r, run } = room('treasure'); r.uses = []; r.obstacles = []; r.addUse('gold', r.hero.x, r.hero.z); r.step(1 / 60, { x: 0, z: 0, use: true }); expect(r.uses[0].used).toBe(false); run.keys = 1; r.step(1 / 60, { x: 0, z: 0, use: true }); expect(r.uses[0].used).toBe(true); expect(run.keys).toBe(0); });
  it('cargar demasiado atrae al Cobrador, que quita parte', () => { const { r, run } = room('shrine'); r.obstacles = []; run.coins = 100; wait(r, 25); expect(run.coins).toBeLessThan(100); expect(run.coins).toBeGreaterThan(30); });
});
describe('historia', () => {
  it('cada conversación sale una vez y luego hay frases sueltas', () => { const p = newProfile(); expect(pending(p, 'tomo')?.id).toBe('tomo1'); expect(talk(p, 'tomo', 0).length).toBeGreaterThan(2); expect(pending(p, 'tomo')).toBeUndefined(); expect(talk(p, 'tomo', 0)).toHaveLength(1); });
  it('morir abre conversaciones nuevas', () => { const p = newProfile(); talk(p, 'brasa', 0); expect(pending(p, 'brasa')).toBeUndefined(); p.deaths = 1; expect(pending(p, 'brasa')).toBeDefined(); expect(pending(p, 'debt')).toBeDefined(); });
});
it('expediciones completas sin estados imposibles ni atascos', () => {
  for (let s = 1; s <= 25; s++) {
    const o = playRun(newProfile(), s * 31, 0.85, r => { if (!(r.hero.hp <= r.st.maxHp) || r.run!.coins < 0 || Math.abs(r.hero.x) > r.hw || r.enemies.length > 24) throw new Error('estado imposible'); for (const e of r.enemies) if (!Number.isFinite(e.x + e.z)) throw new Error('enemigo sin posición'); });
    expect(o.path).not.toContain('ATASCO');
  }
}, 30000);
