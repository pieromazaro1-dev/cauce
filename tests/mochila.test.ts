import { describe, expect, it } from 'vitest';
import { BASES, LEGENDS, SLOTS, baseOf } from '../src/core/data';
import { arrange, facts, gains, manner, precious, unsold } from '../src/core/pack';
import { canWear, equip, newProfile, itemStat, makeItem, sell, sellPrice, setHero, type Item, type Profile } from '../src/core/profile';
import { defaultHero } from '../src/core/hero';
import { Rng } from '../src/core/rng';
import { sheet } from '../src/core/sheet';
const hero = (cls: 'warrior' | 'mage' | 'hunter' = 'warrior', n = 18) => { const p: Profile = newProfile(); setHero(p, { ...defaultHero(), cls }); p.level = 9; const r = new Rng(4); p.bag = Array.from({ length: n }, () => makeItem(p, r, 0.3)); return p; };
describe('ventana de Equipo', () => {
  it('ordenar y filtrar no toca la mochila ni pierde nada', () => {
    const p = hero(), was = structuredClone(p); for (const by of ['best', 'rarity', 'type', 'level'] as const) { const out = arrange(p, p.bag, by); expect(out.map(i => i.uid).sort()).toEqual(p.bag.map(i => i.uid).sort()); expect(out).toEqual(arrange(p, [...p.bag].reverse(), by)); } expect(p).toEqual(was);
    expect(arrange(p, p.bag, 'best', ['helm']).every(i => baseOf(i.base).slot === 'helm')).toBe(true); const r = arrange(p, p.bag, 'rarity').map(i => i.rarity); expect(r).toEqual([...r].sort((a, b) => b - a));
  });
  it('lo que promete la ficha es lo que pasa al equipar, en las tres clases', () => {
    for (const cls of ['warrior', 'mage', 'hunter'] as const) { const p = hero(cls); for (const i of p.bag.filter(i => canWear(p, i))) { const q = structuredClone(p), a = sheet(q), said = gains(q, i); equip(q, i.uid); const b = sheet(q); for (const k of Object.keys(b) as (keyof typeof b)[]) expect(said.find(f => f.id === k)?.d ?? 0).toBeCloseTo(b[k] - a[k], 1); } }
  });
  it('comparar alinea las dos piezas: cada dato dice las dos cifras', () => {
    const p = hero(); for (const i of p.bag) { const cur = p.gear[baseOf(i.base).slot]; for (const f of facts(i, cur)) { expect(f.value - f.was).toBeCloseTo(f.d, 5); if (f.id !== 'blow') expect([f.value, f.was]).toEqual([itemStat(i, f.id as 'hp'), itemStat(cur, f.id as 'hp')]); } }
  });
  it('toda arma dice alcance y ritmo; lo demás no', () => { for (const b of [...BASES, ...LEGENDS]) expect(!!manner({ uid: 1, base: b.id, rarity: 0, plus: 0, affixes: [] })).toBe(!!b.weapon); });
  it('vender: lo puesto, lo bloqueado y fuera de la aldea, no, y se dice por qué', () => {
    const p = hero(), i: Item = p.bag[0]; expect(unsold(p, i, true)).toBeUndefined(); expect(unsold(p, i, false)![0]).toContain('aldea'); for (const s of SLOTS) expect(unsold(p, p.gear[s], true)![0]).toContain('puesto'); i.lock = true; expect(unsold(p, i, true)![0]).toContain('bloqueado'); expect(sell(p, i.uid)).toBe(false);
    i.lock = undefined; const bank = p.bank, price = sellPrice(i, p); expect(sell(p, i.uid)).toBe(true); expect(p.bank).toBe(bank + price); expect(sell(p, i.uid)).toBe(false); expect(p.bank).toBe(bank + price);
  });
  it('solo lo épico y lo legendario pregunta', () => expect([0, 1, 2, 3].map(rarity => precious({ uid: 1, base: 'sword', rarity, plus: 0, affixes: [] }))).toEqual([false, false, true, true]));
});
