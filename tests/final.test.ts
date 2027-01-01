import { describe, expect, it } from 'vitest';
import { beaten } from '../src/core/goal';
import { affordable, growth, lootOf, melt, opened, startOf } from '../src/core/outcome';
import { BAG, gainXp, newProfile, openProfile, store, xpNeed, type Item } from '../src/core/profile';
import { Room } from '../src/core/room';
import { startRun } from '../src/core/run';

const item = (uid: number, base: string, rarity = 0, plus = 0): Item => ({ uid, base, rarity, plus, affixes: [], need: 1 });
describe('final de la expedición', () => {
  it('experiencia: sin subir, subiendo dos niveles y sin dato de salida', () => {
    const p = newProfile(); gainXp(p, 20); const s = startOf(p); gainXp(p, 10); expect(growth(p, s)).toMatchObject({ gain: 10, level: 1, now: 1 }); expect(growth(p, s)!.from).toBeCloseTo(20 / xpNeed(1)); const big = xpNeed(1) + xpNeed(2); gainXp(p, big); expect(growth(p, s)).toMatchObject({ gain: 10 + big, level: 1, now: 3, from: 0 }); expect(growth(p, undefined)).toBeUndefined();
  });
  it('botín: lo mejor delante, y se avisa de lo que no cupo', () => {
    const p = newProfile(); p.level = 10; const all = [item(50, 'sword'), item(51, 'greatsword', 3, 6), item(52, 'sword', 1)], loot = lootOf(p, all); expect(loot[0]).toMatchObject({ better: true, item: { uid: 51 } }); expect(loot.at(-1)!.better).toBe(false);
    p.bag = Array.from({ length: BAG }, (_, k) => ({ ...item(100 + k, 'greatsword', 3, 6), lock: true })) as Item[]; store(p, all); melt(p, loot); expect(loot.every(l => l.melted)).toBe(true); expect(lootOf(p, [])).toEqual([]);
  });
  it('lo que se abre: zonas, peligro, vecinos y obras, solo si es nuevo', () => {
    const p = newProfile(), r = startRun(p, 4, 100); r.from = startOf(p); const could = affordable(p); expect(opened(p, r, could)).toEqual([]); p.flags.bossKills = 1; p.flags.danger = 1; p.bank = 30; r.names = ['x']; const t = opened(p, r, could).map(o => o.text[0]); expect(t).toContain('Se abren: Bosque de la Umbría y Minas Ahogadas'); expect(t).toContain('Peligro 1: mejor botín'); expect(t).toContain('Ya puedes reconstruir la taberna');
    // Repetir una zona en un peligro más bajo que el ya abierto no anuncia nada.
    const q = startRun(p, 5, 100, 0); q.from = startOf(p); expect(opened(p, q, affordable(p))).toEqual([]);
  });
  it('se recoge todo el suelo antes de irse, sin avisos sueltos', () => {
    const p = newProfile(), run = startRun(p, 4, 100), r = new Room(p, run, 'treasure'); r.events = []; const c = run.coins; r.drop('coin', 5, 5); r.drop('coin', -5, 5); r.drop('item', 4, -4, item(70, 'sword', 2)); r.drop('iron', 1, 1); r.sweep(); expect([run.coins - c, run.items.length, run.iron, r.picks.length, r.events.length]).toEqual([2, 1, 1, 0, 0]); expect(r.shut).toBeGreaterThan(0); for (const u of r.uses) u.used = true; expect(r.shut).toBe(0);
  });
  it('títulos con su artículo, y la expedición guardada conserva la salida', () => { expect(beaten('boss')[0]).toBe('Has vencido al Tesorero'); expect(beaten('bell')[0]).toMatch(/^Has vencido a la /); expect(beaten('matron')[1]).toMatch(/^You beat /); const p = newProfile(); p.run = startRun(p, 4, 100); p.run.from = startOf(p); expect(openProfile(JSON.stringify(p))!.run!.from).toEqual(p.run.from); delete p.run.from; expect(openProfile(JSON.stringify(p))!.run).toBeTruthy(); });
});
