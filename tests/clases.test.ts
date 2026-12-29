import { describe, expect, it } from 'vitest';
import { BASES, LEGENDS, SETS, SLOTS, baseOf, type SetId } from '../src/core/data';
import { BASIC, CLASSES, PASSIVES, SKILLS, defaultHero, type ClassId } from '../src/core/hero';
import { BAG, PRICE, bagFull, buy, buyGood, buyPrice, canPay, canWear, craft, craftCost, equip, fits, forgeItem, fullSet, makeItem, mastered, needs, readProfile, recipes, scrap, sell, sellPrice, setCount, setHero, stats, stock, type Item, type Profile } from '../src/core/profile';
import { claim } from '../src/core/quests';
import { Rng } from '../src/core/rng';
import { Room } from '../src/core/room';
import { startRun } from '../src/core/run';
import { ROUTES, TALENTS, TIERS, talentsOf } from '../src/core/talents';
import { better, promising } from '../src/core/sheet';
import { fresh } from './bot';

const CLS: ClassId[] = ['warrior', 'mage', 'hunter'], SET = Object.keys(SETS) as SetId[];
const item = (uid: number, base: string, rarity = 0, plus = 0): Item => ({ uid, base, rarity, plus, affixes: [] });
const setBases = (s: SetId) => BASES.filter(b => b.set === s);
const wearSet = (p: Profile, s: SetId, n = 4) => { setBases(s).slice(0, n).forEach((b, k) => { p.gear[b.slot] = item(800 + k, b.id); }); return p; };
const clsOf = (s: SetId) => setBases(s)[0].cls!;
function fight(p: Profile) { const run = startRun(p, 9, 100, 0); run.depth = 1; const r = new Room(p, run, 'combat'); r.enemies.length = 0; r.obstacles.length = 0; return r; }
function dummy(r: Room, d = 1.2, x = 0) { const e = r.spawn('minion', r.hero.x + x, r.hero.z - d); e.state = 'move'; e.hp = e.max = 100000; e.cd = 99; e.slow = 99; return e; }
const step = (r: Room, s: number, i = {}) => { for (let k = 0; k < s * 60; k++) r.step(1 / 60, { x: 0, z: 0, ...i }); };

describe('encargo del hierro', () => {
  it('da un arma épica de su clase a las tres clases, sin congelar el juego', () => {
    for (const c of CLS) { const p = fresh(c); p.flags.iron = 6; const i = claim(p).find(x => x.q.id === 'iron')!.item!; expect([baseOf(i.base).slot, i.rarity, canWear(p, i)]).toEqual(['weapon', 2, true]); }
  });
});

describe('clases', () => {
  it('cada una tiene básico, tres habilidades, pasiva y textos en los dos idiomas', () => {
    for (const c of CLS) { expect(CLASSES[c].skills).toHaveLength(3); for (const t of [BASIC[c].name, BASIC[c].desc, PASSIVES[c].name, PASSIVES[c].desc, ...CLASSES[c].skills.flatMap(s => [SKILLS[s].name, SKILLS[s].desc])]) { expect(t).toHaveLength(2); expect(t[0].length).toBeGreaterThan(2); expect(t[1].length).toBeGreaterThan(2); } }
  });
  it('desde el nivel 4 funcionan los tres botones, cada uno con su espera; antes, solo dos', () => {
    for (const c of CLS) for (const lv of [3, 4]) { const p = fresh(c); p.level = lv; const r = fight(p); dummy(r, 3); r.hero.hp = 60; step(r, 0.02, { skill3: true }); expect(r.hero.skillCd[2] > 0).toBe(lv === 4); expect(r.hero.skillCd[0]).toBe(0); }
  });
  it('Temple: rodeado, el guerrero recibe menos', () => {
    const hurt = (n: number) => { const p = fresh('warrior'), r = fight(p); for (let k = 0; k < n; k++) dummy(r, 1.5, k - 2); const h = r.hero.hp = 100; r.hero.inv = 0; (r as any).hurt(40, r.enemies[0]); return h - r.hero.hp; };
    expect(hurt(1)).toBeGreaterThan(hurt(4)); expect(hurt(6)).toBe(hurt(4));
  });
  it('Resonancia: tras una habilidad, solo el siguiente básico del mago pega más', () => {
    const p = fresh('mage'), r = fight(p); dummy(r, 4); step(r, 0.02, { skill2: true }); expect(r.hero.surge).toBe(true); const mult: number[] = []; const seen = new Set<number>(); for (let k = 0; k < 240; k++) { step(r, 1 / 60); for (const s of r.shots) if (!seen.has(s.id)) { seen.add(s.id); mult.push(s.mult); } } expect(mult[0]).toBe(1.5); expect(mult[1]).toBe(1);
  });
  it('Rastro: el cazador corre más tras vencer', () => { const p = fresh('hunter'), r = fight(p), e = dummy(r, 3); dummy(r, 5); r.damage(e, 1e6, false); expect(r.hero.swift).toBe(3); });
});

describe('rutas de talentos', () => {
  it('dos rutas por clase, un talento de cada una en cada escalón', () => {
    for (const c of CLS) { const all = ROUTES[c].flatMap(r => r.talents); expect(all.slice().sort()).toEqual(talentsOf(c).slice().sort()); for (const r of ROUTES[c]) expect(r.talents.map(t => TALENTS[t].level)).toEqual(TIERS); }
  });
  it('cuatro de la misma ruta la dominan y su extra llega a los números; tres no', () => {
    for (const c of CLS) for (const r of ROUTES[c]) {
      const p = fresh(c); p.level = 20; const base = stats(p); p.talents = r.talents.slice(1, 4); expect(mastered(p)).toBeUndefined(); p.talents = r.talents.slice(1, 5); expect(mastered(p)?.id).toBe(r.id);
      const now = stats(p), k = Object.keys(r.stat)[0] as 'dmg' | 'armor' | 'skill' | 'crit'; if (k === 'skill') expect(now.skill).toBeLessThan(base.skill); else expect(now[k]).toBeGreaterThan(base[k]);
    }
  });
});

describe('equipo', () => {
  it('casco, botas y conjuntos: cuatro piezas de cuatro huecos, dos conjuntos por clase', () => {
    for (const s of SET) { const b = setBases(s); expect(b.map(x => x.slot).sort()).toEqual(['amulet', 'armor', 'boots', 'helm']); expect(new Set(b.map(x => x.cls)).size).toBe(1); }
    for (const c of CLS) { expect(SET.filter(s => clsOf(s) === c)).toHaveLength(2); for (const slot of ['helm', 'boots']) expect(BASES.filter(b => b.slot === slot && (!b.cls || b.cls === c)).length).toBe(5); }
  });
  it('dos piezas dan su número, una no; la legendaria cuenta como su pieza', () => {
    for (const s of SET) { const c = clsOf(s), k = Object.keys(SETS[s].stat)[0] as 'armor', plain = (n: number) => { const p = wearSet(fresh(c), s, n); const with2 = stats(p); const q = structuredClone(p), sv = SETS[s].stat; (SETS[s] as any).stat = {}; const without = stats(q); (SETS[s] as any).stat = sv; return Math.abs((with2 as any)[k === ('hp' as string) ? 'maxHp' : k] - (without as any)[k === ('hp' as string) ? 'maxHp' : k]); }; expect(plain(1)).toBe(0); expect(plain(2)).toBeGreaterThan(0); }
    const p = wearSet(fresh('mage'), 'frost'); p.gear.armor = item(9, 'lastwinter', 3); expect(setCount(p, 'frost')).toBe(4);
  });
  it('los conjuntos completos cambian el combate', () => {
    const p1 = wearSet(fresh('warrior'), 'siege'), r1 = fight(p1), e1 = dummy(r1); r1.hero.inv = 0; const h = e1.hp; (r1 as any).hurt(10, e1); expect(e1.hp).toBeLessThan(h);
    const p2 = wearSet(fresh('warrior'), 'wolves'), r2 = fight(p2), e2 = dummy(r2); dummy(r2, 5); r2.damage(e2, 1e6, false); expect(r2.hero.rage).toBe(3);
    const p3 = wearSet(fresh('mage'), 'stars'), r3 = fight(p3); dummy(r3, 4); step(r3, 0.02, { skill2: true }); expect(r3.zones.filter(z => z.friendly)).toHaveLength(1);
    const p5 = wearSet(fresh('hunter'), 'dusk'), r5 = fight(p5); dummy(r5, 4); step(r5, 0.02, { x: 1, dodge: true }); expect(r5.hero.edge).toBeGreaterThan(1.9);
    const p6 = wearSet(fresh('hunter'), 'hunt'), r6 = fight(p6); const e6 = dummy(r6, 3); r6.st.crit = 1; r6.hero.skillCd = [5, 5, 5]; (r6 as any).land(e6, 1, false, false, 0); expect(r6.hero.skillCd).toEqual([4.6, 4.6, 4.6]);
    const hit = (full: boolean) => { const p = fresh('mage'); if (full) wearSet(p, 'frost'); const r = fight(p), e = dummy(r, 3); r.st = { ...r.st, crit: 0, dmg: 100 }; e.state = 'stagger'; const h = e.hp; (r as any).land(e, 1, false, false, 0); return h - e.hp; }; expect(hit(true) / hit(false)).toBeGreaterThan(1.1);
  });
  it('legendarias nuevas: Frente alta y Camino largo', () => {
    const hit = (hp: number) => { const p = fresh('warrior'); p.gear.helm = item(7, 'highbrow', 3); const r = fight(p), e = dummy(r); r.st = { ...r.st, crit: 0, dmg: 1000 }; r.hero.hp = hp; const h = e.hp; (r as any).land(e, 1, false, false, 0); return h - e.hp; }; expect(hit(100)).toBeGreaterThan(1050); expect(hit(20)).toBeLessThan(1085);
    const p = fresh('hunter'); p.gear.boots = item(8, 'longroad', 3); const r = fight(p); dummy(r, 5); step(r, 0.02, { x: 1, dodge: true }); expect(r.hero.stride).toBeGreaterThan(1.9);
  });
  it('el nivel pedido manda al equipar, nunca pasa de dos por encima, y lo antiguo no pide nada', () => {
    const r = new Rng(4); for (let lv = 1; lv <= 20; lv++) { const p = fresh('mage'); p.level = lv; for (let k = 0; k < 60; k++) expect(needs(makeItem(p, r, 0.3, k % 4, 'palace'))).toBeLessThanOrEqual(lv + 2); }
    const p = fresh('warrior'), i = { ...item(50, 'axe', 2, 4), need: 6 }; p.bag = [i]; equip(p, 50); expect(p.gear.weapon.uid).not.toBe(50); expect([better(p, i), promising(p, i)]).toEqual([false, true]); p.level = 6; equip(p, 50); expect(p.gear.weapon.uid).toBe(50);
    const old = fresh('warrior'); old.bag = [item(51, 'widow', 3)]; equip(old, 51); expect(old.gear.weapon.uid).toBe(51);
  });
  it('al cambiar de clase se guardan las piezas propias de conjunto y vuelven', () => {
    const p = wearSet(fresh('warrior'), 'wolves'); for (const s of SLOTS) p.gear[s].rarity = 2; setHero(p, defaultHero('mage')); for (const s of SLOTS) expect(fits(p, p.gear[s])).toBe(true); setHero(p, defaultHero('warrior')); expect(fullSet(p, 'wolves')).toBe(true);
  });
  it('una expedición a medias de una versión anterior recibe casco y botas al caer', () => {
    const p = fresh('hunter') as any; p.run = startRun(p, 5, 100); delete p.gear.helm; delete p.gear.boots; delete p.run.home.helm; delete p.run.home.boots; const q = readProfile(JSON.stringify(p)); expect(Object.keys(q.run!.home!).sort()).toEqual([...SLOTS].sort()); q.gear = q.run!.home!; expect(stats(q).maxHp).toBeGreaterThan(0);
  });
});

describe('tienda y creación', () => {
  it('el puesto es de tu clase, no cambia al recargar, cambia con la expedición y no vende legendarias', () => {
    for (const c of CLS) { const p = fresh(c); p.level = 8; for (let run = 0; run < 40; run++) { p.runs = run; const a = stock(p).items.map(i => i.base + i.rarity).join(); expect(stock(readProfile(JSON.stringify(p))).items.map(i => i.base + i.rarity).join()).toBe(a); for (const i of stock(p).items) { expect(fits(p, i)).toBe(true); expect(i.rarity).toBeLessThan(3); expect(baseOf(i.base).zone).toBeUndefined(); } } }
    const p = fresh('mage'), a = stock(p).items.map(i => i.uid); p.runs++; expect(stock(p).items.map(i => i.uid)).not.toEqual(a);
  });
  it('comprar cobra lo que dice, y no deja sin sitio ni en negativo', () => {
    const p = fresh('hunter'); const [a, b] = stock(p).items; p.bank = buyPrice(a); expect(buy(p, a.uid)).toBe(true); expect(p.bank).toBe(0); expect(p.bag).toContain(a); expect(buy(p, b.uid)).toBe(false); expect(buy(p, a.uid)).toBe(false);
    p.bank = 999; while (!bagFull(p)) p.bag.push(item(p.nextUid++, 'sack')); expect(buy(p, b.uid)).toBe(false); expect(p.bank).toBe(999);
    for (let k = 0; k < 9; k++) buyGood(p, 'iron'); expect(p.iron).toBe(PRICE.stock); for (let k = 0; k < 9; k++) buyGood(p, 'potion'); expect(p.potions).toBe(PRICE.potions);
  });
  it('vender paga, respeta lo bloqueado y nunca sale a cuenta comprar para vender', () => {
    const p = fresh('warrior'); p.bag = [item(60, 'plate', 1, 2), { ...item(61, 'plate', 2), lock: true }]; expect(sell(p, 60)).toBe(true); expect(p.bank).toBe(PRICE.sell[1] + 2 * PRICE.plus); expect(sell(p, 61)).toBe(false); expect(sell(p, p.gear.weapon.uid)).toBe(false);
    for (const r of [0, 1, 2]) expect(sellPrice(item(1, 'plate', r))).toBeLessThan(buyPrice(item(1, 'plate', r)));
    for (const b of BASES.filter(b => !b.zone)) { const c = craftCost(b); expect(sellPrice(item(1, b.id, b.set ? 2 : 1))).toBeLessThan(c.coins); }
  });
  it('crear cuesta lo anunciado, da la pieza pedida y se puede llevar ya', () => {
    for (const c of CLS) for (const s of SLOTS) for (const b of recipes(fresh(c), s)) {
      const p = fresh(c), k = craftCost(b); expect(craft(p, b.id)).toBeNull(); Object.assign(p, { bank: k.coins, iron: k.iron, cloth: k.cloth, essence: k.essence }); expect(canPay(p, k)).toBe(true); const i = craft(p, b.id)!; expect([i.base, i.rarity]).toEqual([b.id, b.set ? 2 : 1]); expect(canWear(p, i)).toBe(true); expect([p.bank, p.iron, p.cloth, p.essence]).toEqual([0, 0, 0, 0]);
    }
    const p = fresh('warrior'); Object.assign(p, { bank: 999, iron: 99, cloth: 99, essence: 99 }); for (const id of ['collector', 'pick', 'halberd', 'staff', 'nada']) expect(craft(p, id)).toBeNull(); while (p.bag.length < BAG) p.bag.push(item(p.nextUid++, 'sack')); expect(craft(p, 'axe')).toBeNull();
  });
  it('fundir algo raro o mejor da esencia, y los enemigos sueltan retales', () => {
    const p = fresh('warrior'); p.bag = [item(70, 'axe'), item(71, 'axe', 1), item(72, 'axe', 3)]; for (const u of [70, 71, 72]) scrap(p, u); expect(p.essence).toBe(7);
    const r = fight(p); for (let k = 0; k < 60; k++) { const e = r.spawn('minion', 0, -3); e.state = 'move'; r.damage(e, 1e6, false); } expect(r.picks.filter(x => x.kind === 'cloth').length).toBeGreaterThan(5); r.picks.forEach(x => { x.x = r.hero.x; x.z = r.hero.z; }); step(r, 2); expect(r.run!.cloth).toBeGreaterThan(5);
  });
  it('todo objeto tiene nombre en dos idiomas y ningún conjunto queda sin legendarias rotas', () => { for (const b of [...BASES, ...LEGENDS]) { expect(b.name[0]).toBeTruthy(); expect(b.name[1]).toBeTruthy(); } expect(forgeItem(fresh('mage'), new Rng(1), baseOf('starhelm'), 2, 0).affixes).toHaveLength(2); });
});
