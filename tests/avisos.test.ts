import { describe, expect, it } from 'vitest';
import { news, seen } from '../src/core/news';
import { newProfile, type Item } from '../src/core/profile';

const sword = (uid: number, plus = 5, need = 1): Item => ({ uid, base: 'greatsword', rarity: 2, plus, affixes: [], need });
const hero = () => { const p = newProfile(); p.hero = { cls: 'warrior', sex: 'm', name: '', style: 0, skin: 1, hair: 3, cloth: 0, hat: false }; p.level = 5; p.talents = []; news(p); seen(p, 'hero'); return p; };
describe('punto de aviso', () => {
  it('sin novedades no avisa de nada', () => { expect(news(hero())).toEqual({ gear: false, hero: false, quests: false }); });
  it('puntos: avisa, calla al verlos, y vuelve con uno nuevo aunque se gasten los de antes', () => {
    const p = hero(); p.points += 2; expect(news(p).hero).toBe(true); seen(p, 'hero'); expect(news(p).hero).toBe(false); p.points -= 2; expect(news(p).hero).toBe(false); p.points += 1; expect(news(p).hero).toBe(true);
  });
  it('equipo: solo por una pieza mejor que aún no se ha visto', () => {
    const p = hero(); p.bag.push(p.gear.weapon && { ...p.gear.weapon, uid: p.nextUid++ }); expect(news(p).gear).toBe(false);
    const s = sword(p.nextUid++); expect(news(p, [s]).gear).toBe(true); p.bag.push(s); expect(news(p).gear).toBe(true); seen(p, 'gear'); expect(news(p).gear).toBe(false); p.bag.push(sword(p.nextUid++, 6)); expect(news(p).gear).toBe(true);
  });
  it('una pieza vista que pedía más nivel avisa al alcanzarlo', () => { const p = hero(); p.bag.push(sword(p.nextUid++, 5, 7)); expect(news(p).gear).toBe(false); seen(p, 'gear'); p.level = 7; expect(news(p).gear).toBe(true); seen(p, 'gear'); expect(news(p).gear).toBe(false); });
  it('misión lista: avisa al cumplirla y no por las que ya venían hechas', () => { const p = newProfile(); p.flags.bossKills = 1; expect(news(p).quests).toBe(false); p.flags.metFerran = 1; expect(news(p).quests).toBe(true); seen(p, 'quests'); expect(news(p).quests).toBe(false); });
});
